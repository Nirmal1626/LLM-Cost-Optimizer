"use client";
import { useEffect,useState } from "react";
import { calculateReport } from "@/lib/cost-engine";
import type { WorkloadLine } from "@/lib/schema";
import { workloadsSchema } from "@/lib/schema";

export default function Results(){
 const [lines,setLines]=useState<WorkloadLine[]|null>(null);
 const [captureStatus,setCaptureStatus]=useState("");
 useEffect(()=>{try{const raw=sessionStorage.getItem("tokentrace-lines");if(raw){const p=workloadsSchema.safeParse({lines:JSON.parse(raw)});if(p.success)setLines(p.data.lines)}}catch{}},[]);
 if(!lines)return <main className="mx-auto max-w-5xl p-8"><p>Loading report…</p></main>;
 const report=calculateReport(lines);
 async function save(){
  const r=await fetch("/api/reports",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({lines})});if(!r.ok)return;
  const d=await r.json();location.href=`/report/${d.id}`;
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
  <section id="capture" className="mt-8 rounded-2xl bg-emerald-950 p-6 text-white">
   <h2 className="text-xl font-black">{report.monthlySavings>1000?"Capture more with committed capacity":"Save this report"}</h2>
   <div className="mt-4 grid gap-3 sm:grid-cols-2"><input id="email" type="email" required placeholder="you@company.com" className="rounded-lg px-4 py-3 text-slate-900" /><input id="company" placeholder="Company (optional)" className="rounded-lg px-4 py-3 text-slate-900" /><input id="role" placeholder="Role (optional)" className="rounded-lg px-4 py-3 text-slate-900" /><select id="spend" className="rounded-lg px-4 py-3 text-slate-900"><option value="">Monthly LLM spend</option><option>Under $1k</option><option>$1k–$10k</option><option>$10k–$100k</option><option>$100k+</option></select></div>
   <label className="mt-4 flex items-start gap-2 text-sm"><input id="report-consent" type="checkbox" className="mt-1" /><span>I consent to receive this cost report by email.</span></label>
   <button onClick={async()=>{
    const email=(document.querySelector("#email") as HTMLInputElement).value;
    const consent=(document.querySelector("#report-consent") as HTMLInputElement).checked;
    if(!email||!consent){setCaptureStatus("Enter a valid email and confirm report-email consent.");return}
    setCaptureStatus("Saving report…");
    const r=await fetch("/api/reports",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({lines})});
    if(!r.ok){setCaptureStatus("Could not save the report.");return}
    const d=await r.json();
    const lead=await fetch("/api/leads",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({
     email,
     company:(document.querySelector("#company") as HTMLInputElement).value,
     role:(document.querySelector("#role") as HTMLInputElement).value,
     spendBand:(document.querySelector("#spend") as HTMLSelectElement).value,
     reportId:d.id,
     reportConsent:true,
    })});
    const leadResult=await lead.json();
    if(!lead.ok){setCaptureStatus(leadResult.error||"Could not save or email the report.");return}
    setCaptureStatus(leadResult.emailSent?"Report saved and emailed.":"Report saved. Email delivery is not configured.");
    location.href=`/report/${d.id}`;
   }} className="mt-4 rounded-lg bg-emerald-500 px-5 py-3 font-bold">Email me my report</button>
   {captureStatus&&<p role="status" className="mt-3 text-sm">{captureStatus}</p>}
  </section>
 </main>
}
function Card({label,value,accent=false}:{label:string;value:string;accent?:boolean}){return <div className={`rounded-2xl p-5 ${accent?"bg-emerald-600 text-white":"border border-slate-200 bg-white"}`}><div className="text-sm opacity-75">{label}</div><div className="mt-3 text-4xl font-black">{value}</div></div>}
