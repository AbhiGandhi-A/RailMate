package com.abhi.railmate.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun HomeDashboardScreen(
    onNavigateTab: (String) -> Unit
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
    ) {
        LazyColumn(
            contentPadding = PaddingValues(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp),
            modifier = Modifier.fillMaxSize()
        ) {
            // 1. Vande Bharat Train Background Header with Greeting Text Overlaid
            item {
                VandeBharatHeaderContainer()
            }

            // 2. Search Trains Gradient Card matching Reference Image
            item {
                Box(modifier = Modifier.padding(horizontal = 16.dp)) {
                    Card(
                        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp),
                        shape = RoundedCornerShape(20.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onNavigateTab("TRAINS") }
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(
                                    Brush.horizontalGradient(
                                        colors = listOf(
                                            Color(0xFF1B1B4A),
                                            Color(0xFF2C2A75),
                                            Color(0xFF3B3798)
                                        )
                                    )
                                )
                                .padding(18.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    modifier = Modifier.weight(1f),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.Search,
                                        contentDescription = "Search Icon",
                                        tint = Color.White,
                                        modifier = Modifier.size(28.dp)
                                    )
                                    Spacer(modifier = Modifier.width(14.dp))
                                    Column {
                                        Text(
                                            text = "Search Trains",
                                            fontSize = 18.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = Color.White
                                        )
                                        Spacer(modifier = Modifier.height(2.dp))
                                        Text(
                                            text = "Search by train name, number, or station codes",
                                            fontSize = 11.sp,
                                            color = Color(0xFFC7D2FE)
                                        )
                                    }
                                }

                                Surface(
                                    color = Color(0xFF818CF8).copy(alpha = 0.4f),
                                    shape = CircleShape,
                                    modifier = Modifier.size(38.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Icon(
                                            imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                            contentDescription = "Go",
                                            tint = Color.White,
                                            modifier = Modifier.size(18.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 3. Quick Railway Services Section
            item {
                Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Default.FlashOn,
                                contentDescription = null,
                                tint = Color(0xFF6366F1),
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Quick Railway Services",
                                fontWeight = FontWeight.Bold,
                                fontSize = 17.sp,
                                color = Color(0xFF1E1B4B)
                            )
                        }

                        Text(
                            text = "View All →",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF4F46E5),
                            modifier = Modifier.clickable { onNavigateTab("TRAINS") }
                        )
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            RefServiceTile(
                                title = "PNR Status",
                                icon = Icons.Default.ConfirmationNumber,
                                iconTint = Color(0xFF7C3AED),
                                circleBg = Color(0xFFEDE9FE),
                                onClick = { onNavigateTab("PNR") },
                                modifier = Modifier.weight(1f)
                            )
                            RefServiceTile(
                                title = "Live Status",
                                icon = Icons.Default.Update,
                                iconTint = Color(0xFF0D9488),
                                circleBg = Color(0xFFCCFBF1),
                                onClick = { onNavigateTab("LIVE_STATUS") },
                                modifier = Modifier.weight(1f)
                            )
                            RefServiceTile(
                                title = "Find Trains",
                                icon = Icons.Default.Train,
                                iconTint = Color(0xFFEA580C),
                                circleBg = Color(0xFFFFEDD5),
                                onClick = { onNavigateTab("TRAINS") },
                                modifier = Modifier.weight(1f)
                            )
                        }

                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            RefServiceTile(
                                title = "Live Board",
                                icon = Icons.Default.GridView,
                                iconTint = Color(0xFF2563EB),
                                circleBg = Color(0xFFDBEAFE),
                                onClick = { onNavigateTab("STATION_BOARD") },
                                modifier = Modifier.weight(1f)
                            )
                            RefServiceTile(
                                title = "Coach Order",
                                icon = Icons.Default.CalendarMonth,
                                iconTint = Color(0xFFDB2777),
                                circleBg = Color(0xFFFCE7F3),
                                onClick = { onNavigateTab("COACH") },
                                modifier = Modifier.weight(1f)
                            )
                            RefServiceTile(
                                title = "Saved Trips",
                                icon = Icons.Default.Bookmark,
                                iconTint = Color(0xFF059669),
                                circleBg = Color(0xFFD1FAE5),
                                onClick = { onNavigateTab("SAVED") },
                                modifier = Modifier.weight(1f)
                            )
                        }
                    }
                }
            }

            // 4. Popular Express Trains Section matching Reference Image
            item {
                Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = Icons.Default.Star,
                                contentDescription = null,
                                tint = Color(0xFFF59E0B),
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "Popular Express Trains",
                                fontWeight = FontWeight.Bold,
                                fontSize = 17.sp,
                                color = Color(0xFF1E1B4B)
                            )
                        }

                        Text(
                            text = "View All →",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF4F46E5),
                            modifier = Modifier.clickable { onNavigateTab("TRAINS") }
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        RefPopularTrainCard(
                            number = "12951",
                            name = "Mumbai Rajdhani Express",
                            route = "MMCT  →  NDLS",
                            onClick = { onNavigateTab("LIVE_STATUS") }
                        )
                        RefPopularTrainCard(
                            number = "12929",
                            name = "BRC Intercity Express",
                            route = "BL  →  BRC",
                            onClick = { onNavigateTab("LIVE_STATUS") }
                        )
                        RefPopularTrainCard(
                            number = "12002",
                            name = "Bhopal Shatabdi Express",
                            route = "NDLS  →  RKMP",
                            onClick = { onNavigateTab("LIVE_STATUS") }
                        )
                    }
                }
            }

            // 5. Travel Smart Banner at Bottom
            item {
                Box(modifier = Modifier.padding(horizontal = 16.dp)) {
                    Card(
                        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(
                                    Brush.horizontalGradient(
                                        colors = listOf(
                                            Color(0xFFE0E7FF),
                                            Color(0xFFC7D2FE)
                                        )
                                    )
                                )
                                .padding(14.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    modifier = Modifier.weight(1f),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Surface(
                                        color = Color(0xFF4338CA),
                                        shape = CircleShape,
                                        modifier = Modifier.size(34.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                imageVector = Icons.Default.Info,
                                                contentDescription = null,
                                                tint = Color.White,
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }
                                    }
                                    Spacer(modifier = Modifier.width(12.dp))
                                    Column {
                                        Text(
                                            text = "Travel Smart, Travel Better",
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 13.sp,
                                            color = Color(0xFF1E1B4B)
                                        )
                                        Text(
                                            text = "Check live status, plan your journey and more!",
                                            fontSize = 10.sp,
                                            color = Color(0xFF475569)
                                        )
                                    }
                                }

                                Surface(
                                    color = Color(0xFF312E81),
                                    shape = RoundedCornerShape(20.dp),
                                    modifier = Modifier.clickable { onNavigateTab("TRAINS") }
                                ) {
                                    Text(
                                        text = "Explore →",
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color.White,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

// Custom Vande Bharat Sunset Train Background Header Box
@Composable
fun VandeBharatHeaderContainer() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(180.dp)
    ) {
        // Sky, Sunset, Railway Tracks & Purple Waves Canvas
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Sky & Purple Gradient
            drawRect(
                brush = Brush.verticalGradient(
                    colors = listOf(
                        Color(0xFF7C3AED), // Vivid Purple top
                        Color(0xFFA78BFA), // Lavender
                        Color(0xFFFED7AA), // Sunset Glow
                        Color(0xFFF8FAFC)  // Bottom
                    )
                )
            )

            // Sunset Sun Glow
            drawCircle(
                color = Color(0xFFFFFBEB),
                radius = 32.dp.toPx(),
                center = Offset(w * 0.42f, h * 0.42f)
            )

            // Perspective Railway Tracks
            val trackPath = Path().apply {
                moveTo(w * 0.45f, h * 0.45f)
                lineTo(w * 0.95f, h * 0.72f)
                lineTo(w, h * 0.76f)
                lineTo(w, h)
                lineTo(w * 0.35f, h)
                close()
            }
            drawPath(trackPath, color = Color(0xFF78350F).copy(alpha = 0.25f))

            val railLine1 = Path().apply {
                moveTo(w * 0.45f, h * 0.45f)
                lineTo(w, h * 0.78f)
            }
            drawPath(railLine1, color = Color(0xFFB45309), style = Stroke(width = 3.dp.toPx()))

            val railLine2 = Path().apply {
                moveTo(w * 0.47f, h * 0.45f)
                lineTo(w, h * 0.86f)
            }
            drawPath(railLine2, color = Color(0xFFB45309), style = Stroke(width = 3.dp.toPx()))

            // Vande Bharat Train Engine Vector
            val trainBody = Path().apply {
                moveTo(w * 0.72f, h * 0.32f)
                cubicTo(w * 0.85f, h * 0.32f, w * 0.96f, h * 0.42f, w, h * 0.50f)
                lineTo(w, h * 0.65f)
                lineTo(w * 0.58f, h * 0.58f)
                close()
            }
            drawPath(trainBody, color = Color.White)

            val trainNoseBlue = Path().apply {
                moveTo(w * 0.82f, h * 0.38f)
                lineTo(w, h * 0.48f)
                lineTo(w, h * 0.58f)
                lineTo(w * 0.78f, h * 0.52f)
                close()
            }
            drawPath(trainNoseBlue, color = Color(0xFF1D4ED8))

            // Soft Translucent Purple Wave Banner at Bottom of Header
            val wavePath = Path().apply {
                moveTo(0f, h * 0.45f)
                cubicTo(w * 0.25f, h * 0.15f, w * 0.60f, h * 0.85f, w, h * 0.50f)
                lineTo(w, h)
                lineTo(0f, h)
                close()
            }
            drawPath(wavePath, color = Color(0xFFF8FAFC).copy(alpha = 0.92f))
        }

        // Overlaid Greeting Text Box
        Column(
            modifier = Modifier
                .align(Alignment.CenterStart)
                .padding(horizontal = 20.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "Hello, ",
                    fontSize = 26.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF1E1B4B)
                )
                Text(
                    text = "Traveler 👋",
                    fontSize = 26.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF4338CA)
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "Where do you want to go today?",
                fontSize = 14.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFF475569)
            )
        }
    }
}

