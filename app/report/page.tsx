"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, CATEGORIES } from "@/lib/supabase";
export default function Report() {
  const router = useRouter();
  const [type, setType] = useState<"lost" | "found">("lost");
  const [uid, setUid] = useState<string | null>(null); const [ready, setReady] = useState(false);
  const [f, setF] = useState({ title: "", description: "", category: CATEGORIES[0], event_date: new Date().toISOString().slice(0, 10), location: "" });
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => {
    setType(new URLSearchParams(window.location.search).get("type") === "found" ? "found" : "lost");
    supabase.auth.getSession().then(({ data }) => { setUid(data.session?.user.id ?? null); setReady(true); });
  }, []);
  const set = (k: string) => (e: React.ChangeEvent<any>) => setF({ ...f, [k]: e.target.value });
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    let image_url: string | null = null;
    if (file) {
      const path = `${Date.now()}-${file.name.replace(/[^\w.]/g, "_")}`;
      const up = await supabase.storage.from("item-images").upload(path, file);
      if (up.error) { setBusy(false); return setMsg("Photo upload failed: " + up.error.message); }
      image_url = supabase.storage.from("item-images").getPublicUrl(path).data.publicUrl;
    }
    const { data, error } = await supabase.from("items").insert({ ...f, type, image_url, reporter_id: type === "lost" ? uid : null }).select("id").single();
    setBusy(false);
    if (error) return setMsg(error.message);
    router.push(`/items/${data.id}`);
  }
  if (!ready) return null;
  if (type === "lost" && !uid) return <p>Please <Link href="/login" className="font-bold underline">log in</Link> to report a lost item.</p>;
  return (
    <form onSubmit={submit} className="mx-auto max-w-lg space-y-4">
      <h1 className="text-3xl font-extrabold">{type === "lost" ? "Report a lost item" : "Report a found item"}</h1>
      {type === "found" && <p>Please keep the item safe, or hand it to the staff office. Do not post private details such as ID numbers.</p>}
      <div><label className="label" htmlFor="t">Item name</label><input id="t" className="field" required value={f.title} onChange={set("title")} placeholder="e.g. Blue stationery box" /></div>
      <div><label className="label" htmlFor="c">Category</label><select id="c" className="field" value={f.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
      <div><label className="label" htmlFor="d">Description</label><textarea id="d" rows={3} className="field" value={f.description} onChange={set("description")} placeholder="Colour, brand, what was inside" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="dt">Date {type === "lost" ? "lost" : "found"}</label><input id="dt" type="date" className="field" required value={f.event_date} onChange={set("event_date")} /></div>
        <div><label className="label" htmlFor="l">Place</label><input id="l" className="field" required value={f.location} onChange={set("location")} placeholder="e.g. Room 204" /></div>
      </div>
      <div><label className="label" htmlFor="p">Photo (optional)</label><input id="p" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
      {msg && <p role="alert" className="font-semibold text-lost">{msg}</p>}
      <button className="btn" disabled={busy}>{busy ? "Saving…" : "Submit report"}</button>
    </form>
  );
}
