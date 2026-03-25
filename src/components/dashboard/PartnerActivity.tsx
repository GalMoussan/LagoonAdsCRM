import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Clock } from "lucide-react";

function getDaysAgo(date: Date): number {
  const now = new Date();
  const diffTime = now.getTime() - new Date(date).getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function formatRelativeDate(date: Date): string {
  const days = getDaysAgo(date);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

interface EntityWithActivity {
  id: string;
  displayName: string;
  lastInteractionAt: Date | null;
  isDormant: boolean;
}

export async function PartnerActivity() {
  // Query entities with their latest interaction
  const entities = await prisma.entity.findMany({
    where: {
      activeBusiness: true,
    },
    select: {
      id: true,
      displayName: true,
      interactions: {
        select: {
          happenedAt: true,
        },
        orderBy: {
          happenedAt: "desc",
        },
        take: 1,
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  // Transform and add dormant indicator
  const entitiesWithActivity: EntityWithActivity[] = entities.map((entity) => {
    const lastInteraction = entity.interactions[0]?.happenedAt ?? null;
    const daysSinceInteraction = lastInteraction
      ? getDaysAgo(lastInteraction)
      : Infinity;
    return {
      id: entity.id,
      displayName: entity.displayName,
      lastInteractionAt: lastInteraction,
      isDormant: daysSinceInteraction > 30,
    };
  });

  // Sort by last interaction date DESC (most recent first, null/dormant at end)
  const sortedEntities = [...entitiesWithActivity].sort((a, b) => {
    if (!a.lastInteractionAt && !b.lastInteractionAt) return 0;
    if (!a.lastInteractionAt) return 1;
    if (!b.lastInteractionAt) return -1;
    return (
      new Date(b.lastInteractionAt).getTime() -
      new Date(a.lastInteractionAt).getTime()
    );
  });

  // Count dormant partners
  const dormantCount = entitiesWithActivity.filter((e) => e.isDormant).length;

  // Get recent active partners (top 5)
  const recentPartners = sortedEntities.slice(0, 5);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-medium">
            Partner Activity
          </CardTitle>
          {dormantCount > 0 && (
            <Badge variant="secondary" className="gap-1">
              <Clock className="h-3 w-3" />
              {dormantCount} dormant
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-2xl font-semibold text-foreground">
              {entities.length}
            </p>
            <p className="text-xs text-foreground-muted">Total Partners</p>
          </div>
          <div className="space-y-1">
            <p className="text-2xl font-semibold text-yellow-400">
              {dormantCount}
            </p>
            <p className="text-xs text-foreground-muted">Dormant (&gt;30d)</p>
          </div>
        </div>

        {/* Recent Activity */}
        {recentPartners.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-foreground-muted uppercase tracking-wider">
              Recent Activity
            </p>
            <ul className="space-y-1.5">
              {recentPartners.map((entity) => (
                <li
                  key={entity.id}
                  className="flex items-center justify-between text-sm"
                >
                  <Link
                    href={`/partners/${entity.id}`}
                    className="text-foreground hover:text-brand transition-colors truncate max-w-[60%]"
                  >
                    {entity.displayName}
                  </Link>
                  <span
                    className={
                      entity.isDormant
                        ? "text-yellow-400"
                        : "text-foreground-muted"
                    }
                  >
                    {entity.lastInteractionAt
                      ? formatRelativeDate(entity.lastInteractionAt)
                      : "No activity"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-foreground-muted">No partners found</p>
        )}

        {/* Dormant Warning */}
        {dormantCount > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-foreground-muted">
              {dormantCount} partner{dormantCount !== 1 ? "s" : ""} have not
              been contacted in over 30 days
            </p>
          </div>
        )}

        {/* Link to Partners */}
        <Link
          href="/partners"
          className="inline-flex items-center gap-1 text-sm text-brand hover:underline"
        >
          View all partners
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}

export default PartnerActivity;
