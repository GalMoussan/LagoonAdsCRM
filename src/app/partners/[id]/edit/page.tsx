import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { updateEntity } from "../../actions";
import { Button, Input, Select, Card, CardHeader, CardTitle, CardContent } from "@/components/ui";
import {
  EntityType,
  PreferredChannel,
  ComplianceStatus,
} from "@/generated/prisma/enums";
import { ArrowLeft } from "lucide-react";

interface EditPartnerPageProps {
  params: Promise<{ id: string }>;
}

const entityTypeOptions = Object.values(EntityType).map((type) => ({
  value: type,
  label: type,
}));

const channelOptions = Object.values(PreferredChannel).map((channel) => ({
  value: channel,
  label: channel,
}));

const complianceOptions = Object.values(ComplianceStatus).map((status) => ({
  value: status,
  label: status,
}));

const scoreOptions = [
  { value: "", label: "Not Set" },
  { value: "1", label: "1 - Very Low" },
  { value: "2", label: "2 - Low" },
  { value: "3", label: "3 - Medium" },
  { value: "4", label: "4 - High" },
  { value: "5", label: "5 - Very High" },
];

export default async function EditPartnerPage({ params }: EditPartnerPageProps) {
  const { id } = await params;

  const partner = await prisma.entity.findUnique({
    where: { id },
  });

  if (!partner) {
    notFound();
  }

  const updateEntityBound = updateEntity.bind(null, id);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Link href={`/partners/${id}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Partner</h1>
          <p className="text-sm text-foreground-muted">
            Update {partner.displayName}&apos;s information
          </p>
        </div>
      </div>

      {/* Edit Form */}
      <form action={updateEntityBound}>
        <Card>
          <CardHeader>
            <CardTitle>Partner Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="legalName"
                  className="text-sm font-medium text-foreground"
                >
                  Legal Name <span className="text-destructive">*</span>
                </label>
                <Input
                  id="legalName"
                  name="legalName"
                  required
                  defaultValue={partner.legalName}
                  placeholder="Full legal company name"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="displayName"
                  className="text-sm font-medium text-foreground"
                >
                  Display Name <span className="text-destructive">*</span>
                </label>
                <Input
                  id="displayName"
                  name="displayName"
                  required
                  defaultValue={partner.displayName}
                  placeholder="Short display name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="entityType"
                  className="text-sm font-medium text-foreground"
                >
                  Entity Type <span className="text-destructive">*</span>
                </label>
                <Select
                  id="entityType"
                  name="entityType"
                  options={entityTypeOptions}
                  defaultValue={partner.entityType}
                  required
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="website"
                  className="text-sm font-medium text-foreground"
                >
                  Website
                </label>
                <Input
                  id="website"
                  name="website"
                  type="url"
                  defaultValue={partner.website || ""}
                  placeholder="https://example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="country"
                  className="text-sm font-medium text-foreground"
                >
                  Country
                </label>
                <Input
                  id="country"
                  name="country"
                  defaultValue={partner.country || ""}
                  placeholder="e.g., United States"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="preferredChannel"
                  className="text-sm font-medium text-foreground"
                >
                  Preferred Channel <span className="text-destructive">*</span>
                </label>
                <Select
                  id="preferredChannel"
                  name="preferredChannel"
                  options={channelOptions}
                  defaultValue={partner.preferredChannel}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="complianceStatus"
                  className="text-sm font-medium text-foreground"
                >
                  Compliance Status <span className="text-destructive">*</span>
                </label>
                <Select
                  id="complianceStatus"
                  name="complianceStatus"
                  options={complianceOptions}
                  defaultValue={partner.complianceStatus}
                  required
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="reliabilityScore"
                  className="text-sm font-medium text-foreground"
                >
                  Reliability Score
                </label>
                <Select
                  id="reliabilityScore"
                  name="reliabilityScore"
                  options={scoreOptions}
                  defaultValue={partner.reliabilityScore?.toString() || ""}
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="opportunityRank"
                  className="text-sm font-medium text-foreground"
                >
                  Opportunity Rank
                </label>
                <Select
                  id="opportunityRank"
                  name="opportunityRank"
                  options={scoreOptions}
                  defaultValue={partner.opportunityRank?.toString() || ""}
                />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <label
                htmlFor="generalNotes"
                className="text-sm font-medium text-foreground"
              >
                General Notes
              </label>
              <textarea
                id="generalNotes"
                name="generalNotes"
                rows={4}
                defaultValue={partner.generalNotes || ""}
                className="flex w-full rounded-lg border border-border bg-background-secondary px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Any additional notes about this partner..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-4 mt-6">
          <Link href={`/partners/${id}`}>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </div>
  );
}
