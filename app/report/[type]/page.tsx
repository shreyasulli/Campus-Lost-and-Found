import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { createReport } from "../../actions";
import { CATS } from "@/lib/util";
export default async function Report({ params, searchParams }: { params: Promise<{ type: string }>; searchParams: Promise<{ error?: string }> }) {
  const { type } = await params; const { error } = await searchParams;
  if (type !== "lost" && type !== "found") notFound();
  const { user } = await getSession(); if (!user) redirect("/login?error=Please log in to make a report.");
  const lost = type === "lost"; const today = new Date().toISOString().slice(0, 10);
  return (<main className="mx-auto max-w-xl p-4">
    <h1 className="text-2xl font-semibold">{lost ? "Report a Lost Item" : "Report a Found Item"}</h1>
    {!lost && <p className="mt-2 text-sm text-slate-700">Please hand the item to the “May I Help You?” desk. Do not post private details in the description.</p>}
    {error && <p role="alert" className="mt-3 border border-red-700 bg-red-50 p-2 text-red-800">{error}</p>}
    <form action={createReport.bind(null, type)} className="mt-2">
      <label className="lbl" htmlFor="title">{lost ? "Item name" : "Short title"}</label><input id="title" name="title" required minLength={3} maxLength={100} className="field" />
      <label className="lbl" htmlFor="category">Category</label><select id="category" name="category" required className="field">{CATS.map(c => <option key={c}>{c}</option>)}</select>
      <label className="lbl" htmlFor="description">Description (colour, brand, size)</label><textarea id="description" name="description" required minLength={5} maxLength={1000} rows={3} className="field" />
      <label className="lbl" htmlFor="event_date">{lost ? "Approximate date lost" : "Date found"}</label><input id="event_date" type="date" name="event_date" max={today} defaultValue={today} required className="field" />
      <label className="lbl" htmlFor="location">{lost ? "Last known location" : "Where it was found"}</label><input id="location" name="location" required maxLength={100} className="field" />
      <label className="lbl" htmlFor="photo">Photo (optional)</label><input id="photo" type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="field" />
      <label className="lbl" htmlFor="private_details">{lost ? "Identifying details only you know (optional, kept private)" : "Private identifying details (optional, staff only)"}</label><textarea id="private_details" name="private_details" rows={2} className="field" />
      {!lost && <><label className="lbl" htmlFor="kept_at">Where the item is kept now (optional, staff only)</label><input id="kept_at" name="kept_at" className="field" /></>}
      <button className="btn mt-5">Submit report</button>
    </form></main>);
}
