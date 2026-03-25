import { notFound } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Edit, Plus, ExternalLink } from "lucide-react";
import type {
  OpportunityStatus,
  OpportunityType,
  AllocationStatus,
} from "@/generated/prisma/enums";
import { TermsSection } from "./terms-section";

interface DealDetailPageProps {
  params: Promise<{ id: string }>;
}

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

function getAllocationStatusVariant(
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

export default async function DealDetailPage({ params }: DealDetailPageProps) {
  const { id } = await params;

  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: {
      advertiserEntity: {
        select: { id: true, displayName: true },
      },
      publisherEntity: {
        select: { id: true, displayName: true },
      },
      terms: {
        orderBy: { createdAt: "asc" },
      },
      allocations: {
        include: {
          advertiserEntity: {
            select: { id: true, displayName: true },
          },
          publisherEntity: {
            select: { id: true, displayName: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!opportunity) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/deals">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">
                {opportunity.name}
              </h1>
              <Badge variant={getTypeBadgeVariant(opportunity.type)}>
                {opportunity.type}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant={getStatusBadgeVariant(opportunity.status)}>
                {opportunity.status}
              </Badge>
              <Badge variant="outline">{opportunity.agreementStatus}</Badge>
              <Badge variant="outline">{opportunity.activityStatus}</Badge>
              <Badge variant="outline">{opportunity.financialStatus}</Badge>
            </div>
          </div>
        </div>
        <Link href={`/deals/${id}/edit`}>
          <Button variant="outline">
            <Edit className="h-4 w-4" />
            Edit Deal
          </Button>
        </Link>
      </div>

      {/* Parties Section */}
      <Card>
        <CardHeader>
          <CardTitle>Parties</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-foreground-muted">
                Advertiser
              </p>
              {opportunity.advertiserEntity ? (
                <Link
                  href={`/partners/${opportunity.advertiserEntity.id}`}
                  className="text-foreground hover:text-brand flex items-center gap-1"
                >
                  {opportunity.advertiserEntity.displayName}
                  <ExternalLink className="h-3 w-3" />
                </Link>
              ) : (
                <p className="text-foreground-muted">Not assigned</p>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground-muted">
                Publisher
              </p>
              {opportunity.publisherEntity ? (
                <Link
                  href={`/partners/${opportunity.publisherEntity.id}`}
                  className="text-foreground hover:text-brand flex items-center gap-1"
                >
                  {opportunity.publisherEntity.displayName}
                  <ExternalLink className="h-3 w-3" />
                </Link>
              ) : (
                <p className="text-foreground-muted">Not assigned</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Terms Section */}
      <TermsSection opportunityId={id} terms={opportunity.terms} />

      {/* Execution Feeds (Allocations) Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Execution Feeds</CardTitle>
          <Link href={`/allocations/new?opportunityId=${id}`}>
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add Allocation
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {opportunity.allocations.length === 0 ? (
            <p className="text-center text-foreground-muted py-4">
              No allocations linked to this deal yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background-secondary">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-foreground-muted">
                      Feed ID
                    </th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-foreground-muted">
                      Status
                    </th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-foreground-muted">
                      Advertiser
                    </th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-foreground-muted">
                      Publisher
                    </th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-foreground-muted">
                      RevShare
                    </th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-foreground-muted">
                      Revenue MTD
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {opportunity.allocations.map((allocation) => (
                    <tr
                      key={allocation.id}
                      className="hover:bg-background-secondary transition-colors"
                    >
                      <td className="px-4 py-2">
                        <Link
                          href={`/allocations/${allocation.id}`}
                          className="font-medium text-foreground hover:text-brand"
                        >
                          {allocation.feedId || "-"}
                        </Link>
                      </td>
                      <td className="px-4 py-2">
                        <Badge
                          variant={getAllocationStatusVariant(allocation.status)}
                        >
                          {allocation.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-2 text-sm text-foreground-muted">
                        <Link
                          href={`/partners/${allocation.advertiserEntity.id}`}
                          className="hover:text-brand"
                        >
                          {allocation.advertiserEntity.displayName}
                        </Link>
                      </td>
                      <td className="px-4 py-2 text-sm text-foreground-muted">
                        <Link
                          href={`/partners/${allocation.publisherEntity.id}`}
                          className="hover:text-brand"
                        >
                          {allocation.publisherEntity.displayName}
                        </Link>
                      </td>
                      <td className="px-4 py-2 text-sm text-foreground-muted">
                        {allocation.revsharePercent !== null
                          ? `${allocation.revsharePercent}%`
                          : "-"}
                      </td>
                      <td className="px-4 py-2 text-sm text-foreground-muted">
                        {allocation.revenueMTD !== null
                          ? `$${allocation.revenueMTD.toLocaleString()}`
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
