"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
export default function Nav() {
  const [email, setEmail] = useState<string | null>(null);
  const [staff, setStaff] = useState(false);
  useEffect(() => {
    const load = async (uid?: string, mail?: string | null) => {
      setEmail(mail ?? null); setStaff(false);
      if (!uid) return;
      const { data } = await supabase.from("profiles").select("role").eq("id", uid).single();
      setStaff(data?.role === "staff");
    };
    supabase.auth.getSession().then(({ data }) => load(data.session?.user.id, data.session?.user.email));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => load(s?.user.id, s?.user.email));
    return () => sub.subscription.unsubscribe();
  }, []);
  return (
    <header className="mb-6 border-b-2 border-ink">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold">Campus Lost &amp; Found</Link>
        <div className="flex flex-wrap items-center gap-4 font-semibold">
          <Link href="/report?type=lost">I lost something</Link>
          <Link href="/report?type=found">I found something</Link>
          {staff && <Link href="/admin" className="rounded bg-tag px-2 py-1">Staff</Link>}
          {email ? <button onClick={() => supabase.auth.signOut()} className="underline">Log out</button>
                 : <Link href="/login" className="underline">Log in</Link>}
        </div>
      </nav>
    </header>
  );
}
