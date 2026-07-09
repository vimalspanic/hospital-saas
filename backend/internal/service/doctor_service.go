package service

import (
	"context"
	"fmt"
	"time"

	"hospital-backend/internal/model"
	"hospital-backend/internal/repository"
)

type DoctorService struct {
	repo      repository.QueueRepository
	doctorID  string
	startedAt time.Time
}

func NewDoctorService(repo repository.QueueRepository, doctorID string) *DoctorService {
	return &DoctorService{repo: repo, doctorID: doctorID, startedAt: time.Now()}
}

func (s *DoctorService) EnsureSeedData(ctx context.Context) error {
	return s.repo.EnsureSeedData(ctx)
}

func (s *DoctorService) GetDashboard(ctx context.Context, doctorID string) (model.DashboardData, error) {
	if doctorID == "" {
		doctorID = s.doctorID
	}
	return s.repo.GetDashboard(ctx, doctorID)
}

func (s *DoctorService) AdvanceQueue(ctx context.Context, doctorID string) (model.DashboardData, error) {
	if doctorID == "" {
		doctorID = s.doctorID
	}
	return s.repo.AdvanceQueue(ctx, doctorID)
}

func (s *DoctorService) SavePrescription(ctx context.Context, payload model.PrescriptionPayload) (model.DashboardData, error) {
	if payload.DoctorID == "" {
		payload.DoctorID = s.doctorID
	}
	if payload.Diagnosis == "" {
		return model.DashboardData{}, fmt.Errorf("diagnosis is required")
	}
	if payload.Prescription == "" {
		return model.DashboardData{}, fmt.Errorf("prescription is required")
	}
	return s.repo.SavePrescription(ctx, payload)
}

func (s *DoctorService) IssueToken(ctx context.Context, patientID string) (model.TokenIssueResponse, error) {
	if patientID == "" {
		return model.TokenIssueResponse{}, fmt.Errorf("patient id is required")
	}
	return s.repo.IssueToken(ctx, patientID)
}

func (s *DoctorService) GetArrivals(ctx context.Context) ([]model.ScheduledArrival, error) {
	return s.repo.GetArrivals(ctx)
}

func (s *DoctorService) GetTokenSummaries(ctx context.Context) ([]model.IssuedTokenSummary, error) {
	return s.repo.GetTokenSummaries(ctx)
}

func (s *DoctorService) GetTvState(ctx context.Context) (model.QueueState, error) {
	return s.repo.GetTvState(ctx)
}
