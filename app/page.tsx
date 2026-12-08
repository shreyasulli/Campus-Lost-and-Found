import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import ItemImage from "@/components/ItemImage";
import { photoUrl } from "@/lib/util";
export default async function Home() {
  const sb = await supabaseServer();
  const { data: items } = await sb.from("public_items").select("*").order("created_at", { ascending: false }).limit(6);
  return (<main className="mx-auto max-w-4xl p-4">
    <h1 className="mt-6 text-3xl font-bold">Lost something on campus?</h1>
    <p className="mt-2 text-slate-700">Report it, search for it, and get it back safely.</p>
    <div className="mt-5 flex flex-wrap gap-3"><Link href="/report/lost" className="btn">Report a Lost Item</Link><Link href="/report/found" className="btn2">Report a Found Item</Link></div>
    <form action="/browse" className="mt-5 flex gap-2"><input name="q" aria-label="Search items" placeholder="Search by item name or keyword" className="field" /><button className="btn2">Search</button></form>
    <h2 className="mb-3 mt-8 text-xl font-semibold">Recently reported</h2>
    {!items?.length && <p className="text-slate-600">No reports yet.</p>}
    <ul className="grid gap-3 sm:grid-cols-3">{items?.map(i => <li key={i.id} className="border bg-white"><ItemImage url={photoUrl(i.image_path)} alt={i.title} />
      <div className="p-3"><b className="text-xs uppercase">{i.report_type}</b><h3 className="font-medium">{i.title}</h3><Link className="text-accent underline" href={`/items/${i.id}`}>View Details</Link></div></li>)}</ul>
    <p className="mt-6"><Link href="/how-to-use" className="underline">How does it work?</Link> · <Link href="/browse" className="underline">Browse all items</Link></p>
  </main>);
}
