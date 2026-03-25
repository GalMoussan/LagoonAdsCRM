import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/db";
import { updateOpportunity } from "../../actions";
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

interface EditDealPageProps {
  params: Promise<{ id: string }>;
}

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

export default async function EditDealPage({ params }: EditDealPageProps) {
  const { id } = await params;

  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
  });

  if (!opportunity) {
    notFound();
  }

  const entities = await prisma.entity.findMany({
    select: { id: true, displayName: true },
    orderBy: { displayName: "asc" },
  });

  const entityOptions = [
    { value: "", label: "Select entity..." },
    ...entities.map((e) => ({ value: e.id, label: e.displayName })),
  ];

  async function handleUpdate(formData: FormData) {
    "use server";
    const result = await updateOpportunity(id, formData);
    if (result.success) {
      redirect(`/deals/${id}`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link href={`/deals/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Deal</h1>
          <p className="text-foreground-muted">{opportunity.name}</p>
        </div>
      </div>

      {/* Edit Form */}
      <Card>
        <CardHeader>
          <CardTitle>Deal Details</CardTitle>
          <CardDescription>Update the deal information</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleUpdate} className="space-y-6">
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
                  defaultValue={opportunity.name}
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
                  defaultValue={opportunity.type}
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
                  defaultValue={opportunity.status}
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
                  defaultValue={opportunity.agreementStatus}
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
                  defaultValue={opportunity.activityStatus}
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
                  defaultValue={opportunity.financialStatus}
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
                  defaultValue={opportunity.advertiserEntityId || ""}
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
                  defaultValue={opportunity.publisherEntityId || ""}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3">
              <Link href={`/deals/${id}`}>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
