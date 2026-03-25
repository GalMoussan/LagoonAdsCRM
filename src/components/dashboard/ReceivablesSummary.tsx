import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, ArrowRight } from "lucide-react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDaysAgo(date: Date): number {
  const now = new Date();
  const diffTime = now.getTime() - new Date(date).getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

export async function ReceivablesSummary() {
  // Query FinanceRecord where recordType=IncomingPayment AND status in (Expected, Received)
  const receivables = await prisma.financeRecord.findMany({
    where: {
      recordType: "IncomingPayment",
      status: {
        in: ["Expected", "Received"],
      },
    },
    include: {
      entity: {
        select: {
          id: true,
          displayName: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  // Calculate total receivables amount
  const totalReceivables = receivables.reduce(
    (sum, record) => sum + record.amount,
    0
  );

  // Count records needing attention
  const attentionCount = receivables.filter(
    (record) => record.isAttentionNeeded
  ).length;

  // Group by entity and sum amounts
  const entityAmounts = receivables.reduce(
    (acc, record) => {
      const entityId = record.entity.id;
      if (!acc[entityId]) {
        acc[entityId] = {
          id: entityId,
          displayName: record.entity.displayName,
          amount: 0,
        };
      }
      acc[entityId].amount += record.amount;
      return acc;
    },
    {} as Record<string, { id: string; displayName: string; amount: number }>
  );

  // Get top 5 entities with outstanding amounts
  const topEntities = Object.values(entityAmounts)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Find oldest unpaid record
  const oldestUnpaid = receivables[0];
  const daysOld = oldestUnpaid ? getDaysAgo(oldestUnpaid.createdAt) : 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">Receivables</CardTitle>
          {attentionCount > 0 && (
            <Badge variant="warning" className="gap-1">
              <AlertCircle className="h-3 w-3" />
              {attentionCount} need attention
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total Amount */}
        <div>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(totalReceivables)}
          </p>
          <p className="text-sm text-foreground-muted">Total outstanding</p>
        </div>

        {/* Top Entities */}
        {topEntities.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-foreground-muted uppercase tracking-wider">
              Top Outstanding
            </p>
            <ul className="space-y-1.5">
              {topEntities.map((entity) => (
                <li
                  key={entity.id}
                  className="flex items-center justify-between text-sm"
                >
                  <Link
                    href={`/partners/${entity.id}`}
                    className="text-foreground hover:text-brand transition-colors truncate max-w-[60%]"
                  >
                    {entity.displayName}
                  </Link>
                  <span className="text-foreground-muted">
                    {formatCurrency(entity.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-foreground-muted">No outstanding receivables</p>
        )}

        {/* Oldest Unpaid */}
        {oldestUnpaid && daysOld > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-foreground-muted">
              Oldest unpaid:{" "}
              <span className="text-destructive font-medium">{daysOld} days</span>
            </p>
          </div>
        )}

        {/* Link to Billing */}
        <Link
          href="/billing?filter=incoming"
          className="inline-flex items-center gap-1 text-sm text-brand hover:underline"
        >
          View all incoming
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export default ReceivablesSummary;
