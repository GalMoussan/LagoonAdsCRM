import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FinanceRecordType, PaymentStatus } from "@/generated/prisma/client";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

const recordTypeColors: Record<FinanceRecordType, string> = {
  IncomingPayment: "bg-emerald-500",
  OutgoingPayout: "bg-rose-500",
};

const statusColors: Record<PaymentStatus, string> = {
  Expected: "bg-gray-500",
  Received: "bg-blue-500",
  Allocated: "bg-purple-500",
  Ready: "bg-green-500",
  Paid: "bg-cyan-500",
  OnHold: "bg-amber-500",
};

export default async function AdminFinancePage() {
  const financeRecords = await prisma.financeRecord.findMany({
    select: {
      id: true,
      recordType: true,
      status: true,
      amount: true,
      currency: true,
    },
  });

  // Sum by recordType
  const totalByType: Record<FinanceRecordType, number> = {
    IncomingPayment: 0,
    OutgoingPayout: 0,
  };

  const countByType: Record<FinanceRecordType, number> = {
    IncomingPayment: 0,
    OutgoingPayout: 0,
  };

  // Sum by status
  const totalByStatus: Record<PaymentStatus, number> = {
    Expected: 0,
    Received: 0,
    Allocated: 0,
    Ready: 0,
    Paid: 0,
    OnHold: 0,
  };

  const countByStatus: Record<PaymentStatus, number> = {
    Expected: 0,
    Received: 0,
    Allocated: 0,
    Ready: 0,
    Paid: 0,
    OnHold: 0,
  };

  financeRecords.forEach((record) => {
    totalByType[record.recordType] += record.amount;
    countByType[record.recordType]++;
    totalByStatus[record.status] += record.amount;
    countByStatus[record.status]++;
  });

  const total = financeRecords.length;
  const totalAmount = financeRecords.reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-2 text-sm text-foreground-muted">
        <Link href="/admin" className="hover:text-brand">
          Admin
        </Link>
        <span>/</span>
        <span className="text-foreground">Finance</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-foreground">Finance Totals</h1>
        <p className="text-foreground-muted">
          Read-only finance record summaries ({total} total records)
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Total Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Total Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {formatCurrency(totalAmount)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Incoming
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-emerald-400">
              {formatCurrency(totalByType.IncomingPayment)}
            </p>
            <p className="text-sm text-foreground-muted">
              {countByType.IncomingPayment} records
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Outgoing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-rose-400">
              {formatCurrency(totalByType.OutgoingPayout)}
            </p>
            <p className="text-sm text-foreground-muted">
              {countByType.OutgoingPayout} records
            </p>
          </CardContent>
        </Card>
      </div>

      {/* By Record Type */}
      <Card>
        <CardHeader>
          <CardTitle>Sum by Record Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                    Record Type
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                    Count
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                    Total Amount
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {(
                  ["IncomingPayment", "OutgoingPayout"] as FinanceRecordType[]
                ).map((type) => {
                  const count = countByType[type];
                  const amount = totalByType[type];
                  const percentage =
                    totalAmount > 0 ? (amount / totalAmount) * 100 : 0;
                  return (
                    <tr
                      key={type}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={`h-3 w-3 rounded-full ${recordTypeColors[type]}`}
                          />
                          <span className="font-medium text-foreground">
                            {type === "IncomingPayment"
                              ? "Incoming Payment"
                              : "Outgoing Payout"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right text-foreground-muted">
                        {count}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-foreground">
                        {formatCurrency(amount)}
                      </td>
                      <td className="py-3 px-4 text-right text-foreground-muted">
                        {percentage.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* By Status */}
      <Card>
        <CardHeader>
          <CardTitle>Sum by Status</CardTitle>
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
                    Total Amount
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-foreground-muted">
                    % of Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    "Expected",
                    "Received",
                    "Allocated",
                    "Ready",
                    "Paid",
                    "OnHold",
                  ] as PaymentStatus[]
                ).map((status) => {
                  const count = countByStatus[status];
                  const amount = totalByStatus[status];
                  const percentage =
                    totalAmount > 0 ? (amount / totalAmount) * 100 : 0;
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
                        {formatCurrency(amount)}
                      </td>
                      <td className="py-3 px-4 text-right text-foreground-muted">
                        {percentage.toFixed(1)}%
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
                    {formatCurrency(totalAmount)}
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
