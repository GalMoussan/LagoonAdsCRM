"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import {
  EntityType,
  PreferredChannel,
  ComplianceStatus,
  RoleType,
  NeedStatus,
} from "@/generated/prisma/enums";

// =============================================================================
// ENTITY (PARTNER) ACTIONS
// =============================================================================

export interface CreateEntityInput {
  legalName: string;
  displayName: string;
  entityType: EntityType;
  website?: string;
  country?: string;
  preferredChannel: PreferredChannel;
  complianceStatus: ComplianceStatus;
  reliabilityScore?: number;
  opportunityRank?: number;
  generalNotes?: string;
  initialRoles?: RoleType[];
}

export async function createEntity(formData: FormData) {
  const legalName = formData.get("legalName") as string;
  const displayName = formData.get("displayName") as string;
  const entityType = formData.get("entityType") as EntityType;
  const website = formData.get("website") as string | null;
  const country = formData.get("country") as string | null;
  const preferredChannel = formData.get("preferredChannel") as PreferredChannel;
  const complianceStatus = formData.get("complianceStatus") as ComplianceStatus;
  const reliabilityScoreStr = formData.get("reliabilityScore") as string | null;
  const opportunityRankStr = formData.get("opportunityRank") as string | null;
  const generalNotes = formData.get("generalNotes") as string | null;
  const rolesStr = formData.getAll("roles") as string[];

  // Validate required fields
  if (!legalName || !displayName || !entityType || !preferredChannel || !complianceStatus) {
    throw new Error("Missing required fields");
  }

  const reliabilityScore = reliabilityScoreStr ? parseInt(reliabilityScoreStr, 10) : null;
  const opportunityRank = opportunityRankStr ? parseInt(opportunityRankStr, 10) : null;

  const entity = await prisma.entity.create({
    data: {
      legalName,
      displayName,
      entityType,
      website: website || null,
      country: country || null,
      preferredChannel,
      complianceStatus,
      reliabilityScore,
      opportunityRank,
      generalNotes: generalNotes || null,
      roles: {
        create: rolesStr.map((role) => ({
          role: role as RoleType,
        })),
      },
    },
  });

  revalidatePath("/partners");
  redirect(`/partners/${entity.id}`);
}

export interface UpdateEntityInput {
  legalName?: string;
  displayName?: string;
  entityType?: EntityType;
  website?: string | null;
  country?: string | null;
  preferredChannel?: PreferredChannel;
  complianceStatus?: ComplianceStatus;
  reliabilityScore?: number | null;
  opportunityRank?: number | null;
  generalNotes?: string | null;
}

export async function updateEntity(id: string, formData: FormData) {
  const legalName = formData.get("legalName") as string;
  const displayName = formData.get("displayName") as string;
  const entityType = formData.get("entityType") as EntityType;
  const website = formData.get("website") as string | null;
  const country = formData.get("country") as string | null;
  const preferredChannel = formData.get("preferredChannel") as PreferredChannel;
  const complianceStatus = formData.get("complianceStatus") as ComplianceStatus;
  const reliabilityScoreStr = formData.get("reliabilityScore") as string | null;
  const opportunityRankStr = formData.get("opportunityRank") as string | null;
  const generalNotes = formData.get("generalNotes") as string | null;

  // Validate required fields
  if (!legalName || !displayName || !entityType || !preferredChannel || !complianceStatus) {
    throw new Error("Missing required fields");
  }

  const reliabilityScore = reliabilityScoreStr ? parseInt(reliabilityScoreStr, 10) : null;
  const opportunityRank = opportunityRankStr ? parseInt(opportunityRankStr, 10) : null;

  await prisma.entity.update({
    where: { id },
    data: {
      legalName,
      displayName,
      entityType,
      website: website || null,
      country: country || null,
      preferredChannel,
      complianceStatus,
      reliabilityScore,
      opportunityRank,
      generalNotes: generalNotes || null,
    },
  });

  revalidatePath("/partners");
  revalidatePath(`/partners/${id}`);
  redirect(`/partners/${id}`);
}

export async function deleteEntity(id: string) {
  await prisma.entity.delete({
    where: { id },
  });

  revalidatePath("/partners");
  redirect("/partners");
}

// =============================================================================
// CONTACT ACTIONS
// =============================================================================

export async function createContact(entityId: string, formData: FormData) {
  const fullName = formData.get("fullName") as string;
  const title = formData.get("title") as string | null;
  const email = formData.get("email") as string | null;
  const phone = formData.get("phone") as string | null;
  const telegramHandle = formData.get("telegramHandle") as string | null;
  const whatsappNumber = formData.get("whatsappNumber") as string | null;
  const isPrimary = formData.get("isPrimary") === "true";

  if (!fullName) {
    throw new Error("Full name is required");
  }

  await prisma.contact.create({
    data: {
      entityId,
      fullName,
      title: title || null,
      email: email || null,
      phone: phone || null,
      telegramHandle: telegramHandle || null,
      whatsappNumber: whatsappNumber || null,
      isPrimary,
    },
  });

  revalidatePath(`/partners/${entityId}`);
}

