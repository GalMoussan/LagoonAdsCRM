"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import type { AllocationStatus } from "@/generated/prisma/enums";

// =============================================================================
// ALLOCATION ACTIONS
// =============================================================================

export async function createAllocation(formData: FormData) {
  const opportunityId = formData.get("opportunityId") as string;
  const advertiserEntityId = formData.get("advertiserEntityId") as string;
  const publisherEntityId = formData.get("publisherEntityId") as string;
  const status = (formData.get("status") as AllocationStatus) || "New";
  const feedId = formData.get("feedId") as string | null;
  const revsharePercentRaw = formData.get("revsharePercent") as string | null;
  const manualApprovalRequired = formData.get("manualApprovalRequired") === "true";
  const externalDashboardUrl = formData.get("externalDashboardUrl") as string | null;

  if (!opportunityId || !advertiserEntityId || !publisherEntityId) {
    return { error: "Opportunity, advertiser, and publisher are required" };
  }

  const revsharePercent = revsharePercentRaw
    ? parseFloat(revsharePercentRaw)
    : null;

  try {
    const allocation = await prisma.allocation.create({
      data: {
        opportunityId,
        advertiserEntityId,
        publisherEntityId,
        status,
        ...(feedId ? { feedId } : {}),
        ...(revsharePercent !== null ? { revsharePercent } : {}),
        manualApprovalRequired,
        ...(externalDashboardUrl ? { externalDashboardUrl } : {}),
      },
    });

    revalidatePath("/allocations");
    revalidatePath(`/deals/${opportunityId}`);
    return { success: true, id: allocation.id };
  } catch (error) {
    console.error("Failed to create allocation:", error);
    return { error: "Failed to create allocation" };
  }
}

export async function updateAllocation(id: string, formData: FormData) {
  const opportunityId = formData.get("opportunityId") as string;
  const advertiserEntityId = formData.get("advertiserEntityId") as string;
  const publisherEntityId = formData.get("publisherEntityId") as string;
  const status = formData.get("status") as AllocationStatus;
  const feedIdValue = formData.get("feedId") as string | null;
  const revsharePercentRaw = formData.get("revsharePercent") as string | null;
  const manualApprovalRequired = formData.get("manualApprovalRequired") === "true";
  const externalDashboardUrl = formData.get("externalDashboardUrl") as string | null;

  if (!opportunityId || !advertiserEntityId || !publisherEntityId) {
    return { error: "Opportunity, advertiser, and publisher are required" };
  }

  const revsharePercent = revsharePercentRaw
    ? parseFloat(revsharePercentRaw)
    : null;

  try {
    // Fetch current allocation to get the current opportunityId for revalidation
    const currentAllocation = await prisma.allocation.findUnique({
      where: { id },
      select: { opportunityId: true },
    });

    await prisma.allocation.update({
      where: { id },
      data: {
        opportunityId,
        advertiserEntityId,
        publisherEntityId,
        status,
        // CRITICAL: feedId guard - only update feedId if a value is provided
        // This prevents clearing feedId when the field is left blank
        ...(feedIdValue ? { feedId: feedIdValue } : {}),
        ...(revsharePercent !== null ? { revsharePercent } : {}),
        manualApprovalRequired,
        externalDashboardUrl: externalDashboardUrl || null,
      },
    });

    revalidatePath("/allocations");
    revalidatePath(`/allocations/${id}`);
    revalidatePath(`/deals/${opportunityId}`);
    if (currentAllocation && currentAllocation.opportunityId !== opportunityId) {
      revalidatePath(`/deals/${currentAllocation.opportunityId}`);
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to update allocation:", error);
    return { error: "Failed to update allocation" };
  }
}

export async function deleteAllocation(id: string) {
  try {
    const allocation = await prisma.allocation.findUnique({
      where: { id },
      select: { opportunityId: true },
    });

    await prisma.allocation.delete({
      where: { id },
    });

    revalidatePath("/allocations");
    if (allocation) {
      revalidatePath(`/deals/${allocation.opportunityId}`);
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to delete allocation:", error);
    return { error: "Failed to delete allocation" };
  }
}
