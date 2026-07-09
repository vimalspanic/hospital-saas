package app

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"time"

	"hospital-backend/internal/config"
	"hospital-backend/internal/db"
	"hospital-backend/internal/handler"
	"hospital-backend/internal/repository"
	"hospital-backend/internal/router"
	"hospital-backend/internal/service"
)

func Run() error {
	cfg := config.Load()

	database, err := db.Connect(cfg.PostgresURL)
	if err != nil {
		return fmt.Errorf("connect database: %w", err)
	}
	defer database.Close()

	if err := db.Migrate(database); err != nil {
		return fmt.Errorf("migrate database: %w", err)
	}

	queueRepo := repository.NewPostgresQueueRepository(database)
	queueService := service.NewDoctorService(queueRepo, cfg.DoctorID)
	if err := queueService.EnsureSeedData(context.Background()); err != nil {
		return fmt.Errorf("seed initial data: %w", err)
	}

	doctorHandler := handler.NewDoctorHandler(queueService)
	apiRouter := router.New(doctorHandler)

	go handler.GlobalHub.Run()

	srv := &http.Server{
		Addr:         cfg.Addr(),
		Handler:      withCORS(apiRouter),
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  30 * time.Second,
	}

	log.Printf("backend listening on %s", cfg.Addr())
	return srv.ListenAndServe()
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

var _ = sql.ErrConnDone
