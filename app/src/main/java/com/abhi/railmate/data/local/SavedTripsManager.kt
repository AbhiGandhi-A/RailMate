package com.abhi.railmate.data.local

import android.content.Context
import android.content.SharedPreferences

data class SavedTrip(
    val id: String,
    val title: String,
    val subtitle: String,
    val type: String // "TRAIN", "PNR", "STATION"
)

class SavedTripsManager(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("railmate_saved_trips", Context.MODE_PRIVATE)

    fun saveItem(id: String, title: String, subtitle: String, type: String) {
        val entry = "$title|$subtitle|$type"
        prefs.edit().putString(id, entry).apply()
    }

    fun removeItem(id: String) {
        prefs.edit().remove(id).apply()
    }

    fun getAllSavedTrips(): List<SavedTrip> {
        val list = mutableListOf<SavedTrip>()
        prefs.all.forEach { (key, value) ->
            if (value is String) {
                val parts = value.split("|")
                if (parts.size >= 3) {
                    list.add(SavedTrip(key, parts[0], parts[1], parts[2]))
                }
            }
        }
        return list
    }
}
