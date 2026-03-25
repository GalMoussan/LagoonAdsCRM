import Link from "next/link";
import { getFinanceRecords, type BillingFilter } from "./actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Plus, AlertCircle, ExternalLink } from "lucide-react";
import type { PaymentStatus, FinanceRecordType } from "@/generated/prisma/client";

const FILTER_TABS: Array<{ key: BillingFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "incoming", label: "Incoming" },
  { key: "outgoing", label: "Outgoing" },
  { key: "action", label: "Action Needed" },
  { key: "ready", label: "Ready to Pay" },
  { key: "settled", label: "Settled" },
  { key: "current", label: "Current Period" },
  { key: "historical", label: "Historical" },
];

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

interface PageProps {
  searchParams: Promise<{ filter?: string }>;
}

export default async function BillingListPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const currentFilter = (params.filter as BillingFilter) || "all";
  const result = await getFinanceRecords(currentFilter);

  const records = result.success ? result.data : [];

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/billing?filter=${tab.key}`}
            className={cn(
              "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors",
              currentFilter === tab.key
                ? "bg-brand text-white"
                : "bg-background-tertiary text-foreground-muted hover:bg-background-secondary hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Action Bar */}
      <div className="flex justify-end">
        <Link href="/billing/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Finance Record
          </Button>
        </Link>
      </div>

      {/* Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Finance Records
            {records && records.length > 0 && (
              <span className="ml-2 text-sm font-normal text-foreground-muted">
                ({records.length} records)
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!records || records.length === 0 ? (
            <div className="text-center py-12 text-foreground-muted">
              <p>No finance records found.</p>
              <Link
                href="/billing/new"
                className="text-brand hover:underline mt-2 inline-block"
              >
                Create your first finance record
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-[1200px] w-full">
                <thead className="sticky top-0 z-10 bg-background-secondary">
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Type
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Entity
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                      Amount
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Period
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Status
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-foreground-muted">
                      Attention
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr
                      key={record.id}
                      className="border-b border-border last:border-b-0 hover:bg-background-secondary/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <Badge
                          className={cn(
                            "border-transparent",
                            getRecordTypeBadgeClass(record.recordType)
                          )}
                        >
                          {record.recordType === "IncomingPayment"
                            ? "Incoming"
                            : "Outgoing"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/partners/${record.entity.id}`}
                          className="text-foreground hover:text-brand transition-colors"
                        >
                          {record.entity.displayName}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">
                        {formatCurrency(record.amount, record.currency)}
                      </td>
                      <td className="py-3 px-4 text-foreground-muted">
                        {record.periodLabel || "-"}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          className={cn(
                            "border-transparent",
                            getStatusBadgeClass(record.status)
                          )}
                        >
                          {record.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {record.isAttentionNeeded && (
                          <span className="inline-flex items-center justify-center">
                            <AlertCircle className="h-5 w-5 text-destructive" />
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link href={`/billing/${record.id}`}>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="h-4 w-4" />
                            View
                          </Button>
                        </Link>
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
