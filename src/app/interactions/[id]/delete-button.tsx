"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteInteraction } from "../actions";

interface DeleteInteractionButtonProps {
  id: string;
}

export function DeleteInteractionButton({ id }: DeleteInteractionButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this interaction? This action cannot be undone.")) {
      startTransition(async () => {
        await deleteInteraction(id);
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
