import Link from "next/link";
import prisma from "@/lib/db";
import { Button, Badge, Input, Select } from "@/components/ui";
import {
  RoleType,
  ComplianceStatus,
} from "@/generated/prisma/enums";
import { Plus, Eye, Pencil } from "lucide-react";

interface PartnersPageProps {
  searchParams: Promise<{
    search?: string;
    role?: string;
    compliance?: string;
  }>;
}

const roleOptions = [
  { value: "", label: "All Roles" },
  ...Object.values(RoleType).map((role) => ({
    value: role,
    label: role,
  })),
];

const complianceOptions = [
  { value: "", label: "All Compliance" },
  ...Object.values(ComplianceStatus).map((status) => ({
    value: status,
    label: status,
  })),
];

const complianceBadgeVariant: Record<ComplianceStatus, "success" | "warning" | "destructive"> = {
  [ComplianceStatus.Allowed]: "success",
  [ComplianceStatus.Restricted]: "warning",
  [ComplianceStatus.Blocked]: "destructive",
};

const roleBadgeColors: Record<RoleType, string> = {
  [RoleType.Lead]: "bg-purple-500/20 text-purple-400",
  [RoleType.Publisher]: "bg-blue-500/20 text-blue-400",
  [RoleType.Advertiser]: "bg-green-500/20 text-green-400",
  [RoleType.Network]: "bg-orange-500/20 text-orange-400",
  [RoleType.Seller]: "bg-cyan-500/20 text-cyan-400",
  [RoleType.Buyer]: "bg-pink-500/20 text-pink-400",
  [RoleType.ServiceProvider]: "bg-indigo-500/20 text-indigo-400",
  [RoleType.Internal]: "bg-gray-500/20 text-gray-400",
};

export default async function PartnersPage({ searchParams }: PartnersPageProps) {
  const params = await searchParams;
  const search = params.search || "";
  const roleFilter = params.role || "";
  const complianceFilter = params.compliance || "";

  // Build the where clause for Prisma query
  const whereClause: {
    OR?: Array<{
      legalName?: { contains: string };
      displayName?: { contains: string };
    }>;
    roles?: { some: { role: RoleType } };
    complianceStatus?: ComplianceStatus;
  } = {};

  if (search) {
    whereClause.OR = [
      { legalName: { contains: search } },
      { displayName: { contains: search } },
    ];
  }

  if (roleFilter) {
    whereClause.roles = {
      some: { role: roleFilter as RoleType },
    };
  }

  if (complianceFilter) {
    whereClause.complianceStatus = complianceFilter as ComplianceStatus;
  }

  const partners = await prisma.entity.findMany({
    where: whereClause,
    include: {
      roles: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Partners</h1>
          <p className="text-sm text-foreground-muted">
            Manage your partner relationships
          </p>
        </div>
        <Link href="/partners/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Partner
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <form className="flex flex-wrap gap-4 flex-1" method="GET">
          <div className="flex-1 min-w-[200px]">
            <Input
              type="text"
              name="search"
              placeholder="Search by name..."
              defaultValue={search}
            />
          </div>
          <div className="w-[180px]">
            <Select
              name="role"
              options={roleOptions}
              defaultValue={roleFilter}
            />
          </div>
          <div className="w-[180px]">
            <Select
              name="compliance"
              options={complianceOptions}
              defaultValue={complianceFilter}
            />
          </div>
          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
      </div>

      {/* Partners Table */}
      <div className="rounded-lg border border-border bg-background-tertiary overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full">
            <thead className="sticky top-0 z-10 bg-background-secondary">
              <tr className="border-b border-border">
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Name
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Roles
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Compliance
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-foreground-muted">
                Country
              </th>
              <th className="px-4 py-3 text-right text-sm font-medium text-foreground-muted">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {partners.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-foreground-muted"
                >
                  No partners found. Create your first partner to get started.
                </td>
              </tr>
            ) : (
              partners.map((partner) => (
                <tr
                  key={partner.id}
                  className="hover:bg-background-secondary transition-colors"
                >
                  <td className="px-4 py-3">
                    <div>
                      <Link
                        href={`/partners/${partner.id}`}
                        className="font-medium text-foreground hover:text-brand transition-colors"
                      >
                        {partner.displayName}
                      </Link>
                      <p className="text-sm text-foreground-muted">
                        {partner.legalName}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {partner.roles.map((entityRole) => (
                        <span
                          key={entityRole.id}
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            roleBadgeColors[entityRole.role]
                          }`}
                        >
                          {entityRole.role}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={complianceBadgeVariant[partner.complianceStatus]}
                    >
                      {partner.complianceStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-foreground-muted">
                    {partner.country || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/partners/${partner.id}`}>
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/partners/${partner.id}/edit`}>
                        <Button variant="ghost" size="icon">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-foreground-muted">
        Showing {partners.length} partner{partners.length !== 1 ? "s" : ""}
      </div>
    </div>
  );
}
