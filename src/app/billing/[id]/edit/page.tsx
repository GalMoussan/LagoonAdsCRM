"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  updateFinanceRecord,
  getFinanceRecordById,
  getEntities,
} from "../../actions";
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

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function BillingEditPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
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
    async function loadData() {
      try {
        const [recordResult, entitiesResult] = await Promise.all([
          getFinanceRecordById(id),
          getEntities(),
        ]);

        if (entitiesResult.success && entitiesResult.data) {
          setEntities(entitiesResult.data);
        }

        if (recordResult.success && recordResult.data) {
          const record = recordResult.data;
          setRecordType(record.recordType);
          setEntityId(record.entityId);
          setAmount(record.amount.toString());
          setCurrency(record.currency);
          setPeriodLabel(record.periodLabel || "");
          setStatus(record.status);
          setThresholdReached(record.thresholdReached);
          setOverrideThreshold(record.overrideThreshold);
          setNotes(record.notes || "");
          setActionNotes(record.actionNotes || "");
          setCommunicationNotes(record.communicationNotes || "");
          setIsAttentionNeeded(record.isAttentionNeeded);
        } else {
          setError("Finance record not found");
        }
      } catch {
        setError("Failed to load finance record");
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await updateFinanceRecord({
        id,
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

      if (result.success) {
        router.push(`/billing/${id}`);
      } else {
        setError(result.error || "Failed to update finance record");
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

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="text-foreground-muted">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back Link */}
      <div className="mb-6">
        <Link
          href={`/billing/${id}`}
          className="inline-flex items-center text-foreground-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Record
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Finance Record</CardTitle>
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
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
              <Link href={`/billing/${id}`}>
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
