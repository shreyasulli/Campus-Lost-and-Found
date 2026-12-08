export default function ItemImage({ url, alt }: { url: string | null; alt: string }) {
  return (<div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-slate-100">
    {url ? <img src={url} alt={alt} loading="lazy" className="max-h-full max-w-full object-contain" /> : <span className="text-sm text-slate-500">No photo</span>}
  </div>);
}
