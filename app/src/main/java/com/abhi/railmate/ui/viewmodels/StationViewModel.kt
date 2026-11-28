package com.abhi.railmate.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.abhi.railmate.data.model.NormalizedResponse
import com.abhi.railmate.data.model.Station
import com.abhi.railmate.data.model.StationBoard
import com.abhi.railmate.data.repository.RailwayRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class StationViewModel(
    private val repository: RailwayRepository = RailwayRepository()
) : ViewModel() {

    private val _stationSearchState = MutableStateFlow<UiState<List<Station>>>(UiState.Idle)
    val stationSearchState: StateFlow<UiState<List<Station>>> = _stationSearchState.asStateFlow()

    private val _stationBoardState = MutableStateFlow<UiState<StationBoard>>(UiState.Idle)
    val stationBoardState: StateFlow<UiState<StationBoard>> = _stationBoardState.asStateFlow()

    fun searchStations(query: String) {
        if (query.isBlank()) return
        viewModelScope.launch {
            _stationSearchState.value = UiState.Loading
            repository.searchStations(query.trim())
                .onSuccess { response ->
                    _stationSearchState.value = UiState.Success(response)
                }
                .onFailure { throwable ->
                    _stationSearchState.value = UiState.Error(throwable.localizedMessage ?: "Station search failed")
                }
        }
    }

    fun fetchStationBoard(stationCode: String, hours: Int = 2) {
        if (stationCode.isBlank()) return
        viewModelScope.launch {
            _stationBoardState.value = UiState.Loading
            repository.getStationLiveBoard(stationCode.trim(), hours)
                .onSuccess { response ->
                    _stationBoardState.value = UiState.Success(response)
                }
                .onFailure { throwable ->
                    _stationBoardState.value = UiState.Error(throwable.localizedMessage ?: "Failed to fetch station board")
                }
        }
    }
}
