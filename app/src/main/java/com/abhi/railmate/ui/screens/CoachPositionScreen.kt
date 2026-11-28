package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.data.model.CoachInfo
import com.abhi.railmate.data.repository.RailwayRepository
import com.abhi.railmate.ui.components.EmptyStateView
import com.abhi.railmate.ui.components.ErrorStateView
import com.abhi.railmate.ui.components.LoadingView
import com.abhi.railmate.ui.components.SourceMetadataHeader
import kotlinx.coroutines.launch

@Composable
fun CoachPositionScreen(
    repository: RailwayRepository = remember { RailwayRepository() }
) {
    var trainNum by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var responseData by remember { mutableStateOf<com.abhi.railmate.data.model.NormalizedResponse<com.abhi.railmate.data.model.CoachComposition>?>(null) }
    val scope = rememberCoroutineScope()

    fun fetchCoach() {
        if (trainNum.isBlank()) return
        scope.launch {
            isLoading = true
            errorMessage = null
            val result = repository.getCoachComposition(trainNum)
            isLoading = false
            result.onSuccess { responseData = it }
                .onFailure { errorMessage = it.localizedMessage ?: "Failed to fetch coach position" }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Coach Composition & Layout",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary
        )
        Spacer(modifier = Modifier.height(12.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = trainNum,
                onValueChange = { trainNum = it },
                label = { Text("Train Number") },
                placeholder = { Text("e.g. 12951") },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = { fetchCoach() },
                enabled = trainNum.isNotBlank(),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.align(Alignment.CenterVertically).height(56.dp)
            ) {
                Icon(Icons.Default.Search, contentDescription = null)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        if (isLoading) {
            LoadingView("Fetching coach position data for Train $trainNum...")
        } else if (errorMessage != null) {
            ErrorStateView(errorMessage = errorMessage!!, onRetry = { fetchCoach() })
        } else if (responseData != null) {
            val res = responseData!!
            if (!res.success || res.freshness == "UNAVAILABLE" || res.data == null) {
                ErrorStateView(
                    errorMessage = res.errorMessage ?: "Live railway information is currently unavailable. Please try again later.",
                    onRetry = { fetchCoach() }
                )
            } else {
                SourceMetadataHeader(
                    source = res.source ?: "GATEWAY",
                    isCached = res.isCached,
                    freshness = res.freshness ?: "LIVE",
                    lastUpdated = res.lastUpdated ?: ""
                )
                Spacer(modifier = Modifier.height(12.dp))

                val comp = res.data
                val number = comp.trainNumber ?: trainNum
                val name = comp.trainName ?: "Express"
                Text(
                    text = "$number - $name",
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp
                )
                Spacer(modifier = Modifier.height(12.dp))

                Text(text = "Coach Order (Engine to Guard):", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                Spacer(modifier = Modifier.height(8.dp))

                val cList = comp.coaches ?: emptyList()
                if (cList.isEmpty()) {
                    EmptyStateView("No Coach Data", "Coach position layout not available for $trainNum.")
                } else {
                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        items(cList) { coach ->
                            CoachBox(coach)
                        }
                    }
                }
            }
        } else {
            EmptyStateView("Coach Composition", "Enter train number above to check coach order layout.")
        }
    }
}

@Composable
fun CoachBox(coach: CoachInfo) {
    val code = coach.code ?: "GEN"
    val name = coach.name ?: code
    val boxColor = when (code) {
        "ENG" -> Color(0xFFDC2626)
        "H1", "A1", "A2" -> Color(0xFF1D4ED8)
        "B1", "B2", "B3" -> Color(0xFF0284C7)
        "S1" -> Color(0xFF059669)
        "PC" -> Color(0xFFD97706)
        else -> Color(0xFF475569)
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = boxColor),
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier
            .width(84.dp)
            .height(96.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = code,
                fontWeight = FontWeight.Bold,
                fontSize = 18.sp,
                color = Color.White
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = name,
                fontSize = 10.sp,
                color = Color.White.copy(alpha = 0.9f)
            )
            Text(
                text = "#${coach.position}",
                fontSize = 10.sp,
                color = Color.White.copy(alpha = 0.7f)
            )
        }
    }
}
