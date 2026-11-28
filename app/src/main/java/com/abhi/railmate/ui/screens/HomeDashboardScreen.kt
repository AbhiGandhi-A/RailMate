package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.ui.components.FeatureCard

@Composable
fun HomeDashboardScreen(
    onNavigateTab: (String) -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        // Welcome Header Banner
        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(
                    text = "RailMate - Railway Companion",
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onPrimary
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Powered by 6-Provider Railway API Gateway with Smart Redis Caching",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.8f)
                )
            }
        }

        Spacer(modifier = Modifier.height(20.dp))
        Text(text = "Quick Services", fontWeight = FontWeight.Bold, fontSize = 18.sp)
        Spacer(modifier = Modifier.height(12.dp))

        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            item {
                FeatureCard(
                    title = "Search Trains & Schedule",
                    subtitle = "Find trains between stations with real-time routing",
                    icon = Icons.Default.Train,
                    onClick = { onNavigateTab("TRAINS") }
                )
            }
            item {
                FeatureCard(
                    title = "Live Train Running Status",
                    subtitle = "Check current position, delay minutes and timeline",
                    icon = Icons.Default.Speed,
                    onClick = { onNavigateTab("LIVE_STATUS") }
                )
            }
            item {
                FeatureCard(
                    title = "PNR Status Tracker",
                    subtitle = "Instant PNR status, coach berth & chart preparation",
                    icon = Icons.Default.ConfirmationNumber,
                    onClick = { onNavigateTab("PNR") }
                )
            }
            item {
                FeatureCard(
                    title = "Station Live Board",
                    subtitle = "Upcoming arrivals, departures & platform info",
                    icon = Icons.Default.Dashboard,
                    onClick = { onNavigateTab("STATION_BOARD") }
                )
            }
            item {
                FeatureCard(
                    title = "Coach Composition & Layout",
                    subtitle = "View coach order (Engine, AC, Sleeper, General)",
                    icon = Icons.Default.DirectionsRailway,
                    onClick = { onNavigateTab("COACH") }
                )
            }
            item {
                FeatureCard(
                    title = "Saved Trips & Bookmarks",
                    subtitle = "Access saved PNRs, favorite trains & frequent stations",
                    icon = Icons.Default.Bookmark,
                    onClick = { onNavigateTab("SAVED") }
                )
            }
        }
    }
}
