import { redirect } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/db";
import { createOpportunity } from "../actions";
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

const typeOptions = [
  { value: "AffiliateOffer", label: "Affiliate Offer" },
  { value: "IO", label: "IO" },
  { value: "ServiceDeal", label: "Service Deal" },
  { value: "Partnership", label: "Partnership" },
  { value: "OneTime", label: "One Time" },
];

const statusOptions = [
  { value: "Lead", label: "Lead" },
  { value: "Negotiation", label: "Negotiation" },
  { value: "Active", label: "Active" },
  { value: "Paused", label: "Paused" },
  { value: "Closed", label: "Closed" },
];

const agreementStatusOptions = [
  { value: "None", label: "None" },
  { value: "Proposal", label: "Proposal" },
  { value: "Signed", label: "Signed" },
];

const activityStatusOptions = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];

const financialStatusOptions = [
  { value: "Receivable", label: "Receivable" },
  { value: "Payable", label: "Payable" },
  { value: "Settled", label: "Settled" },
  { value: "Mixed", label: "Mixed" },
];

export default async function NewDealPage() {
  const entities = await prisma.entity.findMany({
    select: { id: true, displayName: true },
    orderBy: { displayName: "asc" },
  });

  const entityOptions = [
    { value: "", label: "Select entity..." },
    ...entities.map((e) => ({ value: e.id, label: e.displayName })),
  ];

  async function handleCreate(formData: FormData) {
    "use server";
    const result = await createOpportunity(formData);
    if (result.success && result.id) {
      redirect(`/deals/${result.id}`);
    }
    // Error handling would go here - for now we just show the form again
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link href="/deals">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">New Deal</h1>
          <p className="text-foreground-muted">
            Create a new opportunity or partnership
          </p>
        </div>
      </div>

      {/* Create Form */}
      <Card>
        <CardHeader>
          <CardTitle>Deal Details</CardTitle>
          <CardDescription>
            Enter the basic information for this deal
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleCreate} className="space-y-6">
            {/* Basic Info */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-foreground"
                >
                  Deal Name *
                </label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter deal name"
                  required
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="type"
                  className="text-sm font-medium text-foreground"
                >
                  Type *
                </label>
                <Select
                  id="type"
                  name="type"
                  options={typeOptions}
                  defaultValue="AffiliateOffer"
                  required
                />
              </div>
            </div>

            {/* Status Fields */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
                  defaultValue="Lead"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="agreementStatus"
                  className="text-sm font-medium text-foreground"
                >
                  Agreement Status
                </label>
                <Select
                  id="agreementStatus"
                  name="agreementStatus"
                  options={agreementStatusOptions}
                  defaultValue="None"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="activityStatus"
                  className="text-sm font-medium text-foreground"
                >
                  Activity Status
                </label>
                <Select
                  id="activityStatus"
                  name="activityStatus"
                  options={activityStatusOptions}
                  defaultValue="Active"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="financialStatus"
                  className="text-sm font-medium text-foreground"
                >
                  Financial Status
                </label>
                <Select
                  id="financialStatus"
                  name="financialStatus"
                  options={financialStatusOptions}
                  defaultValue="Receivable"
                />
              </div>
            </div>

            {/* Entity Selectors */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="advertiserEntityId"
                  className="text-sm font-medium text-foreground"
                >
                  Advertiser
                </label>
                <Select
                  id="advertiserEntityId"
                  name="advertiserEntityId"
                  options={entityOptions}
                  defaultValue=""
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="publisherEntityId"
                  className="text-sm font-medium text-foreground"
                >
                  Publisher
                </label>
                <Select
                  id="publisherEntityId"
                  name="publisherEntityId"
                  options={entityOptions}
                  defaultValue=""
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Link href="/deals">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit">Create Deal</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
