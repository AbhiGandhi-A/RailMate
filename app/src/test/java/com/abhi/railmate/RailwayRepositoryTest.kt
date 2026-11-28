package com.abhi.railmate

import com.abhi.railmate.data.api.RailMateApiService
import com.abhi.railmate.data.model.*
import com.abhi.railmate.data.repository.RailwayRepository
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Test
import retrofit2.Response

class FakeRailMateApiService : RailMateApiService {
    override suspend fun searchStations(query: String): Response<NormalizedResponse<List<Station>>> {
        val list = listOf(Station(code = "NDLS", name = "New Delhi"))
        return Response.success(NormalizedResponse(true, list, "API.SH", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }

    override suspend fun searchTrains(query: String): Response<NormalizedResponse<List<Train>>> {
        val list = listOf(Train("12301", "Rajdhani Express", "NDLS", "New Delhi", "HWH", "Howrah"))
        return Response.success(NormalizedResponse(true, list, "Qrail", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }

    override suspend fun getTrainsBetweenStations(from: String, to: String, date: String?): Response<NormalizedResponse<List<Train>>> {
        val list = listOf(Train("12301", "Rajdhani Express", from, "$from Main", to, "$to Central"))
        return Response.success(NormalizedResponse(true, list, "Qrail", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }

    override suspend fun getTrainSchedule(trainNumber: String): Response<NormalizedResponse<TrainSchedule>> {
        val schedule = TrainSchedule(trainNumber, "Express $trainNumber")
        return Response.success(NormalizedResponse(true, schedule, "Qrail", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }

    override suspend fun getLiveTrainStatus(trainNumber: String, date: String?): Response<NormalizedResponse<LiveTrainStatus>> {
        val live = LiveTrainStatus(trainNumber, "Rajdhani", "NDLS", "New Delhi", delayMinutes = 0, lastUpdated = "2026-11-28T12:00:00Z", statusMessage = "On time")
        return Response.success(NormalizedResponse(true, live, "RailEngine", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }

    override suspend fun getPnrStatus(pnrNumber: String): Response<NormalizedResponse<PnrStatus>> {
        val pnr = PnrStatus(pnrNumber, "12951", "Rajdhani", "2026-12-01", "NDLS", "New Delhi", "MMCT", "Mumbai", "NDLS", "New Delhi", "3A", true)
        return Response.success(NormalizedResponse(true, pnr, "IRCTC.dev", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }

    override suspend fun getStationLiveBoard(stationCode: String, hours: Int): Response<NormalizedResponse<StationBoard>> {
        val board = StationBoard(stationCode, "$stationCode Station", 120)
        return Response.success(NormalizedResponse(true, board, "RailRadar", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }

    override suspend fun getCoachComposition(trainNumber: String): Response<NormalizedResponse<CoachComposition>> {
        val coach = CoachComposition(trainNumber, "Express $trainNumber")
        return Response.success(NormalizedResponse(true, coach, "RailRadar", "2026-11-28T12:00:00Z", "2026-11-28T12:00:00Z", false, "LIVE"))
    }
}

class RailwayRepositoryTest {

    private val repository = RailwayRepository(FakeRailMateApiService())

    @Test
    fun testGetTrainsBetweenStationsReturnsNormalizedData() = runBlocking {
        val result = repository.getTrainsBetweenStations("NDLS", "HWH")
        assertTrue(result.isSuccess)
        val response = result.getOrNull()
        assertNotNull(response)
        assertEquals("Qrail", response?.source)
        assertEquals(1, response?.data?.size)
    }

    @Test
    fun testGetLiveTrainStatusReturnsCorrectSource() = runBlocking {
        val result = repository.getLiveTrainStatus("12951")
        assertTrue(result.isSuccess)
        val response = result.getOrNull()
        assertEquals("RailEngine", response?.source)
        assertEquals("12951", response?.data?.trainNumber)
    }

    @Test
    fun testGetPnrStatusReturnsCorrectSource() = runBlocking {
        val result = repository.getPnrStatus("2837492019")
        assertTrue(result.isSuccess)
        val response = result.getOrNull()
        assertEquals("IRCTC.dev", response?.source)
        assertEquals("2837492019", response?.data?.pnrNumber)
    }
}
