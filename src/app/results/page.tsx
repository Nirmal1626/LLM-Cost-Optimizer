"use client";
import { useEffect,useState } from "react";
import { calculateReport } from "@/lib/cost-engine";
import type { WorkloadLine } from "@/lib/schema";
import { workloadsSchema } from "@/lib/schema";

export default function Results(){
 const [lines,setLines]=useState<WorkloadLine[]|null>(null);
 const [captureStatus,setCaptureStatus]=useState("");
 const [saving,setSaving]=useState(false);
 const [savedReportId,setSavedReportId]=useState<string|null>(null);
 useEffect(()=>{try{const raw=sessionStorage.getItem("tokentrace-lines");if(raw){const p=workloadsSchema.safeParse({lines:JSON.parse(raw)});if(p.success)setLines(p.data.lines)}}catch{}},[]);
 if(!lines)return <main className="mx-auto max-w-5xl p-8"><p>Loading report…</p></main>;
 const report=calculateReport(lines);
 async function emailReport(){
  const emailInput=document.querySelector("#email") as HTMLInputElement;
  const consent=(document.querySelector("#report-consent") as HTMLInputElement).checked;
  if(!emailInput.reportValidity())return;
  if(!consent){setCaptureStatus("Please confirm that we can email you this report.");return}
  setSaving(true);
  setCaptureStatus("Saving your report…");
  try{
   let reportId=savedReportId;
   if(!reportId){
    const reportResponse=await fetch("/api/reports",{
     method:"POST",
     headers:{"content-type":"application/json"},
     body:JSON.stringify({lines}),
    });
    const reportResult=await reportResponse.json();
    if(!reportResponse.ok)throw new Error(reportResult.error||"Could not save your report.");
    reportId=reportResult.id;
    setSavedReportId(reportId);
   }
   const leadResponse=await fetch("/api/leads",{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({
     email:emailInput.value,
     company:(document.querySelector("#company") as HTMLInputElement).value,
     role:(document.querySelector("#role") as HTMLInputElement).value,
     spendBand:(document.querySelector("#spend") as HTMLSelectElement).value,
     reportId,
     reportConsent:true,
    }),
   });
   const leadResult=await leadResponse.json();
   if(!leadResponse.ok){
    const retryAfter=leadResponse.headers.get("retry-after");
    const waitMessage=leadResponse.status===429&&retryAfter
     ? ` Please try again in about ${Math.ceil(Number(retryAfter)/60)} minute(s).`
     : "";
    throw new Error(`${leadResult.error||"Could not email your report."}${waitMessage}`);
   }
   setCaptureStatus(leadResult.emailSent
    ? "Your report was saved and Postmark accepted the email for delivery."
    : "Your report was saved, but email delivery is not configured. Contact the site owner.");
  }catch(error){
   setCaptureStatus(error instanceof Error?error.message:"Could not save or email your report.");
  }finally{
   setSaving(false);
  }
 }
 const dollars=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
 const max=Math.max(...Object.values(report.levers),1);
 return <main className="mx-auto max-w-6xl px-5 py-8">
  <a href="/" className="text-xl font-black"><span className="text-emerald-600">Token</span>Trace</a>
  <div className="mt-10 grid gap-4 md:grid-cols-3">
   <Card label="Current monthly spend" value={dollars(report.current)} />
   <Card label="Optimised monthly spend" value={dollars(report.optimised)} accent />
   <Card label="Potential annual savings" value={dollars(report.annualSavings)} />
  </div>
  {report.monthlySavings>1000&&<div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white"><div><span className="text-xs font-bold text-emerald-400">METERLINE CAPACITY</span><p className="mt-1 font-bold">A committed-use discount could compound this saving.</p></div><button onClick={()=>document.querySelector("#capture")?.scrollIntoView()} className="rounded-lg bg-emerald-500 px-4 py-3 text-sm font-bold">Discuss committed capacity</button></div>}
  {report.monthlySavings<=50&&<div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Your setup may already be efficient</h2><p className="mt-1 text-sm text-slate-600">We found no strong savings above $50/month. Save this result or choose alerts.</p></div>}
  <div className="mt-8 grid gap-6 md:grid-cols-[1.4fr_.6fr]">
   <section className="rounded-2xl border border-slate-200 bg-white p-5">
    <h2 className="font-bold">Per-workload breakdown</h2>
    {report.perLine.map((x,i)=><div key={i} className="mt-4 border-t pt-4"><div className="flex flex-wrap justify-between gap-2"><div><b>{x.current>0?x.current.toLocaleString(undefined,{style:"currency",currency:"USD",maximumFractionDigits:0}):""}</b><span className="text-slate-400"> ←→ </span><b>{x.recommended.name}</b></div><b className="text-emerald-700">{dollars(x.savings)}/mo</b></div><p className="mt-1 text-sm text-slate-600">{x.recommendationReason}</p><div className="mt-3 grid gap-2 sm:grid-cols-3">{x.options.map(o=><div key={o.id} className="rounded-lg bg-slate-50 p-3"><div className="text-sm font-bold">{o.name}</div><div className="mt-1 text-xs text-slate-500">Tier {o.tier} · {dollars((o.inputPerMillion*x.line.inputTokens/1e6+o.outputPerMillion*x.line.outputTokens/1e6)*x.line.requests)}/mo</div></div>)}</div></div>)}
   </section>
   <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Savings by lever</h2><p className="mt-1 text-xs text-slate-500">Applied: downgrade → cache → batch → routing → 20% committed capacity.</p><div className="mt-6 space-y-5">{Object.entries(report.levers).filter(([k])=>k!=="committed").map(([k,v])=><div key={k}><div className="mb-1 flex justify-between text-sm"><span className="capitalize">{k}</span><b>{dollars(v)}</b></div><div className="h-3 rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{width:`${Math.max(2,(v/max)*100)}%`}} /></div></div>)}</div></section>
  </div>
  <section id="capture" className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
   <div className="max-w-2xl">
    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Save and share</p>
    <h2 className="mt-2 text-2xl font-black text-slate-900">{report.monthlySavings>1000?"Discuss committed capacity":"Email yourself this report"}</h2>
    <p className="mt-2 text-sm leading-6 text-slate-600">We’ll send a link to your report. Your email and company details are kept out of the public report.</p>
    <p className="mt-2 text-sm text-slate-600"><a href="/login?next=/results" className="font-semibold text-emerald-800 underline">Sign in first</a> to keep this report in your private dashboard.</p>
   </div>
   <div className="mt-5 grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
    <label className="text-sm font-semibold text-slate-700">Work email
     <input id="email" type="email" autoComplete="email" required placeholder="you@company.com" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
    </label>
    <label className="text-sm font-semibold text-slate-700">Company <span className="font-normal text-slate-500">(optional)</span>
     <input id="company" autoComplete="organization" placeholder="Company name" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
    </label>
    <label className="text-sm font-semibold text-slate-700">Role <span className="font-normal text-slate-500">(optional)</span>
     <input id="role" autoComplete="organization-title" placeholder="Engineering lead" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100" />
    </label>
    <label className="text-sm font-semibold text-slate-700">Monthly LLM spend <span className="font-normal text-slate-500">(optional)</span>
     <select id="spend" className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"><option value="">Choose a range</option><option>Under $1k</option><option>$1k–$10k</option><option>$10k–$100k</option><option>$100k+</option></select>
    </label>
   </div>
   <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm text-slate-700"><input id="report-consent" type="checkbox" className="mt-1 accent-emerald-600" /><span>I agree to receive this report by email.</span></label>
   <button onClick={emailReport} disabled={saving} className="mt-4 rounded-lg bg-emerald-700 px-5 py-3 font-bold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60">{saving?"Sending…":"Email me my report"}</button>
   {captureStatus&&<p role="status" aria-live="polite" className="mt-3 text-sm text-slate-700">{captureStatus}</p>}
   {savedReportId&&<a href={`/report/${savedReportId}`} className="ml-4 inline-block text-sm font-semibold text-emerald-800 underline">Open public report</a>}
  </section>
 </main>
}
function Card({label,value,accent=false}:{label:string;value:string;accent?:boolean}){return <div className={`rounded-2xl p-5 ${accent?"bg-emerald-600 text-white":"border border-slate-200 bg-white"}`}><div className="text-sm opacity-75">{label}</div><div className="mt-3 text-4xl font-black">{value}</div></div>}
