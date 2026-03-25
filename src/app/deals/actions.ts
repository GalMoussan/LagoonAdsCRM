"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import type {
  OpportunityType,
  OpportunityStatus,
  AgreementStatus,
  ActivityStatus,
  FinancialStatus,
} from "@/generated/prisma/enums";

// =============================================================================
// OPPORTUNITY ACTIONS
// =============================================================================

export async function createOpportunity(formData: FormData) {
  const name = formData.get("name") as string;
  const type = formData.get("type") as OpportunityType;
  const status = (formData.get("status") as OpportunityStatus) || "Lead";
  const agreementStatus =
    (formData.get("agreementStatus") as AgreementStatus) || "None";
  const activityStatus =
    (formData.get("activityStatus") as ActivityStatus) || "Active";
  const financialStatus =
    (formData.get("financialStatus") as FinancialStatus) || "Receivable";
  const advertiserEntityId = formData.get("advertiserEntityId") as string | null;
  const publisherEntityId = formData.get("publisherEntityId") as string | null;

  if (!name || !type) {
    return { error: "Name and type are required" };
  }

  try {
    const opportunity = await prisma.opportunity.create({
      data: {
        name,
        type,
        status,
        agreementStatus,
        activityStatus,
        financialStatus,
        ...(advertiserEntityId ? { advertiserEntityId } : {}),
        ...(publisherEntityId ? { publisherEntityId } : {}),
      },
    });

    revalidatePath("/deals");
    return { success: true, id: opportunity.id };
  } catch (error) {
    console.error("Failed to create opportunity:", error);
    return { error: "Failed to create opportunity" };
  }
}

export async function updateOpportunity(id: string, formData: FormData) {
  const name = formData.get("name") as string;
  const type = formData.get("type") as OpportunityType;
  const status = formData.get("status") as OpportunityStatus;
  const agreementStatus = formData.get("agreementStatus") as AgreementStatus;
  const activityStatus = formData.get("activityStatus") as ActivityStatus;
  const financialStatus = formData.get("financialStatus") as FinancialStatus;
  const advertiserEntityId = formData.get("advertiserEntityId") as string | null;
  const publisherEntityId = formData.get("publisherEntityId") as string | null;

  if (!name || !type) {
    return { error: "Name and type are required" };
  }

  try {
    await prisma.opportunity.update({
      where: { id },
      data: {
        name,
        type,
        status,
        agreementStatus,
        activityStatus,
        financialStatus,
        advertiserEntityId: advertiserEntityId || null,
        publisherEntityId: publisherEntityId || null,
      },
    });

    revalidatePath("/deals");
    revalidatePath(`/deals/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update opportunity:", error);
    return { error: "Failed to update opportunity" };
  }
}

export async function deleteOpportunity(id: string) {
  try {
    await prisma.opportunity.delete({
      where: { id },
    });

    revalidatePath("/deals");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete opportunity:", error);
    return { error: "Failed to delete opportunity" };
  }
}

// =============================================================================
// OPPORTUNITY TERM ACTIONS
// =============================================================================

export async function createTerm(formData: FormData) {
  const opportunityId = formData.get("opportunityId") as string;
  const key = formData.get("key") as string;
  const value = formData.get("value") as string;

  if (!opportunityId || !key || !value) {
    return { error: "Opportunity ID, key, and value are required" };
  }

  try {
    await prisma.opportunityTerm.create({
      data: {
        opportunityId,
        key,
        value,
      },
    });

    revalidatePath(`/deals/${opportunityId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to create term:", error);
    return { error: "Failed to create term" };
  }
}

export async function updateTerm(id: string, formData: FormData) {
  const key = formData.get("key") as string;
  const value = formData.get("value") as string;
  const opportunityId = formData.get("opportunityId") as string;

  if (!key || !value) {
    return { error: "Key and value are required" };
  }

  try {
    await prisma.opportunityTerm.update({
      where: { id },
      data: {
        key,
        value,
      },
    });

    if (opportunityId) {
      revalidatePath(`/deals/${opportunityId}`);
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to update term:", error);
    return { error: "Failed to update term" };
  }
}

export async function deleteTerm(id: string, opportunityId: string) {
  try {
    await prisma.opportunityTerm.delete({
      where: { id },
    });

    revalidatePath(`/deals/${opportunityId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to delete term:", error);
    return { error: "Failed to delete term" };
  }
}
