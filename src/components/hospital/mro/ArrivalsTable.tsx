"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ScheduledArrival } from "@/types/hospital";

import { ArrivalRow } from "./ArrivalRow";

interface ArrivalsTableProps {
  arrivals: ScheduledArrival[];
  issuingId: string | null;
  onIssueToken: (arrival: ScheduledArrival) => void;
}

export function ArrivalsTable({
  arrivals,
  issuingId,
  onIssueToken,
}: ArrivalsTableProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-4 py-4 md:px-6">
        <h2 className="text-xl font-bold text-slate-900">
          TODAY&apos;S SCHEDULED ARRIVALS
        </h2>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 hover:bg-slate-50">
              <TableHead scope="col" className="min-w-[140px] text-slate-700">
                Patient Name
              </TableHead>
              <TableHead scope="col" className="min-w-[120px] text-slate-700">
                Scheduled Slot
              </TableHead>
              <TableHead scope="col" className="min-w-[160px] text-slate-700">
                Assigned Doctor
              </TableHead>
              <TableHead scope="col" className="min-w-[140px] text-slate-700">
                Payment Status
              </TableHead>
              <TableHead scope="col" className="min-w-[140px] text-slate-700">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {arrivals.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-slate-500">
                  No scheduled arrivals match your search.
                </TableCell>
              </TableRow>
            ) : (
              arrivals.map((arrival) => (
                <ArrivalRow
                  key={arrival.id}
                  arrival={arrival}
                  isIssuing={issuingId === arrival.id}
                  onIssueToken={onIssueToken}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

export function PaymentBadge() {
  return (
    <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
      PAID via Cloud
    </Badge>
  );
}

export function IssueTokenButton({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      className="h-11 min-w-[130px] bg-teal-600 text-base font-semibold hover:bg-teal-700"
    >
      [ISSUE TOKEN]
    </Button>
  );
}
