import Link from "next/link";
import { STATUS_FLOW, STATUS_LABEL, STATUS_HINT, STATUS_STYLE } from "@/lib/status";

/* ---------- small inline icons, drawn in the site's ink colour ---------- */
const I = ({ d }: { d: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
       strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden>
    {d}
  </svg>
);
const Pen = () => <I d={<><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z" /><path d="M13.5 6.5 17.5 10.5" /></>} />;
const Search = () => <I d={<><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.2-4.2" /></>} />;
const Shield = () => <I d={<><path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z" /><path d="M9.5 12l2 2 3.5-3.5" /></>} />;
const Hand = () => <I d={<><path d="M6 12V6.5a1.5 1.5 0 0 1 3 0V11" /><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11" /><path d="M12 11V6.5a1.5 1.5 0 0 1 3 0V12" /><path d="M15 12V9a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7H9a6 6 0 0 1-6-6v-2" /></>} />;
const Arrow = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
       strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

const STEPS = [
  { n: 1, icon: <Pen />, title: "Report it",
    body: "Pick Report a lost item or Report a found item on the home page. Add a title, category, place, date and a photo if you have one. It takes about a minute." },
  { n: 2, icon: <Search />, title: "Search the board",
    body: "Use the search box and the Lost / Found and category filters. Possible matches are scored and shown on every item page, so start with the closest one." },
  { n: 3, icon: <Shield />, title: "Send a private claim",
    body: "Open a found item and answer what only the owner would know — what is inside, marks, stickers, lock screen. Your answers go to staff only." },
  { n: 4, icon: <Hand />, title: "Collect at the desk",
    body: "When staff approve the claim, the status becomes Claim Requested. Carry your college ID to the May I Help You? desk and take the item home." },
];

export default function Guide() {
  return (
    <div className="space-y-12 pb-4">
      {/* ---------- hero ---------- */}
      <section className="border-b-2 border-ink pb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-ink/60">The guide</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
          How to use Campus Lost &amp; Found
        </h1>
        <p className="mt-3 max-w-2xl text-lg">
          Four steps from “I lost it” to “I have it back”. Nothing is handed over until a staff member
          checks the claim.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/report?type=lost" className="btn">Report a lost item</Link>
          <Link href="/report?type=found" className="btn btn-alt">Report a found item</Link>
        </div>
      </section>

      {/* ---------- the four steps, drawn as a track ---------- */}
      <section aria-labelledby="steps">
        <h2 id="steps" className="text-2xl font-extrabold">The four steps</h2>
        <div className="relative mt-6">
          <div className="absolute left-0 right-0 top-9 hidden border-t-2 border-dashed border-ink/25 lg:block" aria-hidden />
          <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.n} className="relative rounded-xl border-2 border-ink bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-tag text-lg font-extrabold">
                    {s.n}
                  </span>
                  <span className="text-ink">{s.icon}</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/80">{s.body}</p>
                {i < STEPS.length - 1 && (
                  <Arrow className="absolute -right-3 top-8 hidden h-6 w-6 text-ink/40 lg:block" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- status flow ---------- */}
      <section aria-labelledby="status" className="rounded-xl border-2 border-ink bg-white p-5">
        <h2 id="status" className="text-2xl font-extrabold">What the status badge means</h2>
        <p className="mt-1 text-ink/70">Every report moves along this line, and staff move it forward.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STATUS_FLOW.map((s, i) => (
            <div key={s} className="relative rounded-lg border-2 border-ink/15 p-3">
              <div className="flex items-center gap-2">
                <span className={`inline-block rounded px-2 py-0.5 text-sm font-bold ${STATUS_STYLE[s]}`}>
                  {STATUS_LABEL[s]}
                </span>
                {i < STATUS_FLOW.length - 1 && (
                  <Arrow className="ml-auto h-5 w-5 text-ink/40" />
                )}
              </div>
              <p className="mt-2 text-sm text-ink/80">{STATUS_HINT[s]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- who does what ---------- */}
      <section aria-labelledby="roles" className="grid gap-4 lg:grid-cols-2">
        <h2 id="roles" className="sr-only">Who does what</h2>
        <article className="rounded-xl border-2 border-ink bg-white p-5">
          <h3 className="text-xl font-extrabold">If you are a student</h3>
          <ul className="mt-3 space-y-2 text-ink/85">
            <li className="flex gap-2"><span className="font-extrabold text-found">1</span> Report a lost item, or a found item you picked up.</li>
            <li className="flex gap-2"><span className="font-extrabold text-found">2</span> Search and open anything that looks like yours.</li>
            <li className="flex gap-2"><span className="font-extrabold text-found">3</span> Send a claim with private details only the owner would know.</li>
            <li className="flex gap-2"><span className="font-extrabold text-found">4</span> Track the badge: Submitted → Under Review → Claim Requested → Returned.</li>
            <li className="flex gap-2"><span className="font-extrabold text-found">5</span> Collect it at the May I Help You? desk with your college ID.</li>
          </ul>
        </article>
        <article className="rounded-xl border-2 border-ink bg-tag/25 p-5">
          <h3 className="text-xl font-extrabold">If you are staff</h3>
          <p className="mt-1 text-ink/80">Log in and open the Staff tab. It holds five tools, nothing else:</p>
          <ol className="mt-3 space-y-2 text-ink/90">
            <li className="flex gap-2"><span className="font-extrabold">1</span> Pending claims, with the claimant&apos;s private answers and Approve / Reject.</li>
            <li className="flex gap-2"><span className="font-extrabold">2</span> All reports, with search and status filters.</li>
            <li className="flex gap-2"><span className="font-extrabold">3</span> A status dropdown on every row.</li>
            <li className="flex gap-2"><span className="font-extrabold">4</span> Mark as Returned, one click, after the handover.</li>
            <li className="flex gap-2"><span className="font-extrabold">5</span> Delete, with a confirmation step, for spam or duplicates.</li>
          </ol>
          <Link href="/admin" className="btn mt-4">Open the Staff Portal</Link>
        </article>
      </section>

      {/* ---------- privacy strip ---------- */}
      <section className="rounded-xl border-2 border-dashed border-ink/30 p-5">
        <h2 className="text-lg font-extrabold">Your claim answers stay private</h2>
        <p className="mt-1 text-ink/80">
          The details you type in a claim are visible only to staff accounts. Regular visitors, and even the
          person who reported the item, never see them — so be specific. A good answer is the fastest way to
          get your item back.
        </p>
      </section>
    </div>
  );
}
