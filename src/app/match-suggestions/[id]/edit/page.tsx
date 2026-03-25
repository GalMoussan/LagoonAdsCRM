import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { MatchSuggestionForm } from "../../match-suggestion-form";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditMatchSuggestionPage({ params }: PageProps) {
  const { id } = await params;

  const [matchSuggestion, entities] = await Promise.all([
    prisma.matchSuggestion.findUnique({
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
  ]);

  if (!matchSuggestion) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Edit Match Suggestion</h1>
        <p className="text-foreground-muted">
          Update match suggestion details
        </p>
      </div>

      {/* Form */}
      <div className="max-w-2xl">
        <MatchSuggestionForm
          entities={entities}
          matchSuggestion={matchSuggestion}
        />
      </div>
    </div>
  );
}
