"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS } from "@/lib/catalog";
import { workloadsSchema, type WorkloadLine } from "@/lib/schema";

const blank:WorkloadLine={provider:"OpenAI",model:"gpt-4.1",requests:10000,inputTokens:1000,outputTokens:300,task:"chat",quality:"good enough",repeatedPrefixShare:0.2,batchShare:0};

export default function Optimize(){
 const router=useRouter();
 const [lines,setLines]=useState<WorkloadLine[]>([blank]);
 const [text,setText]=useState("");
 const [aiLoading,setAiLoading]=useState(false);
 const [notice,setNotice]=useState("");
 useEffect(()=>{const saved=localStorage.getItem("tokentrace-workload");if(saved){try{const parsed=workloadsSchema.safeParse(JSON.parse(saved));if(parsed.success)setLines(parsed.data.lines)}catch{}}},[]);
 useEffect(()=>{localStorage.setItem("tokentrace-workload",JSON.stringify({lines}))},[lines]);
 function update(i:number,key:keyof WorkloadLine,value:unknown){setLines(v=>v.map((x,n)=>n===i?{...x,[key]:value}:x))}
 async function extract(){
  setAiLoading(true);setNotice("");
  try{
   const r=await fetch("/api/intake",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text})});
   const d=await r.json();
   if(!r.ok||!d.lines) throw new Error(d.error||"Could not extract");
   const parsed=workloadsSchema.safeParse(d);
   if(!parsed.success) throw new Error("The AI response did not match the required format.");
   setLines(parsed.data.lines);setNotice("Extracted values are marked for review. Edit anything before calculating.");
  }catch(e){setNotice(e instanceof Error?e.message:"AI intake failed. Use the manual form below.");}finally{setAiLoading(false)}
 }
 function calculate(){
  const parsed=workloadsSchema.safeParse({lines});
  if(!parsed.success){setNotice("Please complete all fields with valid values.");return}
  sessionStorage.setItem("tokentrace-lines",JSON.stringify(parsed.data.lines));
  router.push("/results");
 }
 return <main className="mx-auto max-w-5xl px-5 py-8">
  <a href="/" className="text-xl font-black"><span className="text-emerald-600">Token</span>Trace</a>
  <div className="mt-10 grid gap-8 md:grid-cols-[300px_1fr]">
   <aside><h1 className="text-3xl font-black">Describe your stack</h1><p className="mt-2 text-sm text-slate-600">Use plain English or fill in the workload lines.</p>
    <textarea value={text} onChange={e=>setText(e.target.value.slice(0,1500))} maxLength={1500} className="mt-6 h-44 w-full rounded-xl border border-slate-300 bg-white p-4 text-sm" placeholder="We run a support chat on GPT-4.1, 40k requests a month, long prompts..." />
    <button onClick={extract} disabled={aiLoading||text.trim().length<8} className="mt-3 w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-bold text-white disabled:opacity-40">{aiLoading?"Extracting…":"Extract workload with AI"}</button>
   </aside>
   <section>
    {notice&&<div role="status" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">{notice}</div>}
    {lines.map((line,i)=><div key={i} className="mb-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex justify-between"><h2 className="font-bold">Workload line {i+1}</h2>{lines.length>1&&<button onClick={()=>{setLines(v=>v.filter((_,n)=>n!==i))}} className="text-sm text-red-600">Remove</button>}</div>
      <div className="grid gap-3 sm:grid-cols-2">
       <label className="text-xs font-bold">Provider<select className="field" value={line.provider} onChange={e=>{const provider=e.target.value as WorkloadLine["provider"];const model=MODELS.find(m=>m.provider===provider)?.id;update(i,"provider",provider);update(i,"model",model)}}>{["OpenAI","Anthropic","Google","Mistral","DeepSeek","Groq"].map(p=><option key={p}>{p}</option>)}</select></label>
       <label className="text-xs font-bold">Model<select className="field" value={line.model} onChange={e=>update(i,"model",e.target.value)}>{MODELS.filter(m=>m.provider===line.provider).map(m=><option value={m.id} key={m.id}>{m.name}</option>)}</select></label>
       {([
        ["requests","Requests / month"],["inputTokens","Avg input tokens"],["outputTokens","Avg output tokens"]
       ] as const).map(([key,label])=><label key={key} className="text-xs font-bold">{label}<input className="field" type="number" min="1" value={line[key]} onChange={e=>update(i,key,Number(e.target.value))}/></label>)}
       <label className="text-xs font-bold">Task<select className="field" value={line.task} onChange={e=>update(i,"task",e.target.value)}>{["chat","classification/extraction","summarisation","code generation","RAG/Q&A","agentic/multi-step"].map(x=><option key={x}>{x}</option>)}</select></label>
       <label className="text-xs font-bold">Quality<select className="field" value={line.quality} onChange={e=>update(i,"quality",e.target.value)}>{[["frontier","Must stay frontier"],["good enough","Good enough is fine"],["cheapest","Cheapest that works"]].map(x=><option value={x[0]} key={x[0]}>{x[1]}</option>)}</select></label>
       <label className="text-xs font-bold">Repeated prefix share ({Math.round(line.repeatedPrefixShare*100)}%)<input className="field" type="range" min="0" max="1" step=".05" value={line.repeatedPrefixShare} onChange={e=>update(i,"repeatedPrefixShare",Number(e.target.value))}/></label>
       <label className="text-xs font-bold">Can wait 24h ({Math.round(line.batchShare*100)}%)<input className="field" type="range" min="0" max="1" step=".05" value={line.batchShare} onChange={e=>update(i,"batchShare",Number(e.target.value))}/></label>
      </div>
    </div>)}
    <button onClick={()=>setLines(v=>[...v,{...blank,model:MODELS.find(m=>m.provider===blank.provider)?.id||blank.model}])} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold">+ Add workload line</button>
    <button onClick={calculate} className="ml-3 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-bold text-white">Calculate savings</button>
   </section>
  </div>
  <style jsx global>{`.field{margin-top:6px;width:100%;border-radius:8px;border:1px solid #cbd5e1;background:white;padding:10px;font-size:14px;font-weight:500}`}</style>
 </main>
}
