export type AuthRole = "mro" | "doctor";

interface DemoAccount {
  username: string;
  password: string;
  label: string;
}

export const DEMO_ACCOUNTS: Record<AuthRole, DemoAccount> = {
  mro: {
    username: "mro",
    password: "mro123",
    label: "MRO Operator",
  },
  doctor: {
    username: "doctor",
    password: "doctor123",
    label: "Doctor",
  },
};

export function validateDemoCredentials(
  role: AuthRole,
  username: string,
  password: string,
) {
  const account = DEMO_ACCOUNTS[role];
  return (
    username.trim().toLowerCase() === account.username &&
    password === account.password
  );
}

export function storeSession(role: AuthRole, username: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem("hospital-role", role);
  window.localStorage.setItem("hospital-username", username);
}

export function getStoredSession() {
  if (typeof window === "undefined") {
    return null;
  }

  const role = window.localStorage.getItem("hospital-role") as AuthRole | null;
  const username = window.localStorage.getItem("hospital-username");

  if (!role || !username) {
    return null;
  }

  return { role, username };
}

export function isAuthorized(role: AuthRole) {
  const session = getStoredSession();
  return session?.role === role;
}

export function clearSession() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem("hospital-role");
  window.localStorage.removeItem("hospital-username");
}
