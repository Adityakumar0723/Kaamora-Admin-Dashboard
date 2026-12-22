"use server";

import { revalidatePath } from "next/cache";
import { updateSettings } from "@/lib/kaamora-client";

export async function toggleFeature(key: string, value: boolean) {
  await updateSettings({ [key]: value });
  revalidatePath("/features");
}
