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

  const [claimantName, setClaimantName] = useState("");
  const [contact, setContact] = useState("");
  const [details, setDetails] = useState("");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: s } = await supabase.auth.getSession();
      setUid(s.session?.user.id ?? null);
      const { data } = await supabase.from("items").select("*").eq("id", id).single();
      if (!data) return;
      setItem(data as Item);
      const { data: pool } = await supabase.from("items").select("*").neq("type", data.type);
      setMatches(rankMatches(data as Item, (pool as Item[]) ?? []));
    })();
  }, [id]);

  async function claim(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setSubmitting(true);

    const formattedDetails =
      `Student Name: ${claimantName.trim()}\n` +
      `Roll No. / Contact: ${contact.trim()}\n\n` +
      `Why it's mine (Private Proof):\n${details.trim()}`;

    const { error } = await supabase.from("claims").insert({
      item_id: id,
      claimant_id: uid,
      details: formattedDetails,
    });

    setSubmitting(false);
    if (error) return setMsg(error.message);
    setSent(true);
  }

  if (!item) return <p>Loading…</p>;

  const st = (item.status ?? "").toLowerCase();
  const canClaim =
    item.type === "found" &&
    (st === "submitted" || st === "under_review" || st === "under review");

  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <p className="font-bold">
          {item.type === "lost" ? "Lost item" : "Found item"} ·{" "}
          <span className={`rounded px-2 py-0.5 text-sm font-bold ${styleOf(item.status)}`}>
            {label(item.status)}
          </span>
        </p>
        <h1 className="text-3xl font-extrabold">{item.title}</h1>
        <p className="text-ink/70">
          {item.category} · {item.location} · {item.event_date}
        </p>
        {item.description && <p className="mt-3 text-lg">{item.description}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.title}
            className="mt-4 max-h-80 rounded-xl border-2 border-ink bg-paper object-contain"
          />
        )}
      </div>

      {canClaim && (
        <section className="max-w-xl rounded-xl border-2 border-ink bg-tag/30 p-5">
          <h2 className="text-xl font-bold">Claim this item</h2>
          <p className="mt-1 text-sm text-ink/75">
            Fill in your details below. Only the “May I Help You?” desk staff can see your answers.
          </p>

          {sent ? (
            <div className="mt-3 rounded-lg border-2 border-ink bg-white p-3 font-semibold">
              Claim sent to staff! They will review your details and update the status.
            </div>
          ) : !uid ? (
            <p className="mt-3">
              <Link href="/login" className="font-bold underline">
                Log in
              </Link>{" "}
              to submit a claim.
            </p>
          ) : (
            <form onSubmit={claim} className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="cname">
                  Your full name
                </label>
                <input
                  id="cname"
                  type="text"
                  required
                  className="field"
                  value={claimantName}
                  onChange={(e) => setClaimantName(e.target.value)}
                  placeholder="e.g. Shreyas Ulli"
                />
              </div>

              <div>
                <label className="label" htmlFor="ccontact">
                  Roll No. / Division / Phone
                </label>
                <input
                  id="ccontact"
                  type="text"
                  required
                  className="field"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. FE Div A · Roll 42 · 98XXXXXXXX"
                />
              </div>

              <div>
                <label className="label" htmlFor="cd">
                  Private details only the owner would know
                </label>
                <textarea
                  id="cd"
                  required
                  rows={3}
                  className="field"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="e.g. what is inside, scratches, stickers, lock screen wallpaper"
                />
              </div>

              {msg && (
                <p role="alert" className="font-semibold text-lost">
                  {msg}
                </p>
              )}

              <button className="btn" disabled={submitting}>
                {submitting ? "Sending…" : "Send claim to staff"}
              </button>
            </form>
          )}
        </section>
      )}

      {item.type === "lost" && isOpen(item.status) && st !== "claim_requested" && (
        <Link href="/report?type=found" className="btn btn-alt">
          I found this item
        </Link>
      )}

      {matches.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Possible matches</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => (
              <ItemCard key={m.item.id} item={m.item} note={`${m.score}% match`} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
