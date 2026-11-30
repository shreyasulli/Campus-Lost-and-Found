import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "missing-key"
);
export type Item = {
  id: string; type: "lost" | "found"; title: string; description: string | null; category: string;
  event_date: string; location: string; image_url: string | null; status: "open" | "claimed" | "returned"; created_at: string;
};
export const CATEGORIES = ["Stationery", "Bags", "Electronics", "ID & cards", "Clothing", "Keys", "Books", "Other"];
