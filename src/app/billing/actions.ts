"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/db";
import type {
  FinanceRecordType,
  PaymentStatus,
} from "@/generated/prisma/client";

// =============================================================================
// FINANCE RECORD ACTIONS
// =============================================================================

export interface CreateFinanceRecordInput {
  recordType: FinanceRecordType;
  entityId: string;
  amount: number;
  currency?: string;
  periodLabel?: string;
  status?: PaymentStatus;
  thresholdReached?: boolean;
  overrideThreshold?: boolean;
  notes?: string;
  actionNotes?: string;
  communicationNotes?: string;
  isAttentionNeeded?: boolean;
}

export async function createFinanceRecord(input: CreateFinanceRecordInput) {
  try {
    const financeRecord = await prisma.financeRecord.create({
      data: {
        recordType: input.recordType,
        entityId: input.entityId,
        amount: input.amount,
        currency: input.currency ?? "USD",
        periodLabel: input.periodLabel,
        status: input.status ?? "Expected",
        thresholdReached: input.thresholdReached ?? false,
        overrideThreshold: input.overrideThreshold ?? false,
        notes: input.notes,
        actionNotes: input.actionNotes,
        communicationNotes: input.communicationNotes,
        isAttentionNeeded: input.isAttentionNeeded ?? false,
      },
    });

    revalidatePath("/billing");
    return { success: true, data: financeRecord };
  } catch (error) {
    console.error("Error creating finance record:", error);
    return { success: false, error: "Failed to create finance record" };
  }
}

export interface UpdateFinanceRecordInput {
  id: string;
  recordType?: FinanceRecordType;
  entityId?: string;
  amount?: number;
  currency?: string;
  periodLabel?: string;
  status?: PaymentStatus;
  thresholdReached?: boolean;
  overrideThreshold?: boolean;
  receivedOrPaidAt?: Date | null;
  notes?: string;
  actionNotes?: string;
  communicationNotes?: string;
  isAttentionNeeded?: boolean;
}

export async function updateFinanceRecord(input: UpdateFinanceRecordInput) {
  try {
    const { id, ...data } = input;

    const financeRecord = await prisma.financeRecord.update({
      where: { id },
      data,
    });

    revalidatePath("/billing");
    revalidatePath(`/billing/${id}`);
    return { success: true, data: financeRecord };
  } catch (error) {
    console.error("Error updating finance record:", error);
    return { success: false, error: "Failed to update finance record" };
  }
}

export async function deleteFinanceRecord(id: string) {
  try {
    await prisma.financeRecord.delete({
      where: { id },
    });

    revalidatePath("/billing");
    return { success: true };
  } catch (error) {
    console.error("Error deleting finance record:", error);
    return { success: false, error: "Failed to delete finance record" };
  }
}

export async function updateFinanceRecordStatus(
  id: string,
  status: PaymentStatus
) {
  try {
    const updateData: { status: PaymentStatus; receivedOrPaidAt?: Date } = {
      status,
    };

    // Set receivedOrPaidAt when status changes to Received or Paid
    if (status === "Received" || status === "Paid") {
      updateData.receivedOrPaidAt = new Date();
    }

    const financeRecord = await prisma.financeRecord.update({
      where: { id },
      data: updateData,
    });

    revalidatePath("/billing");
    revalidatePath(`/billing/${id}`);
    return { success: true, data: financeRecord };
  } catch (error) {
    console.error("Error updating finance record status:", error);
    return { success: false, error: "Failed to update status" };
  }
}

export async function toggleAttentionFlag(id: string) {
  try {
    const current = await prisma.financeRecord.findUnique({
      where: { id },
      select: { isAttentionNeeded: true },
    });

    if (!current) {
      return { success: false, error: "Finance record not found" };
    }

    const financeRecord = await prisma.financeRecord.update({
      where: { id },
      data: { isAttentionNeeded: !current.isAttentionNeeded },
    });

    revalidatePath("/billing");
    revalidatePath(`/billing/${id}`);
    return { success: true, data: financeRecord };
  } catch (error) {
    console.error("Error toggling attention flag:", error);
    return { success: false, error: "Failed to toggle attention flag" };
  }
}

// =============================================================================
// FINANCE LINE ACTIONS
// =============================================================================

export interface CreateFinanceLineInput {
  financeRecordId: string;
  searchChannel?: string;
  lineDate?: Date;
  revenue: number;
  publisherShare?: number;
  companyShare?: number;
}

export async function createFinanceLine(input: CreateFinanceLineInput) {
  try {
    const financeLine = await prisma.financeLine.create({
      data: {
        financeRecordId: input.financeRecordId,
        searchChannel: input.searchChannel,
        lineDate: input.lineDate,
        revenue: input.revenue,
        publisherShare: input.publisherShare,
        companyShare: input.companyShare,
      },
    });

    revalidatePath(`/billing/${input.financeRecordId}`);
    return { success: true, data: financeLine };
  } catch (error) {
    console.error("Error creating finance line:", error);
    return { success: false, error: "Failed to create finance line" };
  }
}

export interface UpdateFinanceLineInput {
  id: string;
  searchChannel?: string;
  lineDate?: Date | null;
  revenue?: number;
  publisherShare?: number | null;
  companyShare?: number | null;
}

