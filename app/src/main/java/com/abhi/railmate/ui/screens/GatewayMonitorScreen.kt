package com.abhi.railmate.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CloudDone
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.abhi.railmate.BuildConfig

data class ProviderCardItem(
    val name: String,
    val plan: String,
    val priorityPreference: String,
    val quota: String,
    val status: String
)

@Composable
fun GatewayMonitorScreen() {
    val providers = remember {
        listOf(
            ProviderCardItem("API.SH", "Developer Starter", "Station Search (Pref 1)", "1,000 / month", "ONLINE"),
            ProviderCardItem("RailKit", "Restricted Plan", "Train History (Pref 1)", "50 / month", "ONLINE"),
            ProviderCardItem("RailRadar", "Sandbox Non-Commercial", "Station Board (Pref 1)", "100 / month", "ONLINE"),
            ProviderCardItem("RailEngine", "Rate Limited", "Live Status (Pref 1)", "600 / 10 mins", "ONLINE"),
            ProviderCardItem("Qrail", "Standard Free", "Train Search (Pref 1)", "100 / day", "ONLINE"),
            ProviderCardItem("IRCTC.dev", "Signup Credits", "PNR Status (Pref 1)", "10,000 credits", "ONLINE")
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Backend Gateway Architecture",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary
            )
            Icon(Icons.Default.CloudDone, contentDescription = null, tint = Color(0xFF16A34A))
        }

        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = "6 Provider Smart Gateway, Upstash Redis Smart Cache, Fallback Engine",
            fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(modifier = Modifier.height(16.dp))

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text(text = "Gateway Endpoint: ${BuildConfig.BASE_URL}", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Text(text = "Admin Web Dashboard: https://railmate-admin.vercel.app", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
            }
        }

        Spacer(modifier = Modifier.height(16.dp))
        Text(text = "Active Integrated Provider Matrix", fontWeight = FontWeight.Bold, fontSize = 16.sp)
        Spacer(modifier = Modifier.height(8.dp))

        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            items(providers) { provider ->
                Card(
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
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
                            Text(text = provider.name, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            Text(text = "Plan: ${provider.plan}", fontSize = 12.sp)
                            Text(text = "Routing Priority: ${provider.priorityPreference}", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary)
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text(
                                text = provider.status,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White,
                                modifier = Modifier
                                    .background(Color(0xFF16A34A), shape = RoundedCornerShape(4.dp))
                                    .padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(text = provider.quota, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
    }
}
