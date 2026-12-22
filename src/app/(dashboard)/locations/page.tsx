import { getCities, getPinAreas, KaamoraApiError } from "@/lib/kaamora-client";
import { addCity, addPincodes } from "./actions";
import { CityActiveToggle } from "@/components/city-active-toggle";

export const dynamic = "force-dynamic";

export default async function LocationsPage() {
  let cities, pinAreas;
  let error: string | null = null;
  try {
    [cities, pinAreas] = await Promise.all([getCities(), getPinAreas({ pageSize: 200 })]);
  } catch (e) {
    error = e instanceof KaamoraApiError ? e.message : "Could not reach KAAMORA.";
  }

  if (error || !cities || !pinAreas) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--ink)]">Cities & Pincodes</h2>
        <p className="text-sm text-[var(--ink-500)]">Launch a new city, or expand coverage with more pincodes.</p>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
        <h3 className="font-bold text-[var(--ink)] mb-4">Cities</h3>
        <div className="space-y-2 mb-6">
          {cities.map((c) => (
            <div key={c.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] px-4 py-3">
              <CityActiveToggle cityId={c.id} initialValue={c.isActive} />
              <div className="flex-1">
                <p className="text-sm font-bold text-[var(--ink)]">
                  {c.name}, {c.state} {c.isDemo && <span className="text-[10px] font-bold text-amber-600 ml-1">DEMO</span>}
                </p>
                <p className="text-xs text-[var(--ink-500)]">
                  /{c.slug} · {c.areasCount} pincodes · {c.professionalsCount} professionals · {c.bookingsCount} bookings
                </p>
              </div>
            </div>
          ))}
        </div>

        <form action={addCity} className="grid grid-cols-3 gap-3 items-end">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[var(--ink-500)]">City name</span>
            <input name="name" required className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm" />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[var(--ink-500)]">State</span>
            <input name="state" required className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm" />
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[var(--ink-500)]">Slug (e.g. jaipur)</span>
            <input name="slug" required pattern="[a-z0-9-]+" className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm" />
          </label>
          <button
            type="submit"
            className="col-span-3 justify-self-start rounded-lg bg-[var(--brand)] text-white font-bold px-5 py-2.5 text-sm hover:bg-[var(--brand-deep)] transition"
          >
            Add city
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
        <h3 className="font-bold text-[var(--ink)] mb-4">Add pincodes to a city</h3>
        <form action={addPincodes} className="space-y-3">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[var(--ink-500)]">City</span>
            <select name="cityId" required className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm">
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}, {c.state}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[var(--ink-500)]">
              Pincode, Area (one per line) — e.g. <code>560001, MG Road</code>
            </span>
            <textarea
              name="lines"
              required
              rows={5}
              className="w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm font-mono"
              placeholder={"560001, MG Road\n560002, Shivaji Nagar"}
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-[var(--brand)] text-white font-bold px-5 py-2.5 text-sm hover:bg-[var(--brand-deep)] transition"
          >
            Add pincodes
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
        <h3 className="font-bold text-[var(--ink)] mb-4">All pincodes ({pinAreas.total})</h3>
        <div className="max-h-96 overflow-y-auto space-y-1.5">
          {pinAreas.items.map((p) => (
            <div key={p.id} className="flex items-center gap-3 text-sm border-b border-[var(--line)]/60 py-1.5">
              <span className="font-mono font-bold text-[var(--ink)] w-16">{p.pincode}</span>
              <span className="flex-1 text-[var(--ink-500)]">{p.areaName}</span>
              <span className="text-xs text-[var(--ink-500)]">{p.city.name}</span>
              {!p.isServiceable && <span className="text-[10px] font-bold text-red-600">INACTIVE</span>}
            </div>
          ))}
          {pinAreas.items.length === 0 && <p className="text-sm text-[var(--ink-500)]">No pincodes yet.</p>}
        </div>
      </div>
    </div>
  );
}
