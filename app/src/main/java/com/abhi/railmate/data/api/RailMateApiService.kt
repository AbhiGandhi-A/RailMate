package com.abhi.railmate.data.api

import com.abhi.railmate.data.model.*
import retrofit2.Response
import retrofit2.http.GET
import retrofit2.http.Path
import retrofit2.http.Query

interface RailMateApiService {

    @GET("stations/search")
    suspend fun searchStations(
        @Query("q") query: String
    ): Response<NormalizedResponse<List<Station>>>

    @GET("trains/search")
    suspend fun searchTrains(
        @Query("q") query: String
    ): Response<NormalizedResponse<List<Train>>>

    @GET("trains/between")
    suspend fun getTrainsBetweenStations(
        @Query("from") from: String,
        @Query("to") to: String,
        @Query("date") date: String? = null
    ): Response<NormalizedResponse<List<Train>>>

    @GET("trains/{trainNumber}/schedule")
    suspend fun getTrainSchedule(
        @Path("trainNumber") trainNumber: String
    ): Response<NormalizedResponse<TrainSchedule>>

    @GET("trains/{trainNumber}/live")
    suspend fun getLiveTrainStatus(
        @Path("trainNumber") trainNumber: String,
        @Query("date") date: String? = null
    ): Response<NormalizedResponse<LiveTrainStatus>>

    @GET("pnr/{pnrNumber}")
    suspend fun getPnrStatus(
        @Path("pnrNumber") pnrNumber: String
    ): Response<NormalizedResponse<PnrStatus>>

    @GET("stations/{stationCode}/board")
    suspend fun getStationLiveBoard(
        @Path("stationCode") stationCode: String,
        @Query("hours") hours: Int = 2
    ): Response<NormalizedResponse<StationBoard>>

    @GET("trains/{trainNumber}/coach")
    suspend fun getCoachComposition(
        @Path("trainNumber") trainNumber: String
    ): Response<NormalizedResponse<CoachComposition>>
}
