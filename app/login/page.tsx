"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
export default function Login() {
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    const { data, error } = register
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (register && !data.session) return setMsg("Account created. Check your email to confirm, then log in.");
    router.push("/");
  }
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-extrabold">{register ? "Create your account" : "Log in"}</h1>
      {register && <div><label className="label" htmlFor="n">Full name</label><input id="n" className="field" required value={name} onChange={(e) => setName(e.target.value)} /></div>}
      <div><label className="label" htmlFor="e">College email</label><input id="e" type="email" className="field" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div><label className="label" htmlFor="p">Password (6+ characters)</label><input id="p" type="password" minLength={6} className="field" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      {msg && <p role="alert" className="font-semibold text-lost">{msg}</p>}
      <button className="btn w-full" disabled={busy}>{register ? "Create account" : "Log in"}</button>
      <button type="button" className="underline" onClick={() => setRegister(!register)}>{register ? "I already have an account" : "I am new here"}</button>
    </form>
  );
}
