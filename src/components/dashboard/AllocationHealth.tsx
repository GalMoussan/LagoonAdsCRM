import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, AlertTriangle } from "lucide-react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function isStale(date: Date | null): boolean {
  if (!date) return true;
  const now = new Date();
  const diffHours =
    (now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60);
  return diffHours > 24;
}

export async function AllocationHealth() {
  // Query Allocation where status in (Live, Testing)
  const allocations = await prisma.allocation.findMany({
    where: {
      status: {
        in: ["Live", "Testing"],
      },
    },
    select: {
      id: true,
      status: true,
      revenueMTD: true,
      revsharePercent: true,
      statsLastUpdatedAt: true,
    },
  });

  // Count Live vs Testing
  const liveCount = allocations.filter((a) => a.status === "Live").length;
  const testingCount = allocations.filter((a) => a.status === "Testing").length;

  // Sum revenueMTD for total revenue
  const totalRevenue = allocations.reduce(
    (sum, a) => sum + (a.revenueMTD ?? 0),
    0
  );

  // Calculate average revsharePercent (only for those with a value)
  const allocationsWithRevshare = allocations.filter(
    (a) => a.revsharePercent !== null
  );
  const avgRevshare =
    allocationsWithRevshare.length > 0
      ? allocationsWithRevshare.reduce(
          (sum, a) => sum + (a.revsharePercent ?? 0),
          0
        ) / allocationsWithRevshare.length
      : 0;

  // Count stale allocations (statsLastUpdatedAt > 24h ago or null)
  const staleCount = allocations.filter((a) =>
    isStale(a.statsLastUpdatedAt)
  ).length;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">
            Allocation Health
          </CardTitle>
          {staleCount > 0 && (
            <Badge variant="warning" className="gap-1">
              <AlertTriangle className="h-3 w-3" />
              {staleCount} stale
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total Revenue */}
        <div>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(totalRevenue)}
          </p>
          <p className="text-sm text-foreground-muted">Revenue MTD</p>
        </div>

        {/* Status Counts */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-2xl font-semibold text-green-400">{liveCount}</p>
            <p className="text-xs text-foreground-muted">Live</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-semibold text-yellow-400">
              {testingCount}
            </p>
            <p className="text-xs text-foreground-muted">Testing</p>
          </div>
        </div>

        {/* Average Revshare */}
        <div className="pt-2 border-t border-border">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground-muted">Avg Revshare</span>
            <span className="font-medium text-foreground">
              {formatPercent(avgRevshare)}
            </span>
          </div>
        </div>

        {/* Stale Stats Warning */}
        {staleCount > 0 && (
          <div className="flex items-start gap-2 p-2 rounded-md bg-yellow-500/10">
            <AlertTriangle className="h-4 w-4 text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-400">
              {staleCount} allocation{staleCount !== 1 ? "s" : ""} with stats
              older than 24 hours
            </p>
          </div>
        )}

        {/* Link to Allocations */}
        <Link
          href="/allocations"
          className="inline-flex items-center gap-1 text-sm text-brand hover:underline"
        >
          View all allocations
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export default AllocationHealth;
