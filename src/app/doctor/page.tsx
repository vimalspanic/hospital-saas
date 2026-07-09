import { RoleGuard } from "@/components/auth/RoleGuard";
import { DoctorDashboard } from "@/components/hospital/doctor/DoctorDashboard";
import { getDoctorDashboardData } from "@/lib/doctor-store";

export default function DoctorPage() {
  return (
    <RoleGuard role="doctor">
      <DoctorDashboard initialData={getDoctorDashboardData()} />
    </RoleGuard>
  );
}
