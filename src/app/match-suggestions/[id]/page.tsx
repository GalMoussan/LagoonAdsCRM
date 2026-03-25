import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MatchStatus } from "@/generated/prisma/enums";
import { DeleteMatchSuggestionButton } from "./delete-button";
import { QuickStatusActions } from "./quick-status-actions";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MatchSuggestionDetailPage({ params }: PageProps) {
  const { id } = await params;

  const matchSuggestion = await prisma.matchSuggestion.findUnique({
    where: { id },
    include: {
      sourceEntity: {
        select: {
          id: true,
          displayName: true,
          legalName: true,
        },
      },
      targetEntity: {
        select: {
          id: true,
          displayName: true,
          legalName: true,
        },
      },
    },
  });

  if (!matchSuggestion) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-foreground">Match Suggestion</h1>
            <MatchStatusBadge status={matchSuggestion.status} />
          </div>
          <p className="text-foreground-muted">
            Created {formatDate(matchSuggestion.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/match-suggestions/${id}/edit`}>
            <Button variant="outline">Edit</Button>
          </Link>
          <DeleteMatchSuggestionButton id={id} />
        </div>
      </div>

      {/* Quick Status Actions */}
      <QuickStatusActions id={id} currentStatus={matchSuggestion.status} />

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Entities */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Match Partners</h2>
            <div className="flex items-center gap-4">
              <div className="flex-1 p-4 rounded-lg bg-background-secondary">
                <p className="text-xs text-foreground-muted uppercase tracking-wide mb-1">Source</p>
                <Link
                  href={`/partners/${matchSuggestion.sourceEntity.id}`}
                  className="text-brand hover:underline font-medium text-lg"
                >
                  {matchSuggestion.sourceEntity.displayName}
                </Link>
                {matchSuggestion.sourceEntity.legalName !== matchSuggestion.sourceEntity.displayName && (
                  <p className="text-sm text-foreground-muted mt-1">
                    {matchSuggestion.sourceEntity.legalName}
                  </p>
                )}
              </div>
              <div className="text-foreground-muted text-2xl">-&gt;</div>
              <div className="flex-1 p-4 rounded-lg bg-background-secondary">
                <p className="text-xs text-foreground-muted uppercase tracking-wide mb-1">Target</p>
                <Link
                  href={`/partners/${matchSuggestion.targetEntity.id}`}
                  className="text-brand hover:underline font-medium text-lg"
                >
                  {matchSuggestion.targetEntity.displayName}
                </Link>
                {matchSuggestion.targetEntity.legalName !== matchSuggestion.targetEntity.displayName && (
                  <p className="text-sm text-foreground-muted mt-1">
                    {matchSuggestion.targetEntity.legalName}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Reason */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Reason</h2>
            <p className="text-foreground whitespace-pre-wrap">
              {matchSuggestion.reason}
            </p>
          </div>

          {/* Notes */}
          {matchSuggestion.notes && (
            <div className="rounded-lg border border-border bg-background-tertiary p-6">
              <h2 className="text-lg font-semibold text-foreground mb-4">Notes</h2>
              <p className="text-foreground whitespace-pre-wrap">
                {matchSuggestion.notes}
              </p>
            </div>
          )}
        </div>

        {/* Right Column - Metadata */}
        <div className="space-y-6">
          {/* Score */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h3 className="text-sm font-medium text-foreground-muted mb-2">Score</h3>
            {matchSuggestion.score !== null ? (
              <div className="flex items-center gap-2">
                <ScoreDisplay score={matchSuggestion.score} />
                <span className="text-foreground">({matchSuggestion.score}/5)</span>
              </div>
            ) : (
              <span className="text-foreground-muted">No score</span>
            )}
          </div>

          {/* Status */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h3 className="text-sm font-medium text-foreground-muted mb-2">Status</h3>
            <MatchStatusBadge status={matchSuggestion.status} />
          </div>

          {/* Timestamps */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h3 className="text-sm font-medium text-foreground-muted mb-2">Timestamps</h3>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-foreground-muted">Created</dt>
                <dd className="text-foreground">{formatDateTime(matchSuggestion.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-foreground-muted">Updated</dt>
                <dd className="text-foreground">{formatDateTime(matchSuggestion.updatedAt)}</dd>
              </div>
            </dl>
          </div>
        </div>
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
      className={`text-lg ${i < score ? "text-yellow-400" : "text-foreground-muted/30"}`}
    >
      *
    </span>
  ));

  return <span className="flex items-center">{stars}</span>;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(new Date(date));
}

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}
