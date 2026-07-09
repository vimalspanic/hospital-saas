package handler

import (
	"encoding/json"
	"net/http"

	"hospital-backend/internal/model"
	"hospital-backend/internal/service"
)

type DoctorHandler struct {
	service *service.DoctorService
}

func NewDoctorHandler(service *service.DoctorService) *DoctorHandler {
	return &DoctorHandler{service: service}
}

func (h *DoctorHandler) Health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (h *DoctorHandler) DoctorDashboard(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		data, err := h.service.GetDashboard(r.Context(), "doc-001")
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}
		writeJSON(w, http.StatusOK, data)
	case http.MethodPost:
		var payload map[string]any
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		action, _ := payload["action"].(string)
		switch action {
		case "advance":
			data, err := h.service.AdvanceQueue(r.Context(), "doc-001")
			if err != nil {
				writeError(w, http.StatusInternalServerError, err.Error())
				return
			}
			if data.Queue.NowServing.Token > 0 {
				Broadcast(map[string]any{
					"type":   "NOW_SERVING",
					"token":  data.Queue.NowServing.Token,
					"cabin":  data.Queue.NowServing.Cabin,
					"doctor": data.Queue.NowServing.Doctor,
				})
			}
			writeJSON(w, http.StatusOK, data)
		case "prescribe":
			payloadBytes, _ := json.Marshal(payload["payload"])
			var prescription model.PrescriptionPayload
			if err := json.Unmarshal(payloadBytes, &prescription); err != nil {
				writeError(w, http.StatusBadRequest, "invalid prescription payload")
				return
			}
			data, err := h.service.SavePrescription(r.Context(), prescription)
			if err != nil {
				writeError(w, http.StatusInternalServerError, err.Error())
				return
			}
			writeJSON(w, http.StatusOK, data)
		default:
			writeError(w, http.StatusBadRequest, "unsupported action")
		}
	default:
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (h *DoctorHandler) IssueToken(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var payload model.TokenIssueRequest
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	response, err := h.service.IssueToken(r.Context(), payload.PatientID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, response)
}

func (h *DoctorHandler) CallNextPatient(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var payload model.QueueAdvanceRequest
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	data, err := h.service.AdvanceQueue(r.Context(), payload.DoctorID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if data.Queue.NowServing.Token > 0 {
		Broadcast(map[string]any{
			"type":   "NOW_SERVING",
			"token":  data.Queue.NowServing.Token,
			"cabin":  data.Queue.NowServing.Cabin,
			"doctor": data.Queue.NowServing.Doctor,
		})
	}
	writeJSON(w, http.StatusOK, data)
}

func (h *DoctorHandler) SavePrescription(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}

	var payload model.PrescriptionPayload
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	data, err := h.service.SavePrescription(r.Context(), payload)
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, data)
}

func (h *DoctorHandler) GetArrivals(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	list, err := h.service.GetArrivals(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, list)
}

func (h *DoctorHandler) GetTokenSummaries(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	summaries, err := h.service.GetTokenSummaries(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, summaries)
}

func (h *DoctorHandler) GetTvState(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	state, err := h.service.GetTvState(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, state)
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}
