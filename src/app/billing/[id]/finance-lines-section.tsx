"use client";

import { useState } from "react";
import { createFinanceLine, deleteFinanceLine } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, X, Save } from "lucide-react";

interface FinanceLine {
  id: string;
  searchChannel: string | null;
  lineDate: Date | null;
  revenue: number;
  publisherShare: number | null;
  companyShare: number | null;
  createdAt: Date;
}

interface FinanceLinesSectionProps {
  financeRecordId: string;
  lines: FinanceLine[];
}

function formatCurrency(amount: number | null): string {
  if (amount === null) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: Date | null): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "short",
  }).format(new Date(date));
}

export function FinanceLinesSection({
  financeRecordId,
  lines,
}: FinanceLinesSectionProps) {
  const [isAddingLine, setIsAddingLine] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // New line form state
  const [searchChannel, setSearchChannel] = useState("");
  const [lineDate, setLineDate] = useState("");
  const [revenue, setRevenue] = useState("");
  const [publisherShare, setPublisherShare] = useState("");
  const [companyShare, setCompanyShare] = useState("");

  const resetForm = () => {
    setSearchChannel("");
    setLineDate("");
    setRevenue("");
    setPublisherShare("");
    setCompanyShare("");
    setIsAddingLine(false);
  };

  const handleAddLine = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await createFinanceLine({
        financeRecordId,
        searchChannel: searchChannel || undefined,
        lineDate: lineDate ? new Date(lineDate) : undefined,
        revenue: parseFloat(revenue),
        publisherShare: publisherShare ? parseFloat(publisherShare) : undefined,
        companyShare: companyShare ? parseFloat(companyShare) : undefined,
      });

      if (result.success) {
        resetForm();
      } else {
        console.error("Failed to create finance line:", result.error);
      }
    } catch (error) {
      console.error("Error creating finance line:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteLine = async (lineId: string) => {
    if (!confirm("Are you sure you want to delete this line?")) {
      return;
    }

    setDeletingId(lineId);
    try {
      const result = await deleteFinanceLine(lineId, financeRecordId);
      if (!result.success) {
        console.error("Failed to delete finance line:", result.error);
      }
    } catch (error) {
      console.error("Error deleting finance line:", error);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Finance Lines</CardTitle>
        {!isAddingLine && (
          <Button size="sm" onClick={() => setIsAddingLine(true)}>
            <Plus className="h-4 w-4" />
            Add Line
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {/* Add Line Form */}
        {isAddingLine && (
          <form onSubmit={handleAddLine} className="mb-6 p-4 bg-background-secondary rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-foreground-muted">Search Channel</label>
                <Input
                  type="text"
                  value={searchChannel}
                  onChange={(e) => setSearchChannel(e.target.value)}
                  placeholder="e.g., Google"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-foreground-muted">Line Date</label>
                <Input
                  type="date"
                  value={lineDate}
                  onChange={(e) => setLineDate(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-foreground-muted">Revenue *</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={revenue}
                  onChange={(e) => setRevenue(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-foreground-muted">Publisher Share</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={publisherShare}
                  onChange={(e) => setPublisherShare(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-foreground-muted">Company Share</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={companyShare}
                  onChange={(e) => setCompanyShare(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button type="submit" size="sm" disabled={isSubmitting}>
                <Save className="h-4 w-4" />
                {isSubmitting ? "Saving..." : "Save Line"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={resetForm}
                disabled={isSubmitting}
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          </form>
        )}

        {/* Lines Table */}
        {lines.length === 0 ? (
          <p className="text-foreground-muted text-sm text-center py-8">
            No finance lines yet.{" "}
            {!isAddingLine && (
              <button
                onClick={() => setIsAddingLine(true)}
                className="text-brand hover:underline"
              >
                Add the first line
              </button>
            )}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-xs font-medium text-foreground-muted">
                    Search Channel
                  </th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-foreground-muted">
                    Date
                  </th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-foreground-muted">
                    Revenue
                  </th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-foreground-muted">
                    Publisher Share
                  </th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-foreground-muted">
                    Company Share
                  </th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-foreground-muted">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line) => (
                  <tr
                    key={line.id}
                    className="border-b border-border last:border-b-0 hover:bg-background-secondary/50 transition-colors"
                  >
                    <td className="py-2 px-3 text-sm">
                      {line.searchChannel || "-"}
                    </td>
                    <td className="py-2 px-3 text-sm text-foreground-muted">
                      {formatDate(line.lineDate)}
                    </td>
                    <td className="py-2 px-3 text-sm text-right font-medium">
                      {formatCurrency(line.revenue)}
                    </td>
                    <td className="py-2 px-3 text-sm text-right">
                      {formatCurrency(line.publisherShare)}
                    </td>
                    <td className="py-2 px-3 text-sm text-right">
                      {formatCurrency(line.companyShare)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteLine(line.id)}
                        disabled={deletingId === line.id}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
