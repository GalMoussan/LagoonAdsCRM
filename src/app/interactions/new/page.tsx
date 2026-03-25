import prisma from "@/lib/db";
import { InteractionForm } from "../interaction-form";

interface SearchParams {
  entityId?: string;
}

export default async function NewInteractionPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const prefilledEntityId = params.entityId;

  const [entities, allocations] = await Promise.all([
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">New Interaction</h1>
        <p className="text-foreground-muted">
          Log a new interaction with a partner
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
          prefilledEntityId={prefilledEntityId}
        />
      </div>
    </div>
  );
}
