"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { MatchStatus } from "@/generated/prisma/enums";

export interface CreateMatchSuggestionInput {
  sourceEntityId: string;
  targetEntityId: string;
  reason: string;
  score?: number | null;
  notes?: string | null;
}

export interface UpdateMatchSuggestionInput {
  sourceEntityId: string;
  targetEntityId: string;
  reason: string;
  score?: number | null;
  status: MatchStatus;
  notes?: string | null;
}

export async function createMatchSuggestion(input: CreateMatchSuggestionInput) {
  const matchSuggestion = await prisma.matchSuggestion.create({
    data: {
      sourceEntityId: input.sourceEntityId,
      targetEntityId: input.targetEntityId,
      reason: input.reason,
      score: input.score ?? null,
      status: "Suggested",
      notes: input.notes || null,
    },
  });

  revalidatePath("/match-suggestions");
  revalidatePath(`/partners/${input.sourceEntityId}`);
  revalidatePath(`/partners/${input.targetEntityId}`);
  redirect(`/match-suggestions/${matchSuggestion.id}`);
}

export async function updateMatchSuggestion(id: string, input: UpdateMatchSuggestionInput) {
  const matchSuggestion = await prisma.matchSuggestion.update({
    where: { id },
    data: {
      sourceEntityId: input.sourceEntityId,
      targetEntityId: input.targetEntityId,
      reason: input.reason,
      score: input.score ?? null,
      status: input.status,
      notes: input.notes || null,
    },
  });

  revalidatePath("/match-suggestions");
  revalidatePath(`/match-suggestions/${id}`);
  revalidatePath(`/partners/${input.sourceEntityId}`);
  revalidatePath(`/partners/${input.targetEntityId}`);
  redirect(`/match-suggestions/${matchSuggestion.id}`);
}

export async function updateMatchSuggestionStatus(id: string, status: MatchStatus) {
  const matchSuggestion = await prisma.matchSuggestion.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/match-suggestions");
  revalidatePath(`/match-suggestions/${id}`);
  revalidatePath(`/partners/${matchSuggestion.sourceEntityId}`);
  revalidatePath(`/partners/${matchSuggestion.targetEntityId}`);
}

export async function deleteMatchSuggestion(id: string) {
  const matchSuggestion = await prisma.matchSuggestion.findUnique({
    where: { id },
    select: { sourceEntityId: true, targetEntityId: true },
  });

  await prisma.matchSuggestion.delete({
    where: { id },
  });

  revalidatePath("/match-suggestions");
  if (matchSuggestion) {
    revalidatePath(`/partners/${matchSuggestion.sourceEntityId}`);
    revalidatePath(`/partners/${matchSuggestion.targetEntityId}`);
  }
  redirect("/match-suggestions");
}
