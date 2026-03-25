import { redirect } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/db";
import { createAllocation } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

interface NewAllocationPageProps {
  searchParams: Promise<{
    opportunityId?: string;
  }>;
}

const statusOptions = [
  { value: "New", label: "New" },
  { value: "Testing", label: "Testing" },
  { value: "Live", label: "Live" },
  { value: "Paused", label: "Paused" },
  { value: "Closed", label: "Closed" },
];

export default async function NewAllocationPage({
  searchParams,
}: NewAllocationPageProps) {
  const params = await searchParams;
  const prefillOpportunityId = params.opportunityId;

  const [entities, opportunities] = await Promise.all([
    prisma.entity.findMany({
      select: { id: true, displayName: true },
      orderBy: { displayName: "asc" },
    }),
    prisma.opportunity.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const entityOptions = [
    { value: "", label: "Select entity..." },
    ...entities.map((e) => ({ value: e.id, label: e.displayName })),
  ];

  const opportunityOptions = [
    { value: "", label: "Select opportunity..." },
    ...opportunities.map((o) => ({ value: o.id, label: o.name })),
  ];

  async function handleCreate(formData: FormData) {
    "use server";
    const result = await createAllocation(formData);
    if (result.success && result.id) {
      redirect(`/allocations/${result.id}`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link href="/allocations">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Allocation</h1>
          <p className="text-foreground-muted">
            Create a new traffic allocation
          </p>
        </div>
      </div>

      {/* Create Form */}
      <Card>
        <CardHeader>
          <CardTitle>Allocation Details</CardTitle>
          <CardDescription>
            Configure the allocation between advertiser and publisher
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleCreate} className="space-y-6">
            {/* Opportunity Selection */}
            <div className="space-y-2">
              <label
                htmlFor="opportunityId"
                className="text-sm font-medium text-foreground"
              >
                Opportunity *
              </label>
              <Select
                id="opportunityId"
                name="opportunityId"
                options={opportunityOptions}
                defaultValue={prefillOpportunityId || ""}
                required
              />
              <p className="text-xs text-foreground-muted">
                Select the deal this allocation belongs to
              </p>
            </div>

            {/* Entity Selectors */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="advertiserEntityId"
                  className="text-sm font-medium text-foreground"
                >
                  Advertiser *
                </label>
                <Select
                  id="advertiserEntityId"
                  name="advertiserEntityId"
                  options={entityOptions}
                  defaultValue=""
                  required
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="publisherEntityId"
                  className="text-sm font-medium text-foreground"
                >
                  Publisher *
                </label>
                <Select
                  id="publisherEntityId"
                  name="publisherEntityId"
                  options={entityOptions}
                  defaultValue=""
                  required
                />
              </div>
            </div>

            {/* Feed ID and Status */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="feedId"
                  className="text-sm font-medium text-foreground"
                >
                  Feed ID
                </label>
                <Input
                  id="feedId"
                  name="feedId"
                  placeholder="Enter feed identifier"
                />
                <p className="text-xs text-foreground-muted">
                  Unique identifier for this allocation feed
                </p>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="status"
                  className="text-sm font-medium text-foreground"
                >
                  Status
                </label>
                <Select
                  id="status"
                  name="status"
                  options={statusOptions}
                  defaultValue="New"
                />
              </div>
            </div>

            {/* Revenue Share */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="revsharePercent"
                  className="text-sm font-medium text-foreground"
                >
                  Revenue Share (%)
                </label>
                <Input
                  id="revsharePercent"
                  name="revsharePercent"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  placeholder="e.g., 70"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="externalDashboardUrl"
                  className="text-sm font-medium text-foreground"
                >
                  External Dashboard URL
                </label>
                <Input
                  id="externalDashboardUrl"
                  name="externalDashboardUrl"
                  type="url"
                  placeholder="https://..."
                />
              </div>
            </div>

            {/* Manual Approval Checkbox */}
            <div className="flex items-center gap-2">
              <input
                id="manualApprovalRequired"
                name="manualApprovalRequired"
                type="checkbox"
                value="true"
                className="h-4 w-4 rounded border-border bg-background-secondary text-brand focus:ring-brand"
              />
              <label
                htmlFor="manualApprovalRequired"
                className="text-sm font-medium text-foreground"
              >
                Manual Approval Required
              </label>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Link href="/allocations">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit">Create Allocation</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
