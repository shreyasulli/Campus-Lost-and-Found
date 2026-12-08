import "./globals.css";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { logOut } from "./actions";
export const metadata = { title: "Campus Lost & Found" };
export default async function Root({ children }: { children: React.ReactNode }) {
  const { sb, user, staff } = await getSession();
  let unread = 0;
  if (user) { const { count } = await sb.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("read", false); unread = count ?? 0; }
  return (<html lang="en"><body className="flex min-h-screen flex-col">
    <header className="border-b border-slate-200 bg-white"><nav className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 p-3">
      <Link href="/" className="text-lg font-bold">Campus Lost & Found</Link>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <Link href="/how-to-use">How to use</Link>
        {user && <Link href="/my-reports">My Reports{unread > 0 && <b className="ml-1 bg-accent px-1.5 text-white">{unread}</b>}</Link>}
        {staff && <Link href="/admin" className="bg-navy px-2 py-0.5 text-white">Staff</Link>}
        {user ? <form action={logOut}><button>Log out</button></form> : <Link href="/login">Log in</Link>}
      </div></nav></header>
    <div className="flex-1">{children}</div>
    <footer className="border-t border-slate-200 p-4 text-center text-sm text-slate-600">Need help? Visit the campus “May I Help You?” desk.</footer>
  </body></html>);
}
