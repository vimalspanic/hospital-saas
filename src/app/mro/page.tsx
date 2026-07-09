import { RoleGuard } from "@/components/auth/RoleGuard";
import { MroDashboard } from "@/components/hospital/mro/MroDashboard";

export default function MroPage() {
  return (
    <RoleGuard role="mro">
      <MroDashboard />
    </RoleGuard>
  );
}
