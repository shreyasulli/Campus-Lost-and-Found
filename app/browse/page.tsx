import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import ItemImage from "@/components/ItemImage";
import { photoUrl } from "@/lib/util";
const CATS = ["Phone","Wallet","Keys","Bag","Clothing","Books","ID Card","Electronics","Other"];
export default async function Browse({ searchParams }: { searchParams: Promise<Record<string,string>> }) {
  const p = await searchParams; const sb = await supabaseServer();
  let q = sb.from("public_items").select("*").order("created_at", { ascending: false }).limit(24);
  if (p.type) q = q.eq("report_type", p.type);
  if (p.category) q = q.eq("category", p.category);
  if (p.location) q = q.ilike("location", `%${p.location}%`);
  if (p.date) q = q.gte("event_date", p.date);
  if (p.q) { const t = p.q.replace(/[%,()]/g, ""); q = q.or(`title.ilike.%${t}%,description.ilike.%${t}%`); }
  const { data: items, error } = await q;
  return (<main className="mx-auto max-w-4xl p-4">
    <h1 className="text-2xl font-semibold text-slate-900">Browse Items</h1>
    <form className="my-4 grid gap-2 sm:grid-cols-5">
      <input name="q" defaultValue={p.q} placeholder="Search items" aria-label="Search items" className="border p-2 sm:col-span-2" />
      <select name="type" defaultValue={p.type} aria-label="Lost or found" className="border p-2"><option value="">Lost & Found</option><option value="lost">Lost</option><option value="found">Found</option></select>
      <select name="category" defaultValue={p.category} aria-label="Category" className="border p-2"><option value="">All categories</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
      <input name="location" defaultValue={p.location} placeholder="Location" aria-label="Location" className="border p-2" />
      <input type="date" name="date" defaultValue={p.date} aria-label="Reported since" className="border p-2" />
      <button className="bg-accent px-4 py-2 text-white">Search</button>
      <Link href="/browse" className="p-2 text-slate-700 underline">Clear all filters</Link>
    </form>
    {error && <p role="alert" className="text-red-700">We could not load items. Please try again.</p>}
    {!error && !items?.length && <p>No items match your search yet.</p>}
    <ul className="grid gap-3">{items?.map(i => <li key={i.id} className="border bg-white"><ItemImage url={photoUrl(i.image_path)} alt={i.title} /><div className="p-3">
      <span className="text-xs font-semibold uppercase">{i.report_type === "lost" ? "Lost" : "Found"}</span>
      <h2 className="font-medium">{i.title}</h2>
      <p className="text-sm text-slate-600">{i.category} · {i.location} · {i.event_date}</p>
      <Link href={`/items/${i.id}`} className="text-accent underline">View Details</Link></div></li>)}</ul>
  </main>);
}
