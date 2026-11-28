package com.abhi.railmate.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun SourceMetadataHeader(
    source: String,
    isCached: Boolean,
    freshness: String,
    lastUpdated: String,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier.padding(vertical = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Source Badge
        val sourceBg = when (source.uppercase()) {
            "RAILKIT" -> Color(0xFF7C3AED)
            "RAILRADAR" -> Color(0xFFDB2777)
            "RAILENGINE" -> Color(0xFF059669)
            "QRAIL" -> Color(0xFFD97706)
            "IRCTC.DEV", "IRCTCDEV" -> Color(0xFFDC2626)
            else -> Color(0xFF475569)
        }

        Text(
            text = "SOURCE: $source",
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color.White,
            modifier = Modifier
                .background(sourceBg, shape = RoundedCornerShape(4.dp))
                .padding(horizontal = 6.dp, vertical = 2.dp)
        )

        // Freshness / Cache Badge
        val (badgeText, badgeBg) = when {
            isCached || freshness == "CACHED" -> "CACHED" to Color(0xFF475569)
            freshness == "LIVE" -> "LIVE" to Color(0xFF16A34A)
            freshness == "FALLBACK_LIVE" -> "FALLBACK LIVE" to Color(0xFFEA580C)
            freshness == "UNAVAILABLE" -> "UNAVAILABLE" to Color(0xFFDC2626)
            else -> "UNAVAILABLE" to Color(0xFFDC2626)
        }

        Text(
            text = badgeText,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            color = Color.White,
            modifier = Modifier
                .background(badgeBg, shape = RoundedCornerShape(4.dp))
                .padding(horizontal = 6.dp, vertical = 2.dp)
        )

        Text(
            text = "Updated: ${lastUpdated.take(19).replace("T", " ")}",
            fontSize = 10.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
    }
}
