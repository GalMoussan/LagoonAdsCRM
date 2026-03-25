import Link from "next/link";
import {
  ReceivablesSummary,
  PayoutQueue,
  AllocationHealth,
  PartnerActivity,
  MatchFunnel,
} from "@/components/dashboard";
import {
  Users,
  Briefcase,
  PieChart,
  MessageSquare,
  Sparkles,
  CreditCard,
} from "lucide-react";

const quickNavCards = [
  {
    name: "Partners",
    description: "Manage partner relationships",
    href: "/partners",
    icon: Users,
  },
  {
    name: "Deals",
    description: "Track opportunities",
    href: "/deals",
    icon: Briefcase,
  },
  {
    name: "Allocations",
    description: "Traffic execution feeds",
    href: "/allocations",
    icon: PieChart,
  },
  {
    name: "Interactions",
    description: "Communication log",
    href: "/interactions",
    icon: MessageSquare,
  },
  {
    name: "Match Suggestions",
    description: "Partner matching",
    href: "/match-suggestions",
    icon: Sparkles,
  },
  {
    name: "Billing",
    description: "Finance records",
    href: "/billing",
    icon: CreditCard,
  },
];

export default async function HomePage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-foreground-muted">
          LagoonAds Operational CRM - Manage partners, deals, allocations, and
          billing
        </p>
      </div>

      {/* Dashboard Widgets */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <ReceivablesSummary />
        <PayoutQueue />
        <AllocationHealth />
        <PartnerActivity />
        <MatchFunnel />
      </div>

      {/* Quick Navigation */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Quick Navigation
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickNavCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.name}
                href={card.href}
                className="group rounded-lg border border-border bg-background-tertiary p-4 transition-colors hover:bg-background-secondary hover:border-brand/50"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-brand/10 p-2 group-hover:bg-brand/20 transition-colors">
                    <Icon className="h-5 w-5 text-brand" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground group-hover:text-brand transition-colors">
                      {card.name}
                    </h3>
                    <p className="text-sm text-foreground-muted">
                      {card.description}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
