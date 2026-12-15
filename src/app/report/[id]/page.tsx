import type { Metadata } from "next";
import { calculateReport } from "@/lib/cost-engine";

export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
 const {id}=await params;return {title:"TokenTrace — My LLM savings",description:"Public cost optimization report",openGraph:{title:"My LLM cost savings",images:[`/api/og/${id}`]},twitter:{card:"summary_large_image",images:[`/api/og/${id}`]}};
}

export default async function Report({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const base=process.env.APP_URL||"http://localhost:3000";
 let lines:any[]=[];try{const r=await fetch(`${base}/api/reports?id=${id}`,{cache:"no-store"});const d=await r.json();lines=d.lines||[]}catch{}
 if(!lines.length)return <main className="mx-auto max-w-3xl p-8"><h1 className="text-2xl font-black">Report unavailable</h1><p className="mt-2">This report may have expired or the link is incorrect.</p></main>;
 const report=calculateReport(lines);
 const money=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
 return <main className="mx-auto max-w-5xl px-5 py-10"><a href="/" className="text-xl font-black"><span className="text-emerald-600">Token</span>Trace</a><h1 className="mt-10 text-4xl font-black">Your LLM cost report</h1><div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="rounded-xl border p-5"><small>Current / month</small><div className="mt-2 text-3xl font-black">{money(report.current)}</div></div><div className="rounded-xl bg-emerald-600 p-5 text-white"><small>Optimised / month</small><div className="mt-2 text-3xl font-black">{money(report.optimised)}</div></div><div className="rounded-xl border p-5"><small>Annual savings</small><div className="mt-2 text-3xl font-black">{money(report.annualSavings)}</div></div></div><div className="mt-8 rounded-xl border p-5">{report.perLine.map((x,i)=><div key={i} className="border-b py-4 last:border-0"><b>{x.current>0?x.current.toLocaleString(undefined,{style:"currency",currency:"USD",maximumFractionDigits:0}):""}</b> → <b>{x.recommended.name}</b><p className="mt-1 text-sm text-slate-600">{x.recommendationReason}</p></div>)}</div></main>;
}
