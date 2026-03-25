import prisma from "@/lib/db";
import { MatchSuggestionForm } from "../match-suggestion-form";

export default async function NewMatchSuggestionPage() {
  const entities = await prisma.entity.findMany({
    select: {
      id: true,
      displayName: true,
    },
    orderBy: {
      displayName: "asc",
    },
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">New Match Suggestion</h1>
        <p className="text-foreground-muted">
          Create a new match suggestion between two partners
        </p>
      </div>

      {/* Form */}
      <div className="max-w-2xl">
        <MatchSuggestionForm entities={entities} />
      </div>
    </div>
  );
}
