import { notFound } from "next/navigation";
import Link from "next/link";
import { getFinanceRecordById } from "../actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Edit,
  AlertCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  Calendar,
  Building2,
} from "lucide-react";
import type { PaymentStatus, FinanceRecordType } from "@/generated/prisma/client";
import { StatusActions } from "./status-actions";
import { AttentionToggle } from "./attention-toggle";
import { FinanceLinesSection } from "./finance-lines-section";
import { AllocationsSection } from "./allocations-section";

function getStatusBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case "Expected":
      return "bg-gray-500/20 text-gray-400";
    case "Received":
      return "bg-blue-500/20 text-blue-400";
    case "Allocated":
      return "bg-purple-500/20 text-purple-400";
    case "Ready":
      return "bg-green-500/20 text-green-400";
    case "Paid":
      return "bg-brand-secondary/20 text-brand-secondary";
    case "OnHold":
      return "bg-amber-500/20 text-amber-400";
    default:
      return "bg-gray-500/20 text-gray-400";
  }
}

function getRecordTypeBadgeClass(recordType: FinanceRecordType): string {
  return recordType === "IncomingPayment"
    ? "bg-emerald-500/20 text-emerald-400"
    : "bg-rose-500/20 text-rose-400";
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDateTime(date: Date | null): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BillingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const result = await getFinanceRecordById(id);

  if (!result.success || !result.data) {
    notFound();
  }

  const record = result.data;

  return (
    <div className="space-y-6">
      {/* Back Link */}
      <div>
        <Link
          href="/billing"
          className="inline-flex items-center text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Billing
        </Link>
      </div>

      {/* Header Section */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-3">
              {/* Amount */}
              <div className="flex items-center gap-4">
                <span className="text-4xl font-bold text-foreground">
                  {formatCurrency(record.amount, record.currency)}
                </span>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <Badge
                  className={cn(
                    "border-transparent",
                    getRecordTypeBadgeClass(record.recordType)
                  )}
                >
                  {record.recordType === "IncomingPayment"
                    ? "Incoming Payment"
                    : "Outgoing Payout"}
                </Badge>
                <Badge
                  className={cn(
                    "border-transparent",
                    getStatusBadgeClass(record.status)
                  )}
                >
                  {record.status}
                </Badge>
                {record.isAttentionNeeded && (
                  <Badge className="border-transparent bg-destructive/20 text-destructive">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Attention Needed
                  </Badge>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <AttentionToggle
                id={record.id}
                isAttentionNeeded={record.isAttentionNeeded}
              />
              <Link href={`/billing/${record.id}/edit`}>
                <Button variant="outline">
                  <Edit className="h-4 w-4" />
                  Edit
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Status Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Status Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <StatusActions id={record.id} currentStatus={record.status} />
        </CardContent>
      </Card>

      {/* Entity Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="h-5 w-5 text-foreground-muted" />
            Entity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Link
            href={`/partners/${record.entity.id}`}
            className="text-lg font-medium text-brand hover:underline"
          >
            {record.entity.displayName}
          </Link>
          {record.entity.legalName !== record.entity.displayName && (
            <p className="text-sm text-foreground-muted mt-1">
              Legal Name: {record.entity.legalName}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Details Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-foreground-muted mt-0.5" />
              <div>
                <dt className="text-sm text-foreground-muted">Period</dt>
                <dd className="text-foreground font-medium">
                  {record.periodLabel || "-"}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <DollarSign className="h-5 w-5 text-foreground-muted mt-0.5" />
              <div>
                <dt className="text-sm text-foreground-muted">Currency</dt>
                <dd className="text-foreground font-medium">{record.currency}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-foreground-muted mt-0.5" />
              <div>
                <dt className="text-sm text-foreground-muted">Threshold Reached</dt>
                <dd className="text-foreground font-medium">
                  {record.thresholdReached ? (
                    <span className="text-green-400">Yes</span>
                  ) : (
                    <span className="text-foreground-muted">No</span>
                  )}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-foreground-muted mt-0.5" />
              <div>
                <dt className="text-sm text-foreground-muted">Override Threshold</dt>
                <dd className="text-foreground font-medium">
                  {record.overrideThreshold ? (
                    <span className="text-amber-400">Yes</span>
                  ) : (
                    <span className="text-foreground-muted">No</span>
                  )}
                </dd>
              </div>
            </div>

            {record.receivedOrPaidAt && (
              <div className="flex items-start gap-3 md:col-span-2">
                <Clock className="h-5 w-5 text-foreground-muted mt-0.5" />
                <div>
                  <dt className="text-sm text-foreground-muted">
                    {record.recordType === "IncomingPayment"
                      ? "Received At"
                      : "Paid At"}
                  </dt>
                  <dd className="text-foreground font-medium">
                    {formatDateTime(record.receivedOrPaidAt)}
                  </dd>
                </div>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-foreground-muted mb-1">
              General Notes
            </h4>
            <p className="text-foreground whitespace-pre-wrap">
              {record.notes || (
                <span className="text-foreground-muted italic">No notes</span>
              )}
            </p>
          </div>

          <div className="border-t border-border pt-4">
            <h4 className="text-sm font-medium text-foreground-muted mb-1">
              Action Notes
            </h4>
            <p className="text-foreground whitespace-pre-wrap">
              {record.actionNotes || (
                <span className="text-foreground-muted italic">
                  No action notes
                </span>
              )}
            </p>
          </div>

          <div className="border-t border-border pt-4">
            <h4 className="text-sm font-medium text-foreground-muted mb-1">
              Communication Notes
            </h4>
            <p className="text-foreground whitespace-pre-wrap">
              {record.communicationNotes || (
                <span className="text-foreground-muted italic">
                  No communication notes
                </span>
              )}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Finance Lines Section */}
      <FinanceLinesSection
        financeRecordId={record.id}
        lines={record.lines}
      />

      {/* Linked Allocations Section */}
      <AllocationsSection
        financeRecordId={record.id}
        allocations={record.allocations}
      />
    </div>
  );
}
