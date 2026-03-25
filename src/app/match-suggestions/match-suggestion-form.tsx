"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { MatchStatus } from "@/generated/prisma/enums";
import { createMatchSuggestion, updateMatchSuggestion } from "./actions";

interface Entity {
  id: string;
  displayName: string;
}

interface MatchSuggestionData {
  id: string;
  sourceEntityId: string;
  targetEntityId: string;
  reason: string;
  score: number | null;
  status: MatchStatus;
  notes: string | null;
}

interface MatchSuggestionFormProps {
  entities: Entity[];
  matchSuggestion?: MatchSuggestionData;
}

const scoreOptions = [
  { value: "", label: "No Score" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5" },
];

const statusOptions = Object.values(MatchStatus).map((status) => ({
  value: status,
  label: status,
}));

export function MatchSuggestionForm({
  entities,
  matchSuggestion,
}: MatchSuggestionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = !!matchSuggestion;

  const entityOptions = entities.map((e) => ({
    value: e.id,
    label: e.displayName,
  }));

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const data = {
        sourceEntityId: formData.get("sourceEntityId") as string,
        targetEntityId: formData.get("targetEntityId") as string,
        reason: formData.get("reason") as string,
        score: formData.get("score") ? parseInt(formData.get("score") as string, 10) : null,
        notes: formData.get("notes") as string || null,
      };

      if (isEditing) {
        await updateMatchSuggestion(matchSuggestion.id, {
          ...data,
          status: formData.get("status") as MatchStatus,
        });
      } else {
        await createMatchSuggestion(data);
      }
    });
  };

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="rounded-lg border border-border bg-background-tertiary p-6 space-y-4">
        {/* Source Entity Selector */}
        <div className="space-y-2">
          <label htmlFor="sourceEntityId" className="text-sm font-medium text-foreground">
            Source Partner <span className="text-destructive">*</span>
          </label>
          <Select
            id="sourceEntityId"
            name="sourceEntityId"
            options={entityOptions}
            defaultValue={matchSuggestion?.sourceEntityId || ""}
            required
            placeholder="Select source partner"
          />
        </div>

        {/* Target Entity Selector */}
        <div className="space-y-2">
          <label htmlFor="targetEntityId" className="text-sm font-medium text-foreground">
            Target Partner <span className="text-destructive">*</span>
          </label>
          <Select
            id="targetEntityId"
            name="targetEntityId"
            options={entityOptions}
            defaultValue={matchSuggestion?.targetEntityId || ""}
            required
            placeholder="Select target partner"
          />
        </div>

        {/* Reason */}
        <div className="space-y-2">
          <label htmlFor="reason" className="text-sm font-medium text-foreground">
            Reason <span className="text-destructive">*</span>
          </label>
          <textarea
            id="reason"
            name="reason"
            rows={4}
            defaultValue={matchSuggestion?.reason || ""}
            required
            className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Why are these partners a good match?"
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
            defaultValue={matchSuggestion?.score?.toString() || ""}
          />
        </div>

        {/* Status - Only show when editing */}
        {isEditing && (
          <div className="space-y-2">
            <label htmlFor="status" className="text-sm font-medium text-foreground">
              Status
            </label>
            <Select
              id="status"
              name="status"
              options={statusOptions}
              defaultValue={matchSuggestion?.status || "Suggested"}
            />
          </div>
        )}

        {/* Notes */}
        <div className="space-y-2">
          <label htmlFor="notes" className="text-sm font-medium text-foreground">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            defaultValue={matchSuggestion?.notes || ""}
            className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="Additional notes..."
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : isEditing ? "Update Match" : "Create Match"}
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
