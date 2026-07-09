"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEMO_ACCOUNTS, storeSession, type AuthRole } from "@/lib/auth";

interface RoleLoginFormProps {
  role: AuthRole;
}

export function RoleLoginForm({ role }: RoleLoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const account = DEMO_ACCOUNTS[role];

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (
      username.trim().toLowerCase() !== account.username ||
      password !== account.password
    ) {
      setError("Invalid credentials. Try the demo credentials shown below.");
      return;
    }

    storeSession(role, username.trim());
    router.push(role === "mro" ? "/mro" : "/doctor");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(15,118,110,0.12),_transparent_30%),linear-gradient(135deg,_#f8fafc_0%,_#eef2ff_100%)] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="mb-6">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-600">
            {role === "mro" ? "MRO portal" : "Doctor portal"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-900">
            Sign in to continue
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Use the demo credentials for a quick MVP experience.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Username
            </label>
            <Input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder={account.username}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Password
            </label>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••"
            />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button
            type="submit"
            className="w-full bg-zinc-900 text-white hover:bg-zinc-700"
          >
            Sign in
          </Button>
        </form>

        <div className="mt-6 rounded-2xl bg-zinc-50 p-4 text-sm text-zinc-600">
          <p className="font-medium text-zinc-900">Demo credentials</p>
          <p className="mt-1">Username: {account.username}</p>
          <p>Password: {account.password}</p>
        </div>
      </div>
    </div>
  );
}
