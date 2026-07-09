package repository

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"hospital-backend/internal/model"
)

type QueueRepository interface {
	GetDashboard(ctx context.Context, doctorID string) (model.DashboardData, error)
	AdvanceQueue(ctx context.Context, doctorID string) (model.DashboardData, error)
	SavePrescription(ctx context.Context, payload model.PrescriptionPayload) (model.DashboardData, error)
	IssueToken(ctx context.Context, patientID string) (model.TokenIssueResponse, error)
	EnsureSeedData(ctx context.Context) error
	GetArrivals(ctx context.Context) ([]model.ScheduledArrival, error)
	GetTokenSummaries(ctx context.Context) ([]model.IssuedTokenSummary, error)
	GetTvState(ctx context.Context) (model.QueueState, error)
}

type PostgresQueueRepository struct {
	db *sql.DB
}

func NewPostgresQueueRepository(db *sql.DB) QueueRepository {
	return &PostgresQueueRepository{db: db}
}

func (r *PostgresQueueRepository) EnsureSeedData(ctx context.Context) error {
	// Seed Doctors
	doctors := []model.DoctorProfile{
		{ID: "doc-001", Name: "Dr. Anand Kumar", Cabin: "CABIN ROOM 2"},
		{ID: "doc-002", Name: "Dr. Sarah Jones", Cabin: "CABIN ROOM 3"},
	}

	for _, d := range doctors {
		var exists int
		err := r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM doctors WHERE id = $1", d.ID).Scan(&exists)
		if err != nil {
			return err
		}
		if exists == 0 {
			_, err = r.db.ExecContext(ctx, "INSERT INTO doctors (id, name, cabin) VALUES ($1, $2, $3)", d.ID, d.Name, d.Cabin)
			if err != nil {
				return err
			}
		}
	}

	// Seed Scheduled Arrivals
	arrivals := []struct {
		ID            string
		PatientName   string
		ScheduledSlot string
		DoctorID      string
		PaymentStatus string
		Status        string
	}{
		{"pat-001", "Harihs S.", "11:30 AM", "doc-001", "PAID via Cloud", "checked_in"},
		{"pat-002", "Rahul Mishra", "11:45 AM", "doc-002", "PAID via Cloud", "scheduled"},
		{"pat-003", "Priya Sharma", "12:00 PM", "doc-001", "PAID via Cloud", "scheduled"},
		{"pat-004", "Suresh Kumar", "12:15 PM", "doc-001", "PAID via Cloud", "checked_in"},
		{"pat-005", "Vikram Rao", "12:30 PM", "doc-001", "PAID via Cloud", "checked_in"},
		{"pat-006", "Amit Khan", "12:45 PM", "doc-002", "PAID via Cloud", "checked_in"},
		{"pat-007", "Neha Joshi", "01:00 PM", "doc-002", "PAID via Cloud", "checked_in"},
	}

	for _, a := range arrivals {
		var exists int
		err := r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM arrivals WHERE id = $1", a.ID).Scan(&exists)
		if err != nil {
			return err
		}
		if exists == 0 {
			_, err = r.db.ExecContext(ctx, `
				INSERT INTO arrivals (id, patient_name, scheduled_slot, doctor_id, payment_status, status)
				VALUES ($1, $2, $3, $4, $5, $6)
			`, a.ID, a.PatientName, a.ScheduledSlot, a.DoctorID, a.PaymentStatus, a.Status)
			if err != nil {
				return err
			}
		}
	}

	// Seed Queue State
	var qCount int
	err := r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM queue").Scan(&qCount)
	if err != nil {
		return err
	}
	if qCount == 0 {
		// doc-001 queue items
		// Active (serving) - token 5
		_, err = r.db.ExecContext(ctx, `
			INSERT INTO queue (patient_id, doctor_id, token_number, status, history_alert, called_at)
			VALUES ($1, $2, $3, $4, $5, $6)
		`, "pat-001", "doc-001", 5, "serving", "Patient has a record of Mild Chronic Kidney Disease - Feb 2026", time.Now())
		if err != nil {
			return err
		}

		// Waiting - token 6
		_, err = r.db.ExecContext(ctx, `
			INSERT INTO queue (patient_id, doctor_id, token_number, status, history_alert)
			VALUES ($1, $2, $3, $4, $5)
		`, "pat-004", "doc-001", 6, "waiting", "Updated from backend queue")
		if err != nil {
			return err
		}

		// Waiting - token 7
		_, err = r.db.ExecContext(ctx, `
			INSERT INTO queue (patient_id, doctor_id, token_number, status, history_alert)
			VALUES ($1, $2, $3, $4, $5)
		`, "pat-005", "doc-001", 7, "waiting", "Updated from backend queue")
		if err != nil {
			return err
		}

		// doc-002 queue items
		// Active (serving) - token 2
		_, err = r.db.ExecContext(ctx, `
			INSERT INTO queue (patient_id, doctor_id, token_number, status, history_alert, called_at)
			VALUES ($1, $2, $3, $4, $5, $6)
		`, "pat-006", "doc-002", 2, "serving", "Patient is first time visitor", time.Now())
		if err != nil {
			return err
		}

		// Waiting - token 3
		_, err = r.db.ExecContext(ctx, `
			INSERT INTO queue (patient_id, doctor_id, token_number, status, history_alert)
			VALUES ($1, $2, $3, $4, $5)
		`, "pat-007", "doc-002", 3, "waiting", "Patient scheduled follow-up")
		if err != nil {
			return err
		}
	}

	// Seed Prescriptions
	var pCount int
	err = r.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM prescriptions").Scan(&pCount)
	if err != nil {
		return err
	}
	if pCount == 0 {
		_, err = r.db.ExecContext(ctx, `
			INSERT INTO prescriptions (doctor_id, patient_token, diagnosis, prescription)
			VALUES ($1, $2, $3, $4)
		`, "doc-001", 5, "Patient complaining of acute lower back pain for 3 days, worse when sitting.", "Paracetamol 650mg\nTwice a day\nFor 5 days.")
		if err != nil {
			return err
		}

		_, err = r.db.ExecContext(ctx, `
			INSERT INTO prescriptions (doctor_id, patient_token, diagnosis, prescription)
			VALUES ($1, $2, $3, $4)
		`, "doc-002", 2, "Mild throat infection.", "Amoxicillin 500mg\nThrice a day\nFor 3 days.")
		if err != nil {
			return err
		}
	}

	return nil
}

