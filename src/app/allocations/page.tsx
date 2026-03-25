import Link from "next/link";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Plus } from "lucide-react";
import type { AllocationStatus } from "@/generated/prisma/enums";

interface AllocationsPageProps {
  searchParams: Promise<{
    status?: string;
  }>;
}

const statusOptions = [
  { value: "", label: "All Statuses" },
  { value: "New", label: "New" },
  { value: "Testing", label: "Testing" },
  { value: "Live", label: "Live" },
  { value: "Paused", label: "Paused" },
  { value: "Closed", label: "Closed" },
];

function getStatusBadgeVariant(
  status: AllocationStatus
): "default" | "secondary" | "success" | "warning" | "destructive" {
  switch (status) {
    case "Live":
      return "success";
    case "Testing":
      return "warning";
    case "Paused":
      return "secondary";
    case "Closed":
      return "destructive";
    default:
      return "default";
  }
}

export default async function AllocationsPage({
  searchParams,
}: AllocationsPageProps) {
  const params = await searchParams;
  const statusFilter = params.status as AllocationStatus | undefined;

  const allocations = await prisma.allocation.findMany({
    where: {
      ...(statusFilter ? { status: statusFilter } : {}),
    },
    include: {
      opportunity: {
        select: { id: true, name: true },
      },
      advertiserEntity: {
        select: { id: true, displayName: true },
      },
      publisherEntity: {
        select: { id: true, displayName: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Allocations</h1>
          <p className="text-foreground-muted">
            Manage traffic allocations and execution feeds
          </p>
        </div>
        <Link href="/allocations/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Allocation
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <form className="flex gap-4">
          <Select
            name="status"
            options={statusOptions}
            defaultValue={statusFilter || ""}
            className="w-40"
          />
          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
      </div>

      {/* Allocations Table */}
      <div className="rounded-lg border border-border bg-background-tertiary overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full">
            <thead className="sticky top-0 z-10 bg-background-secondary">
              <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Feed ID
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Status
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Advertiser
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Publisher
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Deal
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Revenue Today
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Revenue MTD
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {allocations.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-foreground-muted"
                >
                  No allocations found. Create your first allocation to get
                  started.
                </td>
              </tr>
            ) : (
              allocations.map((allocation) => (
                <tr
                  key={allocation.id}
                  className="hover:bg-background-secondary transition-colors"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/allocations/${allocation.id}`}
                      className="font-medium text-foreground hover:text-brand"
                    >
                      {allocation.feedId || (
                        <span className="text-foreground-muted italic">
                          No Feed ID
                        </span>
                      )}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getStatusBadgeVariant(allocation.status)}>
                      {allocation.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <Link
                      href={`/partners/${allocation.advertiserEntity.id}`}
                      className="text-foreground hover:text-brand"
                    >
                      {allocation.advertiserEntity.displayName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <Link
                      href={`/partners/${allocation.publisherEntity.id}`}
                      className="text-foreground hover:text-brand"
                    >
                      {allocation.publisherEntity.displayName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <Link
                      href={`/deals/${allocation.opportunity.id}`}
                      className="text-foreground hover:text-brand"
                    >
                      {allocation.opportunity.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-muted">
                    {allocation.revenueToday !== null
                      ? `$${allocation.revenueToday.toLocaleString()}`
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-muted">
                    {allocation.revenueMTD !== null
                      ? `$${allocation.revenueMTD.toLocaleString()}`
                      : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
