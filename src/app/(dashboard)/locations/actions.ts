"use server";

import { revalidatePath } from "next/cache";
import { createCity, updateCity, bulkAddPinAreas } from "@/lib/kaamora-client";

export async function addCity(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const state = String(formData.get("state") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  if (!name || !state || !slug) return;

  await createCity({ name, state, slug, isActive: true });
  revalidatePath("/locations");
}

export async function toggleCityActive(id: string, isActive: boolean) {
  await updateCity(id, { isActive });
  revalidatePath("/locations");
}

export async function addPincodes(formData: FormData) {
  const cityId = String(formData.get("cityId") || "");
  const lines = String(formData.get("lines") || "").trim();
  if (!cityId || !lines) return;

  await bulkAddPinAreas({ cityId, lines });
  revalidatePath("/locations");
}
