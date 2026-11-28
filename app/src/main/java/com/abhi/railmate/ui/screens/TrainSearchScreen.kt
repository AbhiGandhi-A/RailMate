package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Train
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.data.model.Train
import com.abhi.railmate.ui.components.SourceMetadataHeader
import com.abhi.railmate.ui.viewmodels.TrainSearchViewModel
import com.abhi.railmate.ui.viewmodels.UiState

@Composable
fun TrainSearchScreen(
    viewModel: TrainSearchViewModel = androidx.lifecycle.viewmodel.compose.viewModel()
) {
    var fromCode by remember { mutableStateOf("NDLS") }
    var toCode by remember { mutableStateOf("HWH") }
    val trainsState by viewModel.trainsBetweenState.collectAsState()

    LaunchedEffect(Unit) {
        viewModel.searchTrainsBetweenStations("NDLS", "HWH")
    }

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
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = fromCode,
                onValueChange = { fromCode = it },
                label = { Text("From Station") },
                modifier = Modifier.weight(1f)
            )
            OutlinedTextField(
                value = toCode,
                onValueChange = { toCode = it },
                label = { Text("To Station") },
                modifier = Modifier.weight(1f)
            )
        }

        Spacer(modifier = Modifier.height(8.dp))
        Button(
            onClick = { viewModel.searchTrainsBetweenStations(fromCode, toCode) },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(8.dp)
        ) {
            Icon(Icons.Default.Search, contentDescription = null)
            Spacer(modifier = Modifier.width(8.dp))
            Text("Find Trains")
        }

        Spacer(modifier = Modifier.height(16.dp))

        when (val state = trainsState) {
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

                val trains = res.data ?: emptyList()
                if (trains.isEmpty()) {
                    Text("No trains found between $fromCode and $toCode.")
                } else {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(trains) { train ->
                            TrainCard(train)
                        }
                    }
                }
            }
            is UiState.Idle -> {}
        }
    }
}

@Composable
fun TrainCard(train: Train) {
    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.Train, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "${train.trainNumber} - ${train.trainName}",
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            }
            Spacer(modifier = Modifier.height(6.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(text = "Dep: ${train.departureTime ?: "N/A"} (${train.sourceStationCode})")
                Text(text = "Arr: ${train.arrivalTime ?: "N/A"} (${train.destinationStationCode})")
            }
            if (!train.classes.isNullOrEmpty()) {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Classes: ${train.classes.joinToString(", ")}",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
