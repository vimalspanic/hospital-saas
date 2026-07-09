package db

import (
	"database/sql"
	"fmt"
	"time"

	_ "github.com/lib/pq"
)

func Connect(connStr string) (*sql.DB, error) {
	var db *sql.DB
	var err error
	maxRetries := 15

	for i := 1; i <= maxRetries; i++ {
		db, err = sql.Open("postgres", connStr)
		if err == nil {
			err = db.Ping()
			if err == nil {
				db.SetMaxOpenConns(25)
				db.SetMaxIdleConns(25)
				db.SetConnMaxLifetime(5 * time.Minute)
				return db, nil
			}
		}
		if db != nil {
			db.Close()
		}
		fmt.Printf("Database connection attempt %d/%d failed: %v. Retrying in 2 seconds...\n", i, maxRetries, err)
		time.Sleep(2 * time.Second)
	}

	return nil, fmt.Errorf("connect to db failed after %d retries: %w", maxRetries, err)
}

func Migrate(db *sql.DB) error {
	schema := `
		CREATE TABLE IF NOT EXISTS doctors (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			cabin TEXT NOT NULL
		);

		CREATE TABLE IF NOT EXISTS arrivals (
			id TEXT PRIMARY KEY,
			patient_name TEXT NOT NULL,
			scheduled_slot TEXT NOT NULL,
			doctor_id TEXT REFERENCES doctors(id),
			payment_status TEXT NOT NULL,
			status TEXT NOT NULL DEFAULT 'scheduled'
		);

		CREATE TABLE IF NOT EXISTS queue (
			id SERIAL PRIMARY KEY,
			patient_id TEXT REFERENCES arrivals(id),
			doctor_id TEXT REFERENCES doctors(id),
			token_number INT NOT NULL,
			status TEXT NOT NULL DEFAULT 'waiting',
			history_alert TEXT NOT NULL,
			called_at TIMESTAMP,
			completed_at TIMESTAMP
		);

		CREATE TABLE IF NOT EXISTS prescriptions (
			id SERIAL PRIMARY KEY,
			doctor_id TEXT REFERENCES doctors(id),
			patient_token INT NOT NULL,
			diagnosis TEXT NOT NULL,
			prescription TEXT NOT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		);
	`
	_, err := db.Exec(schema)
	if err != nil {
		return fmt.Errorf("create tables: %w", err)
	}
	return nil
}
