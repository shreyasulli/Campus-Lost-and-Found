import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { submitClaim } from "../../actions";
import { STATUS, photoUrl } from "@/lib/util";
import PhotoLightbox from "@/components/PhotoLightbox";
import ItemImage from "@/components/ItemImage";
import DeleteItemButton from "@/components/DeleteItemButton";
import Badge from "@/components/Badge";
export default async function Item({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { id } = await params; const { error, ok } = await searchParams;
  const { sb, user, staff } = await getSession();
  const { data: i } = await sb.from("public_items").select("*").eq("id", id).maybeSingle(); if (!i) notFound();
  const { data: own } = await sb.from("items").select("user_id").eq("id", id).maybeSingle();
  const isOwner = !!user && own?.user_id === user.id;
  const { data: claim } = user ? await sb.from("claims").select("status,staff_message").eq("item_id", id).eq("claimant_id", user.id).maybeSingle() : { data: null };
  const { data: matches } = isOwner ? await sb.rpc("possible_matches", { p_item: id }) : { data: null };
  const url = photoUrl(i.image_path);
  return (<main className="mx-auto max-w-2xl p-4">
    {ok && <p role="status" className="mb-3 border border-green-700 bg-green-50 p-2">{ok}</p>}
    {error && <p role="alert" className="mb-3 border border-red-700 bg-red-50 p-2 text-red-800">{error}</p>}
    {url ? <PhotoLightbox url={url} alt={i.title} /> : <ItemImage url={null} alt="" />}
    <p className="mt-3 text-xs font-bold uppercase">{i.report_type === "lost" ? "Lost" : "Found"} · <Badge s={i.status} /></p>
    <h1 className="text-2xl font-semibold">{i.title}</h1>
    <p className="mt-2">{i.description}</p>
    <p className="mt-2 text-sm text-slate-600">{i.category} · {i.location} · {i.event_date}</p>
    <p className="text-sm text-slate-600">{STATUS[i.status]?.[1]}</p>
    {staff && <div className="mt-4"><DeleteItemButton id={id} redirectTo="/browse" /></div>}
    {matches && matches.length > 0 && <section className="mt-6"><h2 className="font-semibold">Suggested matches (not confirmed)</h2><ul className="list-disc pl-5">
      {matches.map((m: any) => <li key={m.id}><Link className="underline" href={`/items/${m.id}`}>{m.title}</Link> · {m.location}</li>)}</ul></section>}
    {i.report_type === "lost" && !isOwner && <Link href="/report/found" className="btn mt-5">I Found This Item</Link>}
    {i.report_type === "found" && !isOwner && !["returned", "closed"].includes(i.status) && (
      claim ? <p className="mt-5 border p-3">Your claim: <b>{claim.status.replace("_", " ")}</b>{claim.staff_message && <><br />Staff message: {claim.staff_message}</>}</p>
      : !user ? <Link href="/login?error=Please log in to claim an item." className="btn mt-5">Log in to claim this item</Link>
      : <form action={submitClaim.bind(null, id)} className="mt-6 border bg-white p-4"><h2 className="font-semibold">Claim This Item</h2>
          <p className="text-sm text-slate-600">Your answers are private. Only staff can see them.</p>
          <label className="lbl" htmlFor="marks">Unique marks, scratches or stickers</label><textarea id="marks" name="marks" required className="field" rows={2} />
          <label className="lbl" htmlFor="contents">What is inside or on it?</label><textarea id="contents" name="contents" required className="field" rows={2} />
          <label className="lbl" htmlFor="extra">Anything else only the owner would know (optional)</label><textarea id="extra" name="extra" className="field" rows={2} />
          <button className="btn mt-4">Submit claim</button></form>)}
  </main>);
}
