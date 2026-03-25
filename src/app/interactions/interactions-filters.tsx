"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { InteractionType } from "@/generated/prisma/enums";

interface InteractionsFiltersProps {
  currentType?: string;
  currentMinScore?: number;
  currentMaxScore?: number;
}

const typeOptions = [
  { value: "all", label: "All Types" },
  ...Object.values(InteractionType).map((type) => ({
    value: type,
    label: type,
  })),
];

export function InteractionsFilters({
  currentType,
  currentMinScore,
  currentMaxScore,
}: InteractionsFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all" && value !== "") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/interactions?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-4 p-4 rounded-lg border border-border bg-background-secondary">
      <div className="flex flex-col gap-1">
        <label className="text-xs text-foreground-muted">Type</label>
        <Select
          options={typeOptions}
          value={currentType || "all"}
          onChange={(e) => updateFilter("type", e.target.value)}
          className="w-40"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-foreground-muted">Min Score</label>
        <Input
          type="number"
          min={1}
          max={5}
          placeholder="1"
          value={currentMinScore ?? ""}
          onChange={(e) => updateFilter("minScore", e.target.value)}
          className="w-24"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs text-foreground-muted">Max Score</label>
        <Input
          type="number"
          min={1}
          max={5}
          placeholder="5"
          value={currentMaxScore ?? ""}
          onChange={(e) => updateFilter("maxScore", e.target.value)}
          className="w-24"
        />
      </div>
    </div>
  );
}
