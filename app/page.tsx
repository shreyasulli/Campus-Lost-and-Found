"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase, CATEGORIES, type Item } from "@/lib/supabase";
import ItemCard from "@/components/ItemCard";
export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [q, setQ] = useState(""); const [type, setType] = useState(""); const [cat, setCat] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.from("items").select("*").order("created_at", { ascending: false }).then(({ data }) => { setItems((data as Item[]) ?? []); setLoading(false); });
  }, []);
  const shown = items.filter((i) =>
    (!type || i.type === type) && (!cat || i.category === cat) &&
    (!q || `${i.title} ${i.description} ${i.location}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <section className="py-8">
        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">Lost something on campus? Start here.</h1>
        <p className="mt-3 max-w-xl text-lg">One place for lost and found items. Staff check every claim before anything is handed over.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/report?type=lost" className="btn">Report a lost item</Link>
          <Link href="/report?type=found" className="btn btn-alt">Report a found item</Link>
        </div>
        <p className="mt-3 text-sm">
          First time here? <Link href="/guide" className="font-bold underline">See the four-step guide</Link> to how this desk works.
        </p>
      </section>
      <section aria-label="Search" className="mb-6 grid gap-3 sm:grid-cols-3">
        <input className="field" placeholder="Search by name, place or detail" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <select className="field" value={type} onChange={(e) => setType(e.target.value)} aria-label="Lost or found">
          <option value="">Lost and found</option><option value="lost">Lost only</option><option value="found">Found only</option>
        </select>
        <select className="field" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </section>
      {loading ? <p>Loading reports…</p> : shown.length === 0 ? <p>No reports match. Try fewer words, or report your item.</p> :
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((i) => <ItemCard key={i.id} item={i} />)}</div>}
    </>
  );
}
