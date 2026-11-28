package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.filled.Train
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.data.model.Train
import com.abhi.railmate.ui.components.EmptyStateView
import com.abhi.railmate.ui.components.ErrorStateView
import com.abhi.railmate.ui.components.LoadingView
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.TrainSearchViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun TrainSearchScreen(
    viewModel: TrainSearchViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var fromCode by remember { mutableStateOf("") }
    var toCode by remember { mutableStateOf("") }
    val trainsState by viewModel.trainsBetweenState.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Trains Between Stations",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary
        )
        Spacer(modifier = Modifier.height(12.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            OutlinedTextField(
                value = fromCode,
                onValueChange = { fromCode = it.uppercase() },
                label = { Text("From Station") },
                placeholder = { Text("e.g. NDLS") },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )

            IconButton(onClick = {
                val temp = fromCode
                fromCode = toCode
                toCode = temp
            }) {
                Icon(Icons.Default.SwapHoriz, contentDescription = "Swap Stations", tint = MaterialTheme.colorScheme.primary)
            }

            OutlinedTextField(
                value = toCode,
                onValueChange = { toCode = it.uppercase() },
                label = { Text("To Station") },
                placeholder = { Text("e.g. HWH") },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
        }

        Spacer(modifier = Modifier.height(12.dp))
        Button(
            onClick = {
                if (fromCode.isNotBlank() && toCode.isNotBlank()) {
                    viewModel.searchTrainsBetweenStations(fromCode, toCode)
                }
            },
            enabled = fromCode.isNotBlank() && toCode.isNotBlank(),
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(10.dp)
        ) {
            Icon(Icons.Default.Search, contentDescription = null)
            Spacer(modifier = Modifier.width(8.dp))
            Text("Find Trains", fontWeight = FontWeight.Bold, fontSize = 15.sp)
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = trainsState) {
            is UiState.Idle -> {
                EmptyStateView(
                    title = "Search Trains",
                    subtitle = "Enter source and destination station codes above to find available trains."
                )
            }
            is UiState.Loading -> {
                LoadingView("Searching live trains between $fromCode and $toCode...")
            }
            is UiState.Error -> {
                ErrorStateView(
                    errorMessage = state.message,
                    onRetry = { viewModel.searchTrainsBetweenStations(fromCode, toCode) }
                )
            }
            is UiState.Success -> {
                val res = state.response
                if (!res.success || res.freshness == "UNAVAILABLE" || res.data == null) {
                    ErrorStateView(
                        errorMessage = res.errorMessage ?: "Live railway information is currently unavailable. Please try again later.",
                        onRetry = { viewModel.searchTrainsBetweenStations(fromCode, toCode) }
                    )
                } else {
                    SourceMetadataHeader(
                        source = res.source ?: "GATEWAY",
                        isCached = res.isCached,
                        freshness = res.freshness ?: "LIVE",
                        lastUpdated = res.lastUpdated ?: ""
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    val trains = res.data
                    if (trains.isEmpty()) {
                        EmptyStateView("No Trains Found", "No active trains found between $fromCode and $toCode.")
                    } else {
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(trains) { train ->
                                TrainCard(train)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun TrainCard(train: Train) {
    val number = train.trainNumber ?: ""
    val name = train.trainName ?: "Express"
    val src = train.sourceStationName ?: train.sourceStationCode ?: ""
    val dest = train.destinationStationName ?: train.destinationStationCode ?: ""

    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.Train, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "$number - $name",
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(text = "Dep: ${train.departureTime ?: "N/A"}", fontWeight = FontWeight.Bold)
                    Text(text = src, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(text = "Arr: ${train.arrivalTime ?: "N/A"}", fontWeight = FontWeight.Bold)
                    Text(text = dest, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
            if (!train.classes.isNullOrEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Classes: ${train.classes.joinToString(", ")}",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}
