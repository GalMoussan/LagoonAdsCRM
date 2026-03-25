"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { InteractionType } from "@/generated/prisma/enums";

export interface CreateInteractionInput {
  entityId: string;
  allocationId?: string | null;
  type: InteractionType;
  score?: number | null;
  summary: string;
  nextAction?: string | null;
  happenedAt: string;
}

export interface UpdateInteractionInput {
  entityId: string;
  allocationId?: string | null;
  type: InteractionType;
  score?: number | null;
  summary: string;
  nextAction?: string | null;
  happenedAt: string;
}

export async function createInteraction(input: CreateInteractionInput) {
  const interaction = await prisma.interaction.create({
    data: {
      entityId: input.entityId,
      allocationId: input.allocationId || null,
      type: input.type,
      score: input.score ?? null,
      summary: input.summary,
      nextAction: input.nextAction || null,
      happenedAt: new Date(input.happenedAt),
    },
  });

  revalidatePath("/interactions");
  revalidatePath(`/partners/${input.entityId}`);
  redirect(`/interactions/${interaction.id}`);
}

export async function updateInteraction(id: string, input: UpdateInteractionInput) {
  const interaction = await prisma.interaction.update({
    where: { id },
    data: {
      entityId: input.entityId,
      allocationId: input.allocationId || null,
      type: input.type,
      score: input.score ?? null,
      summary: input.summary,
      nextAction: input.nextAction || null,
      happenedAt: new Date(input.happenedAt),
    },
  });

  revalidatePath("/interactions");
  revalidatePath(`/interactions/${id}`);
  revalidatePath(`/partners/${input.entityId}`);
  redirect(`/interactions/${interaction.id}`);
}

export async function deleteInteraction(id: string) {
  const interaction = await prisma.interaction.findUnique({
    where: { id },
    select: { entityId: true },
  });

  await prisma.interaction.delete({
    where: { id },
  });

  revalidatePath("/interactions");
  if (interaction) {
    revalidatePath(`/partners/${interaction.entityId}`);
  }
  redirect("/interactions");
}
