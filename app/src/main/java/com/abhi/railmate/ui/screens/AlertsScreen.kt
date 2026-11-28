package com.abhi.railmate.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.ui.theme.DelayRed

data class RailwayAlertItem(
    val title: String,
    val description: String,
    val time: String,
    val isImportant: Boolean
)

@Composable
fun AlertsScreen() {
    val alerts = listOf(
        RailwayAlertItem("12951 MUMBAI RAJDHANI Delayed", "Running 5 minutes late due to signal clearance near Kota Junction.", "10 mins ago", true),
        RailwayAlertItem("Platform Update - NDLS", "Bhopal Shatabdi platform assigned to Platform 3.", "25 mins ago", false),
        RailwayAlertItem("Chart Prepared - PNR 2837492019", "Chart has been prepared for journey on 05 Dec 2026.", "1 hour ago", false)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Default.NotificationsActive, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "Live Railway Alerts",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary
            )
        }
        Spacer(modifier = Modifier.height(16.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(alerts) { alert ->
                Card(
                    colors = CardDefaults.cardColors(
                        containerColor = if (alert.isImportant) MaterialTheme.colorScheme.errorContainer else MaterialTheme.colorScheme.surfaceVariant
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = alert.title,
                            fontWeight = FontWeight.Bold,
                            color = if (alert.isImportant) MaterialTheme.colorScheme.onErrorContainer else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(text = alert.description, fontSize = 13.sp)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(text = alert.time, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
    }
}
