import "./globals.css";
import { Bricolage_Grotesque } from "next/font/google";
import Nav from "@/components/Nav";
const font = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-body" });
export const metadata = { title: "Campus Lost & Found", description: "Report, search and claim lost belongings on campus." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body className={font.variable + " font-sans"}>
      <Nav /><main className="mx-auto max-w-5xl px-4 pb-16">{children}</main>
    </body></html>
  );
}
