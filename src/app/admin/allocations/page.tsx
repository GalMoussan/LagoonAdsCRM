import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AllocationStatus } from "@/generated/prisma/client";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

const statusColors: Record<AllocationStatus, string> = {
  New: "bg-gray-500",
  Testing: "bg-yellow-500",
  Live: "bg-green-500",
  Paused: "bg-orange-500",
  Closed: "bg-red-500",
};

export default async function AdminAllocationsPage() {
  const allocations = await prisma.allocation.findMany({
    select: {
      id: true,
      status: true,
      revenueMTD: true,
      revsharePercent: true,
    },
  });

  // Count by status
  const statusCounts: Record<AllocationStatus, number> = {
    New: 0,
    Testing: 0,
    Live: 0,
    Paused: 0,
    Closed: 0,
  };

  allocations.forEach((allocation) => {
    statusCounts[allocation.status]++;
  });

  // Total revenueMTD
  const totalRevenueMTD = allocations.reduce(
    (sum, a) => sum + (a.revenueMTD ?? 0),
    0
  );

  // Calculate total by status
  const revenueByStatus: Record<AllocationStatus, number> = {
    New: 0,
    Testing: 0,
    Live: 0,
    Paused: 0,
    Closed: 0,
  };

  allocations.forEach((allocation) => {
    revenueByStatus[allocation.status] += allocation.revenueMTD ?? 0;
  });

  const total = allocations.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-2 text-sm text-foreground-muted">
        <Link href="/admin" className="hover:text-brand">
          Admin
        </Link>
        <span>/</span>
        <span className="text-foreground">Allocations</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-foreground">Allocation Stats</h1>
        <p className="text-foreground-muted">
          Read-only allocation statistics ({total} total allocations)
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Total Allocations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Total Revenue MTD
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {formatCurrency(totalRevenueMTD)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Live Allocations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-400">
              {statusCounts.Live}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Status Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Count by Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(
              ["New", "Testing", "Live", "Paused", "Closed"] as AllocationStatus[]
            ).map((status) => {
              const count = statusCounts[status];
              const percentage = total > 0 ? (count / total) * 100 : 0;
              const revenue = revenueByStatus[status];
              return (
                <div key={status} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-3 w-3 rounded-full ${statusColors[status]}`}
                      />
                      <span className="font-medium text-foreground">
                        {status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-foreground-muted">
                        {formatCurrency(revenue)}
                      </span>
                      <span className="w-12 text-right font-medium text-foreground">
                        {count}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-background-secondary rounded-full overflow-hidden">
                    <div
                      className={`h-full ${statusColors[status]} rounded-full transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Revenue by Status */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue MTD by Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                    Status
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                    Count
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                    Revenue MTD
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    "New",
                    "Testing",
                    "Live",
                    "Paused",
                    "Closed",
                  ] as AllocationStatus[]
                ).map((status) => {
                  const count = statusCounts[status];
                  const revenue = revenueByStatus[status];
                  const revenuePercentage =
                    totalRevenueMTD > 0
                      ? (revenue / totalRevenueMTD) * 100
                      : 0;
                  return (
                    <tr
                      key={status}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-3 w-3 rounded-full ${statusColors[status]}`}
                          />
                          <span className="font-medium text-foreground">
                            {status}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right text-foreground-muted">
                        {count}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-foreground">
                        {formatCurrency(revenue)}
                      </td>
                      <td className="py-3 px-4 text-right text-foreground-muted">
                        {revenuePercentage.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-background-secondary">
                  <td className="py-3 px-4 font-semibold text-foreground">
                    Total
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-foreground">
                    {total}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-foreground">
                    {formatCurrency(totalRevenueMTD)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-foreground">
                    100%
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
