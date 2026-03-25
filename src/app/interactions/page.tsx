import Link from "next/link";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InteractionType } from "@/generated/prisma/enums";
import { InteractionsFilters } from "./interactions-filters";

interface SearchParams {
  type?: string;
  minScore?: string;
  maxScore?: string;
}

export default async function InteractionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const typeFilter = params.type;
  const minScore = params.minScore ? parseInt(params.minScore, 10) : undefined;
  const maxScore = params.maxScore ? parseInt(params.maxScore, 10) : undefined;

  const interactions = await prisma.interaction.findMany({
    where: {
      ...(typeFilter && typeFilter !== "all" ? { type: typeFilter as InteractionType } : {}),
      ...(minScore !== undefined || maxScore !== undefined
        ? {
            score: {
              ...(minScore !== undefined ? { gte: minScore } : {}),
              ...(maxScore !== undefined ? { lte: maxScore } : {}),
            },
          }
        : {}),
    },
    include: {
      entity: {
        select: {
          id: true,
          displayName: true,
        },
      },
      allocation: {
        select: {
          id: true,
          feedId: true,
        },
      },
    },
    orderBy: {
      happenedAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Interactions</h1>
          <p className="text-foreground-muted">
            Track communications and events with partners
          </p>
        </div>
        <Link href="/interactions/new">
          <Button>New Interaction</Button>
        </Link>
      </div>

      {/* Filters */}
      <InteractionsFilters
        currentType={typeFilter}
        currentMinScore={minScore}
        currentMaxScore={maxScore}
      />

      {/* Interactions List */}
      <div className="rounded-lg border border-border bg-background-tertiary">
        {interactions.length === 0 ? (
          <div className="p-8 text-center text-foreground-muted">
            No interactions found. Create your first interaction to get started.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {interactions.map((interaction) => (
              <Link
                key={interaction.id}
                href={`/interactions/${interaction.id}`}
                className="block p-4 hover:bg-background-secondary transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <InteractionTypeBadge type={interaction.type} />
                      <ScoreDisplay score={interaction.score} />
                    </div>
                    <p className="text-sm text-foreground line-clamp-2 mb-2">
                      {interaction.summary}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-foreground-muted">
                      <span>
                        Partner:{" "}
                        <span className="text-brand">
                          {interaction.entity.displayName}
                        </span>
                      </span>
                      {interaction.allocation && (
                        <span>
                          Allocation: {interaction.allocation.feedId || interaction.allocation.id.slice(0, 8)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-foreground-muted whitespace-nowrap">
                    {formatDateTime(interaction.happenedAt)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InteractionTypeBadge({ type }: { type: InteractionType }) {
  const variants: Record<InteractionType, "default" | "secondary" | "success" | "warning" | "destructive"> = {
    Call: "default",
    Meeting: "default",
    Conference: "secondary",
    Warning: "warning",
    Compliment: "success",
    Issue: "destructive",
    FollowUp: "secondary",
  };

  return (
    <Badge variant={variants[type]}>
      {type}
    </Badge>
  );
}

function ScoreDisplay({ score }: { score: number | null }) {
  if (score === null) return null;

  const stars = Array.from({ length: 5 }, (_, i) => (
    <span
      key={i}
      className={i < score ? "text-yellow-400" : "text-foreground-muted/30"}
    >
      *
    </span>
  ));

  return (
    <span className="text-sm font-mono flex items-center gap-0.5" title={`Score: ${score}/5`}>
      {stars}
    </span>
  );
}

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}
