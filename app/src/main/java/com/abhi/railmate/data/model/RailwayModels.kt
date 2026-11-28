package com.abhi.railmate.data.model

data class NormalizedResponse<T>(
    val success: Boolean,
    val data: T?,
    val source: String,
    val fetchedAt: String,
    val lastUpdated: String,
    val isCached: Boolean,
    val freshness: String,
    val errorCode: String? = null,
    val errorMessage: String? = null
)

data class Station(
    val code: String,
    val name: String,
    val state: String? = null,
    val zone: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null
)

data class Train(
    val trainNumber: String,
    val trainName: String,
    val sourceStationCode: String,
    val sourceStationName: String,
    val destinationStationCode: String,
    val destinationStationName: String,
    val departureTime: String? = null,
    val arrivalTime: String? = null,
    val travelTime: String? = null,
    val runningDays: List<String>? = null,
    val classes: List<String>? = null
)

data class StationScheduleStatus(
    val stationCode: String,
    val stationName: String,
    val scheduledArrival: String,
    val scheduledDeparture: String,
    val actualArrival: String? = null,
    val actualDeparture: String? = null,
    val delayArrivalMinutes: Int = 0,
    val delayDepartureMinutes: Int = 0,
    val hasDeparted: Boolean = false,
    val platform: String? = null
)

data class LiveTrainStatus(
    val trainNumber: String,
    val trainName: String,
    val currentStationCode: String,
    val currentStationName: String,
    val nextStationCode: String? = null,
    val nextStationName: String? = null,
    val delayMinutes: Int = 0,
    val isRunning: Boolean = true,
    val lastUpdated: String,
    val statusMessage: String,
    val stations: List<StationScheduleStatus> = emptyList()
)

data class PnrPassenger(
    val passengerNumber: Int,
    val bookingStatus: String,
    val currentStatus: String,
    val coach: String? = null,
    val berth: Int? = null,
    val berthType: String? = null
)

data class PnrStatus(
    val pnrNumber: String,
    val trainNumber: String,
    val trainName: String,
    val dateOfJourney: String,
    val fromStationCode: String,
    val fromStationName: String,
    val toStationCode: String,
    val toStationName: String,
    val boardingStationCode: String,
    val boardingStationName: String,
    val bookingClass: String,
    val chartPrepared: Boolean,
    val passengers: List<PnrPassenger> = emptyList()
)

data class StationBoardTrain(
    val trainNumber: String,
    val trainName: String,
    val originCode: String,
    val destinationCode: String,
    val scheduledTime: String,
    val expectedTime: String,
    val delayMinutes: Int = 0,
    val platform: String? = null,
    val status: String
)

data class StationBoard(
    val stationCode: String,
    val stationName: String,
    val timeWindowMinutes: Int,
    val trains: List<StationBoardTrain> = emptyList()
)

data class CoachInfo(
    val position: Int,
    val code: String,
    val name: String
)

data class CoachComposition(
    val trainNumber: String,
    val trainName: String,
    val coaches: List<CoachInfo> = emptyList()
)

data class RouteStation(
    val stationCode: String,
    val stationName: String,
    val day: Int,
    val arrivalTime: String,
    val departureTime: String,
    val distanceKm: Double,
    val platform: String? = null
)

data class TrainSchedule(
    val trainNumber: String,
    val trainName: String,
    val runsOn: List<String> = emptyList(),
    val route: List<RouteStation> = emptyList()
)
