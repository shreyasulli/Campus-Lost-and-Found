import { supabaseServer } from "@/lib/supabase/server";
export async function getSession() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  let staff = false, name = "";
  if (user) { const { data } = await sb.from("profiles").select("role,display_name").eq("id", user.id).single(); staff = data?.role === "admin"; name = data?.display_name ?? ""; }
  return { sb, user, staff, name };
}
