"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer, requireAdmin } from "@/lib/supabase/server";
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const email = (f: string, l: string) => `${(f + "." + l).toLowerCase().replace(/[^a-z0-9.]/g, "")}@campuslostfound.app`;
const back = (path: string, error: string): never => redirect(`${path}?error=${encodeURIComponent(error)}`);

export async function signUp(fd: FormData) {
  const f = s(fd, "first"), l = s(fd, "last"), pw = s(fd, "password");
  if (!f || !l) back("/login", "Please enter your first and last name.");
  if (pw.length < 6) back("/login", "Password must be at least 6 characters.");
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signUp({ email: email(f, l), password: pw, options: { data: { display_name: `${f} ${l}` } } });
  if (error || !data.session) back("/login", error?.message.includes("registered") ? "That name is already used. Add a middle initial to your last name." : "Could not create account. Ask staff for help.");
  redirect("/");
}
export async function logIn(fd: FormData) {
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email: email(s(fd, "first"), s(fd, "last")), password: s(fd, "password") });
  if (error) back("/login", "Name or password is not correct.");
  redirect("/");
}
export async function logOut() { const sb = await supabaseServer(); await sb.auth.signOut(); redirect("/"); }

export async function createReport(type: string, fd: FormData) {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  const p = `/report/${type}`;
  if (!user) redirect("/login?error=Please log in first.");
  if (type !== "lost" && type !== "found") redirect("/");
  let image_path: string | null = null;
  const file = fd.get("photo") as File | null;
  if (file && file.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5242880) back(p, "Photo must be a JPG, PNG or WebP under 5 MB.");
    const path = `${user!.id}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    const { error } = await sb.storage.from("item-photos").upload(path, file);
    if (error) back(p, "Photo upload failed. Try again or skip the photo.");
    image_path = path;
  }
  const { error } = await sb.from("items").insert({ user_id: user!.id, report_type: type, title: s(fd, "title"), description: s(fd, "description"), category: s(fd, "category"),
    location: s(fd, "location"), event_date: s(fd, "event_date"), private_details: s(fd, "private_details") || null, kept_at: s(fd, "kept_at") || null, image_path });
  if (error) back(p, "Please check the form: all required fields must be filled and the date cannot be in the future.");
  redirect("/my-reports?ok=Your report was saved.");
}
export async function submitClaim(itemId: string, fd: FormData) {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  const p = `/items/${itemId}`;
  if (!user) redirect("/login?error=Please log in to claim an item.");
  const answers = { marks: s(fd, "marks"), contents: s(fd, "contents"), extra: s(fd, "extra") };
  if (!answers.marks || !answers.contents) back(p, "Please answer the first two questions.");
  const { error } = await sb.from("claims").insert({ item_id: itemId, claimant_id: user!.id, answers });
  if (error) back(p, "Could not send your claim. You may have already claimed this item.");
  redirect(`${p}?ok=Claim sent. Staff will review it.`);
}
export async function reviewClaim(claimId: string, decision: string, fd: FormData) {
  const admin = await requireAdmin(); if (!admin) redirect("/");
  const sb = await supabaseServer();
  const { data: c } = await sb.from("claims").select("item_id").eq("id", claimId).single();
  await sb.from("claims").update({ status: decision, staff_message: s(fd, "message") || null, reviewed_by: admin!.id, reviewed_at: new Date().toISOString() }).eq("id", claimId);
  if (decision === "approved" && c) await sb.from("items").update({ status: "verified" }).eq("id", c.item_id);
  revalidatePath("/admin"); redirect("/admin?ok=Claim updated.");
}
export async function setStatus(itemId: string, fd: FormData) {
  if (!(await requireAdmin())) redirect("/");
  const sb = await supabaseServer();
  await sb.from("items").update({ status: s(fd, "status") }).eq("id", itemId);
  revalidatePath("/admin"); redirect("/admin?ok=Status updated.");
}
export async function markAllRead() {
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  if (user) await sb.from("notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
  revalidatePath("/my-reports");
}
export async function deleteItem(id: string): Promise<{ ok: boolean; message: string }> {
  if (!(await requireAdmin())) return { ok: false, message: "Only staff can delete reports." };
  const sb = await supabaseServer();
  const { data: item } = await sb.from("items").select("image_path").eq("id", id).single();
  const { error } = await sb.from("items").delete().eq("id", id);
  if (error) return { ok: false, message: "Could not delete this report. Please try again." };
  if (item?.image_path) { try { await sb.storage.from("item-photos").remove([item.image_path]); } catch {} }
  revalidatePath("/browse"); revalidatePath("/admin");
  return { ok: true, message: "Report deleted." };
}
