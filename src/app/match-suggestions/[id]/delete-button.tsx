"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteMatchSuggestion } from "../actions";

interface DeleteMatchSuggestionButtonProps {
  id: string;
}

export function DeleteMatchSuggestionButton({ id }: DeleteMatchSuggestionButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this match suggestion? This action cannot be undone.")) {
      startTransition(async () => {
        await deleteMatchSuggestion(id);
      });
    }
  };

  return (
    <Button
      variant="destructive"
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? "Deleting..." : "Delete"}
    </Button>
  );
}