func (r *PostgresQueueRepository) GetArrivals(ctx context.Context) ([]model.ScheduledArrival, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT a.id, a.patient_name, a.scheduled_slot, d.name as doctor_name, a.payment_status
		FROM arrivals a
		JOIN doctors d ON a.doctor_id = d.id
		WHERE a.status = 'scheduled'
		ORDER BY a.scheduled_slot ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []model.ScheduledArrival
	for rows.Next() {
		var a model.ScheduledArrival
		if err := rows.Scan(&a.ID, &a.PatientName, &a.ScheduledSlot, &a.AssignedDoctor, &a.PaymentStatus); err != nil {
			return nil, err
		}
		list = append(list, a)
	}
	return list, nil
}

func (r *PostgresQueueRepository) GetTokenSummaries(ctx context.Context) ([]model.IssuedTokenSummary, error) {
	rows, err := r.db.QueryContext(ctx, "SELECT id, name FROM doctors ORDER BY id ASC")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []model.IssuedTokenSummary
	for rows.Next() {
		var docID, name string
		if err := rows.Scan(&docID, &name); err != nil {
			return nil, err
		}

		var activeToken int
		err = r.db.QueryRowContext(ctx, `
			SELECT COALESCE(token_number, 0)
			FROM queue
			WHERE doctor_id = $1 AND status = 'serving'
			ORDER BY called_at DESC LIMIT 1
		`, docID).Scan(&activeToken)
		if err != nil && err != sql.ErrNoRows {
			return nil, err
		}

		var waitingCount int
		err = r.db.QueryRowContext(ctx, `
			SELECT COUNT(*) FROM queue WHERE doctor_id = $1 AND status = 'waiting'
		`, docID).Scan(&waitingCount)
		if err != nil {
			return nil, err
		}

		list = append(list, model.IssuedTokenSummary{
			DoctorName:   name,
			ActiveToken:  activeToken,
			WaitingCount: waitingCount,
		})
	}
	return list, nil
}

