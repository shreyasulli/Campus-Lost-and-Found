import { STATUS } from "@/lib/util";
export default function Badge({ s }: { s: string }) { return <span className="bg-slate-200 px-2 py-0.5 text-xs font-medium">{STATUS[s]?.[0] ?? s}</span>; }
