import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { IssuedTokenSummary } from "@/types/hospital";

interface IssuedTokensSummaryProps {
  summaries: IssuedTokenSummary[];
}

export function IssuedTokensSummary({ summaries }: IssuedTokensSummaryProps) {
  const totalWaiting = summaries.reduce((sum, s) => sum + s.waitingCount, 0);

  return (
    <footer className="rounded-xl border border-teal-200 bg-teal-50/50 shadow-sm">
      <Card className="border-0 bg-transparent shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-bold text-slate-900">
            LIVE ISSUED TOKENS SUMMARY
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {summaries.map((summary) => (
            <div
              key={summary.doctorName}
              className="flex flex-col gap-1 rounded-lg border border-teal-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-base font-semibold text-slate-900">
                {summary.doctorName}
              </p>
              <p className="text-base text-slate-700">
                Active Token{" "}
                <span className="font-bold text-emerald-600">
                  [{String(summary.activeToken).padStart(2, "0")}]
                </span>{" "}
                | Total Verified Waiting:{" "}
                <span className="font-bold text-teal-700">
                  {summary.waitingCount} Patient
                  {summary.waitingCount !== 1 ? "s" : ""}
                </span>
              </p>
            </div>
          ))}
          <p className="text-sm text-slate-600">
            Total verified waiting across all doctors: {totalWaiting} patients
          </p>
        </CardContent>
      </Card>
    </footer>
  );
}
