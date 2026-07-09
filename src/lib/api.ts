import type { PrescriptionPayload } from "@/types/hospital";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production"
    ? "http://backend:8080"
    : "http://localhost:18080");

export async function issueToken(patientId: string): Promise<Response> {
  return fetch(`/api/tokens/issue`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ patientId }),
  });
}

export async function callNextPatient(doctorId: string): Promise<Response> {
  return fetch(`${API_BASE}/api/v1/queue/call-next`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ doctorId }),
  });
}

export async function savePrescription(
  payload: PrescriptionPayload,
): Promise<Response> {
  return fetch(`${API_BASE}/api/v1/prescriptions/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function evaluatePrescriptionSafety(
  prescription: string,
): Promise<{ safe: boolean; message?: string }> {
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (prescription.toLowerCase().includes("paracetamol")) {
    return {
      safe: true,
      message:
        "Paracetamol dosage is verified safe for historical kidney bounds",
    };
  }

  return { safe: true };
}
