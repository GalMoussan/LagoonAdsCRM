import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InteractionType } from "@/generated/prisma/enums";
import { DeleteInteractionButton } from "./delete-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function InteractionDetailPage({ params }: PageProps) {
  const { id } = await params;

  const interaction = await prisma.interaction.findUnique({
    where: { id },
    include: {
      entity: {
        select: {
          id: true,
          displayName: true,
          legalName: true,
        },
      },
      allocation: {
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
      },
    },
  });

  if (!interaction) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-foreground">Interaction</h1>
            <InteractionTypeBadge type={interaction.type} />
          </div>
          <p className="text-foreground-muted">
            {formatDateTime(interaction.happenedAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/interactions/${id}/edit`}>
            <Button variant="outline">Edit</Button>
          </Link>
          <DeleteInteractionButton id={id} />
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Card */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Summary</h2>
            <p className="text-foreground whitespace-pre-wrap">
              {interaction.summary}
            </p>
          </div>

          {/* Next Action Card */}
          {interaction.nextAction && (
            <div className="rounded-lg border border-brand/30 bg-brand/5 p-6">
              <h2 className="text-lg font-semibold text-brand mb-2">Next Action</h2>
              <p className="text-foreground whitespace-pre-wrap">
                {interaction.nextAction}
              </p>
            </div>
          )}
        </div>

        {/* Right Column - Metadata */}
        <div className="space-y-6">
          {/* Score */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h3 className="text-sm font-medium text-foreground-muted mb-2">Score</h3>
            {interaction.score !== null ? (
              <div className="flex items-center gap-2">
                <ScoreDisplay score={interaction.score} />
                <span className="text-foreground">({interaction.score}/5)</span>
              </div>
            ) : (
              <span className="text-foreground-muted">No score</span>
            )}
          </div>

          {/* Linked Entity */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h3 className="text-sm font-medium text-foreground-muted mb-2">Partner</h3>
            <Link
              href={`/partners/${interaction.entity.id}`}
              className="text-brand hover:underline font-medium"
            >
              {interaction.entity.displayName}
            </Link>
            {interaction.entity.legalName !== interaction.entity.displayName && (
              <p className="text-sm text-foreground-muted mt-1">
                {interaction.entity.legalName}
              </p>
            )}
          </div>

          {/* Linked Allocation */}
          {interaction.allocation && (
            <div className="rounded-lg border border-border bg-background-tertiary p-6">
              <h3 className="text-sm font-medium text-foreground-muted mb-2">Allocation</h3>
              <Link
                href={`/allocations/${interaction.allocation.id}`}
                className="text-brand hover:underline font-medium"
              >
                {interaction.allocation.feedId ||
                  `${interaction.allocation.advertiserEntity.displayName} - ${interaction.allocation.publisherEntity.displayName}`}
              </Link>
            </div>
          )}

          {/* Timestamps */}
          <div className="rounded-lg border border-border bg-background-tertiary p-6">
            <h3 className="text-sm font-medium text-foreground-muted mb-2">Timestamps</h3>
            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-foreground-muted">Happened At</dt>
                <dd className="text-foreground">{formatDateTime(interaction.happenedAt)}</dd>
              </div>
              <div>
                <dt className="text-foreground-muted">Created</dt>
                <dd className="text-foreground">{formatDateTime(interaction.createdAt)}</dd>
              </div>
            </dl>
          </div>
        </div>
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

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}
