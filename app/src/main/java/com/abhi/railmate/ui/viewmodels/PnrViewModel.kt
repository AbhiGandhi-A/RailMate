package com.abhi.railmate.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.abhi.railmate.data.model.NormalizedResponse
import com.abhi.railmate.data.model.PnrStatus
import com.abhi.railmate.data.repository.RailwayRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class PnrViewModel(
    private val repository: RailwayRepository = RailwayRepository()
) : ViewModel() {

    private val _pnrState = MutableStateFlow<UiState<PnrStatus>>(UiState.Idle)
    val pnrState: StateFlow<UiState<PnrStatus>> = _pnrState.asStateFlow()

    fun fetchPnrStatus(pnrNumber: String) {
        if (pnrNumber.isBlank()) return
        viewModelScope.launch {
            _pnrState.value = UiState.Loading
            repository.getPnrStatus(pnrNumber.trim())
                .onSuccess { response ->
                    _pnrState.value = UiState.Success(response)
                }
                .onFailure { throwable ->
                    _pnrState.value = UiState.Error(throwable.localizedMessage ?: "Failed to fetch PNR status")
                }
        }
    }
}