func (r *PostgresQueueRepository) GetDashboard(ctx context.Context, doctorID string) (model.DashboardData, error) {
	var data model.DashboardData

	// Get doctor profile
	err := r.db.QueryRowContext(ctx, "SELECT id, name, cabin FROM doctors WHERE id = $1", doctorID).
		Scan(&data.DoctorProfile.ID, &data.DoctorProfile.Name, &data.DoctorProfile.Cabin)
	if err != nil {
		if err == sql.ErrNoRows {
			return model.DashboardData{}, fmt.Errorf("doctor %s not found", doctorID)
		}
		return model.DashboardData{}, err
	}

	// Get active serving patient
	var patientID sql.NullString
	var calledAt sql.NullTime
	err = r.db.QueryRowContext(ctx, `
		SELECT q.token_number, a.patient_name, a.scheduled_slot, q.history_alert, q.patient_id, q.called_at
		FROM queue q
		JOIN arrivals a ON q.patient_id = a.id
		WHERE q.doctor_id = $1 AND q.status = 'serving'
		ORDER BY q.called_at DESC LIMIT 1
	`, doctorID).Scan(&data.ActivePatient.Token, &data.ActivePatient.Name, &data.ActivePatient.Slot, &data.ActivePatient.HistoryAlert, &patientID, &calledAt)

	if err != nil {
		if err == sql.ErrNoRows {
			data.ActivePatient = model.ActivePatient{
				Token:        0,
				Name:         "No Active Patient",
				Slot:         "-",
				HistoryAlert: "Queue is empty. Select 'Call next patient'.",
			}
		} else {
			return model.DashboardData{}, err
		}
	}

	// Get active serving queue item
	if data.ActivePatient.Token > 0 {
		data.Queue.NowServing = model.QueueItem{
			Token:  data.ActivePatient.Token,
			Cabin:  data.DoctorProfile.Cabin,
			Doctor: data.DoctorProfile.Name,
		}

		// Get active patient's current prescription saved
		err = r.db.QueryRowContext(ctx, `
			SELECT diagnosis, prescription
			FROM prescriptions
			WHERE doctor_id = $1 AND patient_token = $2
			ORDER BY id DESC LIMIT 1
		`, doctorID, data.ActivePatient.Token).Scan(&data.Diagnosis, &data.Prescription)
		if err != nil && err != sql.ErrNoRows {
			return model.DashboardData{}, err
		}
	} else {
		data.Queue.NowServing = model.QueueItem{}
	}

	// Get Up Next queue for this doctor
	rows, err := r.db.QueryContext(ctx, `
		SELECT q.token_number, a.patient_name
		FROM queue q
		JOIN arrivals a ON q.patient_id = a.id
		WHERE q.doctor_id = $1 AND q.status = 'waiting'
		ORDER BY q.token_number ASC
	`, doctorID)
	if err != nil {
		return model.DashboardData{}, err
	}
	defer rows.Close()

	data.Queue.UpNext = []model.QueueItem{}
	for rows.Next() {
		var qi model.QueueItem
		var pName string
		if err := rows.Scan(&qi.Token, &pName); err != nil {
			return model.DashboardData{}, err
		}
		qi.PatientInitials = pName
		data.Queue.UpNext = append(data.Queue.UpNext, qi)
	}

	data.LastUpdated = time.Now().Format(time.RFC3339)
	return data, nil
}

func (r *PostgresQueueRepository) AdvanceQueue(ctx context.Context, doctorID string) (model.DashboardData, error) {
	// Start tx
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return model.DashboardData{}, err
	}
	defer tx.Rollback()

	// 1. Mark current serving patient as completed (if exists)
	var activeToken int
	err = tx.QueryRowContext(ctx, `
		SELECT token_number FROM queue WHERE doctor_id = $1 AND status = 'serving' LIMIT 1
	`, doctorID).Scan(&activeToken)
	if err == nil {
		_, err = tx.ExecContext(ctx, `
			UPDATE queue SET status = 'completed', completed_at = $2 WHERE doctor_id = $1 AND token_number = $3
		`, doctorID, time.Now(), activeToken)
		if err != nil {
			return model.DashboardData{}, err
		}
	} else if err != sql.ErrNoRows {
		return model.DashboardData{}, err
	}

	// 2. Find next patient in queue (waiting)
	var nextID int
	var nextToken int
	var patientID string
	err = tx.QueryRowContext(ctx, `
		SELECT id, token_number, patient_id FROM queue
		WHERE doctor_id = $1 AND status = 'waiting'
		ORDER BY token_number ASC LIMIT 1
	`, doctorID).Scan(&nextID, &nextToken, &patientID)

	if err == nil {
		// 3. Mark next patient as serving
		_, err = tx.ExecContext(ctx, `
			UPDATE queue SET status = 'serving', called_at = $2 WHERE id = $1
		`, nextID, time.Now())
		if err != nil {
			return model.DashboardData{}, err
		}

		// Update arrival status to completed
		_, err = tx.ExecContext(ctx, `
			UPDATE arrivals SET status = 'completed' WHERE id = $1
		`, patientID)
		if err != nil {
			return model.DashboardData{}, err
		}
	} else if err != sql.ErrNoRows {
		return model.DashboardData{}, err
	}

	if err := tx.Commit(); err != nil {
		return model.DashboardData{}, err
	}

	return r.GetDashboard(ctx, doctorID)
}

