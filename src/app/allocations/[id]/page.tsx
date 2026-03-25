import { notFound } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Edit, ExternalLink, Clock } from "lucide-react";
import type { AllocationStatus } from "@/generated/prisma/enums";

interface AllocationDetailPageProps {
  params: Promise<{ id: string }>;
}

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

function formatCurrency(value: number | null): string {
  if (value === null) return "-";
  return `$${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatNumber(value: number | null): string {
  if (value === null) return "-";
  return value.toLocaleString();
}

function formatDate(date: Date | null): string {
  if (!date) return "-";
  return new Date(date).toLocaleString();
}

export default async function AllocationDetailPage({
  params,
}: AllocationDetailPageProps) {
  const { id } = await params;

  const allocation = await prisma.allocation.findUnique({
    where: { id },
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
  });

  if (!allocation) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/allocations">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">
                {allocation.feedId || "Allocation"}
              </h1>
              <Badge variant={getStatusBadgeVariant(allocation.status)}>
                {allocation.status}
              </Badge>
            </div>
            {!allocation.feedId && (
              <p className="text-foreground-muted mt-1">
                ID: {allocation.id.slice(0, 12)}...
              </p>
            )}
          </div>
        </div>
        <Link href={`/allocations/${id}/edit`}>
          <Button variant="outline">
            <Edit className="h-4 w-4" />
            Edit Allocation
          </Button>
        </Link>
      </div>

      {/* Stats Section */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-foreground-muted">
              Revenue Today
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {formatCurrency(allocation.revenueToday)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-foreground-muted">
              Revenue MTD
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {formatCurrency(allocation.revenueMTD)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium text-foreground-muted">
              Searches MTD
            </p>
            <p className="mt-1 text-2xl font-bold text-foreground">
              {formatNumber(allocation.searchesMTD)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-1 text-sm font-medium text-foreground-muted">
              <Clock className="h-3 w-3" />
              Stats Updated
            </div>
            <p className="mt-1 text-sm text-foreground">
              {formatDate(allocation.statsLastUpdatedAt)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Configuration Section */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm font-medium text-foreground-muted">
                Revenue Share
              </p>
              <p className="text-foreground">
                {allocation.revsharePercent !== null
                  ? `${allocation.revsharePercent}%`
                  : "Not set"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground-muted">
                Manual Approval Required
              </p>
              <p className="text-foreground">
                {allocation.manualApprovalRequired ? "Yes" : "No"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground-muted">
                External Dashboard
              </p>
              {allocation.externalDashboardUrl ? (
                <a
                  href={allocation.externalDashboardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand hover:underline flex items-center gap-1"
                >
                  View Dashboard
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <p className="text-foreground-muted">Not set</p>
              )}
            </div>
          </div>
          {allocation.liveSince && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-sm font-medium text-foreground-muted">
                Live Since
              </p>
              <p className="text-foreground">
                {new Date(allocation.liveSince).toLocaleDateString()}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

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
              <Link
                href={`/partners/${allocation.advertiserEntity.id}`}
                className="text-foreground hover:text-brand flex items-center gap-1"
              >
                {allocation.advertiserEntity.displayName}
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground-muted">
                Publisher
              </p>
              <Link
                href={`/partners/${allocation.publisherEntity.id}`}
                className="text-foreground hover:text-brand flex items-center gap-1"
              >
                {allocation.publisherEntity.displayName}
                <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Linked Opportunity Section */}
      <Card>
        <CardHeader>
          <CardTitle>Linked Opportunity</CardTitle>
        </CardHeader>
        <CardContent>
          <Link
            href={`/deals/${allocation.opportunity.id}`}
            className="text-foreground hover:text-brand flex items-center gap-1"
          >
            {allocation.opportunity.name}
            <ExternalLink className="h-3 w-3" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
