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
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.PnrViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun PnrStatusScreen(
    viewModel: PnrViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var pnrInput by remember { mutableStateOf("2837492019") }
    val pnrState by viewModel.pnrState.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.fetchPnrStatus("2837492019")
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "PNR Status Check",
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
                label = { Text("10-Digit PNR Number") },
                modifier = Modifier.weight(1f)
            )
            Button(
                onClick = { viewModel.fetchPnrStatus(pnrInput) },
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.align(Alignment.CenterVertically)
            ) {
                Icon(Icons.Default.Search, contentDescription = null)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = pnrState) {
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

                res.data?.let { pnr ->
                    PnrSummaryCard(pnr)
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Passenger Status",
                        fontWeight = FontWeight.Bold,
                        fontSize = 16.sp
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(pnr.passengers) { pass ->
                            PassengerCard(pass)
                        }
                    }
                }
            }
            is UiState.Idle -> {}
        }
    }
}

@Composable
fun PnrSummaryCard(pnr: PnrStatus) {
    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.ConfirmationNumber, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "PNR: ${pnr.pnrNumber}",
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(text = "Train: ${pnr.trainNumber} - ${pnr.trainName}")
            Text(text = "Date of Journey: ${pnr.dateOfJourney}")
            Text(text = "From: ${pnr.fromStationName} -> To: ${pnr.toStationName}")
            Text(
                text = "Chart Status: ${if (pnr.chartPrepared) "CHART PREPARED" else "CHART NOT PREPARED"}",
                fontWeight = FontWeight.SemiBold,
                color = if (pnr.chartPrepared) Color(0xFF16A34A) else Color(0xFFD97706)
            )
        }
    }
}

@Composable
fun PassengerCard(pass: PnrPassenger) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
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
                Text(text = "Booking: ${pass.bookingStatus}", fontSize = 12.sp)
            }
            Column(horizontalAlignment = Alignment.End) {
                Text(
                    text = pass.currentStatus,
                    fontWeight = FontWeight.Bold,
                    color = if (pass.currentStatus.contains("CNF")) Color(0xFF16A34A) else Color(0xFFDC2626)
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
