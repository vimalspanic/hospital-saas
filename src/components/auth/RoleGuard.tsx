"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { isAuthorized, type AuthRole } from "@/lib/auth";

interface RoleGuardProps {
  role: AuthRole;
  children: React.ReactNode;
}

export function RoleGuard({ role, children }: RoleGuardProps) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isAuthorized(role)) {
      router.replace(role === "mro" ? "/mro/login" : "/doctor/login");
      return;
    }

    setReady(true);
  }, [role, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-600">
        Checking access...
      </div>
    );
  }

  return <>{children}</>;
}
