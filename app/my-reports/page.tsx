import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { markAllRead } from "../actions";
import { STATUS } from "@/lib/util";
import Badge from "@/components/Badge";
export default async function Mine({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const { ok } = await searchParams; const { sb, user } = await getSession(); if (!user) redirect("/login?error=Please log in.");
  const [{ data: items }, { data: claims }, { data: notes }] = await Promise.all([
    sb.from("items").select("id,title,report_type,status,created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
    sb.from("claims").select("id,status,staff_message,items(id,title)").eq("claimant_id", user.id),
    sb.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(15)]);
  return (<main className="mx-auto max-w-3xl p-4">
    {ok && <p role="status" className="mb-3 border border-green-700 bg-green-50 p-2">{ok}</p>}
    <h1 className="text-2xl font-semibold">My Reports</h1>
    <h2 className="mt-5 font-semibold">Updates</h2>
    {!notes?.length ? <p className="text-slate-600">No updates yet.</p> : <><ul className="mt-1 space-y-1">{notes.map(n => <li key={n.id} className={n.read ? "text-slate-600" : "font-medium"}>{!n.read && "● "}{n.message}</li>)}</ul>
      <form action={markAllRead}><button className="mt-2 text-sm underline">Mark all as read</button></form></>}
    <h2 className="mt-6 font-semibold">My reports</h2>
    {!items?.length && <p className="text-slate-600">You have not made a report yet. <Link href="/report/lost" className="underline">Report a lost item</Link>.</p>}
    <ul className="mt-1 divide-y border bg-white">{items?.map(i => <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
      <span><b className="text-xs uppercase">{i.report_type}</b> <Link href={`/items/${i.id}`} className="underline">{i.title}</Link></span><Badge s={i.status} /></li>)}</ul>
    {!!claims?.length && <><h2 className="mt-6 font-semibold">My claims</h2><ul className="mt-1 divide-y border bg-white">{claims.map((c: any) => <li key={c.id} className="p-3">
      <Link href={`/items/${c.items?.id}`} className="underline">{c.items?.title}</Link> — {c.status.replace("_", " ")}{c.staff_message && <p className="text-sm">Staff: {c.staff_message}</p>}</li>)}</ul></>}
    <h2 className="mt-6 font-semibold">What the statuses mean</h2>
    <ul className="text-sm">{Object.values(STATUS).map(([n, d]) => <li key={n}><b>{n}:</b> {d}</li>)}</ul>
  </main>);
}
