package main

import (
	"context"
	"testing"

	"hospital-backend/internal/model"
	"hospital-backend/internal/service"
)

type stubRepo struct {
	data model.DashboardData
}

func (s *stubRepo) GetDashboard(ctx context.Context, doctorID string) (model.DashboardData, error) {
	return s.data, nil
}

func (s *stubRepo) AdvanceQueue(ctx context.Context, doctorID string) (model.DashboardData, error) {
	s.data.ActivePatient.Token = 6
	s.data.Queue.UpNext = []model.QueueItem{{Token: 7, PatientInitials: "Suresh K."}}
	return s.data, nil
}

func (s *stubRepo) SavePrescription(ctx context.Context, payload model.PrescriptionPayload) (model.DashboardData, error) {
	return s.data, nil
}

func (s *stubRepo) IssueToken(ctx context.Context, patientID string) (model.TokenIssueResponse, error) {
	return model.TokenIssueResponse{OK: true, PatientID: patientID}, nil
}

func (s *stubRepo) EnsureSeedData(ctx context.Context) error {
	return nil
}

func (s *stubRepo) GetArrivals(ctx context.Context) ([]model.ScheduledArrival, error) {
	return nil, nil
}

func (s *stubRepo) GetTokenSummaries(ctx context.Context) ([]model.IssuedTokenSummary, error) {
	return nil, nil
}

func (s *stubRepo) GetTvState(ctx context.Context) (model.QueueState, error) {
	return model.QueueState{}, nil
}

func TestDoctorServiceAdvanceQueueMovesToNextPatient(t *testing.T) {
	repo := &stubRepo{data: model.DashboardData{ActivePatient: model.ActivePatient{Token: 5}, Queue: model.QueueState{UpNext: []model.QueueItem{{Token: 6, PatientInitials: "Rahul M."}}}}}
	service := service.NewDoctorService(repo, "doc-001")

	data, err := service.AdvanceQueue(context.Background(), "doc-001")
	if err != nil {
		t.Fatalf("advance queue returned error: %v", err)
	}

	if data.ActivePatient.Token != 6 {
		t.Fatalf("expected next token 6, got %d", data.ActivePatient.Token)
	}
}
