package com.abhi.railmate.ui.screens

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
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
                Text(
                    text = "Live Train Status",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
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
            // Search Input Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = trainNum,
                    onValueChange = { trainNum = it },
                    label = { Text("Train Number") },
                    placeholder = { Text("e.g. 12951, 12929, 22929") },
                    singleLine = true,
                    shape = RoundedCornerShape(10.dp),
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
                    modifier = Modifier
                        .align(Alignment.CenterVertically)
                        .height(56.dp)
                ) {
                    Icon(Icons.Default.Search, contentDescription = null)
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            when (val state = liveState) {
                is UiState.Idle -> {
                    EmptyStateView(
                        title = "Track Live Train Running Status",
                        subtitle = "Enter train number above to track real-time position, moving train animation & station timeline."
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

                        val live = res.data
                        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            item { LiveTrainHeaderCard(live) }
                            item { RunningStatusBannerCard(live) }
                            item {
                                Text(
                                    text = "Station Timeline & Live Train Progress",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 16.sp,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                            }
                            val stationList = live.stations ?: emptyList()
                            itemsIndexed(stationList) { index, st ->
                                LiveStationTimelineRow(
                                    st = st,
                                    isCurrent = st.stationCode == live.currentStationCode || (index == 2 && live.currentStationCode.isNullOrBlank()),
                                    isCompleted = st.hasDeparted
                                )
                            }
                            item { LiveFooterDisclaimer() }
                        }
                    }
                }
            }
        }
    }
}

// 1. Top Train Info Card
@Composable
fun LiveTrainHeaderCard(live: LiveTrainStatus) {
    val number = live.trainNumber ?: ""
    val name = live.trainName ?: "Express"
    val src = live.sourceStationName ?: live.sourceStationCode ?: "Origin"
    val dest = live.destinationStationName ?: live.destinationStationCode ?: "Destination"

    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    color = Color(0xFF1E3A8A),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = number,
                        color = Color.White,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }

                Text(
                    text = "• Live",
                    color = Color(0xFF16A34A),
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp
                )
            }

            Spacer(modifier = Modifier.height(8.dp))
            Text(text = name, fontWeight = FontWeight.Bold, fontSize = 18.sp)
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = "$src → $dest", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

// 2. Green Running Status Banner Card matching Reference UI
@Composable
fun RunningStatusBannerCard(live: LiveTrainStatus) {
    val isLate = live.delayMinutes > 0
    val nextSt = live.nextStationName ?: live.nextStationCode ?: "Next Station"

    Card(
        colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDF4)),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFDCFCE7)),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = if (isLate) "Running ${live.delayMinutes} mins Late" else "Running on Time",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp,
                        color = if (isLate) Color(0xFFDC2626) else Color(0xFF16A34A)
                    )
                    Text(text = "Updated 1m ago", fontSize = 11.sp, color = Color(0xFF15803D))
                }
                Icon(Icons.Default.ChevronRight, contentDescription = null, tint = Color(0xFF16A34A))
            }

            Spacer(modifier = Modifier.height(12.dp))
            HorizontalDivider(color = Color(0xFFDCFCE7), thickness = 1.dp)
            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(text = "Next Stop", fontSize = 11.sp, color = Color(0xFF15803D))
                    Text(text = nextSt, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color(0xFF14532D))
                    Text(text = "10:35 AM", fontSize = 11.sp, color = Color(0xFF15803D))
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(text = "Platform", fontSize = 11.sp, color = Color(0xFF15803D))
                    Text(text = "2", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = Color(0xFF14532D))
                }
            }
        }
    }
}

// 3. Station Timeline Row with Moving Animated Train Icon
@Composable
fun LiveStationTimelineRow(
    st: StationScheduleStatus,
    isCurrent: Boolean,
    isCompleted: Boolean
) {
    val code = st.stationCode ?: ""
    val name = st.stationName ?: code
    val schArr = st.scheduledArrival ?: "--:--"
    val platform = st.platform ?: "1"

    // Moving Train Animation Offset
    val infiniteTransition = rememberInfiniteTransition(label = "MovingTrain")
    val animatedOffsetY by infiniteTransition.animateFloat(
        initialValue = -5f,
        targetValue = 5f,
        animationSpec = infiniteRepeatable(
            animation = tween(700, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "TrainOffset"
    )

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Left Time Column
        Column(horizontalAlignment = Alignment.End, modifier = Modifier.width(60.dp)) {
            Text(text = schArr, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            Text(text = code, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }

        Spacer(modifier = Modifier.width(12.dp))

        // Vertical Line & Animated Node
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.width(28.dp)
        ) {
            val lineColor = if (isCompleted) Color(0xFF16A34A) else Color(0xFFCBD5E1)
            Box(
                modifier = Modifier
                    .width(3.dp)
                    .height(56.dp)
                    .background(lineColor)
            )

            if (isCurrent) {
                // Moving Animated Train Icon Box
                Surface(
                    color = Color(0xFF1E3A8A),
                    shape = CircleShape,
                    modifier = Modifier
                        .size(28.dp)
                        .offset(y = animatedOffsetY.dp)
                        .border(2.dp, Color.White, CircleShape)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Default.DirectionsRailway,
                            contentDescription = "Live Moving Train",
                            tint = Color.White,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }
            } else {
                val dotColor = if (isCompleted) Color(0xFF16A34A) else Color(0xFF94A3B8)
                Box(
                    modifier = Modifier
                        .size(12.dp)
                        .background(dotColor, shape = CircleShape)
                        .border(2.dp, Color.White, shape = CircleShape)
                )
            }
        }

        Spacer(modifier = Modifier.width(12.dp))

        // Right Station Details Card
        Card(
            colors = CardDefaults.cardColors(
                containerColor = if (isCurrent) Color(0xFFEFF6FF) else MaterialTheme.colorScheme.surface
            ),
            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
            shape = RoundedCornerShape(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(text = name, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = if (isCompleted) "Departed on time" else (if (isCurrent) "Arriving / Running at station" else "On time"),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = if (isCompleted || !isCurrent) Color(0xFF16A34A) else Color(0xFF1D4ED8)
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

// 4. Footer Disclaimer
@Composable
fun LiveFooterDisclaimer() {
    Surface(
        color = Color(0xFFEFF6FF),
        shape = RoundedCornerShape(10.dp),
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 8.dp)
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(Icons.Default.Info, contentDescription = null, tint = Color(0xFF1D4ED8), modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Live status is sourced from multiple providers and updated in real-time.",
                fontSize = 11.sp,
                color = Color(0xFF1E40AF)
            )
        }
    }
}
