"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase, type Item } from "@/lib/supabase";
import { STATUS_FLOW, STATUS_LABEL, STATUS_STYLE, label, styleOf } from "@/lib/status";

type Claim = {
  id: string; item_id: string; claimant_id: string; details: string;
  status: "pending" | "approved" | "rejected"; created_at: string; items: Item;
};

export default function StaffPortal() {
  const [staff, setStaff] = useState<boolean | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [{ data: c }, { data: i }] = await Promise.all([
      supabase.from("claims").select("*, items(*)").order("created_at", { ascending: false }),
      supabase.from("items").select("*").order("created_at", { ascending: false }),
    ]);
    const rows = (c as unknown as Claim[]) ?? [];
    setClaims(rows);
    setItems((i as Item[]) ?? []);
    const ids = Array.from(new Set(rows.map((r) => r.claimant_id)));
    if (ids.length) {
      const { data: p } = await supabase.from("profiles").select("id, full_name").in("id", ids);
      const map: Record<string, string> = {};
      (p ?? []).forEach((r: { id: string; full_name: string | null }) => { map[r.id] = r.full_name ?? "Student"; });
      setNames(map);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.auth.getSession();
      if (!s.session) return setStaff(false);
      const { data } = await supabase.from("profiles").select("role").eq("id", s.session.user.id).single();
      const ok = data?.role === "staff";
      setStaff(ok);
      if (ok) load();
    })();
  }, [load]);

  /* ---------- the five staff actions ---------- */
  async function decide(c: Claim, verdict: "approved" | "rejected") {
    setBusy(c.id); setMsg("");
    await supabase.from("claims").update({ status: verdict }).eq("id", c.id);
    await supabase.from("items")
      .update({ status: verdict === "approved" ? "claim_requested" : "under_review" })
      .eq("id", c.item_id);
    setBusy(null); load();
  }

  async function setItemStatus(item: Item, next: string) {
    setBusy(item.id); setMsg("");
    const { error } = await supabase.from("items").update({ status: next }).eq("id", item.id);
    if (error) setMsg(error.message); else setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: next as Item["status"] } : x)));
    setBusy(null);
  }

  async function markReturned(item: Item) {
    setBusy(item.id); setMsg("");
    await supabase.from("items").update({ status: "returned" }).eq("id", item.id);
    await supabase.from("claims").update({ status: "approved" }).eq("item_id", item.id).eq("status", "pending");
    setBusy(null); load();
  }

  async function remove(item: Item) {
    const yes = window.confirm(
      `Delete “${item.title}” for good?\n\nThis removes the listing and any claims on it. Use it only for spam, fake or duplicate reports.`
    );
    if (!yes) return;
    setBusy(item.id); setMsg("");
    const { error } = await supabase.from("items").delete().eq("id", item.id);
    if (error) { setMsg(error.message); setBusy(null); return; }
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    setClaims((prev) => prev.filter((x) => x.item_id !== item.id));
    setBusy(null);
  }

  /* shared row pieces, so the phone cards and the desktop table stay identical */
  const statusSelect = (i: Item) => (
    <select className="field !py-1.5 text-sm" value={i.status} disabled={busy === i.id}
            aria-label={`Status for ${i.title}`}
            onChange={(e) => setItemStatus(i, e.target.value)}>
      {STATUS_FLOW.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
    </select>
  );

  const actions = (i: Item) => (
    <div className="flex flex-wrap gap-2">
      <button className="rounded-lg bg-ink px-3 py-1.5 text-sm font-semibold text-paper disabled:opacity-40"
              disabled={busy === i.id || i.status === "returned"}
              onClick={() => markReturned(i)}>
        Mark as returned
      </button>
      <button className="rounded-lg border-2 border-lost px-3 py-1.5 text-sm font-semibold text-lost hover:bg-lost hover:text-white disabled:opacity-40"
              disabled={busy === i.id} onClick={() => remove(i)}>
        Delete
      </button>
    </div>
  );

  const pending = claims.filter((c) => c.status === "pending");
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((i) =>
      (!status || i.status === status) &&
      (!needle || `${i.title} ${i.description ?? ""} ${i.location} ${i.category}`.toLowerCase().includes(needle))
    );
  }, [items, q, status]);

  if (staff === null) return <p>Loading…</p>;
  if (!staff) return (
    <p>This page is for campus staff. <Link href="/login" className="font-bold underline">Log in</Link> with a staff account.</p>
  );

  return (
    <div className="space-y-10">
      <header className="border-b-2 border-ink pb-4">
        <h1 className="text-3xl font-extrabold">Staff Portal</h1>
        <p className="mt-1 text-ink/75">
          May I Help You? desk · {pending.length} pending claim{pending.length === 1 ? "" : "s"} · {items.length} report{items.length === 1 ? "" : "s"}
        </p>
        {msg && <p role="alert" className="mt-2 font-semibold text-lost">{msg}</p>}
      </header>

      {/* ---------- 1. Pending claims ---------- */}
      <section aria-labelledby="claims">
        <h2 id="claims" className="text-2xl font-extrabold">1 · Pending claims</h2>
        <p className="mt-1 text-ink/70">Check the private answers before you approve anything.</p>
        {pending.length === 0 ? <p className="mt-4">No claims waiting. Nothing to verify.</p> : (
          <div className="mt-4 space-y-3">
            {pending.map((c) => (
              <article key={c.id} className="rounded-xl border-2 border-ink bg-white p-4">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <Link href={`/items/${c.item_id}`} className="text-lg font-extrabold underline">{c.items?.title ?? "Item"}</Link>
                  <span className={`inline-block rounded px-2 py-0.5 text-sm font-bold ${c.items ? styleOf(c.items.status) : ""}`}>
                    {c.items ? label(c.items.status) : "—"}
                  </span>
                  <span className="text-sm text-ink/60">
                    · claimed by <b className="text-ink">{names[c.claimant_id] ?? "Student"}</b>
                    · {new Date(c.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <div className="mt-3 rounded-lg border-2 border-dashed border-tag bg-tag/20 p-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-ink/60">Owner&apos;s private details — staff only</p>
                  <p className="mt-1 whitespace-pre-wrap">{c.details}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="btn" disabled={busy === c.id} onClick={() => decide(c, "approved")}>Approve claim</button>
                  <button className="btn btn-alt" disabled={busy === c.id} onClick={() => decide(c, "rejected")}>Reject claim</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ---------- 2. All reports ---------- */}
      <section aria-labelledby="all">
        <h2 id="all" className="text-2xl font-extrabold">2 · All reports</h2>
        <p className="mt-1 text-ink/70">Every lost and found listing, with the status tools in the last column.</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input className="field" placeholder="Search title, detail, place or category" value={q}
                 onChange={(e) => setQ(e.target.value)} aria-label="Search reports" />
          <select className="field" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            {STATUS_FLOW.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </div>

        {shown.length === 0 ? <p className="mt-4">No reports match this search.</p> : (
          <>
            {/* phones: stacked cards, so the status and actions stay reachable */}
            <ul className="mt-4 space-y-3 md:hidden">
              {shown.map((i) => (
                <li key={i.id} className="rounded-xl border-2 border-ink bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/items/${i.id}`} className="font-bold underline">{i.title}</Link>
                    <span className={`inline-block rounded px-2 py-0.5 text-sm font-bold text-white ${i.type === "lost" ? "bg-lost" : "bg-found"}`}>
                      {i.type === "lost" ? "Lost" : "Found"}
                    </span>
                  </div>
                  <p className="text-sm text-ink/70">{i.category} · {i.location} · {i.event_date}</p>
                  <div className="mt-3 space-y-2">{statusSelect(i)}{actions(i)}</div>
                </li>
              ))}
            </ul>

            {/* tablet and up: one table */}
            <div className="mt-4 hidden overflow-x-auto rounded-xl border-2 border-ink bg-white md:block">
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-ink bg-paper text-sm uppercase tracking-wide text-ink/70">
                    <th className="px-3 py-2 font-bold">Item</th>
                    <th className="px-3 py-2 font-bold">Type</th>
                    <th className="px-3 py-2 font-bold">Reported</th>
                    <th className="px-3 py-2 font-bold">Status</th>
                    <th className="px-3 py-2 font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((i) => (
                    <tr key={i.id} className="border-b border-ink/10 align-top last:border-0">
                      <td className="px-3 py-3">
                        <Link href={`/items/${i.id}`} className="font-bold underline">{i.title}</Link>
                        <p className="text-sm text-ink/70">{i.category} · {i.location}</p>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`inline-block rounded px-2 py-0.5 text-sm font-bold text-white ${i.type === "lost" ? "bg-lost" : "bg-found"}`}>
                          {i.type === "lost" ? "Lost" : "Found"}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-sm">{i.event_date}</td>
                      <td className="px-3 py-3">{statusSelect(i)}</td>
                      <td className="px-3 py-3">{actions(i)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <p className="mt-3 text-sm text-ink/60">
          Status colours: {STATUS_FLOW.map((s) => (
            <span key={s} className={`ml-1 inline-block rounded px-2 py-0.5 font-bold ${STATUS_STYLE[s]}`}>{STATUS_LABEL[s]}</span>
          ))}
        </p>
      </section>
    </div>
  );
}
