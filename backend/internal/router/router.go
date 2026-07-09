package router

import (
	"net/http"

	"hospital-backend/internal/handler"
)

func New(h *handler.DoctorHandler) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/health", h.Health)
	mux.HandleFunc("/api/v1/doctor", h.DoctorDashboard)
	mux.HandleFunc("/api/v1/tokens/issue", h.IssueToken)
	mux.HandleFunc("/api/v1/queue/call-next", h.CallNextPatient)
	mux.HandleFunc("/api/v1/prescriptions/save", h.SavePrescription)
	mux.HandleFunc("/api/v1/arrivals", h.GetArrivals)
	mux.HandleFunc("/api/v1/mro/summary", h.GetTokenSummaries)
	mux.HandleFunc("/api/v1/tv", h.GetTvState)
	mux.HandleFunc("/api/v1/ws/tv", handler.ServeWS)
	return mux
}
