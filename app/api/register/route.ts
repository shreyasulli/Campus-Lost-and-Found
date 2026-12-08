import { NextResponse } from "next/server";
import { admin, hashPin } from "@/lib/admin";
import { clean, toEmail } from "@/lib/identity";
export const dynamic = "force-dynamic";
const fail = (error: string) => NextResponse.json({ error }, { status: 400 });
export async function POST(req: Request) {
  const { first, last, password, pin } = await req.json();
  if (!clean(first) || !clean(last)) return fail("Enter your first name and last name using letters or numbers.");
  if (!password || password.length < 6) return fail("Password must be at least 6 characters.");
  if (!/^\d{6}$/.test(pin ?? "")) return fail("Recovery PIN must be exactly 6 digits.");
  const email = toEmail(first, last);
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: `${first.trim()} ${last.trim()}` },
  });
  if (error) return fail(/already|registered|exists/i.test(error.message)
    ? "Someone with this name is already registered. Add a middle initial to your last name, or use Forgot password."
    : error.message);
  const { error: e2 } = await admin.from("recovery").insert({ email, user_id: data.user.id, pin_hash: hashPin(pin) });
  if (e2) return fail("Account created but recovery PIN could not be saved: " + e2.message);
  return NextResponse.json({ ok: true });
}
