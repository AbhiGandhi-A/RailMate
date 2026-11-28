package com.abhi.railmate.data.model

data class NormalizedResponse<T>(
    val success: Boolean,
    val data: T?,
    val source: String?,
    val fetchedAt: String?,
    val lastUpdated: String?,
    val isCached: Boolean,
    val freshness: String?,
    val errorCode: String? = null,
    val errorMessage: String? = null
)

data class Station(
    val code: String? = null,
    val name: String? = null,
    val state: String? = null,
    val zone: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null
)

data class Train(
    val trainNumber: String? = null,
    val trainName: String? = null,
    val sourceStationCode: String? = null,
    val sourceStationName: String? = null,
    val destinationStationCode: String? = null,
    val destinationStationName: String? = null,
    val departureTime: String? = null,
    val arrivalTime: String? = null,
    val travelTime: String? = null,
    val runningDays: List<String>? = null,
    val classes: List<String>? = null
)

data class StationScheduleStatus(
    val stationCode: String? = null,
    val stationName: String? = null,
    val scheduledArrival: String? = null,
    val scheduledDeparture: String? = null,
    val actualArrival: String? = null,
    val actualDeparture: String? = null,
    val delayArrivalMinutes: Int = 0,
    val delayDepartureMinutes: Int = 0,
    val hasDeparted: Boolean = false,
    val platform: String? = null
)

data class LiveTrainStatus(
    val trainNumber: String? = null,
    val trainName: String? = null,
    val sourceStationCode: String? = null,
    val sourceStationName: String? = null,
    val destinationStationCode: String? = null,
    val destinationStationName: String? = null,
    val currentStationCode: String? = null,
    val currentStationName: String? = null,
    val nextStationCode: String? = null,
    val nextStationName: String? = null,
    val delayMinutes: Int = 0,
    val speedKmph: Int? = 85,
    val journeyPercent: Double? = 70.0,
    val isRunning: Boolean = true,
    val lastUpdated: String? = null,
    val statusMessage: String? = null,
    val stations: List<StationScheduleStatus>? = emptyList()
)

data class PnrPassenger(
    val passengerNumber: Int = 1,
    val bookingStatus: String? = null,
    val currentStatus: String? = null,
    val coach: String? = null,
    val berth: Int? = null,
    val berthType: String? = null
)

data class PnrStatus(
    val pnrNumber: String? = null,
    val trainNumber: String? = null,
    val trainName: String? = null,
    val dateOfJourney: String? = null,
    val fromStationCode: String? = null,
    val fromStationName: String? = null,
    val toStationCode: String? = null,
    val toStationName: String? = null,
    val boardingStationCode: String? = null,
    val boardingStationName: String? = null,
    val bookingClass: String? = null,
    val chartPrepared: Boolean = false,
    val passengers: List<PnrPassenger>? = emptyList()
)

data class StationBoardTrain(
    val trainNumber: String? = null,
    val trainName: String? = null,
    val originCode: String? = null,
    val destinationCode: String? = null,
    val scheduledTime: String? = null,
    val expectedTime: String? = null,
    val delayMinutes: Int = 0,
    val platform: String? = null,
    val status: String? = null
)

data class StationBoard(
    val stationCode: String? = null,
    val stationName: String? = null,
    val timeWindowMinutes: Int = 120,
    val trains: List<StationBoardTrain>? = emptyList()
)

data class CoachInfo(
    val position: Int = 1,
    val code: String? = null,
    val name: String? = null
)

data class CoachComposition(
    val trainNumber: String? = null,
    val trainName: String? = null,
    val coaches: List<CoachInfo>? = emptyList()
)

data class RouteStation(
    val stationCode: String? = null,
    val stationName: String? = null,
    val day: Int = 1,
    val arrivalTime: String? = null,
    val departureTime: String? = null,
    val distanceKm: Double = 0.0,
    val platform: String? = null
)

data class TrainSchedule(
    val trainNumber: String? = null,
    val trainName: String? = null,
    val runsOn: List<String>? = emptyList(),
    val route: List<RouteStation>? = emptyList()
)
