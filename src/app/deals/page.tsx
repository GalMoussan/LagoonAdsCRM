import Link from "next/link";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Plus, Search } from "lucide-react";
import type { OpportunityStatus, OpportunityType } from "@/generated/prisma/enums";

interface DealsPageProps {
  searchParams: Promise<{
    status?: string;
    type?: string;
    search?: string;
  }>;
}

const statusOptions = [
  { value: "", label: "All Statuses" },
  { value: "Lead", label: "Lead" },
  { value: "Negotiation", label: "Negotiation" },
  { value: "Active", label: "Active" },
  { value: "Paused", label: "Paused" },
  { value: "Closed", label: "Closed" },
];

const typeOptions = [
  { value: "", label: "All Types" },
  { value: "AffiliateOffer", label: "Affiliate Offer" },
  { value: "IO", label: "IO" },
  { value: "ServiceDeal", label: "Service Deal" },
  { value: "Partnership", label: "Partnership" },
  { value: "OneTime", label: "One Time" },
];

function getStatusBadgeVariant(
  status: OpportunityStatus
): "default" | "secondary" | "success" | "warning" | "destructive" {
  switch (status) {
    case "Active":
      return "success";
    case "Negotiation":
      return "warning";
    case "Paused":
      return "secondary";
    case "Closed":
      return "destructive";
    default:
      return "default";
  }
}

function getTypeBadgeVariant(
  type: OpportunityType
): "default" | "secondary" | "outline" {
  switch (type) {
    case "AffiliateOffer":
      return "default";
    case "IO":
      return "secondary";
    default:
      return "outline";
  }
}

export default async function DealsPage({ searchParams }: DealsPageProps) {
  const params = await searchParams;
  const statusFilter = params.status as OpportunityStatus | undefined;
  const typeFilter = params.type as OpportunityType | undefined;
  const searchQuery = params.search;

  const opportunities = await prisma.opportunity.findMany({
    where: {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(typeFilter ? { type: typeFilter } : {}),
      ...(searchQuery
        ? {
            name: {
              contains: searchQuery,
            },
          }
        : {}),
    },
    include: {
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
          <h1 className="text-2xl font-bold text-foreground">Deals</h1>
          <p className="text-foreground-muted">
            Manage opportunities and partnerships
          </p>
        </div>
        <Link href="/deals/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Deal
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <form className="flex flex-wrap gap-4 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" />
            <Input
              name="search"
              placeholder="Search deals..."
              defaultValue={searchQuery}
              className="pl-9"
            />
          </div>
          <Select
            name="status"
            options={statusOptions}
            defaultValue={statusFilter || ""}
            className="w-40"
          />
          <Select
            name="type"
            options={typeOptions}
            defaultValue={typeFilter || ""}
            className="w-40"
          />
          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
      </div>

      {/* Deals Table */}
      <div className="rounded-lg border border-border bg-background-tertiary overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full">
            <thead className="sticky top-0 z-10 bg-background-secondary">
              <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Name
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Type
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
                Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {opportunities.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-foreground-muted"
                >
                  No deals found. Create your first deal to get started.
                </td>
              </tr>
            ) : (
              opportunities.map((opportunity) => (
                <tr
                  key={opportunity.id}
                  className="hover:bg-background-secondary transition-colors"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/deals/${opportunity.id}`}
                      className="font-medium text-foreground hover:text-brand"
                    >
                      {opportunity.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getTypeBadgeVariant(opportunity.type)}>
                      {opportunity.type}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={getStatusBadgeVariant(opportunity.status)}>
                      {opportunity.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-muted">
                    {opportunity.advertiserEntity ? (
                      <Link
                        href={`/partners/${opportunity.advertiserEntity.id}`}
                        className="hover:text-brand"
                      >
                        {opportunity.advertiserEntity.displayName}
                      </Link>
                    ) : (
                      <span className="text-foreground-muted">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-muted">
                    {opportunity.publisherEntity ? (
                      <Link
                        href={`/partners/${opportunity.publisherEntity.id}`}
                        className="hover:text-brand"
                      >
                        {opportunity.publisherEntity.displayName}
                      </Link>
                    ) : (
                      <span className="text-foreground-muted">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground-muted">
                    {new Date(opportunity.updatedAt).toLocaleDateString()}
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
