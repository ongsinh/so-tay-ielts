"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { toggle } from "@/lib/game/server";

export async function toggleSetForm(f: FormData) { await requireAdmin(); await toggle("set", z.string().regex(/^(B1|B2|C)-\d{2}$/).parse(f.get("id"))); revalidatePath("/quan-tri/game"); revalidatePath("/game"); }
export async function toggleMapForm(f: FormData) { await requireAdmin(); try { await toggle("map", z.string().regex(/^MAP-\d{2}$/).parse(f.get("id"))); } catch { /* giữ ít nhất một bản đồ */ } revalidatePath("/quan-tri/game"); }
