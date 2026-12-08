import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { reviewClaim, setStatus } from "../actions";
import { STATUS } from "@/lib/util";
import DeleteItemButton from "@/components/DeleteItemButton";
export default async function Admin({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams; const { sb, staff } = await getSession(); if (!staff) redirect("/");
  const [{ data: claims }, { data: items }] = await Promise.all([
    sb.from("claims").select("*, items(id,title)").in("status", ["pending", "more_info"]).order("created_at"),
    sb.from("items").select("id,title,report_type,status,kept_at,private_details").order("created_at", { ascending: false }).limit(50)]);
  return (<main className="mx-auto max-w-4xl p-4">
    {ok && <p role="status" className="mb-3 border border-green-700 bg-green-50 p-2">{ok}</p>}
    <h1 className="text-2xl font-semibold">Staff dashboard</h1>
    <h2 className="mt-5 font-semibold">Claims to review ({claims?.length ?? 0})</h2>
    {!claims?.length && <p className="text-slate-600">No claims waiting.</p>}
    {claims?.map((c: any) => <div key={c.id} className="mt-2 border bg-white p-3">
      <Link href={`/items/${c.items?.id}`} className="font-medium underline">{c.items?.title}</Link>
      <dl className="mt-2 text-sm"><dt className="font-medium">Marks</dt><dd>{c.answers.marks}</dd><dt className="font-medium">Contents</dt><dd>{c.answers.contents}</dd>{c.answers.extra && <><dt className="font-medium">Other</dt><dd>{c.answers.extra}</dd></>}</dl>
      <form className="mt-2"><input name="message" placeholder="Message to the student (collection instructions or question)" aria-label="Message" className="field" />
        <div className="mt-2 flex flex-wrap gap-2">{[["approved", "Approve"], ["rejected", "Reject"], ["more_info", "Ask for more info"]].map(([d, l]) =>
          <button key={d} formAction={reviewClaim.bind(null, c.id, d)} className={d === "approved" ? "btn" : "btn2"}>{l}</button>)}</div></form></div>)}
    <h2 className="mt-8 font-semibold">All reports</h2>
    <ul className="mt-1 divide-y border bg-white">{items?.map(i => <li key={i.id} className="p-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><span><b className="text-xs uppercase">{i.report_type}</b> <Link href={`/items/${i.id}`} className="underline">{i.title}</Link></span>
        <form action={setStatus.bind(null, i.id)} className="flex gap-1"><select name="status" defaultValue={i.status} aria-label="Status" className="border p-1 text-sm">{Object.entries(STATUS).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select><button className="btn2 !px-2 !py-1 text-sm">Update</button></form>
        <DeleteItemButton id={i.id} /></div>
      {(i.kept_at || i.private_details) && <p className="mt-1 text-xs text-slate-600">{i.kept_at && `Kept at: ${i.kept_at}. `}{i.private_details && `Private details: ${i.private_details}`}</p>}</li>)}</ul>
  </main>);
}
