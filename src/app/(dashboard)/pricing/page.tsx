import { getSettings, getServices, KaamoraApiError } from "@/lib/kaamora-client";
import { savePricingSettings, saveServicePrice } from "./actions";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  let settings, servicesRes;
  let error: string | null = null;
  try {
    [settings, servicesRes] = await Promise.all([getSettings(), getServices()]);
  } catch (e) {
    error = e instanceof KaamoraApiError ? e.message : "Could not reach KAAMORA.";
  }

  if (error || !settings || !servicesRes) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  }

  const commissionPct = (Number(settings["commission.default_bps"]) / 100).toFixed(2);
  const gstPct = (Number(settings["tax.gst_rate_bps"]) / 100).toFixed(2);
  const platformFeeRupees = (Number(settings["fees.platform_fee_paise"]) / 100).toFixed(2);
  const minDiscountPct = (Number(settings["pricing.worker_min_discount_bps"]) / 100).toFixed(2);
  const maxDiscountPct = (Number(settings["pricing.worker_max_discount_bps"]) / 100).toFixed(2);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">Pricing & Commission</h2>
        <p className="text-sm text-[var(--ink-500)]">Changes here apply to KAAMORA immediately — no deploy needed.</p>
      </div>

      <form action={savePricingSettings} className="rounded-2xl border border-[var(--line)] bg-white p-6 space-y-4">
        <h3 className="font-bold text-[var(--ink)]">Platform-wide rates</h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Our commission (%)" name="commissionPct" defaultValue={commissionPct} />
          <Field label="GST rate (%)" name="gstPct" defaultValue={gstPct} />
          <Field label="Flat platform fee (₹)" name="platformFeeRupees" defaultValue={platformFeeRupees} />
          <div />
          <Field label="Worker min discount (%)" name="minDiscountPct" defaultValue={minDiscountPct} />
          <Field label="Worker max discount (%)" name="maxDiscountPct" defaultValue={maxDiscountPct} />
        </div>
        <SaveButton />
      </form>

      <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
        <h3 className="font-bold text-[var(--ink)] mb-4">Service base prices</h3>
        <div className="space-y-2">
          {servicesRes.items.map((s) => (
            <form key={s.id} action={saveServicePrice} className="flex items-center gap-3">
              <input type="hidden" name="serviceId" value={s.id} />
              <span className="flex-1 text-sm font-semibold text-[var(--ink)]">{s.name}</span>
              <span className="text-xs text-[var(--ink-500)]">{s.category.name}</span>
              <span className="text-sm text-[var(--ink-500)]">₹</span>
              <input
                type="number"
                step="0.01"
                name="priceRupees"
                defaultValue={(s.basePricePaise / 100).toFixed(2)}
                className="w-28 rounded-lg border border-[var(--line)] px-2 py-1.5 text-sm"
              />
              <SaveButton small />
            </form>
          ))}
          {servicesRes.items.length === 0 && (
            <p className="text-sm text-[var(--ink-500)]">No services found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return (
    <label className="space-y-1.5 block">
      <span className="text-xs font-semibold text-[var(--ink-500)]">{label}</span>
      <input
        type="number"
        step="0.01"
        name={name}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
      />
    </label>
  );
}

function SaveButton({ small }: { small?: boolean }) {
  return (
    <button
      type="submit"
      className={`rounded-lg bg-[var(--brand)] text-white font-bold hover:bg-[var(--brand-deep)] transition ${
        small ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
      }`}
    >
      Save
    </button>
  );
}
