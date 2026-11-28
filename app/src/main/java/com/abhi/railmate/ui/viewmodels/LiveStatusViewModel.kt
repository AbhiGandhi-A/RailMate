package com.abhi.railmate.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.abhi.railmate.data.model.LiveTrainStatus
import com.abhi.railmate.data.model.NormalizedResponse
import com.abhi.railmate.data.repository.RailwayRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class LiveStatusViewModel(
    private val repository: RailwayRepository = RailwayRepository()
) : ViewModel() {

    private val _liveStatusState = MutableStateFlow<UiState<LiveTrainStatus>>(UiState.Idle)
    val liveStatusState: StateFlow<UiState<LiveTrainStatus>> = _liveStatusState.asStateFlow()

    fun fetchLiveStatus(trainNumber: String, date: String? = null) {
        if (trainNumber.isBlank()) return
        viewModelScope.launch {
            _liveStatusState.value = UiState.Loading
            repository.getLiveTrainStatus(trainNumber.trim(), date)
                .onSuccess { response ->
                    _liveStatusState.value = UiState.Success(response)
                }
                .onFailure { throwable ->
                    _liveStatusState.value = UiState.Error(throwable.localizedMessage ?: "Failed to fetch live train status")
                }
        }
    }
}
