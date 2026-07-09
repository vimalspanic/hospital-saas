package config

import (
	"fmt"
	"os"
)

type Config struct {
	Port         string
	PostgresURL  string
	DoctorID     string
	PatientID    string
}

func Load() Config {
	return Config{
		Port:        getenv("PORT", "8080"),
		PostgresURL: getenv("POSTGRES_URL", "postgres://hospital:hospital@localhost:5432/hospital?sslmode=disable"),
		DoctorID:    getenv("DOCTOR_ID", "doc-001"),
		PatientID:   getenv("PATIENT_ID", "pat-001"),
	}
}

func (c Config) Addr() string {
	return fmt.Sprintf(":%s", c.Port)
}

func getenv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
