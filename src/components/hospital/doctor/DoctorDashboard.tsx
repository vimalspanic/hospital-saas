"use client";

import { LoaderCircle, LogOut, Mic, MicOff, Square } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { clearSession } from "@/lib/auth";

interface DoctorDashboardProps {
  initialData: {
    doctorProfile: { id: string; name: string; cabin: string };
    activePatient: {
      token: number;
      name: string;
      slot: string;
      historyAlert: string;
    };
    queue: {
      nowServing: { token: number; cabin: string; doctor: string };
      upNext: Array<{ token: number; patientInitials: string }>;
    };
    diagnosis: string;
    prescription: string;
    lastUpdated: string;
  };
}

export function DoctorDashboard({ initialData }: DoctorDashboardProps) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [isBusy, setIsBusy] = useState(false);
  const [activeSpeechTarget, setActiveSpeechTarget] = useState<
    "diagnosis" | "prescription" | null
  >(null);
  const [speechState, setSpeechState] = useState<
    "idle" | "buffering" | "listening"
  >("idle");

  const { isListening, isSupported, start, stop } = useSpeechRecognition({
    onTranscript: (text) => {
      if (!activeSpeechTarget) {
        return;
      }

      setSpeechState("listening");
      setData((current) => ({
        ...current,
        [activeSpeechTarget]: text,
      }));
    },
    lang: "en-IN",
  });

  useEffect(() => {
    if (isListening) {
      setSpeechState("listening");
    }
  }, [isListening]);

  useEffect(() => {
    if (speechState !== "buffering") {
      return;
    }

    const timer = window.setTimeout(() => {
      setSpeechState((current) =>
        current === "buffering" ? "listening" : current,
      );
    }, 700);

    return () => window.clearTimeout(timer);
  }, [speechState]);

  useEffect(() => {
    const loadData = async () => {
      const response = await fetch("/api/doctor");
      if (response.ok) {
        const payload = await response.json();
        setData(payload);
      }
    };

    loadData();
  }, []);

  const handleAdvance = async () => {
    setIsBusy(true);
    const response = await fetch("/api/doctor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "advance" }),
    });

    if (response.ok) {
      const payload = await response.json();
      setData(payload);
    }

    setIsBusy(false);
  };

  const savePrescription = async () => {
    setIsBusy(true);
    const response = await fetch("/api/doctor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "prescribe",
        payload: {
          doctorId: data.doctorProfile.id,
          patientToken: data.activePatient.token,
          diagnosis: data.diagnosis,
          prescription: data.prescription,
        },
      }),
    });

    if (response.ok) {
      const payload = await response.json();
      setData(payload);
    }

    setIsBusy(false);
  };

  const handleVoiceInput = (target: "diagnosis" | "prescription") => {
    if (!isSupported) {
      setSpeechState("idle");
      return;
    }

    if (activeSpeechTarget === target && isListening) {
      setActiveSpeechTarget(null);
      setSpeechState("idle");
      stop();
      return;
    }

    setActiveSpeechTarget(target);
    setSpeechState("buffering");
    start();
  };

  const handleCancelVoiceInput = () => {
    if (activeSpeechTarget) {
      setData((current) => ({
        ...current,
        [activeSpeechTarget]: "",
      }));
    }

    setActiveSpeechTarget(null);
    setSpeechState("idle");
    stop();
  };

  const handleLogout = () => {
    clearSession();
    router.push("/doctor/login");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.14),_transparent_35%),linear-gradient(135deg,_#f8fafc_0%,_#eff6ff_100%)] p-6 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="rounded-3xl border border-zinc-200 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-2 inline-flex rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                Doctor dashboard
              </p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {data.doctorProfile.name}
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Cabin {data.doctorProfile.cabin} • Queue status updated{" "}
                {new Date(data.lastUpdated).toLocaleTimeString()}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleAdvance}
                disabled={isBusy}
                className="rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                {isBusy ? "Working..." : "Call next patient"}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-2xl border border-zinc-200 px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                <LogOut className="size-4" />
                Log out
              </button>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Current patient</h2>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                Token {data.activePatient.token}
              </span>
            </div>
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Patient
                </p>
                <p className="text-lg font-semibold">
                  {data.activePatient.name}
                </p>
              </div>
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Scheduled slot
                </p>
                <p className="text-lg font-semibold">
                  {data.activePatient.slot}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
                {data.activePatient.historyAlert}
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="text-xl font-semibold">Up next</h2>
            <ul className="mt-5 space-y-3">
              {data.queue.upNext.slice(0, 4).map((item) => (
                <li
                  key={item.token}
                  className="flex items-center justify-between rounded-2xl bg-zinc-50 px-4 py-3 dark:bg-zinc-900"
                >
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">
                    {item.patientInitials}
                  </span>
                  <span className="text-sm font-semibold">
                    Token {item.token}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="text-xl font-semibold">Clinical notes</h2>
          <div className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Diagnosis
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleVoiceInput("diagnosis")}
                    className={`rounded-full p-2 transition ${activeSpeechTarget === "diagnosis" && (speechState === "buffering" || speechState === "listening") ? "bg-emerald-600 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300"}`}
                    title={
                      isSupported
                        ? "Use speech to text"
                        : "Speech input not supported"
                    }
                  >
                    {speechState === "buffering" &&
                    activeSpeechTarget === "diagnosis" ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : activeSpeechTarget === "diagnosis" &&
                      speechState === "listening" ? (
                      <MicOff className="size-4" />
                    ) : (
                      <Mic className="size-4" />
                    )}
                  </button>
                  {activeSpeechTarget === "diagnosis" &&
                  speechState !== "idle" ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {speechState === "buffering"
                          ? "Buffering..."
                          : "Listening..."}
                      </span>
                      <button
                        type="button"
                        onClick={handleCancelVoiceInput}
                        className="rounded-full border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              <textarea
                value={data.diagnosis}
                onChange={(event) =>
                  setData((current) => ({
                    ...current,
                    diagnosis: event.target.value,
                  }))
                }
                className="min-h-32 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none ring-0 dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Prescription
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleVoiceInput("prescription")}
                    className={`rounded-full p-2 transition ${activeSpeechTarget === "prescription" && (speechState === "buffering" || speechState === "listening") ? "bg-emerald-600 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300"}`}
                    title={
                      isSupported
                        ? "Use speech to text"
                        : "Speech input not supported"
                    }
                  >
                    {speechState === "buffering" &&
                    activeSpeechTarget === "prescription" ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : activeSpeechTarget === "prescription" &&
                      speechState === "listening" ? (
                      <MicOff className="size-4" />
                    ) : (
                      <Mic className="size-4" />
                    )}
                  </button>
                  {activeSpeechTarget === "prescription" &&
                  speechState !== "idle" ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {speechState === "buffering"
                          ? "Buffering..."
                          : "Listening..."}
                      </span>
                      <button
                        type="button"
                        onClick={handleCancelVoiceInput}
                        className="rounded-full border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              <textarea
                value={data.prescription}
                onChange={(event) =>
                  setData((current) => ({
                    ...current,
                    prescription: event.target.value,
                  }))
                }
                className="min-h-32 w-full rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none ring-0 dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={savePrescription}
              disabled={isBusy}
              className="rounded-2xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              Save prescription
            </button>
            <div className="rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              Backend sync is handled through the local API route.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
