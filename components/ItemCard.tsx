import Link from "next/link";
import type { Item } from "@/lib/supabase";
import { label, styleOf } from "@/lib/status";

export default function ItemCard({ item, note }: { item: Item; note?: string }) {
  const lost = item.type === "lost";
  const isReturned = item.status?.toLowerCase() === "returned";

  return (
    <Link
      href={`/items/${item.id}`}
      className="relative flex flex-col justify-between rounded-xl border-2 border-ink bg-white p-4 pl-12 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#1B2A41]"
    >
      <div>
        <span
          className="absolute left-4 top-4 h-4 w-4 rounded-full border-2 border-ink bg-paper"
          aria-hidden
        />
        <span
          className={`inline-block rounded px-2 py-0.5 text-sm font-bold text-white ${
            lost ? "bg-lost" : "bg-found"
          }`}
        >
          {lost ? "Lost" : "Found"}
        </span>
        {item.status !== "submitted" && (
          <span
            className={`ml-2 inline-block rounded px-2 py-0.5 text-sm font-bold ${styleOf(
              item.status
            )}`}
          >
            {label(item.status)}
          </span>
        )}
        {note && <span className="ml-2 text-sm font-bold">{note}</span>}

        <h3 className="mt-2 text-lg font-bold">{item.title}</h3>
        <p className="text-ink/70">
          {item.category} · {item.location} · {item.event_date}
        </p>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        {item.image_url && (
          <img
            src={item.image_url}
            alt=""
            className="mt-3 h-32 w-full rounded-lg bg-paper object-contain"
          />
        )}
      </div>

      {!isReturned && (
        <div className="mt-4 pt-2 border-t border-ink/10">
          <span
            className={`inline-block rounded-lg px-3 py-1.5 text-sm font-bold ${
              lost
                ? "border-2 border-ink bg-paper text-ink"
                : "bg-ink text-white"
            }`}
          >
            {lost ? "Found this? View details →" : "Claim if yours →"}
          </span>
        </div>
      )}
    </Link>
  );
}
