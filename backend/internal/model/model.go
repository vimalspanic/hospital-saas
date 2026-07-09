package model

type DoctorProfile struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Cabin string `json:"cabin"`
}

type ActivePatient struct {
	Token        int    `json:"token"`
	Name         string `json:"name"`
	Slot         string `json:"slot"`
	HistoryAlert string `json:"historyAlert"`
}

type QueueItem struct {
	Token           int    `json:"token"`
	PatientInitials string `json:"patientInitials,omitempty"`
	Cabin           string `json:"cabin,omitempty"`
	Doctor          string `json:"doctor,omitempty"`
}

type QueueState struct {
	NowServing QueueItem   `json:"nowServing"`
	UpNext     []QueueItem `json:"upNext"`
}

type DashboardData struct {
	DoctorProfile DoctorProfile `json:"doctorProfile"`
	ActivePatient ActivePatient `json:"activePatient"`
	Queue         QueueState    `json:"queue"`
	Diagnosis     string        `json:"diagnosis"`
	Prescription  string        `json:"prescription"`
	LastUpdated   string        `json:"lastUpdated"`
}

type PrescriptionPayload struct {
	DoctorID     string `json:"doctorId"`
	PatientToken int    `json:"patientToken"`
	Diagnosis    string `json:"diagnosis"`
	Prescription string `json:"prescription"`
}

type TokenIssueRequest struct {
	PatientID string `json:"patientId"`
}

type QueueAdvanceRequest struct {
	DoctorID string `json:"doctorId"`
}

type TokenIssueResponse struct {
	OK        bool   `json:"ok"`
	PatientID string `json:"patientId"`
	Message   string `json:"message"`
}

type ScheduledArrival struct {
	ID             string `json:"id"`
	PatientName    string `json:"patientName"`
	ScheduledSlot  string `json:"scheduledSlot"`
	AssignedDoctor string `json:"assignedDoctor"`
	PaymentStatus  string `json:"paymentStatus"`
}

type IssuedTokenSummary struct {
	DoctorName   string `json:"doctorName"`
	ActiveToken  int    `json:"activeToken"`
	WaitingCount int    `json:"waitingCount"`
}
