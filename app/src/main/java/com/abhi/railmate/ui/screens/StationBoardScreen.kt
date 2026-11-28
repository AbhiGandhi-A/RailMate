package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PinDrop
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
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.StationViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun StationBoardScreen(
    viewModel: StationViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var stationCode by remember { mutableStateOf("NDLS") }
    val boardState by viewModel.stationBoardState.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.fetchStationBoard("NDLS")
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Station Live Departure & Arrival Board",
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
                onValueChange = { stationCode = it },
                label = { Text("Station Code (e.g. NDLS)") },
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = { viewModel.fetchStationBoard(stationCode) },
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.align(Alignment.CenterVertically)
            ) {
                Icon(Icons.Default.Search, contentDescription = null)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = boardState) {
            is UiState.Loading -> {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator()
                }
            }
            is UiState.Error -> {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Error: ${state.message}",
                        color = MaterialTheme.colorScheme.onErrorContainer,
                        modifier = Modifier.padding(16.dp)
                    )
                }
            }
            is UiState.Success -> {
                val res = state.response
                SourceMetadataHeader(
                    source = res.source,
                    isCached = res.isCached,
                    freshness = res.freshness,
                    lastUpdated = res.lastUpdated
                )
                Spacer(modifier = Modifier.height(8.dp))

                res.data?.let { board ->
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
            is UiState.Idle -> {}
        }
    }
}

@Composable
fun StationBoardTrainRow(train: StationBoardTrain) {
    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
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
