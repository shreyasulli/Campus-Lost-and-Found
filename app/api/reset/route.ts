import { NextResponse } from "next/server";
import { admin, checkPin } from "@/lib/admin";
import { toEmail } from "@/lib/identity";
export const dynamic = "force-dynamic";
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export async function POST(req: Request) {
  const { first, last, pin, password } = await req.json();
  if (!password || password.length < 6) return fail("New password must be at least 6 characters.");
  const email = toEmail(first ?? "", last ?? "");
  const { data: rec } = await admin.from("recovery").select("*").eq("email", email).maybeSingle();
  if (!rec) return fail("Name or PIN is not correct.");
  if (rec.attempts >= 5) return fail("Too many wrong tries. Please ask campus staff to reset your password.", 429);
  if (!/^\d{6}$/.test(pin ?? "") || !checkPin(pin, rec.pin_hash)) {
    await admin.from("recovery").update({ attempts: rec.attempts + 1 }).eq("email", email);
    return fail("Name or PIN is not correct.");
  }
  const { error } = await admin.auth.admin.updateUserById(rec.user_id, { password });
  if (error) return fail(error.message);
  await admin.from("recovery").update({ attempts: 0 }).eq("email", email);
  return NextResponse.json({ ok: true });
}
