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
import com.abhi.railmate.ui.components.EmptyStateView
import com.abhi.railmate.ui.components.ErrorStateView
import com.abhi.railmate.ui.components.LoadingView
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.LiveStatusViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun LiveStatusScreen(
    viewModel: LiveStatusViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var trainNum by remember { mutableStateOf("") }
    val liveState by viewModel.liveStatusState.collectAsState()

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
                label = { Text("Train Number") },
                placeholder = { Text("e.g. 12951") },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = {
                    if (trainNum.isNotBlank()) {
                        viewModel.fetchLiveStatus(trainNum)
                    }
                },
                enabled = trainNum.isNotBlank(),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.align(Alignment.CenterVertically).height(56.dp)
            ) {
                Icon(Icons.Default.Search, contentDescription = null)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = liveState) {
            is UiState.Idle -> {
                EmptyStateView(
                    title = "Check Live Running Status",
                    subtitle = "Enter train number above to track live running status, delays & route schedule."
                )
            }
            is UiState.Loading -> {
                LoadingView("Fetching live running status for Train $trainNum...")
            }
            is UiState.Error -> {
                ErrorStateView(
                    errorMessage = state.message,
                    onRetry = { viewModel.fetchLiveStatus(trainNum) }
                )
            }
            is UiState.Success -> {
                val res = state.response
                if (!res.success || res.freshness == "UNAVAILABLE" || res.data == null) {
                    ErrorStateView(
                        errorMessage = res.errorMessage ?: "Live railway information is currently unavailable. Please try again later.",
                        onRetry = { viewModel.fetchLiveStatus(trainNum) }
                    )
                } else {
                    SourceMetadataHeader(
                        source = res.source ?: "GATEWAY",
                        isCached = res.isCached,
                        freshness = res.freshness ?: "LIVE",
                        lastUpdated = res.lastUpdated ?: ""
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    val liveData = res.data
                    LiveStatusHeaderCard(liveData)
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Station Timeline",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    val stationList = liveData.stations ?: emptyList()
                    if (stationList.isEmpty()) {
                        Text(
                            text = "Route schedule details unavailable.",
                            fontSize = 13.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    } else {
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(stationList) { st ->
                                StationTimelineRow(st, isCurrent = st.stationCode == liveData.currentStationCode)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun LiveStatusHeaderCard(live: LiveTrainStatus) {
    val number = live.trainNumber ?: ""
    val name = live.trainName ?: "Train $number"
    val msg = live.statusMessage ?: "Running status updated"
    val stCode = live.currentStationCode ?: ""
    val stName = live.currentStationName ?: stCode

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = "$number - $name",
                fontWeight = FontWeight.Bold,
                fontSize = 18.sp,
                color = MaterialTheme.colorScheme.onPrimaryContainer
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = msg,
                fontWeight = FontWeight.Bold,
                fontSize = 14.sp,
                color = if (live.delayMinutes > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
            )
            if (stName.isNotBlank() || stCode.isNotBlank()) {
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = "Current Station: $stName ($stCode)",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onPrimaryContainer
                )
            }
        }
    }
}

@Composable
fun StationTimelineRow(st: StationScheduleStatus, isCurrent: Boolean) {
    val code = st.stationCode ?: ""
    val name = st.stationName ?: code
    val schArr = st.scheduledArrival ?: "--:--"
    val actArr = st.actualArrival ?: schArr

    Card(
        colors = CardDefaults.cardColors(
            containerColor = if (isCurrent) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surfaceVariant
        ),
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
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (isCurrent) {
                    Icon(Icons.Default.LocationOn, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    Spacer(modifier = Modifier.width(6.dp))
                }
                Column {
                    Text(text = "$name ($code)", fontWeight = FontWeight.Bold)
                    Text(
                        text = "Sch: $schArr | Act: $actArr",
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
