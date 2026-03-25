"use client";

import { useTransition } from "react";
import { NeedStatus } from "@/generated/prisma/enums";

interface NeedStatusSelectProps {
  needId: string;
  entityId: string;
  currentStatus: NeedStatus;
  updateAction: (
    needId: string,
    entityId: string,
    formData: FormData
  ) => Promise<void>;
}

const needStatusOptions = [
  { value: NeedStatus.Open, label: "Open" },
  { value: NeedStatus.Matched, label: "Matched" },
  { value: NeedStatus.Converted, label: "Converted" },
  { value: NeedStatus.Closed, label: "Closed" },
];

const statusColors: Record<NeedStatus, string> = {
  [NeedStatus.Open]: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  [NeedStatus.Matched]: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  [NeedStatus.Converted]: "bg-green-500/20 text-green-400 border-green-500/30",
  [NeedStatus.Closed]: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

export function NeedStatusSelect({
  needId,
  entityId,
  currentStatus,
  updateAction,
}: NeedStatusSelectProps) {
  const [isPending, startTransition] = useTransition();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const formData = new FormData();
    formData.set("needStatus", e.target.value);

    startTransition(async () => {
      await updateAction(needId, entityId, formData);
    });
  };

  return (
    <select
      value={currentStatus}
      onChange={handleChange}
      disabled={isPending}
      className={`
        px-2 py-1 text-xs font-medium rounded-md border cursor-pointer
        focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:ring-offset-background
        disabled:opacity-50 disabled:cursor-not-allowed
        ${statusColors[currentStatus]}
      `}
    >
      {needStatusOptions.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="bg-background-secondary text-foreground"
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default NeedStatusSelect;
