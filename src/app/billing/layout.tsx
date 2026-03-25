export default function BillingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Billing</h1>
        <p className="text-foreground-muted">
          Manage incoming payments and outgoing payouts
        </p>
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
}
