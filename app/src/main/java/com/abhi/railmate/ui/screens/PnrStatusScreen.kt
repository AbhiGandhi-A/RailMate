package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ConfirmationNumber
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.data.model.PnrPassenger
import com.abhi.railmate.data.model.PnrStatus
import com.abhi.railmate.ui.components.EmptyStateView
import com.abhi.railmate.ui.components.ErrorStateView
import com.abhi.railmate.ui.components.LoadingView
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.PnrViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun PnrStatusScreen(
    viewModel: PnrViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var pnrInput by remember { mutableStateOf("") }
    val pnrState by viewModel.pnrState.collectAsState()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "PNR Status Tracker",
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
                value = pnrInput,
                onValueChange = { pnrInput = it },
                label = { Text("PNR Number") },
                placeholder = { Text("Enter 10-Digit PNR Number") },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = {
                    if (pnrInput.isNotBlank()) {
                        viewModel.fetchPnrStatus(pnrInput)
                    }
                },
                enabled = pnrInput.length >= 10,
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.align(Alignment.CenterVertically).height(56.dp)
            ) {
                Icon(Icons.Default.Search, contentDescription = null)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = pnrState) {
            is UiState.Idle -> {
                EmptyStateView(
                    title = "Check PNR Status",
                    subtitle = "Enter 10-digit PNR number above to retrieve live passenger booking, coach berth & chart status."
                )
            }
            is UiState.Loading -> {
                LoadingView("Retrieving live PNR status for $pnrInput...")
            }
            is UiState.Error -> {
                ErrorStateView(
                    errorMessage = state.message,
                    onRetry = { viewModel.fetchPnrStatus(pnrInput) }
                )
            }
            is UiState.Success -> {
                val res = state.response
                if (!res.success || res.freshness == "UNAVAILABLE" || res.data == null) {
                    ErrorStateView(
                        errorMessage = res.errorMessage ?: "Live railway information is currently unavailable. Please try again later.",
                        onRetry = { viewModel.fetchPnrStatus(pnrInput) }
                    )
                } else {
                    SourceMetadataHeader(
                        source = res.source ?: "GATEWAY",
                        isCached = res.isCached,
                        freshness = res.freshness ?: "LIVE",
                        lastUpdated = res.lastUpdated ?: ""
                    )
                    Spacer(modifier = Modifier.height(8.dp))

                    val pnr = res.data
                    PnrSummaryCard(pnr)
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Passenger Status",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    val pList = pnr.passengers ?: emptyList()
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(pList) { pass ->
                            PassengerCard(pass)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun PnrSummaryCard(pnr: PnrStatus) {
    val pnrNum = pnr.pnrNumber ?: ""
    val trainNo = pnr.trainNumber ?: ""
    val trainName = pnr.trainName ?: "Express"
    val date = pnr.dateOfJourney ?: ""
    val from = pnr.fromStationName ?: pnr.fromStationCode ?: ""
    val to = pnr.toStationName ?: pnr.toStationCode ?: ""

    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.ConfirmationNumber, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "PNR: $pnrNum",
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(text = "Train: $trainNo - $trainName")
            Text(text = "Date of Journey: $date")
            Text(text = "From: $from -> To: $to")
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Chart Status: ${if (pnr.chartPrepared) "CHART PREPARED" else "CHART NOT PREPARED"}",
                fontWeight = FontWeight.Bold,
                color = if (pnr.chartPrepared) Color(0xFF16A34A) else Color(0xFFD97706)
            )
        }
    }
}

@Composable
fun PassengerCard(pass: PnrPassenger) {
    val status = pass.currentStatus ?: pass.bookingStatus ?: "N/A"
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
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
                Text(text = "Passenger ${pass.passengerNumber}", fontWeight = FontWeight.Bold)
                Text(text = "Booking: ${pass.bookingStatus ?: "N/A"}", fontSize = 12.sp)
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = status,
                    fontWeight = FontWeight.Bold,
                    color = if (status.contains("CNF")) Color(0xFF16A34A) else Color(0xFFDC2626)
                )
                if (pass.coach != null && pass.berth != null) {
                    Text(
                        text = "Coach: ${pass.coach} | Berth: ${pass.berth} (${pass.berthType ?: ""})",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }
    }
}
