export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-foreground-muted">
          Welcome to LagoonHub CRM. Manage your partner relationships.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Partners"
          value="0"
          description="Active partners"
        />
        <StatCard
          title="Open Deals"
          value="0"
          description="In progress"
        />
        <StatCard
          title="Allocations"
          value="$0"
          description="This month"
        />
        <StatCard
          title="Interactions"
          value="0"
          description="Last 7 days"
        />
      </div>

      {/* Quick Actions */}
      <div className="rounded-lg border border-border bg-background-tertiary p-6">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <QuickActionButton href="/partners/new">
            Add Partner
          </QuickActionButton>
          <QuickActionButton href="/deals/new">
            Create Deal
          </QuickActionButton>
          <QuickActionButton href="/interactions/new">
            Log Interaction
          </QuickActionButton>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-background-tertiary p-6">
      <p className="text-sm font-medium text-foreground-muted">{title}</p>
      <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
      <p className="text-sm text-foreground-muted">{description}</p>
    </div>
  );
}

function QuickActionButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand/90"
    >
      {children}
    </a>
  );
}
