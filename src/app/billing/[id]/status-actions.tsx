"use client";

import { useState } from "react";
import { updateFinanceRecordStatus } from "../actions";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Check,
  Pause,
  Clock,
  DollarSign,
  Layers,
  CheckCircle,
} from "lucide-react";
import type { PaymentStatus } from "@/generated/prisma/client";

interface StatusActionsProps {
  id: string;
  currentStatus: PaymentStatus;
}

// Status transition flow: Expected -> Received -> Allocated -> Ready -> Paid
// OnHold can be set from any status
const STATUS_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  Expected: ["Received", "OnHold"],
  Received: ["Allocated", "OnHold"],
  Allocated: ["Ready", "OnHold"],
  Ready: ["Paid", "OnHold"],
  Paid: ["OnHold"],
  OnHold: ["Expected", "Received", "Allocated", "Ready", "Paid"],
};

const STATUS_ICONS: Record<PaymentStatus, typeof Clock> = {
  Expected: Clock,
  Received: Check,
  Allocated: Layers,
  Ready: CheckCircle,
  Paid: DollarSign,
  OnHold: Pause,
};

const STATUS_LABELS: Record<PaymentStatus, string> = {
  Expected: "Mark Expected",
  Received: "Mark Received",
  Allocated: "Mark Allocated",
  Ready: "Mark Ready",
  Paid: "Mark Paid",
  OnHold: "Put On Hold",
};

const STATUS_BUTTON_STYLES: Record<PaymentStatus, string> = {
  Expected: "bg-gray-500/20 text-gray-400 hover:bg-gray-500/30",
  Received: "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30",
  Allocated: "bg-purple-500/20 text-purple-400 hover:bg-purple-500/30",
  Ready: "bg-green-500/20 text-green-400 hover:bg-green-500/30",
  Paid: "bg-brand-secondary/20 text-brand-secondary hover:bg-brand-secondary/30",
  OnHold: "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30",
};

export function StatusActions({ id, currentStatus }: StatusActionsProps) {
  const [isUpdating, setIsUpdating] = useState<PaymentStatus | null>(null);

  const availableTransitions = STATUS_TRANSITIONS[currentStatus] || [];

  const handleStatusChange = async (newStatus: PaymentStatus) => {
    setIsUpdating(newStatus);
    try {
      const result = await updateFinanceRecordStatus(id, newStatus);
      if (!result.success) {
        console.error("Failed to update status:", result.error);
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setIsUpdating(null);
    }
  };

  if (availableTransitions.length === 0) {
    return (
      <p className="text-foreground-muted text-sm">
        No status transitions available from {currentStatus}
      </p>
    );
  }

  // Separate the primary transition (next in flow) from OnHold
  const primaryTransitions = availableTransitions.filter((s) => s !== "OnHold");
  const hasOnHold = availableTransitions.includes("OnHold");

  return (
    <div className="space-y-4">
      {/* Primary status transitions */}
      <div className="flex flex-wrap gap-2">
        {primaryTransitions.map((status) => {
          const Icon = STATUS_ICONS[status];
          const isLoading = isUpdating === status;

          return (
            <Button
              key={status}
              onClick={() => handleStatusChange(status)}
              disabled={isUpdating !== null}
              className={STATUS_BUTTON_STYLES[status]}
              variant="ghost"
            >
              {isLoading ? (
                <span className="animate-spin">
                  <ArrowRight className="h-4 w-4" />
                </span>
              ) : (
                <Icon className="h-4 w-4" />
              )}
              {STATUS_LABELS[status]}
            </Button>
          );
        })}
      </div>

      {/* On Hold action - separate for visibility */}
      {hasOnHold && currentStatus !== "OnHold" && (
        <div className="pt-2 border-t border-border">
          <Button
            onClick={() => handleStatusChange("OnHold")}
            disabled={isUpdating !== null}
            className={STATUS_BUTTON_STYLES["OnHold"]}
            variant="ghost"
            size="sm"
          >
            {isUpdating === "OnHold" ? (
              <span className="animate-spin">
                <ArrowRight className="h-4 w-4" />
              </span>
            ) : (
              <Pause className="h-4 w-4" />
            )}
            Put On Hold
          </Button>
        </div>
      )}

      {/* If currently on hold, show all possible transitions */}
      {currentStatus === "OnHold" && (
        <p className="text-sm text-foreground-muted mt-2">
          Currently on hold. Select a status to resume.
        </p>
      )}
    </div>
  );
}
