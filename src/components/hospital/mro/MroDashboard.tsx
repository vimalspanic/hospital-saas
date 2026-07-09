"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { issueToken } from "@/lib/api";
import type { ScheduledArrival, IssuedTokenSummary } from "@/types/hospital";

import { ArrivalsTable } from "./ArrivalsTable";
import { IssuedTokensSummary } from "./IssuedTokensSummary";
import { MroTopBar } from "./MroTopBar";

export function MroDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [arrivals, setArrivals] = useState<ScheduledArrival[]>([]);
  const [summaries, setSummaries] = useState<IssuedTokenSummary[]>([]);
  const [issuingId, setIssuingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const arrivalsRes = await fetch("/api/arrivals");
        if (arrivalsRes.ok) {
          const arrivalsData = await arrivalsRes.json();
          setArrivals(arrivalsData || []);
        }

        const summaryRes = await fetch("/api/mro-summary");
        if (summaryRes.ok) {
          const summariesData = await summaryRes.json();
          setSummaries(summariesData || []);
        }
      } catch (err) {
        console.error("Failed to load MRO summary or arrivals", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredArrivals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return arrivals;
    }

    return arrivals.filter((arrival) => {
      return (
        arrival.patientName.toLowerCase().includes(query) ||
        arrival.assignedDoctor.toLowerCase().includes(query)
      );
    });
  }, [arrivals, searchQuery]);

  const handleIssueToken = async (arrival: ScheduledArrival) => {
    setIssuingId(arrival.id);

    try {
      const response = await issueToken(arrival.id);
      if (!response.ok) {
        throw new Error("Token issuance failed");
      }

      setArrivals((current) =>
        current.filter((item) => item.id !== arrival.id),
      );

      const summaryRes = await fetch("/api/mro-summary");
      if (summaryRes.ok) {
        const summariesData = await summaryRes.json();
        setSummaries(summariesData || []);
      }
    } catch (error) {
      console.error("Unable to issue token", error);
    } finally {
      setIssuingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-teal-600">
              MRO workspace
            </p>
            <h1 className="text-3xl font-semibold">MRO Desk Dashboard</h1>
          </div>
          <Button
            onClick={() => window.location.assign("/")}
            variant="outline"
            className="border-slate-200 text-slate-700"
          >
            Back to home
          </Button>
        </div>

        <MroTopBar
          currentDate="07 July 2026"
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <ArrivalsTable
          arrivals={filteredArrivals}
          issuingId={issuingId}
          onIssueToken={handleIssueToken}
        />
        <IssuedTokensSummary summaries={summaries} />
      </div>
    </div>
  );
}
