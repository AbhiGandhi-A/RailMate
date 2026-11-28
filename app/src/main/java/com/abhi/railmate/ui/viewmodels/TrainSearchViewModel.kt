package com.abhi.railmate.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.abhi.railmate.data.model.NormalizedResponse
import com.abhi.railmate.data.model.Train
import com.abhi.railmate.data.repository.RailwayRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed class UiState<out T> {
    object Idle : UiState<Nothing>()
    object Loading : UiState<Nothing>()
    data class Success<T>(val response: NormalizedResponse<T>) : UiState<T>()
    data class Error(val message: String) : UiState<Nothing>()
}

class TrainSearchViewModel(
    private val repository: RailwayRepository = RailwayRepository()
) : ViewModel() {

    private val _trainsBetweenState = MutableStateFlow<UiState<List<Train>>>(UiState.Idle)
    val trainsBetweenState: StateFlow<UiState<List<Train>>> = _trainsBetweenState.asStateFlow()

    private val _trainSearchState = MutableStateFlow<UiState<List<Train>>>(UiState.Idle)
    val trainSearchState: StateFlow<UiState<List<Train>>> = _trainSearchState.asStateFlow()

    fun searchTrainsBetweenStations(from: String, to: String, date: String? = null) {
        if (from.isBlank() || to.isBlank()) return
        viewModelScope.launch {
            _trainsBetweenState.value = UiState.Loading
            repository.getTrainsBetweenStations(from.trim(), to.trim(), date)
                .onSuccess { response ->
                    _trainsBetweenState.value = UiState.Success(response)
                }
                .onFailure { throwable ->
                    _trainsBetweenState.value = UiState.Error(throwable.localizedMessage ?: "Unknown error occurred")
                }
        }
    }

    fun searchTrainsByQuery(query: String) {
        if (query.isBlank()) return
        viewModelScope.launch {
            _trainSearchState.value = UiState.Loading
            repository.searchTrains(query.trim())
                .onSuccess { response ->
                    _trainSearchState.value = UiState.Success(response)
                }
                .onFailure { throwable ->
                    _trainSearchState.value = UiState.Error(throwable.localizedMessage ?: "Unknown error occurred")
                }
        }
    }
}
