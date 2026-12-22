import { getSettings, KaamoraApiError } from "@/lib/kaamora-client";
import { FeatureToggle } from "@/components/feature-toggle";

export const dynamic = "force-dynamic";

const FLAGS = [
  { key: "feature.new_signups_enabled", label: "New sign-ups", description: "Allow new customer and professional accounts to be created" },
  { key: "feature.book_again_enabled", label: "Book again", description: "Let customers rebook the same professional for the same service" },
  { key: "feature.instant_dispatch_enabled", label: "Instant dispatch", description: "Allow instant (ASAP) bookings that auto-assign the nearest available professional" },
  { key: "feature.saved_professionals_enabled", label: "Saved professionals", description: "Let customers bookmark favourite professionals" },
  { key: "feature.coupons_enabled", label: "Coupons", description: "Allow coupon codes to be applied at checkout" },
  { key: "feature.messaging_enabled", label: "In-booking messaging", description: "Allow chat between customer and professional inside a booking" },
  { key: "booking.pay_later_enabled", label: "Pay after service (cash)", description: "Allow customers to pay the professional after the job instead of online" },
  { key: "booking.online_payment_enabled", label: "Online payment", description: "Allow customers to pay online via Razorpay at checkout" },
];

export default async function FeaturesPage() {
  let settings;
  let error: string | null = null;
  try {
    settings = await getSettings();
  } catch (e) {
    error = e instanceof KaamoraApiError ? e.message : "Could not reach KAAMORA.";
  }

  if (error || !settings) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">Feature Flags</h2>
        <p className="text-sm text-[var(--ink-500)]">Turn a major function on or off across KAAMORA — no code deploy needed.</p>
      </div>

      <div className="space-y-3">
        {FLAGS.map((f) => (
          <FeatureToggle
            key={f.key}
            settingKey={f.key}
            label={f.label}
            description={f.description}
            initialValue={Boolean(settings[f.key])}
          />
        ))}
      </div>
    </div>
  );
}
