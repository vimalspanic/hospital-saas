# Hospital backend

Run the backend locally with:

```bash
go run .
```

The service listens on port 8080 and exposes:

- GET /health
- POST /api/v1/tokens/issue
- POST /api/v1/queue/call-next
- POST /api/v1/prescriptions/save
- GET/POST /api/v1/doctor
