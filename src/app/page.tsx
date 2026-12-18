import Link from "next/link";

export default function Home() {
  return (
    <main>
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="text-xl font-black"><span className="text-emerald-600">Token</span>Trace</div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-bold text-slate-700">Sign in</Link>
          <Link href="/optimize" className="rounded-full border border-emerald-700 px-4 py-2 text-sm font-bold">Open calculator</Link>
        </div>
      </nav>
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[1.15fr_.85fr] md:py-24">
        <div>
          <p className="mb-5 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">FREE MODEL COST ANALYSIS</p>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.05] tracking-tight md:text-7xl">Stop overpaying for LLM workloads.</h1>
          <p className="mt-6 max-w-xl text-lg text-slate-600 md:text-xl">See where cheaper models, caching, batch pricing, routing, and committed capacity can reduce your API bill.</p>
          <Link href="/optimize" className="mt-8 inline-flex rounded-xl bg-emerald-600 px-6 py-4 font-bold text-white shadow-lg shadow-emerald-600/20">Optimize my LLM costs <span className="ml-3">→</span></Link>
          <p className="mt-4 text-sm text-slate-500">No account. See results before we ask for email.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl">
          <div className="flex items-center justify-between"><span className="text-sm font-bold">Example monthly saving</span><span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">Illustrative</span></div>
          <div className="mt-8 text-5xl font-black text-emerald-600">$4,820</div>
          <div className="mt-2 text-sm text-slate-500">$57,840 projected annual savings</div>
          <div className="mt-8 space-y-3">{["Model downgrade","Prompt caching","Batch processing","Routing"].map((x,i)=><div key={x} className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm"><span>{x}</span><span className="font-bold">${[2300,1200,800,520][i].toLocaleString()}</span></div>)}</div>
        </div>
      </section>
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 md:grid-cols-3">
          {[["01","Describe your workload","Plain English or structured inputs."],["02","Compare real options","Deterministic math. Provider-reported prices."],["03","Share your result","A private-free public report URL."]].map(([n,t,d])=><div key={n}><span className="text-xs font-black text-emerald-600">{n}</span><h2 className="mt-2 font-bold">{t}</h2><p className="mt-1 text-sm text-slate-500">{d}</p></div>)}
        </div>
      </section>
    </main>
  );
}
