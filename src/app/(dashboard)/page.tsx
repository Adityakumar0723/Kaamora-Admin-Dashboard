import { getStats, KaamoraApiError } from "@/lib/kaamora-client";

function formatINR(paise: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    paise / 100
  );
}

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--ink-500)]">{label}</p>
      <p className="mt-2 text-2xl font-extrabold text-[var(--ink)]">{value}</p>
      {hint && <p className="mt-1 text-xs text-[var(--ink-500)]">{hint}</p>}
    </div>
  );
}

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  let stats;
  let error: string | null = null;
  try {
    stats = await getStats();
  } catch (e) {
    error = e instanceof KaamoraApiError ? e.message : "Could not reach KAAMORA. Check KAAMORA_API_BASE_URL / KAAMORA_CONTROL_KEY.";
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">Overview</h2>
        <p className="text-sm text-[var(--ink-500)]">Live numbers pulled straight from the KAAMORA production app.</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <StatCard label="Total users" value={stats.users.total} />
            <StatCard label="Customers" value={stats.users.customers} />
            <StatCard label="Professionals" value={stats.users.professionals} hint={`${stats.users.approvedProfessionals} approved · ${stats.users.pendingProfessionals} pending`} />
            <StatCard label="Total bookings" value={stats.bookings.total} />
            <StatCard label="Completed bookings" value={stats.bookings.completed} />
            <StatCard label="Active bookings" value={stats.bookings.active} />
            <StatCard label="Gross booking value" value={formatINR(stats.revenue.gmvPaise)} hint="Completed bookings" />
            <StatCard label="Platform fee earned" value={formatINR(stats.revenue.platformFeePaise)} hint="Our commission/charges" />
          </div>
        </>
      ) : null}
    </div>
  );
}
