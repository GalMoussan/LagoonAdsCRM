"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createFinanceRecord, getEntities } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Save } from "lucide-react";
import type { FinanceRecordType, PaymentStatus } from "@/generated/prisma/client";

const RECORD_TYPE_OPTIONS = [
  { value: "IncomingPayment", label: "Incoming Payment" },
  { value: "OutgoingPayout", label: "Outgoing Payout" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "Expected", label: "Expected" },
  { value: "Received", label: "Received" },
  { value: "Allocated", label: "Allocated" },
  { value: "Ready", label: "Ready" },
  { value: "Paid", label: "Paid" },
  { value: "OnHold", label: "On Hold" },
];

const CURRENCY_OPTIONS = [
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
  { value: "GBP", label: "GBP" },
  { value: "ILS", label: "ILS" },
];

interface Entity {
  id: string;
  displayName: string;
  legalName: string;
}

export default function BillingNewPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [entities, setEntities] = useState<Entity[]>([]);

  // Form state
  const [recordType, setRecordType] = useState<FinanceRecordType>("IncomingPayment");
  const [entityId, setEntityId] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [periodLabel, setPeriodLabel] = useState("");
  const [status, setStatus] = useState<PaymentStatus>("Expected");
  const [thresholdReached, setThresholdReached] = useState(false);
  const [overrideThreshold, setOverrideThreshold] = useState(false);
  const [notes, setNotes] = useState("");
  const [actionNotes, setActionNotes] = useState("");
  const [communicationNotes, setCommunicationNotes] = useState("");
  const [isAttentionNeeded, setIsAttentionNeeded] = useState(false);

  useEffect(() => {
    async function loadEntities() {
      const result = await getEntities();
      if (result.success && result.data) {
        setEntities(result.data);
      }
    }
    loadEntities();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await createFinanceRecord({
        recordType,
        entityId,
        amount: parseFloat(amount),
        currency,
        periodLabel: periodLabel || undefined,
        status,
        thresholdReached,
        overrideThreshold,
        notes: notes || undefined,
        actionNotes: actionNotes || undefined,
        communicationNotes: communicationNotes || undefined,
        isAttentionNeeded,
      });

      if (result.success && result.data) {
        router.push(`/billing/${result.data.id}`);
      } else {
        setError(result.error || "Failed to create finance record");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const entityOptions = entities.map((entity) => ({
    value: entity.id,
    label: entity.displayName,
  }));

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back Link */}
      <div className="mb-6">
        <Link
          href="/billing"
          className="inline-flex items-center text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Billing
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Finance Record</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-lg p-3 text-sm">
                {error}
              </div>
            )}

            {/* Record Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Record Type <span className="text-destructive">*</span>
              </label>
              <Select
                options={RECORD_TYPE_OPTIONS}
                value={recordType}
                onChange={(e) =>
                  setRecordType(e.target.value as FinanceRecordType)
                }
                required
              />
            </div>

            {/* Entity */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Entity <span className="text-destructive">*</span>
              </label>
              <Select
                options={entityOptions}
                value={entityId}
                onChange={(e) => setEntityId(e.target.value)}
                placeholder="Select an entity..."
                required
              />
            </div>

            {/* Amount and Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Amount <span className="text-destructive">*</span>
                </label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Currency
                </label>
                <Select
                  options={CURRENCY_OPTIONS}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                />
              </div>
            </div>

            {/* Period Label */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Period Label
              </label>
              <Input
                type="text"
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
                placeholder="e.g., 2026-03"
              />
              <p className="text-xs text-foreground-muted">
                Format: YYYY-MM (e.g., 2026-03 for March 2026)
              </p>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Status
              </label>
              <Select
                options={PAYMENT_STATUS_OPTIONS}
                value={status}
                onChange={(e) => setStatus(e.target.value as PaymentStatus)}
              />
            </div>

            {/* Checkboxes */}
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={thresholdReached}
                  onChange={(e) => setThresholdReached(e.target.checked)}
                  className="h-4 w-4 rounded border-border bg-background-secondary text-brand focus:ring-brand"
                />
                <span className="text-sm text-foreground">Threshold Reached</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={overrideThreshold}
                  onChange={(e) => setOverrideThreshold(e.target.checked)}
                  className="h-4 w-4 rounded border-border bg-background-secondary text-brand focus:ring-brand"
                />
                <span className="text-sm text-foreground">Override Threshold</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAttentionNeeded}
                  onChange={(e) => setIsAttentionNeeded(e.target.checked)}
                  className="h-4 w-4 rounded border-border bg-background-secondary text-brand focus:ring-brand"
                />
                <span className="text-sm text-foreground">Attention Needed</span>
              </label>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                placeholder="General notes..."
              />
            </div>

            {/* Action Notes */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Action Notes
              </label>
              <textarea
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                rows={3}
                className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                placeholder="What needs to happen..."
              />
            </div>

            {/* Communication Notes */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Communication Notes
              </label>
              <textarea
                value={communicationNotes}
                onChange={(e) => setCommunicationNotes(e.target.value)}
                rows={3}
                className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                placeholder="What was communicated..."
              />
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={isSubmitting}>
                <Save className="h-4 w-4" />
                {isSubmitting ? "Creating..." : "Create Record"}
              </Button>
              <Link href="/billing">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
