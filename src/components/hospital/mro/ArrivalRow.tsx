"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import type { ScheduledArrival } from "@/types/hospital";

import { IssueTokenButton, PaymentBadge } from "./ArrivalsTable";

interface ArrivalRowProps {
  arrival: ScheduledArrival;
  isIssuing: boolean;
  onIssueToken: (arrival: ScheduledArrival) => void;
}

export function ArrivalRow({
  arrival,
  isIssuing,
  onIssueToken,
}: ArrivalRowProps) {
  return (
    <TableRow className="hover:bg-slate-50/80">
      <TableCell className="text-base font-medium text-slate-900">
        {arrival.patientName}
      </TableCell>
      <TableCell className="text-base text-slate-700">
        {arrival.scheduledSlot}
      </TableCell>
      <TableCell className="text-base text-slate-700">
        {arrival.assignedDoctor}
      </TableCell>
      <TableCell>
        <PaymentBadge />
      </TableCell>
      <TableCell>
        <IssueTokenButton
          onClick={() => onIssueToken(arrival)}
          disabled={isIssuing}
        />
      </TableCell>
    </TableRow>
  );
}