export async function updateContact(
  contactId: string,
  entityId: string,
  formData: FormData
) {
  const fullName = formData.get("fullName") as string;
  const title = formData.get("title") as string | null;
  const email = formData.get("email") as string | null;
  const phone = formData.get("phone") as string | null;
  const telegramHandle = formData.get("telegramHandle") as string | null;
  const whatsappNumber = formData.get("whatsappNumber") as string | null;
  const isPrimary = formData.get("isPrimary") === "true";

  if (!fullName) {
    throw new Error("Full name is required");
  }

  await prisma.contact.update({
    where: { id: contactId },
    data: {
      fullName,
      title: title || null,
      email: email || null,
      phone: phone || null,
      telegramHandle: telegramHandle || null,
      whatsappNumber: whatsappNumber || null,
      isPrimary,
    },
  });

  revalidatePath(`/partners/${entityId}`);
}

export async function deleteContact(contactId: string, entityId: string) {
  await prisma.contact.delete({
    where: { id: contactId },
  });

  revalidatePath(`/partners/${entityId}`);
}

// =============================================================================
// ENTITY ROLE ACTIONS
// =============================================================================

export async function addEntityRole(entityId: string, formData: FormData) {
  const role = formData.get("role") as RoleType;

  if (!role) {
    throw new Error("Role is required");
  }

  // Check if role already exists
  const existingRole = await prisma.entityRole.findUnique({
    where: {
      entityId_role: {
        entityId,
        role,
      },
    },
  });

  if (existingRole) {
    // Role already exists, skip creation
    return;
  }

  await prisma.entityRole.create({
    data: {
      entityId,
      role,
    },
  });

  revalidatePath(`/partners/${entityId}`);
}

export async function removeEntityRole(roleId: string, entityId: string) {
  await prisma.entityRole.delete({
    where: { id: roleId },
  });

  revalidatePath(`/partners/${entityId}`);
}

// =============================================================================
// CAPABILITY ACTIONS
// =============================================================================

export async function createCapability(entityId: string, formData: FormData) {
  const categoryKey = formData.get("categoryKey") as string;
  const value = formData.get("value") as string;
  const notes = formData.get("notes") as string | null;

  if (!categoryKey || !value) {
    throw new Error("Category key and value are required");
  }

  await prisma.capability.create({
    data: {
      entityId,
      categoryKey,
      value,
      notes: notes || null,
    },
  });

  revalidatePath(`/partners/${entityId}`);
}

export async function deleteCapability(capabilityId: string, entityId: string) {
  await prisma.capability.delete({
    where: { id: capabilityId },
  });

  revalidatePath(`/partners/${entityId}`);
}

// =============================================================================
// NEED ACTIONS
// =============================================================================

export async function createNeed(entityId: string, formData: FormData) {
  const categoryKey = formData.get("categoryKey") as string;
  const value = formData.get("value") as string;

  if (!categoryKey || !value) {
    throw new Error("Category key and value are required");
  }

  await prisma.need.create({
    data: {
      entityId,
      categoryKey,
      value,
      needStatus: NeedStatus.Open,
    },
  });

  revalidatePath(`/partners/${entityId}`);
}

export async function updateNeedStatus(
  needId: string,
  entityId: string,
  formData: FormData
) {
  const needStatus = formData.get("needStatus") as NeedStatus;

  if (!needStatus) {
    throw new Error("Need status is required");
  }

  await prisma.need.update({
    where: { id: needId },
    data: {
      needStatus,
    },
  });

  revalidatePath(`/partners/${entityId}`);
}

export async function deleteNeed(needId: string, entityId: string) {
  await prisma.need.delete({
    where: { id: needId },
  });

  revalidatePath(`/partners/${entityId}`);
}

// =============================================================================
// SIGNED AGREEMENT ACTIONS
// =============================================================================

export async function createSignedAgreement(entityId: string, formData: FormData) {
  const title = formData.get("title") as string;
  const signedDateStr = formData.get("signedDate") as string | null;
  const url = formData.get("url") as string | null;
  const notes = formData.get("notes") as string | null;

  if (!title) {
    throw new Error("Title is required");
  }

  const signedDate = signedDateStr ? new Date(signedDateStr) : null;

  await prisma.signedAgreement.create({
    data: {
      entityId,
      title,
      signedDate,
      url: url || null,
      notes: notes || null,
    },
  });

  revalidatePath(`/partners/${entityId}`);
}

export async function deleteSignedAgreement(agreementId: string, entityId: string) {
  await prisma.signedAgreement.delete({
    where: { id: agreementId },
  });

  revalidatePath(`/partners/${entityId}`);
}
