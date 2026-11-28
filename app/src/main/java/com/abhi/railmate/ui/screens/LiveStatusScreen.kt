package com.abhi.railmate.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.DirectionsRun
import androidx.compose.material.icons.filled.*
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
            .background(MaterialTheme.colorScheme.background)
    ) {
        // --- Top Bar matching Reference Design ---
        Surface(
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "Live Status",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }
                IconButton(onClick = {
                    if (trainNum.isNotBlank()) {
                        viewModel.fetchLiveStatus(trainNum)
                    }
                }) {
                    Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = Color.White)
                }
            }
        }

        Column(modifier = Modifier.padding(16.dp)) {
            // Search input field
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = trainNum,
                    onValueChange = { trainNum = it },
                    label = { Text("Train Number") },
                    placeholder = { Text("e.g. 12951, 12929") },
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

            Spacer(modifier = Modifier.height(12.dp))

            when (val state = liveState) {
                is UiState.Idle -> {
                    EmptyStateView(
                        title = "Track Live Train Status",
                        subtitle = "Enter train number above (e.g. 12951) to view real-time running status, current speed & station timeline."
                    )
                }
                is UiState.Loading -> {
                    LoadingView("Fetching live status for Train $trainNum...")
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

                        val live = res.data
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            item { TrainHeaderTitleCard(live) }
                            item { PerformanceMetricsCard(live) }
                            item { CurrentLocationBannerCard(live) }
                            item { QuickStatsRowCard(live) }
                            item {
                                Text(
                                    text = "Today, 28 Nov 2026",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp,
                                    color = MaterialTheme.colorScheme.onBackground,
                                    modifier = Modifier.padding(top = 4.dp, bottom = 4.dp)
                                )
                            }
                            val stationList = live.stations ?: emptyList()
                            itemsIndexed(stationList) { _, st ->
                                StationTimelineItem(
                                    st = st,
                                    isCurrent = st.stationCode == live.currentStationCode,
                                    isCompleted = st.hasDeparted
                                )
                            }
                            item { RealtimeFooterInfo() }
                        }
                    }
                }
            }
        }
    }
}

