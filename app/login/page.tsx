"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toEmail } from "@/lib/identity";
type Mode = "login" | "register" | "forgot";
export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [first, setFirst] = useState(""); const [last, setLast] = useState("");
  const [password, setPassword] = useState(""); const [pin, setPin] = useState("");
  const [msg, setMsg] = useState(""); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false);
  const post = async (url: string, body: object) => {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return r.json();
  };
  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email: toEmail(first, last), password });
    if (error) return setMsg("First name, last name or password is not correct.");
    router.push("/");
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(""); setOk(false);
    try {
      if (mode === "login") await signIn();
      else if (mode === "register") {
        const r = await post("/api/register", { first, last, password, pin });
        if (r.error) setMsg(r.error); else await signIn();
      } else {
        const r = await post("/api/reset", { first, last, pin, password });
        if (r.error) setMsg(r.error);
        else { setOk(true); setMsg("Password changed. You can log in now."); setMode("login"); setPassword(""); setPin(""); }
      }
    } catch { setMsg("Something went wrong. Check your internet and try again."); }
    setBusy(false);
  }
  const title = { login: "Log in", register: "Create your account", forgot: "Reset your password" }[mode];
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="f">First name</label><input id="f" className="field" required value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" /></div>
        <div><label className="label" htmlFor="l">Last name</label><input id="l" className="field" required value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" /></div>
      </div>
      {mode === "forgot" && <div><label className="label" htmlFor="pin">Your 6-digit recovery PIN</label><input id="pin" inputMode="numeric" pattern="\d{6}" maxLength={6} className="field" required value={pin} onChange={(e) => setPin(e.target.value)} /></div>}
      <div><label className="label" htmlFor="p">{mode === "forgot" ? "New password" : "Password"} (6+ characters)</label><input id="p" type="password" minLength={6} className="field" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      {mode === "register" && <div><label className="label" htmlFor="rp">Choose a 6-digit recovery PIN</label>
        <input id="rp" inputMode="numeric" pattern="\d{6}" maxLength={6} className="field" required value={pin} onChange={(e) => setPin(e.target.value)} />
        <p className="mt-1 text-sm text-ink/70">Remember this PIN. You need it if you forget your password.</p></div>}
      {msg && <p role="alert" className={`font-semibold ${ok ? "text-found" : "text-lost"}`}>{msg}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "register" ? "Create account" : "Change password"}</button>
      <div className="flex flex-wrap gap-4">
        {mode !== "register" && <button type="button" className="underline" onClick={() => { setMode("register"); setMsg(""); }}>I am new here</button>}
        {mode !== "login" && <button type="button" className="underline" onClick={() => { setMode("login"); setMsg(""); }}>Back to log in</button>}
        {mode === "login" && <button type="button" className="underline" onClick={() => { setMode("forgot"); setMsg(""); }}>Forgot password?</button>}
      </div>
    </form>
  );
}
