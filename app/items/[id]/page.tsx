"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase, type Item } from "@/lib/supabase";
import { rankMatches } from "@/lib/match";
import { label, styleOf, isOpen } from "@/lib/status";
import ItemCard from "@/components/ItemCard";
export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<Item | null>(null);
  const [matches, setMatches] = useState<{ item: Item; score: number }[]>([]);
  const [uid, setUid] = useState<string | null>(null);
  const [details, setDetails] = useState(""); const [msg, setMsg] = useState(""); const [sent, setSent] = useState(false);
  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.auth.getSession(); setUid(s.session?.user.id ?? null);
      const { data } = await supabase.from("items").select("*").eq("id", id).single();
      if (!data) return; setItem(data as Item);
      const { data: pool } = await supabase.from("items").select("*").neq("type", data.type);
      setMatches(rankMatches(data as Item, (pool as Item[]) ?? []));
    })();
  }, [id]);
  async function claim(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    const { error } = await supabase.from("claims").insert({ item_id: id, claimant_id: uid, details });
    if (error) return setMsg(error.message);
    setSent(true);
  }
  if (!item) return <p>Loading…</p>;
  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <p className="font-bold">{item.type === "lost" ? "Lost item" : "Found item"} · <span className={`rounded px-2 py-0.5 text-sm font-bold ${styleOf(item.status)}`}>{label(item.status)}</span></p>
        <h1 className="text-3xl font-extrabold">{item.title}</h1>
        <p className="text-ink/70">{item.category} · {item.location} · {item.event_date}</p>
        {item.description && <p className="mt-3 text-lg">{item.description}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {item.image_url && <img src={item.image_url} alt={item.title} className="mt-4 max-h-80 rounded-xl border-2 border-ink" />}
      </div>
      {item.type === "found" && (item.status === "submitted" || item.status === "under_review") && (
        <section className="max-w-xl rounded-xl border-2 border-ink bg-tag/30 p-4">
          <h2 className="text-xl font-bold">Is this yours?</h2>
          {sent ? <p className="mt-2 font-semibold">Claim sent. Staff will check it and contact you about pickup.</p> :
            !uid ? <p className="mt-2"><Link href="/login" className="font-bold underline">Log in</Link> to send a claim.</p> :
            <form onSubmit={claim} className="mt-2 space-y-3">
              <label className="label" htmlFor="cd">Private details only the owner would know</label>
              <textarea id="cd" required rows={3} className="field" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="e.g. what is inside, marks, stickers, lock screen" />
              {msg && <p role="alert" className="font-semibold text-lost">{msg}</p>}
              <button className="btn">Send claim to staff</button>
            </form>}
        </section>
      )}
      {item.type === "lost" && isOpen(item.status) && item.status !== "claim_requested" && <Link href="/report?type=found" className="btn btn-alt">I found this item</Link>}
      {matches.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Possible matches</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{matches.map((m) => <ItemCard key={m.item.id} item={m.item} note={`${m.score}% match`} />)}</div>
        </section>
      )}
    </div>
  );
}
