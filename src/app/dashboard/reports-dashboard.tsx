"use client";

import { useEffect,useState } from "react";
import { jsPDF } from "jspdf";
import { calculateReport } from "@/lib/cost-engine";
import { workloadsSchema } from "@/lib/schema";
import { createClient } from "@/lib/supabase/client";
import type { Database,Json } from "@/lib/supabase/database.types";

type Report=Database["public"]["Tables"]["reports"]["Row"];

function isJson(value:unknown):value is Json{
 if(value===null||typeof value==="string"||typeof value==="number"||typeof value==="boolean")return true;
 if(Array.isArray(value))return value.every(isJson);
 if(typeof value==="object")return Object.values(value).every(isJson);
 return false;
}

function parseReport(value:unknown):Report|null{
 if(typeof value!=="object"||value===null)return null;
 const row=value as Record<string,unknown>;
 if(typeof row.id!=="string"||typeof row.created_at!=="string"||typeof row.user_id!=="string"||!isJson(row.lines))return null;
 return {id:row.id,created_at:row.created_at,user_id:row.user_id,lines:row.lines};
}

function money(value:number){
 return value.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
}

function formatTimestamp(value:string){
 return `${new Date(value).toISOString().replace("T"," ").replace("Z"," UTC")}`;
}

export default function ReportsDashboard({userId,initialReports}:{userId:string;initialReports:Report[]}){
 const [reports,setReports]=useState(initialReports);
 const [status,setStatus]=useState("Connecting live updates…");
 const [busyReport,setBusyReport]=useState<string|null>(null);
 const [download,setDownload]=useState<{id:string;url:string}|null>(null);
 const [error,setError]=useState("");

 useEffect(()=>{
  const supabase=createClient();
  const channel=supabase
   .channel(`reports-dashboard:${userId}`)
   .on("postgres_changes",{
    event:"INSERT",
    schema:"public",
    table:"reports",
    filter:`user_id=eq.${userId}`,
   },payload=>{
    const report=parseReport(payload.new);
    if(report)setReports(current=>[report,...current.filter(item=>item.id!==report.id)]);
   })
   .subscribe(channelStatus=>{
    setStatus(channelStatus==="SUBSCRIBED"?"Live updates connected":`Realtime status: ${channelStatus}`);
   });
  return ()=>{void supabase.removeChannel(channel)};
 },[userId]);

 async function savePdf(report:Report){
  setBusyReport(report.id);
  setError("");
  setDownload(null);
  try{
   const parsed=workloadsSchema.safeParse({lines:report.lines});
   if(!parsed.success)throw new Error("This report contains invalid workload data.");
   const summary=calculateReport(parsed.data.lines);
   const document=new jsPDF();
   let y=20;
   document.setFontSize(18);
   document.text("TokenTrace LLM cost report",14,y);
   y+=12;
   document.setFontSize(11);
   document.text(`Created: ${formatTimestamp(report.created_at)}`,14,y);
   y+=10;
   document.text(`Current monthly spend: ${money(summary.current)}`,14,y);
   y+=8;
   document.text(`Optimised monthly spend: ${money(summary.optimised)}`,14,y);
   y+=8;
   document.text(`Potential annual savings: ${money(summary.annualSavings)}`,14,y);
   y+=12;
   for(const [index,line] of parsed.data.lines.entries()){
    const text=`${index+1}. ${line.model} (${line.provider}) — ${line.task}; ${line.requests.toLocaleString()} requests; ${line.inputTokens.toLocaleString()} input / ${line.outputTokens.toLocaleString()} output tokens`;
    const wrapped=document.splitTextToSize(text,180);
    if(y+wrapped.length*6>280){document.addPage();y=20}
    document.text(wrapped,14,y);
    y+=wrapped.length*6+5;
   }
   const path=`${userId}/${report.id}.pdf`;
   const supabase=createClient();
   const {error:uploadError}=await supabase.storage
    .from("report-pdfs")
    .upload(path,document.output("blob"),{contentType:"application/pdf",upsert:true});
   if(uploadError)throw uploadError;
   const {data:signedFile,error:signedUrlError}=await supabase.storage
    .from("report-pdfs")
    .createSignedUrl(path,300);
   if(signedUrlError)throw signedUrlError;
   setDownload({id:report.id,url:signedFile.signedUrl});
  }catch(reason){
   setError(reason instanceof Error?reason.message:"Could not create or save the PDF.");
  }finally{
   setBusyReport(null);
  }
 }

 return <section className="mt-6">
  <p role="status" aria-live="polite" className="text-xs text-slate-500">{status}</p>
  {error&&<p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
  {download&&<p className="mt-3 text-sm"><a className="font-semibold text-emerald-800 underline" href={download.url} target="_blank" rel="noreferrer">Download private PDF for report {download.id.slice(0,8)}</a> <span className="text-slate-500">(link expires in 5 minutes)</span></p>}
  {reports.length===0
   ? <p className="mt-6 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">No reports saved to this account yet. Run the calculator while signed in to see reports here.</p>
   : <div className="mt-6 space-y-3">{reports.map(report=>{
      const parsed=workloadsSchema.safeParse({lines:report.lines});
      const summary=parsed.success?calculateReport(parsed.data.lines):null;
      return <article key={report.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
       <div>
        <h2 className="font-bold">Report {report.id.slice(0,8)}</h2>
        <p className="mt-1 text-sm text-slate-600">{formatTimestamp(report.created_at)}</p>
        {summary&&<p className="mt-1 text-sm text-slate-600">Potential annual savings: {money(summary.annualSavings)}</p>}
       </div>
       <button disabled={busyReport!==null} onClick={()=>savePdf(report)} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">{busyReport===report.id?"Saving PDF…":"Save private PDF"}</button>
      </article>;
     })}</div>}
 </section>;
}
