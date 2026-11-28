package com.abhi.railmate

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.abhi.railmate.ui.screens.*
import com.abhi.railmate.ui.theme.RailMateTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            RailMateTheme {
                MainRailMateApp()
            }
        }
    }
}

enum class RailMateTab(val title: String) {
    HOME("Home"),
    TRAINS("Search Trains"),
    LIVE_STATUS("Live Status"),
    PNR("PNR Status"),
    STATION_BOARD("Station Board"),
    COACH("Coach Order"),
    SAVED("Saved Trips"),
    ALERTS("Alerts"),
    SETTINGS("Settings"),
    GATEWAY_MONITOR("Backend Gateway")
}

@Composable
fun MainRailMateApp() {
    var selectedTab by remember { mutableStateOf(RailMateTab.HOME) }

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    selected = selectedTab == RailMateTab.HOME,
                    onClick = { selectedTab = RailMateTab.HOME },
                    icon = { Icon(Icons.Default.Home, contentDescription = null) },
                    label = { Text("Home") }
                )
                NavigationBarItem(
                    selected = selectedTab == RailMateTab.TRAINS,
                    onClick = { selectedTab = RailMateTab.TRAINS },
                    icon = { Icon(Icons.Default.Train, contentDescription = null) },
                    label = { Text("Trains") }
                )
                NavigationBarItem(
                    selected = selectedTab == RailMateTab.LIVE_STATUS,
                    onClick = { selectedTab = RailMateTab.LIVE_STATUS },
                    icon = { Icon(Icons.Default.Speed, contentDescription = null) },
                    label = { Text("Live") }
                )
                NavigationBarItem(
                    selected = selectedTab == RailMateTab.PNR,
                    onClick = { selectedTab = RailMateTab.PNR },
                    icon = { Icon(Icons.Default.ConfirmationNumber, contentDescription = null) },
                    label = { Text("PNR") }
                )
                NavigationBarItem(
                    selected = selectedTab == RailMateTab.GATEWAY_MONITOR,
                    onClick = { selectedTab = RailMateTab.GATEWAY_MONITOR },
                    icon = { Icon(Icons.Default.Dns, contentDescription = null) },
                    label = { Text("Gateway") }
                )
            }
        }
    ) { innerPadding ->
        Surface(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            color = MaterialTheme.colorScheme.background
        ) {
            when (selectedTab) {
                RailMateTab.HOME -> HomeDashboardScreen(onNavigateTab = { tabName ->
                    selectedTab = RailMateTab.valueOf(tabName)
                })
                RailMateTab.TRAINS -> TrainSearchScreen()
                RailMateTab.LIVE_STATUS -> LiveStatusScreen()
                RailMateTab.PNR -> PnrStatusScreen()
                RailMateTab.STATION_BOARD -> StationBoardScreen()
                RailMateTab.COACH -> CoachPositionScreen()
                RailMateTab.SAVED -> SavedTripsScreen()
                RailMateTab.ALERTS -> AlertsScreen()
                RailMateTab.SETTINGS -> SettingsScreen()
                RailMateTab.GATEWAY_MONITOR -> GatewayMonitorScreen()
            }
        }
    }
}
