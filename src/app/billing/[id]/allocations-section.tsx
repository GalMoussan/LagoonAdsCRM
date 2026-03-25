"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  linkAllocation,
  unlinkAllocation,
  getAvailableAllocations,
} from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Plus, Unlink, X, Link as LinkIcon, Search } from "lucide-react";
import type { AllocationStatus } from "@/generated/prisma/client";

interface Allocation {
  id: string;
  feedId: string | null;
  status: AllocationStatus;
  advertiserEntity: {
    id: string;
    displayName: string;
  };
  publisherEntity: {
    id: string;
    displayName: string;
  };
}

interface FinanceRecordAllocation {
  id: string;
  amount: number | null;
  notes: string | null;
  allocation: Allocation;
}

interface AllocationsSectionProps {
  financeRecordId: string;
  allocations: FinanceRecordAllocation[];
}

function getStatusBadgeClass(status: AllocationStatus): string {
  switch (status) {
    case "New":
      return "bg-gray-500/20 text-gray-400";
    case "Testing":
      return "bg-yellow-500/20 text-yellow-400";
    case "Live":
      return "bg-green-500/20 text-green-400";
    case "Paused":
      return "bg-amber-500/20 text-amber-400";
    case "Closed":
      return "bg-red-500/20 text-red-400";
    default:
      return "bg-gray-500/20 text-gray-400";
  }
}

