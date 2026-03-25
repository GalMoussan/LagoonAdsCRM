"use client";

import { useState } from "react";
import { toggleAttentionFlag } from "../actions";
import { Button } from "@/components/ui/button";
import { AlertCircle, Bell, BellOff } from "lucide-react";

interface AttentionToggleProps {
  id: string;
  isAttentionNeeded: boolean;
}

export function AttentionToggle({ id, isAttentionNeeded }: AttentionToggleProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      const result = await toggleAttentionFlag(id);
      if (!result.success) {
        console.error("Failed to toggle attention flag:", result.error);
      }
    } catch (error) {
      console.error("Error toggling attention flag:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Button
      onClick={handleToggle}
      disabled={isUpdating}
      variant={isAttentionNeeded ? "destructive" : "outline"}
      className={
        isAttentionNeeded
          ? "bg-destructive/20 text-destructive hover:bg-destructive/30"
          : ""
      }
    >
      {isUpdating ? (
        <span className="animate-spin">
          <AlertCircle className="h-4 w-4" />
        </span>
      ) : isAttentionNeeded ? (
        <BellOff className="h-4 w-4" />
      ) : (
        <Bell className="h-4 w-4" />
      )}
      {isAttentionNeeded ? "Clear Attention" : "Flag Attention"}
    </Button>
  );
}
