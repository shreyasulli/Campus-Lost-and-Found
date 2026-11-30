"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase, type Item } from "@/lib/supabase";
type Claim = { id: string; details: string; status: string; created_at: string; items: Item };
export default function Admin() {
  const [staff, setStaff] = useState<boolean | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const load = useCallback(async () => {
    const { data } = await supabase.from("claims").select("*, items(*)").order("created_at", { ascending: false });
    setClaims((data as unknown as Claim[]) ?? []);
  }, []);
  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) return setStaff(false);
      const { data } = await supabase.from("profiles").select("role").eq("id", s.session.user.id).single();
      const ok = data?.role === "staff"; setStaff(ok); if (ok) load();
    })();
  }, [load]);
  async function decide(c: Claim, status: "approved" | "rejected") {
    await supabase.from("claims").update({ status }).eq("id", c.id);
    if (status === "approved") await supabase.from("items").update({ status: "claimed" }).eq("id", c.items.id);
    load();
  }
  async function returned(c: Claim) { await supabase.from("items").update({ status: "returned" }).eq("id", c.items.id); load(); }
  if (staff === null) return <p>Loading…</p>;
  if (!staff) return <p>This page is for campus staff. <Link href="/login" className="font-bold underline">Log in</Link> with a staff account.</p>;
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold">Ownership claims</h1>
      {claims.length === 0 && <p>No claims yet.</p>}
      {claims.map((c) => (
        <article key={c.id} className="rounded-xl border-2 border-ink bg-white p-4">
          <p className="font-bold"><Link href={`/items/${c.items.id}`} className="underline">{c.items.title}</Link> · claim <span className="capitalize">{c.status}</span> · item <span className="capitalize">{c.items.status}</span></p>
          <p className="mt-2"><b>Owner&apos;s private details:</b> {c.details}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {c.status === "pending" && <><button className="btn" onClick={() => decide(c, "approved")}>Approve claim</button>
              <button className="btn btn-alt" onClick={() => decide(c, "rejected")}>Reject claim</button></>}
            {c.status === "approved" && c.items.status === "claimed" && <button className="btn" onClick={() => returned(c)}>Mark as returned</button>}
          </div>
        </article>
      ))}
    </div>
  );
}
