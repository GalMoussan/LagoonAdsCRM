import Link from "next/link";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MatchStatus } from "@/generated/prisma/enums";
import { MatchSuggestionsFilters } from "./match-suggestions-filters";

interface SearchParams {
  status?: string;
}

export default async function MatchSuggestionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const statusFilter = params.status;

  const matchSuggestions = await prisma.matchSuggestion.findMany({
    where: {
      ...(statusFilter && statusFilter !== "all"
        ? { status: statusFilter as MatchStatus }
        : {}),
    },
    include: {
      sourceEntity: {
        select: {
          id: true,
          displayName: true,
        },
      },
      targetEntity: {
        select: {
          id: true,
          displayName: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Match Suggestions</h1>
          <p className="text-foreground-muted">
            View and manage partner match suggestions
          </p>
        </div>
        <Link href="/match-suggestions/new">
          <Button>New Match</Button>
        </Link>
      </div>

      {/* Filters */}
      <MatchSuggestionsFilters currentStatus={statusFilter} />

      {/* Match Suggestions List */}
      <div className="rounded-lg border border-border bg-background-tertiary">
        {matchSuggestions.length === 0 ? (
          <div className="p-8 text-center text-foreground-muted">
            No match suggestions found. Create your first match to get started.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {matchSuggestions.map((match) => (
              <Link
                key={match.id}
                href={`/match-suggestions/${match.id}`}
                className="block p-4 hover:bg-background-secondary transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-brand font-medium">
                          {match.sourceEntity.displayName}
                        </span>
                        <span className="text-foreground-muted">-&gt;</span>
                        <span className="text-brand font-medium">
                          {match.targetEntity.displayName}
                        </span>
                      </div>
                      <MatchStatusBadge status={match.status} />
                    </div>
                    <p className="text-sm text-foreground-muted line-clamp-2">
                      {match.reason}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {match.score !== null && (
                      <ScoreDisplay score={match.score} />
                    )}
                    <span className="text-xs text-foreground-muted">
                      {formatDate(match.createdAt)}
                    </span>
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

function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const variants: Record<MatchStatus, "default" | "secondary" | "success" | "warning" | "destructive"> = {
    Suggested: "default",
    Reviewed: "secondary",
    Accepted: "success",
    Rejected: "destructive",
  };

  return (
    <Badge variant={variants[status]}>
      {status}
    </Badge>
  );
}

function ScoreDisplay({ score }: { score: number }) {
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

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(date));
}
