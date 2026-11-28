package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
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
import com.abhi.railmate.data.model.StationBoardTrain
import com.abhi.railmate.ui.components.EmptyStateView
import com.abhi.railmate.ui.components.ErrorStateView
import com.abhi.railmate.ui.components.LoadingView
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.StationViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun StationBoardScreen(
    viewModel: StationViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var stationCode by remember { mutableStateOf("") }
    val boardState by viewModel.stationBoardState.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Station Live Departure Board",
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
                value = stationCode,
                onValueChange = { stationCode = it.uppercase() },
                label = { Text("Station Code") },
                placeholder = { Text("e.g. NDLS, HWH, CSMT") },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = {
                    if (stationCode.isNotBlank()) {
                        viewModel.fetchStationBoard(stationCode)
                    }
                },
                enabled = stationCode.isNotBlank(),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.align(Alignment.CenterVertically).height(56.dp)
            ) {
                Icon(Icons.Default.Search, contentDescription = null)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = boardState) {
            is UiState.Idle -> {
                EmptyStateView(
                    title = "Station Board",
                    subtitle = "Enter station code above (e.g. NDLS, HWH) to check live arrivals and departures."
                )
            }
            is UiState.Loading -> {
                LoadingView("Fetching station board for $stationCode...")
            }
            is UiState.Error -> {
                ErrorStateView(
                    errorMessage = state.message,
                    onRetry = { viewModel.fetchStationBoard(stationCode) }
                )
            }
            is UiState.Success -> {
                val res = state.response
                if (!res.success || res.freshness == "UNAVAILABLE" || res.data == null) {
                    ErrorStateView(
                        errorMessage = res.errorMessage ?: "Live railway information is currently unavailable. Please try again later.",
                        onRetry = { viewModel.fetchStationBoard(stationCode) }
                    )
                } else {
                    SourceMetadataHeader(
                        source = res.source ?: "GATEWAY",
                        isCached = res.isCached,
                        freshness = res.freshness,
                        lastUpdated = res.lastUpdated
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    val board = res.data
                    Text(
                        text = "Live Trains at ${board.stationName} (Next ${board.timeWindowMinutes} mins)",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(board.trains) { train ->
                            StationBoardTrainRow(train)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun StationBoardTrainRow(train: StationBoardTrain) {
    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        shape = RoundedCornerShape(10.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(text = "${train.trainNumber} - ${train.trainName}", fontWeight = FontWeight.Bold)
                Text(text = "From: ${train.originCode} -> To: ${train.destinationCode}", fontSize = 12.sp)
                Text(
                    text = "Sch: ${train.scheduledTime} | Exp: ${train.expectedTime}",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = if (train.platform != null) "PF ${train.platform}" else "PF --",
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = train.status,
                    fontSize = 12.sp,
                    color = if (train.delayMinutes > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
                )
            }
        }
    }
}
