package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.data.model.LiveTrainStatus
import com.abhi.railmate.data.model.StationScheduleStatus
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.LiveStatusViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun LiveStatusScreen(
    viewModel: LiveStatusViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var trainNum by remember { mutableStateOf("12951") }
    val liveState by viewModel.liveStatusState.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.fetchLiveStatus("12951")
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Live Train Running Status",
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
                label = { Text("Enter Train Number") },
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = { viewModel.fetchLiveStatus(trainNum) },
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.align(Alignment.CenterVertically)
            ) {
                Icon(Icons.Default.Search, contentDescription = null)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = liveState) {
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

                res.data?.let { liveData ->
                    LiveStatusHeaderCard(liveData)
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Station Timeline",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(liveData.stations) { st ->
                            StationTimelineRow(st, isCurrent = st.stationCode == liveData.currentStationCode)
                        }
                    }
                }
            }
            is UiState.Idle -> {}
        }
    }
}

@Composable
fun LiveStatusHeaderCard(live: LiveTrainStatus) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = "${live.trainNumber} - ${live.trainName}",
                fontWeight = FontWeight.Bold,
                fontSize = 18.sp,
                color = MaterialTheme.colorScheme.onPrimaryContainer
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = live.statusMessage,
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp,
                color = if (live.delayMinutes > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Current Station: ${live.currentStationName} (${live.currentStationCode})",
                fontSize = 13.sp,
                color = MaterialTheme.colorScheme.onPrimaryContainer
            )
        }
    }
}

@Composable
fun StationTimelineRow(st: StationScheduleStatus, isCurrent: Boolean) {
    Card(
        colors = CardDefaults.cardColors(
            containerColor = if (isCurrent) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surfaceVariant
        ),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (isCurrent) {
                    Icon(Icons.Default.LocationOn, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    Spacer(modifier = Modifier.width(6.dp))
                }
                Column {
                    Text(text = "${st.stationName} (${st.stationCode})", fontWeight = FontWeight.Bold)
                    Text(
                        text = "Sch: ${st.scheduledArrival} | Act: ${st.actualArrival ?: st.scheduledArrival}",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            Text(
                text = if (st.delayArrivalMinutes > 0) "+${st.delayArrivalMinutes}m" else "On Time",
                fontWeight = FontWeight.Bold,
                color = if (st.delayArrivalMinutes > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
            )
        }
    }
}
