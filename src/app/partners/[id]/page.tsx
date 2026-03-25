import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import {
  Button,
  Badge,
  Input,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui";
import {
  RoleType,
  ComplianceStatus,
  InteractionType,
} from "@/generated/prisma/enums";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  ExternalLink,
  Globe,
  MapPin,
  MessageSquare,
  Shield,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  createContact,
  updateContact,
  deleteContact,
  addEntityRole,
  removeEntityRole,
  createCapability,
  deleteCapability,
  createNeed,
  updateNeedStatus,
  deleteNeed,
  createSignedAgreement,
  deleteSignedAgreement,
  deleteEntity,
} from "../actions";
import { NeedStatusSelect } from "@/components/NeedStatusSelect";

interface PartnerDetailPageProps {
  params: Promise<{ id: string }>;
}

const complianceBadgeVariant: Record<
  ComplianceStatus,
  "success" | "warning" | "destructive"
> = {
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

const interactionTypeIcons: Record<InteractionType, string> = {
  [InteractionType.Call]: "phone",
  [InteractionType.Meeting]: "users",
  [InteractionType.Conference]: "video",
  [InteractionType.Warning]: "alert-triangle",
  [InteractionType.Compliment]: "thumbs-up",
  [InteractionType.Issue]: "alert-circle",
  [InteractionType.FollowUp]: "clock",
};

const roleOptions = Object.values(RoleType).map((role) => ({
  value: role,
  label: role,
}));

const capabilityCategoryOptions = [
  { value: "GEO", label: "GEO" },
  { value: "Vertical", label: "Vertical" },
  { value: "TrafficType", label: "Traffic Type" },
  { value: "Volume", label: "Volume" },
  { value: "Service", label: "Service" },
  { value: "Integration", label: "Integration" },
  { value: "Compliance", label: "Compliance" },
  { value: "FeedType", label: "Feed Type" },
];

const needCategoryOptions = [
  { value: "GEO", label: "GEO" },
  { value: "Vertical", label: "Vertical" },
  { value: "TrafficType", label: "Traffic Type" },
  { value: "Volume", label: "Volume" },
  { value: "Service", label: "Service" },
  { value: "Budget", label: "Budget" },
  { value: "Timeline", label: "Timeline" },
];

export default async function PartnerDetailPage({
  params,
}: PartnerDetailPageProps) {
  const { id } = await params;

  const partner = await prisma.entity.findUnique({
    where: { id },
    include: {
      roles: true,
      contacts: {
        orderBy: { isPrimary: "desc" },
      },
      capabilities: {
        orderBy: { createdAt: "desc" },
      },
      needs: {
        orderBy: { createdAt: "desc" },
      },
      signedAgreements: {
        orderBy: { createdAt: "desc" },
      },
      interactions: {
        orderBy: { happenedAt: "desc" },
        take: 5,
      },
    },
  });

  if (!partner) {
    notFound();
  }

  // Bound actions for this entity
  const createContactBound = createContact.bind(null, id);
  const addEntityRoleBound = addEntityRole.bind(null, id);
  const createCapabilityBound = createCapability.bind(null, id);
  const createNeedBound = createNeed.bind(null, id);
  const createSignedAgreementBound = createSignedAgreement.bind(null, id);
  const deleteEntityBound = deleteEntity.bind(null, id);

  // Get roles that haven't been added yet
  const existingRoleTypes = partner.roles.map((r) => r.role);
  const availableRoles = roleOptions.filter(
    (r) => !existingRoleTypes.includes(r.value as RoleType)
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/partners">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {partner.displayName}
            </h1>
            <p className="text-sm text-foreground-muted">{partner.legalName}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {partner.roles.map((entityRole) => (
                <span
                  key={entityRole.id}
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    roleBadgeColors[entityRole.role]
                  }`}
                >
                  {entityRole.role}
                </span>
              ))}
              <Badge
                variant={complianceBadgeVariant[partner.complianceStatus]}
              >
                {partner.complianceStatus}
              </Badge>
              <Badge variant="secondary">{partner.entityType}</Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/partners/${id}/edit`}>
            <Button variant="outline">
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
          </Link>
          <form action={deleteEntityBound}>
            <Button
              type="submit"
              variant="destructive"
              onClick={(e) => {
                if (
                  !confirm(
                    "Are you sure you want to delete this partner? This action cannot be undone."
                  )
                ) {
                  e.preventDefault();
                }
              }}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </form>
        </div>
      </div>

      {/* Info Section */}
      <Card>
        <CardHeader>
          <CardTitle>Partner Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partner.website && (
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-foreground-muted" />
                <div>
                  <p className="text-sm text-foreground-muted">Website</p>
                  <a
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-brand hover:underline flex items-center gap-1"
                  >
                    {partner.website}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}
            {partner.country && (
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-foreground-muted" />
                <div>
                  <p className="text-sm text-foreground-muted">Country</p>
                  <p className="text-sm text-foreground">{partner.country}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-foreground-muted" />
              <div>
                <p className="text-sm text-foreground-muted">Preferred Channel</p>
                <p className="text-sm text-foreground">
                  {partner.preferredChannel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-foreground-muted" />
              <div>
                <p className="text-sm text-foreground-muted">Compliance</p>
                <Badge
                  variant={complianceBadgeVariant[partner.complianceStatus]}
                >
                  {partner.complianceStatus}
                </Badge>
              </div>
            </div>
            {partner.reliabilityScore && (
              <div className="flex items-center gap-3">
                <Star className="h-5 w-5 text-foreground-muted" />
                <div>
                  <p className="text-sm text-foreground-muted">
                    Reliability Score
                  </p>
                  <p className="text-sm text-foreground">
                    {partner.reliabilityScore}/5
                  </p>
                </div>
              </div>
            )}
            {partner.opportunityRank && (
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-foreground-muted" />
                <div>
                  <p className="text-sm text-foreground-muted">
                    Opportunity Rank
                  </p>
                  <p className="text-sm text-foreground">
                    {partner.opportunityRank}/5
                  </p>
                </div>
              </div>
            )}
          </div>
          {partner.generalNotes && (
            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-sm text-foreground-muted mb-2">Notes</p>
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {partner.generalNotes}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contacts Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Contacts</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Existing Contacts */}
          {partner.contacts.length > 0 && (
            <div className="space-y-3 mb-6">
              {partner.contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-start justify-between p-3 rounded-lg bg-background-secondary"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground">
                        {contact.fullName}
                      </p>
                      {contact.isPrimary && (
                        <Badge variant="secondary">Primary</Badge>
                      )}
                    </div>
                    {contact.title && (
                      <p className="text-sm text-foreground-muted">
                        {contact.title}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-4 mt-1 text-sm text-foreground-muted">
                      {contact.email && <span>{contact.email}</span>}
                      {contact.phone && <span>{contact.phone}</span>}
                      {contact.telegramHandle && (
                        <span>Telegram: {contact.telegramHandle}</span>
                      )}
                      {contact.whatsappNumber && (
                        <span>WhatsApp: {contact.whatsappNumber}</span>
                      )}
                    </div>
                  </div>
                  <form
                    action={deleteContact.bind(null, contact.id, id)}
                  >
                    <Button type="submit" variant="ghost" size="icon">
                      <Trash2 className="h-4 w-4 text-foreground-muted hover:text-destructive" />
                    </Button>
                  </form>
                </div>
              ))}
            </div>
          )}

          {/* Add Contact Form */}
          <form action={createContactBound} className="space-y-3">
            <p className="text-sm font-medium text-foreground">Add Contact</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <Input name="fullName" placeholder="Full Name *" required />
              <Input name="title" placeholder="Title/Position" />
              <Input name="email" type="email" placeholder="Email" />
              <Input name="phone" placeholder="Phone" />
              <Input name="telegramHandle" placeholder="Telegram Handle" />
              <Input name="whatsappNumber" placeholder="WhatsApp Number" />
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPrimary"
                  value="true"
                  className="h-4 w-4 rounded border-border bg-background-secondary text-brand focus:ring-brand"
                />
                <span className="text-sm text-foreground">Primary Contact</span>
              </label>
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                Add Contact
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Roles Section */}
      <Card>
        <CardHeader>
          <CardTitle>Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            {partner.roles.map((entityRole) => (
              <div
                key={entityRole.id}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
                  roleBadgeColors[entityRole.role]
                }`}
              >
                {entityRole.role}
                <form
                  action={removeEntityRole.bind(null, entityRole.id, id)}
                  className="inline"
                >
                  <button
                    type="submit"
                    className="hover:text-destructive transition-colors"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </form>
              </div>
            ))}
          </div>

          {availableRoles.length > 0 && (
            <form
              action={addEntityRoleBound}
              className="flex items-center gap-3"
            >
              <Select
                name="role"
                options={availableRoles}
                placeholder="Select role to add"
                className="w-[200px]"
              />
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                Add Role
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Capabilities Section */}
      <Card>
        <CardHeader>
          <CardTitle>Capabilities</CardTitle>
        </CardHeader>
        <CardContent>
          {partner.capabilities.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {partner.capabilities.map((capability) => (
                <div
                  key={capability.id}
                  className="inline-flex items-center gap-2 rounded-lg bg-background-secondary px-3 py-1.5 text-sm"
                >
                  <span className="text-foreground-muted">
                    {capability.categoryKey}:
                  </span>
                  <span className="text-foreground font-medium">
                    {capability.value}
                  </span>
                  {capability.notes && (
                    <span
                      className="text-foreground-muted"
                      title={capability.notes}
                    >
                      (i)
                    </span>
                  )}
                  <form
                    action={deleteCapability.bind(null, capability.id, id)}
                    className="inline"
                  >
                    <button
                      type="submit"
                      className="text-foreground-muted hover:text-destructive transition-colors"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}

          <form
            action={createCapabilityBound}
            className="flex flex-wrap items-end gap-3"
          >
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">Category</label>
              <Select
                name="categoryKey"
                options={capabilityCategoryOptions}
                placeholder="Category"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">Value</label>
              <Input name="value" placeholder="Value" required />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">Notes</label>
              <Input name="notes" placeholder="Notes (optional)" />
            </div>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Needs Section */}
      <Card>
        <CardHeader>
          <CardTitle>Needs</CardTitle>
        </CardHeader>
        <CardContent>
          {partner.needs.length > 0 && (
            <div className="space-y-2 mb-4">
              {partner.needs.map((need) => (
                <div
                  key={need.id}
                  className="flex items-center justify-between rounded-lg bg-background-secondary px-3 py-2"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-foreground-muted">
                      {need.categoryKey}:
                    </span>
                    <span className="text-sm text-foreground font-medium">
                      {need.value}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <NeedStatusSelect
                      needId={need.id}
                      entityId={id}
                      currentStatus={need.needStatus}
                      updateAction={updateNeedStatus}
                    />
                    <form
                      action={deleteNeed.bind(null, need.id, id)}
                      className="inline"
                    >
                      <button
                        type="submit"
                        className="text-foreground-muted hover:text-destructive transition-colors p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form
            action={createNeedBound}
            className="flex flex-wrap items-end gap-3"
          >
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">Category</label>
              <Select
                name="categoryKey"
                options={needCategoryOptions}
                placeholder="Category"
                required
              />
            </div>
            <div className="space-y-1 flex-1 min-w-[200px]">
              <label className="text-xs text-foreground-muted">
                What they need
              </label>
              <Input name="value" placeholder="Describe the need" required />
            </div>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" />
              Add Need
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Signed Agreements Section */}
      <Card>
        <CardHeader>
          <CardTitle>Signed Agreements</CardTitle>
        </CardHeader>
        <CardContent>
          {partner.signedAgreements.length > 0 && (
            <div className="space-y-2 mb-4">
              {partner.signedAgreements.map((agreement) => (
                <div
                  key={agreement.id}
                  className="flex items-center justify-between rounded-lg bg-background-secondary px-3 py-2"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-foreground font-medium">
                      {agreement.title}
                    </span>
                    {agreement.signedDate && (
                      <span className="text-sm text-foreground-muted">
                        Signed:{" "}
                        {new Date(agreement.signedDate).toLocaleDateString()}
                      </span>
                    )}
                    {agreement.url && (
                      <a
                        href={agreement.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand hover:underline text-sm flex items-center gap-1"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {agreement.notes && (
                      <span className="text-sm text-foreground-muted">
                        {agreement.notes}
                      </span>
                    )}
                  </div>
                  <form
                    action={deleteSignedAgreement.bind(null, agreement.id, id)}
                    className="inline"
                  >
                    <button
                      type="submit"
                      className="text-foreground-muted hover:text-destructive transition-colors p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}

          <form
            action={createSignedAgreementBound}
            className="flex flex-wrap items-end gap-3"
          >
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">Title</label>
              <Input name="title" placeholder="Agreement title" required />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">
                Signed Date
              </label>
              <Input name="signedDate" type="date" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">URL</label>
              <Input name="url" type="url" placeholder="Document URL" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-foreground-muted">Notes</label>
              <Input name="notes" placeholder="Notes (optional)" />
            </div>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Recent Interactions Section */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Interactions</CardTitle>
        </CardHeader>
        <CardContent>
          {partner.interactions.length === 0 ? (
            <p className="text-sm text-foreground-muted">
              No interactions recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {partner.interactions.map((interaction) => (
                <div
                  key={interaction.id}
                  className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
                >
                  <div
                    className={`p-2 rounded-lg bg-background-secondary ${
                      interaction.type === InteractionType.Warning
                        ? "text-yellow-400"
                        : interaction.type === InteractionType.Issue
                          ? "text-red-400"
                          : interaction.type === InteractionType.Compliment
                            ? "text-green-400"
                            : "text-foreground-muted"
                    }`}
                  >
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary">{interaction.type}</Badge>
                      {interaction.score !== null && (
                        <span className="text-sm text-foreground-muted">
                          Score: {interaction.score}
                        </span>
                      )}
                      <span className="text-sm text-foreground-muted">
                        {new Date(interaction.happenedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-foreground">
                      {interaction.summary}
                    </p>
                    {interaction.nextAction && (
                      <p className="text-sm text-foreground-muted mt-1">
                        Next: {interaction.nextAction}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