export async function updateFinanceLine(input: UpdateFinanceLineInput) {
  try {
    const { id, ...data } = input;

    const financeLine = await prisma.financeLine.update({
      where: { id },
      data,
      include: { financeRecord: { select: { id: true } } },
    });

    revalidatePath(`/billing/${financeLine.financeRecord.id}`);
    return { success: true, data: financeLine };
  } catch (error) {
    console.error("Error updating finance line:", error);
    return { success: false, error: "Failed to update finance line" };
  }
}

export async function deleteFinanceLine(id: string, financeRecordId: string) {
  try {
    await prisma.financeLine.delete({
      where: { id },
    });

    revalidatePath(`/billing/${financeRecordId}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting finance line:", error);
    return { success: false, error: "Failed to delete finance line" };
  }
}

// =============================================================================
// ALLOCATION LINK ACTIONS
// =============================================================================

export interface LinkAllocationInput {
  financeRecordId: string;
  allocationId: string;
  amount?: number;
  notes?: string;
}

export async function linkAllocation(input: LinkAllocationInput) {
  try {
    const allocation = await prisma.financeRecordAllocation.create({
      data: {
        financeRecordId: input.financeRecordId,
        allocationId: input.allocationId,
        amount: input.amount,
        notes: input.notes,
      },
    });

    revalidatePath(`/billing/${input.financeRecordId}`);
    return { success: true, data: allocation };
  } catch (error) {
    console.error("Error linking allocation:", error);
    return { success: false, error: "Failed to link allocation" };
  }
}

export async function unlinkAllocation(id: string, financeRecordId: string) {
  try {
    await prisma.financeRecordAllocation.delete({
      where: { id },
    });

    revalidatePath(`/billing/${financeRecordId}`);
    return { success: true };
  } catch (error) {
    console.error("Error unlinking allocation:", error);
    return { success: false, error: "Failed to unlink allocation" };
  }
}

// =============================================================================
// DATA FETCHING
// =============================================================================

export type BillingFilter =
  | "all"
  | "incoming"
  | "outgoing"
  | "action"
  | "ready"
  | "settled"
  | "current"
  | "historical";

export async function getFinanceRecords(filter: BillingFilter = "all") {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7); // e.g., "2026-03"

    type WhereClause = {
      recordType?: FinanceRecordType;
      isAttentionNeeded?: boolean;
      status?: PaymentStatus;
      periodLabel?:
        | { equals: string }
        | { lt: string }
        | { not: null; lt: string };
      NOT?: { periodLabel: null };
    };

    let where: WhereClause = {};

    switch (filter) {
      case "incoming":
        where = { recordType: "IncomingPayment" };
        break;
      case "outgoing":
        where = { recordType: "OutgoingPayout" };
        break;
      case "action":
        where = { isAttentionNeeded: true };
        break;
      case "ready":
        where = { status: "Ready" };
        break;
      case "settled":
        where = { status: "Paid" };
        break;
      case "current":
        where = { periodLabel: { equals: currentMonth } };
        break;
      case "historical":
        where = { NOT: { periodLabel: null }, periodLabel: { lt: currentMonth } };
        break;
      default:
        where = {};
    }

    const records = await prisma.financeRecord.findMany({
      where,
      include: {
        entity: {
          select: {
            id: true,
            displayName: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data: records };
  } catch (error) {
    console.error("Error fetching finance records:", error);
    return { success: false, error: "Failed to fetch finance records" };
  }
}

export async function getFinanceRecordById(id: string) {
  try {
    const record = await prisma.financeRecord.findUnique({
      where: { id },
      include: {
        entity: {
          select: {
            id: true,
            displayName: true,
            legalName: true,
          },
        },
        lines: {
          orderBy: { createdAt: "desc" },
        },
        allocations: {
          include: {
            allocation: {
              include: {
                advertiserEntity: {
                  select: { id: true, displayName: true },
                },
                publisherEntity: {
                  select: { id: true, displayName: true },
                },
              },
            },
          },
        },
      },
    });

    if (!record) {
      return { success: false, error: "Finance record not found" };
    }

    return { success: true, data: record };
  } catch (error) {
    console.error("Error fetching finance record:", error);
    return { success: false, error: "Failed to fetch finance record" };
  }
}

export async function getEntities() {
  try {
    const entities = await prisma.entity.findMany({
      select: {
        id: true,
        displayName: true,
        legalName: true,
      },
      orderBy: { displayName: "asc" },
    });

    return { success: true, data: entities };
  } catch (error) {
    console.error("Error fetching entities:", error);
    return { success: false, error: "Failed to fetch entities" };
  }
}

export async function getAvailableAllocations(financeRecordId: string) {
  try {
    // Get currently linked allocation IDs
    const linkedAllocations = await prisma.financeRecordAllocation.findMany({
      where: { financeRecordId },
      select: { allocationId: true },
    });

    const linkedIds = linkedAllocations.map((a) => a.allocationId);

    // Get allocations not yet linked to this finance record
    const allocations = await prisma.allocation.findMany({
      where: {
        id: { notIn: linkedIds.length > 0 ? linkedIds : undefined },
      },
      include: {
        advertiserEntity: {
          select: { id: true, displayName: true },
        },
        publisherEntity: {
          select: { id: true, displayName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, data: allocations };
  } catch (error) {
    console.error("Error fetching available allocations:", error);
    return { success: false, error: "Failed to fetch allocations" };
  }
}
