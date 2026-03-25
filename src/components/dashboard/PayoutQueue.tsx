import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle } from "lucide-react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function PayoutQueue() {
  // Query FinanceRecord where recordType=OutgoingPayout AND status=Ready
  const readyPayouts = await prisma.financeRecord.findMany({
    where: {
      recordType: "OutgoingPayout",
      status: "Ready",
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
      amount: "desc",
    },
  });

  // Calculate total ready-to-pay amount
  const totalReadyToPay = readyPayouts.reduce(
    (sum, record) => sum + record.amount,
    0
  );

  // Count records with threshold reached
  const thresholdReachedCount = readyPayouts.filter(
    (record) => record.thresholdReached
  ).length;

  // Group by entity and sum amounts
  const entityAmounts = readyPayouts.reduce(
    (acc, record) => {
      const entityId = record.entity.id;
      if (!acc[entityId]) {
        acc[entityId] = {
          id: entityId,
          displayName: record.entity.displayName,
          amount: 0,
          thresholdReached: false,
        };
      }
      acc[entityId].amount += record.amount;
      if (record.thresholdReached) {
        acc[entityId].thresholdReached = true;
      }
      return acc;
    },
    {} as Record<
      string,
      { id: string; displayName: string; amount: number; thresholdReached: boolean }
    >
  );

  // Get entities sorted by amount
  const sortedEntities = Object.values(entityAmounts).sort(
    (a, b) => b.amount - a.amount
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">Payout Queue</CardTitle>
          <Badge variant="success" className="gap-1">
            {readyPayouts.length} ready
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total Amount */}
        <div>
          <p className="text-3xl font-bold text-foreground">
            {formatCurrency(totalReadyToPay)}
          </p>
          <p className="text-sm text-foreground-muted">Ready to pay</p>
        </div>

        {/* Entity List */}
        {sortedEntities.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-foreground-muted uppercase tracking-wider">
              By Entity
            </p>
            <ul className="space-y-1.5">
              {sortedEntities.slice(0, 5).map((entity) => (
                <li
                  key={entity.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2 truncate max-w-[60%]">
                    <Link
                      href={`/partners/${entity.id}`}
                      className="text-foreground hover:text-brand transition-colors truncate"
                    >
                      {entity.displayName}
                    </Link>
                    {entity.thresholdReached && (
                      <CheckCircle className="h-3.5 w-3.5 text-green-400 shrink-0" />
                    )}
                  </div>
                  <span className="text-foreground-muted">
                    {formatCurrency(entity.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-foreground-muted">No payouts ready</p>
        )}

        {/* Threshold Indicator */}
        {thresholdReachedCount > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-foreground-muted flex items-center gap-1">
              <CheckCircle className="h-3.5 w-3.5 text-green-400" />
              {thresholdReachedCount} reached payment threshold
            </p>
          </div>
        )}

        {/* Link to Billing */}
        <Link
          href="/billing?filter=ready"
          className="inline-flex items-center gap-1 text-sm text-brand hover:underline"
        >
          View payout queue
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export default PayoutQueue;