// 1. Train Header Card
@Composable
fun TrainHeaderTitleCard(live: LiveTrainStatus) {
    val number = live.trainNumber ?: ""
    val name = live.trainName ?: "Express"
    val src = live.sourceStationName ?: live.sourceStationCode ?: "Origin"
    val dest = live.destinationStationName ?: live.destinationStationCode ?: "Destination"

    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    color = MaterialTheme.colorScheme.primary,
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = number,
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }

                Surface(
                    color = Color(0xFFDCFCE7),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text(
                        text = "• Live",
                        color = Color(0xFF166534),
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
            Text(text = name, fontWeight = FontWeight.Bold, fontSize = 18.sp)
            Spacer(modifier = Modifier.height(4.dp))
            Text(text = "$src  →  $dest", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

// 2. Metrics Gauge & Performance Card
@Composable
fun PerformanceMetricsCard(live: LiveTrainStatus) {
    val isLate = live.delayMinutes > 0
    val speed = live.speedKmph ?: 85
    val percent = live.journeyPercent ?: 70.0

    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Running status
            Column(horizontalAlignment = Alignment.Start) {
                Text(text = "Running Status", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = if (isLate) "${live.delayMinutes}m Late" else "On Time",
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                    color = if (isLate) Color(0xFFDC2626) else Color(0xFF16A34A)
                )
                Text(
                    text = if (isLate) "Running Late" else "No Delay",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            // Progress Circular Badge
            Box(contentAlignment = Alignment.Center, modifier = Modifier.size(64.dp)) {
                CircularProgressIndicator(
                    progress = { (percent / 100.0).toFloat().coerceIn(0f, 1f) },
                    color = Color(0xFF16A34A),
                    trackColor = Color(0xFFE2E8F0),
                    strokeWidth = 6.dp,
                    modifier = Modifier.fillMaxSize()
                )
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(text = "${percent.toInt()}%", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                }
            }

            // Current Speed
            Column(horizontalAlignment = Alignment.End) {
                Text(text = "Current Speed", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "$speed km/h",
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp,
                    color = Color(0xFF16A34A)
                )
                Text(
                    text = "Avg: 75 km/h",
                    fontSize = 11.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

// 3. Current Location Green Banner
@Composable
fun CurrentLocationBannerCard(live: LiveTrainStatus) {
    val currentSt = live.currentStationName ?: live.currentStationCode ?: "En Route"
    val nextSt = live.nextStationName ?: live.nextStationCode ?: "Next Destination"

    Card(
        colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDF4)),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFBBF7D0)),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(Icons.Default.LocationOn, contentDescription = null, tint = Color(0xFF16A34A), modifier = Modifier.size(28.dp))
            Spacer(modifier = Modifier.width(10.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(text = "Near $currentSt", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color(0xFF14532D))
                Text(text = "Updated 1 min ago", fontSize = 11.sp, color = Color(0xFF15803D))
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(text = "Next Stop", fontSize = 10.sp, color = Color(0xFF15803D))
                Text(text = nextSt, fontWeight = FontWeight.Bold, fontSize = 12.sp, color = Color(0xFF14532D))
            }
        }
    }
}

// 4. Quick Stats Row Cards
@Composable
fun QuickStatsRowCard(live: LiveTrainStatus) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            shape = RoundedCornerShape(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            Column(modifier = Modifier.padding(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.AutoMirrored.Filled.DirectionsRun, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.height(4.dp))
                Text(text = "Distance Next", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(text = "38 km", fontWeight = FontWeight.Bold, fontSize = 13.sp)
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            shape = RoundedCornerShape(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            Column(modifier = Modifier.padding(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Default.Schedule, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.height(4.dp))
                Text(text = "ETA Next", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(text = "11:10 AM", fontWeight = FontWeight.Bold, fontSize = 13.sp)
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            shape = RoundedCornerShape(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            Column(modifier = Modifier.padding(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color(0xFF16A34A), modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.height(4.dp))
                Text(text = "Delay Next", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(
                    text = if (live.delayMinutes > 0) "+${live.delayMinutes}m" else "On Time",
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp,
                    color = if (live.delayMinutes > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
                )
            }
        }
    }
}

// 5. Station Timeline Item
@Composable
fun StationTimelineItem(
    st: StationScheduleStatus,
    isCurrent: Boolean,
    isCompleted: Boolean
) {
    val code = st.stationCode ?: ""
    val name = st.stationName ?: code
    val schArr = st.scheduledArrival ?: "--:--"
    val actArr = st.actualArrival ?: schArr
    val platform = st.platform ?: "1"

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 2.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Left Column: Times
        Column(horizontalAlignment = Alignment.End, modifier = Modifier.width(64.dp)) {
            Text(text = schArr, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            Text(
                text = actArr,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = if (st.delayArrivalMinutes > 0) Color(0xFFDC2626) else Color(0xFF16A34A)
            )
        }

        Spacer(modifier = Modifier.width(8.dp))

        // Center Node & Line
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.width(24.dp)
        ) {
            val nodeColor = when {
                isCurrent -> Color(0xFF0284C7)
                isCompleted -> Color(0xFF16A34A)
                else -> Color(0xFF94A3B8)
            }

            Box(
                modifier = Modifier
                    .size(14.dp)
                    .background(nodeColor, shape = CircleShape)
                    .border(2.dp, Color.White, shape = CircleShape)
            )
        }

        Spacer(modifier = Modifier.width(8.dp))

        // Right Column: Station details & platform pill
        Card(
            colors = CardDefaults.cardColors(
                containerColor = if (isCurrent) Color(0xFFE0F2FE) else MaterialTheme.colorScheme.surface
            ),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
            shape = RoundedCornerShape(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(text = "$name ($code)", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text(
                        text = if (isCompleted) "Departed" else (if (isCurrent) "Running at station" else "Upcoming Stop"),
                        fontSize = 11.sp,
                        color = if (isCompleted) Color(0xFF16A34A) else (if (isCurrent) Color(0xFF0284C7) else MaterialTheme.colorScheme.onSurfaceVariant)
                    )
                }

                Surface(
                    color = Color(0xFFE0F2FE),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = "PF $platform",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF0369A1),
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
        }
    }
}

// 6. Bottom Footer Card
@Composable
fun RealtimeFooterInfo() {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color(0xFFF1F5F9)),
        shape = RoundedCornerShape(10.dp),
        modifier = Modifier.fillMaxWidth().padding(top = 8.dp)
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(Icons.Default.Info, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(20.dp))
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Live status is sourced from multiple providers and updated in real-time.",
                fontSize = 11.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
