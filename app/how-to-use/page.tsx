const steps = [
  ["Report a Lost or Found Item", "Use the buttons on the homepage to add the item name, location, date and an optional photo. If you found something, don't post private details. Hand the item to the campus “May I Help You?” desk."],
  ["Search & Filter Listings", "Browse or filter by keyword, category, Lost/Found type and location to spot possible matches."],
  ["Submit a Private Claim", "If you see your item, submit a claim with private identifying details such as unique marks or contents. These answers are never shown publicly."],
  ["Staff Verification & Handover", "Staff at the “May I Help You?” desk check your claim and update the status: Submitted → Under Review → Claim Requested → Returned. Then they hand over the item."]];
export default function HowToUse() {
  return (<main className="mx-auto max-w-2xl p-4 sm:py-10"><h1 className="text-2xl font-semibold">How to use</h1>
    <ol className="mt-6 space-y-6">{steps.map(([t, d], i) => <li key={t} className="flex gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-accent font-semibold text-white">{i + 1}</span>
      <div><h2 className="font-medium">{t}</h2><p className="mt-1 text-slate-700">{d}</p></div></li>)}</ol></main>);
}
