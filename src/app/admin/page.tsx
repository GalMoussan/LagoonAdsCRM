import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Users, PieChart, CreditCard } from "lucide-react";

export default async function AdminPage() {
  // Fetch counts for each model
  const [entityCount, allocationCount, financeRecordCount] = await Promise.all([
    prisma.entity.count(),
    prisma.allocation.count(),
    prisma.financeRecord.count(),
  ]);

  const adminSections = [
    {
      name: "Entities",
      description: "Browse all entities in the system",
      href: "/admin/entities",
      icon: Users,
      count: entityCount,
    },
    {
      name: "Allocations",
      description: "View allocation statistics",
      href: "/admin/allocations",
      icon: PieChart,
      count: allocationCount,
    },
    {
      name: "Finance",
      description: "Finance record totals",
      href: "/admin/finance",
      icon: CreditCard,
      count: financeRecordCount,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin</h1>
        <p className="text-foreground-muted">
          System administration and data overview
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Total Entities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">{entityCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Total Allocations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {allocationCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-foreground-muted">
              Finance Records
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-foreground">
              {financeRecordCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Admin Sections */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Admin Sections
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {adminSections.map((section) => {
            const Icon = section.icon;
            return (
              <Link
                key={section.name}
                href={section.href}
                className="group rounded-lg border border-border bg-background-tertiary p-4 transition-colors hover:bg-background-secondary hover:border-brand/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-brand/10 p-2 group-hover:bg-brand/20 transition-colors">
                      <Icon className="h-5 w-5 text-brand" />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground group-hover:text-brand transition-colors">
                        {section.name}
                      </h3>
                      <p className="text-sm text-foreground-muted">
                        {section.description}
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-semibold text-foreground-muted">
                    {section.count}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-1 text-sm text-brand">
                  View details
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
