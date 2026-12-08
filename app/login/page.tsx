import { logIn, signUp } from "../actions";
const Fields = () => (<><label className="lbl" htmlFor="first">First name</label><input id="first" name="first" required className="field" />
  <label className="lbl" htmlFor="last">Last name</label><input id="last" name="last" required className="field" />
  <label className="lbl" htmlFor="password">Password</label><input id="password" name="password" type="password" minLength={6} required className="field" /></>);
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (<main className="mx-auto grid max-w-3xl gap-8 p-4 sm:grid-cols-2">
    {error && <p role="alert" className="border border-red-700 bg-red-50 p-2 text-red-800 sm:col-span-2">{error}</p>}
    <form action={logIn}><h1 className="text-xl font-semibold">Log in</h1><Fields /><button className="btn mt-4">Log in</button>
      <p className="mt-3 text-sm text-slate-600">Forgot your password? Ask staff at the “May I Help You?” desk to reset it.</p></form>
    <form action={signUp}><h2 className="text-xl font-semibold">New here? Sign up</h2><Fields /><button className="btn2 mt-4">Create account</button></form>
  </main>);
}
