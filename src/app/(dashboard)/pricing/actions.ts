"use server";

import { revalidatePath } from "next/cache";
import { updateSettings, updateService } from "@/lib/kaamora-client";

export async function savePricingSettings(formData: FormData) {
  const commissionPct = Number(formData.get("commissionPct"));
  const gstPct = Number(formData.get("gstPct"));
  const platformFeeRupees = Number(formData.get("platformFeeRupees"));
  const minDiscountPct = Number(formData.get("minDiscountPct"));
  const maxDiscountPct = Number(formData.get("maxDiscountPct"));

  await updateSettings({
    "commission.default_bps": Math.round(commissionPct * 100),
    "tax.gst_rate_bps": Math.round(gstPct * 100),
    "fees.platform_fee_paise": Math.round(platformFeeRupees * 100),
    "pricing.worker_min_discount_bps": Math.round(minDiscountPct * 100),
    "pricing.worker_max_discount_bps": Math.round(maxDiscountPct * 100),
  });

  revalidatePath("/pricing");
}

export async function saveServicePrice(formData: FormData) {
  const serviceId = String(formData.get("serviceId"));
  const priceRupees = Number(formData.get("priceRupees"));
  await updateService(serviceId, { basePriceRupees: priceRupees });
  revalidatePath("/pricing");
}
