import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { InteractionForm } from "../../interaction-form";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditInteractionPage({ params }: PageProps) {
  const { id } = await params;

  const [interaction, entities, allocations] = await Promise.all([
    prisma.interaction.findUnique({
      where: { id },
    }),
    prisma.entity.findMany({
      select: {
        id: true,
        displayName: true,
      },
      orderBy: {
        displayName: "asc",
      },
    }),
    prisma.allocation.findMany({
      select: {
        id: true,
        feedId: true,
        advertiserEntity: {
          select: { displayName: true },
        },
        publisherEntity: {
          select: { displayName: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  if (!interaction) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Interaction</h1>
        <p className="text-foreground-muted">
          Update interaction details
        </p>
      </div>

      {/* Form */}
      <div className="max-w-2xl">
        <InteractionForm
          entities={entities}
          allocations={allocations.map((a) => ({
            id: a.id,
            label: a.feedId || `${a.advertiserEntity.displayName} - ${a.publisherEntity.displayName}`,
          }))}
          interaction={interaction}
        />
      </div>
    </div>
  );
}
