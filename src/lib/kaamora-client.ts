import "server-only";

/**
 * Server-only client for KAAMORA's /api/control/* endpoints.
 * The control key never reaches the browser — every call here runs on
 * this dashboard's server (route handlers / server actions), never in a
 * client component.
 */

export class KaamoraApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

function baseUrl() {
  const url = process.env.KAAMORA_API_BASE_URL;
  if (!url) throw new Error("KAAMORA_API_BASE_URL is not configured");
  return url.replace(/\/$/, "");
}

function controlKey() {
  const key = process.env.KAAMORA_CONTROL_KEY;
  if (!key) throw new Error("KAAMORA_CONTROL_KEY is not configured");
  return key;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      "x-control-key": controlKey(),
      ...init?.headers,
    },
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const message = json?.error?.message || `KAAMORA API request failed (${res.status})`;
    throw new KaamoraApiError(res.status, message, json?.error?.code);
  }
  return json.data as T;
}

/* ---------- Stats ---------- */

export type KaamoraStats = {
  users: {
    total: number;
    customers: number;
    professionals: number;
    approvedProfessionals: number;
    pendingProfessionals: number;
  };
  bookings: { total: number; completed: number; active: number };
  revenue: { gmvPaise: number; platformFeePaise: number };
};

export const getStats = () => request<KaamoraStats>("/api/control/stats");

/* ---------- Settings (pricing, commission, GST, feature flags) ---------- */

export type KaamoraSettings = Record<string, string | number | boolean>;

export const getSettings = () => request<KaamoraSettings>("/api/control/settings");

export const updateSettings = (values: Record<string, string | number | boolean>) =>
  request<{ updated: string[]; skipped: string[]; settings: KaamoraSettings }>("/api/control/settings", {
    method: "PUT",
    body: JSON.stringify({ values }),
  });

/* ---------- Cities ---------- */

export type KaamoraCity = {
  id: string;
  name: string;
  state: string;
  slug: string;
  lat: number | null;
  lng: number | null;
  isActive: boolean;
  sortOrder: number;
  isDemo: boolean;
  areasCount: number;
  professionalsCount: number;
  bookingsCount: number;
};

export const getCities = () => request<KaamoraCity[]>("/api/control/cities");

export const createCity = (input: {
  name: string;
  state: string;
  slug: string;
  lat?: number | null;
  lng?: number | null;
  isActive?: boolean;
  sortOrder?: number;
}) => request<KaamoraCity>("/api/control/cities", { method: "POST", body: JSON.stringify(input) });

export const updateCity = (
  id: string,
  input: Partial<{ name: string; state: string; slug: string; lat: number | null; lng: number | null; isActive: boolean; sortOrder: number }>
) => request<KaamoraCity>(`/api/control/cities/${id}`, { method: "PUT", body: JSON.stringify(input) });

export const deleteCity = (id: string) =>
  request<{ success: boolean }>(`/api/control/cities/${id}`, { method: "DELETE" });

/* ---------- PIN areas ---------- */

export type KaamoraPinArea = {
  id: string;
  pincode: string;
  areaName: string;
  cityId: string;
  isServiceable: boolean;
  city: { id: string; name: string; state: string };
};

export const getPinAreas = (opts: { cityId?: string; search?: string; page?: number; pageSize?: number } = {}) => {
  const qs = new URLSearchParams();
  if (opts.cityId) qs.set("cityId", opts.cityId);
  if (opts.search) qs.set("search", opts.search);
  if (opts.page) qs.set("page", String(opts.page));
  if (opts.pageSize) qs.set("pageSize", String(opts.pageSize));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return request<{ items: KaamoraPinArea[]; total: number; page: number; pageSize: number; pages: number }>(
    `/api/control/pin-areas${suffix}`
  );
};

export const createPinArea = (input: {
  cityId: string;
  pincode: string;
  areaName: string;
  isServiceable?: boolean;
}) => request<KaamoraPinArea>("/api/control/pin-areas", { method: "POST", body: JSON.stringify(input) });

export const bulkAddPinAreas = (input: { cityId: string; lines: string }) =>
  request<{ created: number; skipped: number; errors: string[] }>("/api/control/pin-areas", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const updatePinArea = (id: string, input: Partial<{ areaName: string; isServiceable: boolean }>) =>
  request<KaamoraPinArea>(`/api/control/pin-areas/${id}`, { method: "PUT", body: JSON.stringify(input) });

export const deletePinArea = (id: string) =>
  request<{ success: boolean }>(`/api/control/pin-areas/${id}`, { method: "DELETE" });

/* ---------- Categories & services (pricing) ---------- */

export type KaamoraCategory = { id: string; name: string; slug: string };

export const getCategories = () => request<KaamoraCategory[]>("/api/control/categories");

export type KaamoraService = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  basePricePaise: number;
  pricingType: "FIXED" | "HOURLY" | "QUOTE";
  isActive: boolean;
  category: { id: string; name: string; slug: string };
};

export const getServices = () => request<{ items: KaamoraService[]; total: number }>("/api/control/services");

export const updateService = (
  id: string,
  input: Partial<{ basePriceRupees: number; isActive: boolean; name: string }>
) => request<KaamoraService>(`/api/control/services/${id}`, { method: "PUT", body: JSON.stringify(input) });
