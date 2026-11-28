package com.abhi.railmate.data.repository

import com.abhi.railmate.data.api.RailMateApiService
import com.abhi.railmate.data.api.RetrofitClient
import com.abhi.railmate.data.model.*

class RailwayRepository(private val apiService: RailMateApiService = RetrofitClient.apiService) {

    suspend fun searchStations(query: String): Result<NormalizedResponse<List<Station>>> {
        return try {
            val response = apiService.searchStations(query)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception(response.errorBody()?.string() ?: "Failed to fetch stations"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun searchTrains(query: String): Result<NormalizedResponse<List<Train>>> {
        return try {
            val response = apiService.searchTrains(query)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to search trains"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getTrainsBetweenStations(from: String, to: String, date: String? = null): Result<NormalizedResponse<List<Train>>> {
        return try {
            val response = apiService.getTrainsBetweenStations(from, to, date)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch trains between stations"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getTrainSchedule(trainNumber: String): Result<NormalizedResponse<TrainSchedule>> {
        return try {
            val response = apiService.getTrainSchedule(trainNumber)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch train schedule"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getLiveTrainStatus(trainNumber: String, date: String? = null): Result<NormalizedResponse<LiveTrainStatus>> {
        return try {
            val response = apiService.getLiveTrainStatus(trainNumber, date)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch live train status"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getPnrStatus(pnrNumber: String): Result<NormalizedResponse<PnrStatus>> {
        return try {
            val response = apiService.getPnrStatus(pnrNumber)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch PNR status"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getStationLiveBoard(stationCode: String, hours: Int = 2): Result<NormalizedResponse<StationBoard>> {
        return try {
            val response = apiService.getStationLiveBoard(stationCode, hours)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch station live board"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getCoachComposition(trainNumber: String): Result<NormalizedResponse<CoachComposition>> {
        return try {
            val response = apiService.getCoachComposition(trainNumber)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch coach composition"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
