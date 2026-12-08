"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteItem } from "@/app/actions";
export default function DeleteItemButton({ id, redirectTo }: { id: string; redirectTo?: string }) {
  const [msg, setMsg] = useState(""); const [pending, start] = useTransition(); const router = useRouter();
  return (<span><button disabled={pending} className="border border-red-700 px-3 py-1 text-red-700" onClick={() => {
    if (!confirm("Are you sure you want to permanently delete this report?")) return;
    start(async () => { const r = await deleteItem(id); setMsg(r.message); if (r.ok) redirectTo ? router.push(redirectTo) : router.refresh(); });
  }}>{pending ? "Deleting…" : "Delete"}</button>{msg && <span role="status" className="ml-2 text-sm">{msg}</span>}</span>);
}
