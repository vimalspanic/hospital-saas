import type {
  ActivePatient,
  DoctorProfile,
  PrescriptionPayload,
  TvQueueState,
} from "@/types/hospital";

import {
  ACTIVE_PATIENT,
  DEFAULT_DIAGNOSIS,
  DEFAULT_PRESCRIPTION,
  DOCTOR_PROFILE,
  INITIAL_TV_STATE,
} from "@/lib/mock-data";

export interface DoctorDashboardData {
  doctorProfile: DoctorProfile;
  activePatient: ActivePatient;
  queue: TvQueueState;
  diagnosis: string;
  prescription: string;
  lastUpdated: string;
}

const queuePatientMap: Array<{ token: number; name: string; slot: string }> = [
  { token: 6, name: "Rahul Mishra", slot: "12:00 PM" },
  { token: 7, name: "Suresh Kumar", slot: "12:15 PM" },
  { token: 8, name: "Priya Sharma", slot: "12:30 PM" },
  { token: 9, name: "Vikram Rao", slot: "12:45 PM" },
];

const initialDashboardState: DoctorDashboardData = {
  doctorProfile: DOCTOR_PROFILE,
  activePatient: ACTIVE_PATIENT,
  queue: INITIAL_TV_STATE,
  diagnosis: DEFAULT_DIAGNOSIS,
  prescription: DEFAULT_PRESCRIPTION,
  lastUpdated: new Date().toISOString(),
};

let dashboardState: DoctorDashboardData = structuredClone(
  initialDashboardState,
);

export function getDoctorDashboardData(): DoctorDashboardData {
  return JSON.parse(JSON.stringify(dashboardState));
}

export function advanceDoctorQueue(): DoctorDashboardData {
  const nextPatient = queuePatientMap.shift();
  const currentQueue = dashboardState.queue;

  if (nextPatient) {
    const newServing = {
      token: nextPatient.token,
      cabin: dashboardState.doctorProfile.cabin,
      doctor: dashboardState.doctorProfile.name.toUpperCase(),
    };

    dashboardState = {
      ...dashboardState,
      activePatient: {
        token: nextPatient.token,
        name: nextPatient.name,
        slot: nextPatient.slot,
        historyAlert:
          "Patient has a documented follow-up note from the previous visit.",
      },
      queue: {
        nowServing: newServing,
        upNext: currentQueue.upNext.slice(1),
      },
      lastUpdated: new Date().toISOString(),
    };
  }

  return getDoctorDashboardData();
}

export function saveDoctorPrescription(
  payload: PrescriptionPayload,
): DoctorDashboardData {
  dashboardState = {
    ...dashboardState,
    diagnosis: payload.diagnosis || dashboardState.diagnosis,
    prescription: payload.prescription || dashboardState.prescription,
    lastUpdated: new Date().toISOString(),
  };

  return getDoctorDashboardData();
}
