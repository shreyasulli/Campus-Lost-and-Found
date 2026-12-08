import { createClient } from "@supabase/supabase-js";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
// Server-only. Never import this file from a "use client" component.
export const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost",
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? "missing-key",
  { auth: { persistSession: false } }
);
export const hashPin = (pin: string) => { const s = randomBytes(16).toString("hex"); return `${s}:${scryptSync(pin, s, 32).toString("hex")}`; };
export const checkPin = (pin: string, stored: string) => {
  const [s, h] = stored.split(":");
  return timingSafeEqual(Buffer.from(h, "hex"), scryptSync(pin, s, 32));
};
