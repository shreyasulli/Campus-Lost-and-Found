"use client";
import { useEffect, useState } from "react";
export default function PhotoLightbox({ url, alt }: { url: string; alt: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  return (<>
    <button onClick={() => setOpen(true)} aria-label="View full-size photo" className="flex aspect-[4/3] w-full items-center justify-center bg-slate-100">
      <img src={url} alt={alt} className="max-h-full max-w-full object-contain" /></button>
    {open && <div role="dialog" aria-modal="true" onClick={() => setOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 p-4">
      <button onClick={() => setOpen(false)} className="absolute right-4 top-4 bg-white px-3 py-1 text-sm">Close</button>
      <img src={url} alt={alt} className="max-h-full max-w-full object-contain" /></div>}
  </>);
}
