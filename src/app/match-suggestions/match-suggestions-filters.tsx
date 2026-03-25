"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";
import { MatchStatus } from "@/generated/prisma/enums";

interface MatchSuggestionsFiltersProps {
  currentStatus?: string;
}

const statusOptions = [
  { value: "all", label: "All Statuses" },
  ...Object.values(MatchStatus).map((status) => ({
    value: status,
    label: status,
  })),
];

export function MatchSuggestionsFilters({
  currentStatus,
}: MatchSuggestionsFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/match-suggestions?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-4 p-4 rounded-lg border border-border bg-background-secondary">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-foreground-muted">Status</label>
        <Select
          options={statusOptions}
          value={currentStatus || "all"}
          onChange={(e) => updateFilter("status", e.target.value)}
          className="w-40"
        />
      </div>
    </div>
  );
}