// Service Tile matching Reference UI
@Composable
fun RefServiceTile(
    title: String,
    icon: ImageVector,
    iconTint: Color,
    circleBg: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = modifier.clickable { onClick() }
    ) {
        Column(
            modifier = Modifier
                .padding(vertical = 16.dp, horizontal = 8.dp)
                .fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                color = circleBg,
                shape = CircleShape,
                modifier = Modifier.size(48.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = iconTint,
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = title,
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF1E1B4B)
            )
        }
    }
}

// Express Train Card matching Reference UI
@Composable
fun RefPopularTrainCard(
    number: String,
    name: String,
    route: String,
    onClick: () -> Unit
) {
    Card(
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() }
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    color = Color(0xFFEEF2FF),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.width(60.dp).height(50.dp)
                ) {
                    Column(
                        modifier = Modifier.fillMaxSize(),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Text(
                            text = number,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = Color(0xFF3730A3)
                        )
                        Icon(
                            imageVector = Icons.Default.DirectionsRailway,
                            contentDescription = null,
                            tint = Color(0xFF818CF8),
                            modifier = Modifier.size(14.dp)
                        )
                    }
                }
                Spacer(modifier = Modifier.width(12.dp))
                Column {
                    Text(text = name, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = Color(0xFF1E1B4B))
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(text = route, fontSize = 12.sp, color = Color(0xFF64748B))
                }
            }
            Icon(
                imageVector = Icons.Default.ChevronRight,
                contentDescription = null,
                tint = Color(0xFF94A3B8)
            )
        }
    }
}