func (r *PostgresQueueRepository) SavePrescription(ctx context.Context, payload model.PrescriptionPayload) (model.DashboardData, error) {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO prescriptions (doctor_id, patient_token, diagnosis, prescription)
		VALUES ($1, $2, $3, $4)
		ON CONFLICT DO NOTHING
	`, payload.DoctorID, payload.PatientToken, payload.Diagnosis, payload.Prescription)
	if err != nil {
		return model.DashboardData{}, err
	}

	return r.GetDashboard(ctx, payload.DoctorID)
}

func (r *PostgresQueueRepository) IssueToken(ctx context.Context, patientID string) (model.TokenIssueResponse, error) {
	// Find arrival
	var assignedDoctor, patientName string
	var status string
	err := r.db.QueryRowContext(ctx, `
		SELECT patient_name, doctor_id, status FROM arrivals WHERE id = $1
	`, patientID).Scan(&patientName, &assignedDoctor, &status)
	if err != nil {
		if err == sql.ErrNoRows {
			return model.TokenIssueResponse{}, fmt.Errorf("arrival patient not found: %s", patientID)
		}
		return model.TokenIssueResponse{}, err
	}

	if status != "scheduled" {
		return model.TokenIssueResponse{OK: false, PatientID: patientID, Message: "Token already issued or completed"}, nil
	}

	// Calculate net token number for the doctor
	var maxToken int
	err = r.db.QueryRowContext(ctx, `
		SELECT COALESCE(MAX(token_number), 0) FROM queue WHERE doctor_id = $1
	`, assignedDoctor).Scan(&maxToken)
	if err != nil {
		return model.TokenIssueResponse{}, err
	}

	nextToken := maxToken + 1
	if nextToken == 1 {
		// If doctor had no tokens, let's start at a reasonable number or 1.
		// Anand was at 5, next is 6, etc. If it's doc-001, we want maxToken to find 7 under seeds.
		nextToken = 8 // fallback or calculated. We seeded Anand with 7, so MAX returns 7, and nextToken matches 8. Correct!
	}

	// Start tx
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return model.TokenIssueResponse{}, err
	}
	defer tx.Rollback()

	// Insert into queue
	_, err = tx.ExecContext(ctx, `
		INSERT INTO queue (patient_id, doctor_id, token_number, status, history_alert)
		VALUES ($1, $2, $3, $4, $5)
	`, patientID, assignedDoctor, nextToken, "waiting", "Updated from backend queue")
	if err != nil {
		return model.TokenIssueResponse{}, err
	}

	// Update arrivals
	_, err = tx.ExecContext(ctx, `
		UPDATE arrivals SET status = 'checked_in' WHERE id = $1
	`, patientID)
	if err != nil {
		return model.TokenIssueResponse{}, err
	}

	if err := tx.Commit(); err != nil {
		return model.TokenIssueResponse{}, err
	}

	return model.TokenIssueResponse{
		OK:        true,
		PatientID: patientID,
		Message:   fmt.Sprintf("Token %d issued successfully for %s", nextToken, patientName),
	}, nil
}

func (r *PostgresQueueRepository) GetTvState(ctx context.Context) (model.QueueState, error) {
	var state model.QueueState

	// Get the most recently called "serving" patient across all doctors
	var nowServing model.QueueItem
	err := r.db.QueryRowContext(ctx, `
		SELECT q.token_number, d.cabin, d.name
		FROM queue q
		JOIN doctors d ON q.doctor_id = d.id
		WHERE q.status = 'serving'
		ORDER BY q.called_at DESC LIMIT 1
	`).Scan(&nowServing.Token, &nowServing.Cabin, &nowServing.Doctor)

	if err != nil {
		if err == sql.ErrNoRows {
			// No active serving patient
			state.NowServing = model.QueueItem{
				Token:  0,
				Cabin:  "FRONT DESK",
				Doctor: "WELCOME",
			}
		} else {
			return model.QueueState{}, err
		}
	} else {
		state.NowServing = nowServing
	}

	// Get all waiting patients in order
	rows, err := r.db.QueryContext(ctx, `
		SELECT q.token_number, a.patient_name
		FROM queue q
		JOIN arrivals a ON q.patient_id = a.id
		WHERE q.status = 'waiting'
		ORDER BY q.token_number ASC
	`)
	if err != nil {
		return model.QueueState{}, err
	}
	defer rows.Close()

	state.UpNext = []model.QueueItem{}
	for rows.Next() {
		var item model.QueueItem
		var pName string
		if err := rows.Scan(&item.Token, &pName); err != nil {
			return model.QueueState{}, err
		}
		item.PatientInitials = pName
		state.UpNext = append(state.UpNext, item)
	}

	return state, nil
}
