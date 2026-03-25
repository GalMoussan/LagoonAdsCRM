"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { MatchStatus } from "@/generated/prisma/enums";
import { updateMatchSuggestionStatus } from "../actions";

interface QuickStatusActionsProps {
  id: string;
  currentStatus: MatchStatus;
}

export function QuickStatusActions({ id, currentStatus }: QuickStatusActionsProps) {
  const [isPending, startTransition] = useTransition();

  const handleStatusChange = (status: MatchStatus) => {
    startTransition(async () => {
      await updateMatchSuggestionStatus(id, status);
    });
  };

  return (
    <div className="rounded-lg border border-border bg-background-secondary p-4">
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-foreground-muted">Quick Actions:</span>
        <div className="flex items-center gap-2">
          {currentStatus !== "Reviewed" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStatusChange("Reviewed")}
              disabled={isPending}
            >
              Mark Reviewed
            </Button>
          )}
          {currentStatus !== "Accepted" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStatusChange("Accepted")}
              disabled={isPending}
              className="border-green-500/50 text-green-400 hover:bg-green-500/10"
            >
              Accept
            </Button>
          )}
          {currentStatus !== "Rejected" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStatusChange("Rejected")}
              disabled={isPending}
              className="border-destructive/50 text-destructive hover:bg-destructive/10"
            >
              Reject
            </Button>
          )}
          {currentStatus !== "Suggested" && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleStatusChange("Suggested")}
              disabled={isPending}
            >
              Reset to Suggested
            </Button>
          )}
        </div>
        {isPending && (
          <span className="text-xs text-foreground-muted">Updating...</span>
        )}
      </div>
    </div>
  );
}
