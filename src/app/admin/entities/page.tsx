import Link from "next/link";
import prisma from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ComplianceStatus, EntityType } from "@/generated/prisma/client";

const complianceBadgeVariant: Record<
  ComplianceStatus,
  "success" | "warning" | "destructive"
> = {
  Allowed: "success",
  Restricted: "warning",
  Blocked: "destructive",
};

const entityTypeBadgeClass: Record<EntityType, string> = {
  Company: "bg-blue-500/20 text-blue-400",
  Individual: "bg-purple-500/20 text-purple-400",
};

export default async function AdminEntitiesPage() {
  const entities = await prisma.entity.findMany({
    include: {
      roles: true,
      _count: {
        select: {
          allocationsAsAdvertiser: true,
          allocationsAsPublisher: true,
          financeRecords: true,
          interactions: true,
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
      <div className="flex items-center gap-2 text-sm text-foreground-muted">
        <Link href="/admin" className="hover:text-brand">
          Admin
        </Link>
        <span>/</span>
        <span className="text-foreground">Entities</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-foreground">Entity Browser</h1>
        <p className="text-foreground-muted">
          Read-only view of all entities in the system ({entities.length} total)
        </p>
      </div>

      {/* Entities Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Entities</CardTitle>
        </CardHeader>
        <CardContent>
          {entities.length === 0 ? (
            <p className="text-center py-8 text-foreground-muted">
              No entities found in the system.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Type
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Compliance
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-foreground-muted">
                      Country
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-foreground-muted">
                      Allocations
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-foreground-muted">
                      Finance
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-foreground-muted">
                      Interactions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {entities.map((entity) => {
                    const totalAllocations =
                      entity._count.allocationsAsAdvertiser +
                      entity._count.allocationsAsPublisher;
                    return (
                      <tr
                        key={entity.id}
                        className="border-b border-border last:border-b-0 hover:bg-background-secondary/50 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-foreground">
                              {entity.displayName}
                            </p>
                            <p className="text-sm text-foreground-muted">
                              {entity.legalName}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${entityTypeBadgeClass[entity.entityType]}`}
                          >
                            {entity.entityType}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            variant={
                              complianceBadgeVariant[entity.complianceStatus]
                            }
                          >
                            {entity.complianceStatus}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-foreground-muted">
                          {entity.country || "-"}
                        </td>
                        <td className="py-3 px-4 text-center text-foreground-muted">
                          {totalAllocations}
                        </td>
                        <td className="py-3 px-4 text-center text-foreground-muted">
                          {entity._count.financeRecords}
                        </td>
                        <td className="py-3 px-4 text-center text-foreground-muted">
                          {entity._count.interactions}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
