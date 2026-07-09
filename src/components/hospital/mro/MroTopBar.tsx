"use client";

import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { STATION_NAME } from "@/lib/mock-data";

interface MroTopBarProps {
  currentDate: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function MroTopBar({
  currentDate,
  searchQuery,
  onSearchChange,
}: MroTopBarProps) {
  return (
    <header className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-teal-600">
            MRO Desk Dashboard
          </p>
          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Station: {STATION_NAME}
          </h1>
          <p className="mt-1 text-base text-slate-600">Date: {currentDate}</p>
        </div>
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute top-1/2 left-3 size-5 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            placeholder="Search Patient Name/ID..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-12 border-slate-200 bg-slate-50 pl-10 text-base"
            aria-label="Search patients"
          />
        </div>
      </div>
    </header>
  );
}
