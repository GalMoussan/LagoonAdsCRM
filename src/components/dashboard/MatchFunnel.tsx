import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import type { MatchStatus } from "@/generated/prisma/client";

function formatPercent(value: number): string {
  if (isNaN(value) || !isFinite(value)) return "0%";
  return `${(value * 100).toFixed(1)}%`;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "short",
  }).format(new Date(date));
}

const statusColors: Record<MatchStatus, string> = {
  Suggested: "bg-gray-500",
  Reviewed: "bg-blue-500",
  Accepted: "bg-green-500",
  Rejected: "bg-red-500",
};

export async function MatchFunnel() {
  // Query MatchSuggestion grouped by status
  const matchSuggestions = await prisma.matchSuggestion.findMany({
    select: {
      id: true,
      status: true,
      createdAt: true,
      sourceEntity: {
        select: {
          id: true,
          displayName: true,
        },
      },
      targetEntity: {
        select: {
          id: true,
          displayName: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Count by status
  const statusCounts: Record<MatchStatus, number> = {
    Suggested: 0,
    Reviewed: 0,
    Accepted: 0,
    Rejected: 0,
  };

  matchSuggestions.forEach((match) => {
    statusCounts[match.status]++;
  });

  const total = matchSuggestions.length;
  const accepted = statusCounts.Accepted;

  // Calculate conversion rate (Accepted / total)
  const conversionRate = total > 0 ? accepted / total : 0;

  // Get recent accepted matches
  const recentAccepted = matchSuggestions
    .filter((m) => m.status === "Accepted")
    .slice(0, 3);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">Match Funnel</CardTitle>
          <Badge variant="default">{total} total</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Conversion Rate */}
        <div>
          <p className="text-3xl font-bold text-foreground">
            {formatPercent(conversionRate)}
          </p>
          <p className="text-sm text-foreground-muted">Conversion rate</p>
        </div>

        {/* Status Funnel */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-foreground-muted uppercase tracking-wider">
            By Status
          </p>
          <div className="space-y-2">
            {(
              ["Suggested", "Reviewed", "Accepted", "Rejected"] as MatchStatus[]
            ).map((status) => {
              const count = statusCounts[status];
              const percentage = total > 0 ? (count / total) * 100 : 0;
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <Link
                      href={`/match-suggestions?status=${status}`}
                      className="text-foreground hover:text-brand transition-colors"
                    >
                      {status}
                    </Link>
                    <span className="text-foreground-muted">{count}</span>
                  </div>
                  <div className="h-1.5 bg-background-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full ${statusColors[status]} rounded-full transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Accepted */}
        {recentAccepted.length > 0 && (
          <div className="pt-2 border-t border-border space-y-2">
            <p className="text-xs font-medium text-foreground-muted uppercase tracking-wider">
              Recent Accepted
            </p>
            <ul className="space-y-1.5">
              {recentAccepted.map((match) => (
                <li key={match.id} className="text-sm">
                  <Link
                    href={`/match-suggestions/${match.id}`}
                    className="text-foreground hover:text-brand transition-colors"
                  >
                    {match.sourceEntity.displayName} &rarr;{" "}
                    {match.targetEntity.displayName}
                  </Link>
                  <span className="text-xs text-foreground-muted ml-2">
                    {formatDate(match.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Link to Match Suggestions */}
        <Link
          href="/match-suggestions"
          className="inline-flex items-center gap-1 text-sm text-brand hover:underline"
        >
          View all matches
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export default MatchFunnel;
