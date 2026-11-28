package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.data.local.SavedTrip
import com.abhi.railmate.data.local.SavedTripsManager
import com.abhi.railmate.ui.components.EmptyStateView

@Composable
fun SavedTripsScreen() {
    val context = LocalContext.current
    val manager = remember { SavedTripsManager(context) }
    var trips by remember { mutableStateOf(manager.getAllSavedTrips()) }

    // Populate initial sample bookmarks if empty
    LaunchedEffect(Unit) {
        if (trips.isEmpty()) {
            manager.saveItem("pnr_2837492019", "PNR: 2837492019", "MUMBAI RAJDHANI - 05 Dec 2026", "PNR")
            manager.saveItem("train_12951", "12951 - MUMBAI RAJDHANI", "NDLS to MMCT Daily", "TRAIN")
            trips = manager.getAllSavedTrips()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Text(
            text = "Saved Trips & Bookmarks",
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary
        )
        Spacer(modifier = Modifier.height(12.dp))

        if (trips.isEmpty()) {
            EmptyStateView("No Bookmarked Trips", "Save your favorite trains or PNRs for quick access.")
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items(trips) { trip ->
                    Card(
                        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(Icons.Default.Bookmark, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(text = trip.title, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                                }
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(text = trip.subtitle, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            IconButton(onClick = {
                                manager.removeItem(trip.id)
                                trips = manager.getAllSavedTrips()
                            }) {
                                Icon(Icons.Default.Delete, contentDescription = null, tint = MaterialTheme.colorScheme.error)
                            }
                        }
                    }
                }
            }
        }
    }
}