function formatCurrency(amount: number | null): string {
  if (amount === null) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function AllocationsSection({
  financeRecordId,
  allocations,
}: AllocationsSectionProps) {
  const [isLinking, setIsLinking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unlinkingId, setUnlinkingId] = useState<string | null>(null);
  const [availableAllocations, setAvailableAllocations] = useState<Allocation[]>(
    []
  );
  const [isLoadingAllocations, setIsLoadingAllocations] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Link form state
  const [selectedAllocationId, setSelectedAllocationId] = useState("");
  const [linkAmount, setLinkAmount] = useState("");
  const [linkNotes, setLinkNotes] = useState("");

  const loadAvailableAllocations = useCallback(async () => {
    setIsLoadingAllocations(true);
    try {
      const result = await getAvailableAllocations(financeRecordId);
      if (result.success && result.data) {
        setAvailableAllocations(result.data);
      }
    } catch (error) {
      console.error("Error loading allocations:", error);
    } finally {
      setIsLoadingAllocations(false);
    }
  }, [financeRecordId]);

  useEffect(() => {
    if (isLinking) {
      loadAvailableAllocations();
    }
  }, [isLinking, loadAvailableAllocations]);

  const resetForm = () => {
    setSelectedAllocationId("");
    setLinkAmount("");
    setLinkNotes("");
    setSearchQuery("");
    setIsLinking(false);
  };

  const handleLinkAllocation = async () => {
    if (!selectedAllocationId) return;

    setIsSubmitting(true);
    try {
      const result = await linkAllocation({
        financeRecordId,
        allocationId: selectedAllocationId,
        amount: linkAmount ? parseFloat(linkAmount) : undefined,
        notes: linkNotes || undefined,
      });

      if (result.success) {
        resetForm();
      } else {
        console.error("Failed to link allocation:", result.error);
      }
    } catch (error) {
      console.error("Error linking allocation:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnlinkAllocation = async (allocationLinkId: string) => {
    if (!confirm("Are you sure you want to unlink this allocation?")) {
      return;
    }

    setUnlinkingId(allocationLinkId);
    try {
      const result = await unlinkAllocation(allocationLinkId, financeRecordId);
      if (!result.success) {
        console.error("Failed to unlink allocation:", result.error);
      }
    } catch (error) {
      console.error("Error unlinking allocation:", error);
    } finally {
      setUnlinkingId(null);
    }
  };

  const filteredAllocations = availableAllocations.filter((allocation) => {
    const query = searchQuery.toLowerCase();
    return (
      allocation.feedId?.toLowerCase().includes(query) ||
      allocation.advertiserEntity.displayName.toLowerCase().includes(query) ||
      allocation.publisherEntity.displayName.toLowerCase().includes(query)
    );
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Linked Allocations</CardTitle>
        {!isLinking && (
          <Button size="sm" onClick={() => setIsLinking(true)}>
            <Plus className="h-4 w-4" />
            Link Allocation
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {/* Link Allocation Form */}
        {isLinking && (
          <div className="mb-6 p-4 bg-background-secondary rounded-lg">
            <h4 className="text-sm font-medium mb-4">Link an Allocation</h4>

            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by feed ID, advertiser, or publisher..."
                className="pl-10"
              />
            </div>

            {/* Allocation List */}
            {isLoadingAllocations ? (
              <div className="text-center py-4 text-foreground-muted">
                Loading allocations...
              </div>
            ) : filteredAllocations.length === 0 ? (
              <div className="text-center py-4 text-foreground-muted">
                {searchQuery
                  ? "No allocations match your search"
                  : "No available allocations to link"}
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-2 mb-4">
                {filteredAllocations.map((allocation) => (
                  <div
                    key={allocation.id}
                    onClick={() => setSelectedAllocationId(allocation.id)}
                    className={cn(
                      "p-3 rounded-lg border cursor-pointer transition-colors",
                      selectedAllocationId === allocation.id
                        ? "border-brand bg-brand/10"
                        : "border-border hover:bg-background-tertiary"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">
                          {allocation.feedId || "No Feed ID"}
                        </div>
                        <div className="text-xs text-foreground-muted mt-1">
                          {allocation.advertiserEntity.displayName} {"->"}{" "}
                          {allocation.publisherEntity.displayName}
                        </div>
                      </div>
                      <Badge
                        className={cn(
                          "border-transparent",
                          getStatusBadgeClass(allocation.status)
                        )}
                      >
                        {allocation.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Link Details */}
            {selectedAllocationId && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
                <div className="space-y-1">
                  <label className="text-xs text-foreground-muted">
                    Amount (optional)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={linkAmount}
                    onChange={(e) => setLinkAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-foreground-muted">
                    Notes (optional)
                  </label>
                  <Input
                    type="text"
                    value={linkNotes}
                    onChange={(e) => setLinkNotes(e.target.value)}
                    placeholder="Optional notes..."
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 mt-4">
              <Button
                size="sm"
                onClick={handleLinkAllocation}
                disabled={!selectedAllocationId || isSubmitting}
              >
                <LinkIcon className="h-4 w-4" />
                {isSubmitting ? "Linking..." : "Link Allocation"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={resetForm}
                disabled={isSubmitting}
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Linked Allocations Table */}
        {allocations.length === 0 ? (
          <p className="text-foreground-muted text-sm text-center py-8">
            No allocations linked yet.{" "}
            {!isLinking && (
              <button
                onClick={() => setIsLinking(true)}
                className="text-brand hover:underline"
              >
                Link the first allocation
              </button>
            )}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 px-3 text-xs font-medium text-foreground-muted">
                    Feed ID
                  </th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-foreground-muted">
                    Status
                  </th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-foreground-muted">
                    Advertiser
                  </th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-foreground-muted">
                    Publisher
                  </th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-foreground-muted">
                    Amount
                  </th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-foreground-muted">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((alloc) => (
                  <tr
                    key={alloc.id}
                    className="border-b border-border last:border-b-0 hover:bg-background-secondary/50 transition-colors"
                  >
                    <td className="py-2 px-3 text-sm font-medium">
                      <Link
                        href={`/allocations/${alloc.allocation.id}`}
                        className="text-brand hover:underline"
                      >
                        {alloc.allocation.feedId || "N/A"}
                      </Link>
                    </td>
                    <td className="py-2 px-3">
                      <Badge
                        className={cn(
                          "border-transparent",
                          getStatusBadgeClass(alloc.allocation.status)
                        )}
                      >
                        {alloc.allocation.status}
                      </Badge>
                    </td>
                    <td className="py-2 px-3 text-sm">
                      <Link
                        href={`/partners/${alloc.allocation.advertiserEntity.id}`}
                        className="text-foreground hover:text-brand transition-colors"
                      >
                        {alloc.allocation.advertiserEntity.displayName}
                      </Link>
                    </td>
                    <td className="py-2 px-3 text-sm">
                      <Link
                        href={`/partners/${alloc.allocation.publisherEntity.id}`}
                        className="text-foreground hover:text-brand transition-colors"
                      >
                        {alloc.allocation.publisherEntity.displayName}
                      </Link>
                    </td>
                    <td className="py-2 px-3 text-sm text-right">
                      {formatCurrency(alloc.amount)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUnlinkAllocation(alloc.id)}
                        disabled={unlinkingId === alloc.id}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Unlink className="h-4 w-4" />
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
