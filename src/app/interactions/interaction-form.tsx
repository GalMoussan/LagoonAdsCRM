"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { InteractionType } from "@/generated/prisma/enums";
import { createInteraction, updateInteraction } from "./actions";

interface Entity {
  id: string;
  displayName: string;
}

interface Allocation {
  id: string;
  label: string;
}

interface InteractionData {
  id: string;
  entityId: string;
  allocationId: string | null;
  type: InteractionType;
  score: number | null;
  summary: string;
  nextAction: string | null;
  happenedAt: Date;
}

interface InteractionFormProps {
  entities: Entity[];
  allocations: Allocation[];
  interaction?: InteractionData;
  prefilledEntityId?: string;
}

const typeOptions = Object.values(InteractionType).map((type) => ({
  value: type,
  label: type,
}));

const scoreOptions = [
  { value: "", label: "No Score" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5" },
];

export function InteractionForm({
  entities,
  allocations,
  interaction,
  prefilledEntityId,
}: InteractionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = !!interaction;

  const entityOptions = entities.map((e) => ({
    value: e.id,
    label: e.displayName,
  }));

  const allocationOptions = [
    { value: "", label: "No Allocation" },
    ...allocations.map((a) => ({
      value: a.id,
      label: a.label,
    })),
  ];

  const formatDateTimeLocal = (date: Date): string => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const data = {
        entityId: formData.get("entityId") as string,
        allocationId: formData.get("allocationId") as string || null,
        type: formData.get("type") as InteractionType,
        score: formData.get("score") ? parseInt(formData.get("score") as string, 10) : null,
        summary: formData.get("summary") as string,
        nextAction: formData.get("nextAction") as string || null,
        happenedAt: formData.get("happenedAt") as string,
      };

      if (isEditing) {
        await updateInteraction(interaction.id, data);
      } else {
        await createInteraction(data);
      }
    });
  };

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="rounded-lg border border-border bg-background-tertiary p-6 space-y-4">
        {/* Entity Selector */}
        <div className="space-y-2">
          <label htmlFor="entityId" className="text-sm font-medium text-foreground">
            Partner <span className="text-destructive">*</span>
          </label>
          <Select
            id="entityId"
            name="entityId"
            options={entityOptions}
            defaultValue={interaction?.entityId || prefilledEntityId || ""}
            required
            placeholder="Select a partner"
          />
        </div>

        {/* Allocation Selector */}
        <div className="space-y-2">
          <label htmlFor="allocationId" className="text-sm font-medium text-foreground">
            Allocation (optional)
          </label>
          <Select
            id="allocationId"
            name="allocationId"
            options={allocationOptions}
            defaultValue={interaction?.allocationId || ""}
          />
        </div>

        {/* Type */}
        <div className="space-y-2">
          <label htmlFor="type" className="text-sm font-medium text-foreground">
            Type <span className="text-destructive">*</span>
          </label>
          <Select
            id="type"
            name="type"
            options={typeOptions}
            defaultValue={interaction?.type || "Call"}
            required
          />
        </div>

        {/* Score */}
        <div className="space-y-2">
          <label htmlFor="score" className="text-sm font-medium text-foreground">
            Score (1-5)
          </label>
          <Select
            id="score"
            name="score"
            options={scoreOptions}
            defaultValue={interaction?.score?.toString() || ""}
          />
        </div>

        {/* Summary */}
        <div className="space-y-2">
          <label htmlFor="summary" className="text-sm font-medium text-foreground">
            Summary <span className="text-destructive">*</span>
          </label>
          <textarea
            id="summary"
            name="summary"
            rows={4}
            defaultValue={interaction?.summary || ""}
            required
            className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Describe the interaction..."
          />
        </div>

        {/* Next Action */}
        <div className="space-y-2">
          <label htmlFor="nextAction" className="text-sm font-medium text-foreground">
            Next Action
          </label>
          <textarea
            id="nextAction"
            name="nextAction"
            rows={2}
            defaultValue={interaction?.nextAction || ""}
            className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="What should happen next?"
          />
        </div>

        {/* Happened At */}
        <div className="space-y-2">
          <label htmlFor="happenedAt" className="text-sm font-medium text-foreground">
            Date/Time <span className="text-destructive">*</span>
          </label>
          <Input
            id="happenedAt"
            name="happenedAt"
            type="datetime-local"
            defaultValue={
              interaction
                ? formatDateTimeLocal(interaction.happenedAt)
                : formatDateTimeLocal(new Date())
            }
            required
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : isEditing ? "Update Interaction" : "Create Interaction"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
