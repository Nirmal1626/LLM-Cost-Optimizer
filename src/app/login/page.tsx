"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage(){
 const [email,setEmail]=useState("");
 const [status,setStatus]=useState("");
 const [sending,setSending]=useState(false);

 async function sendMagicLink(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();
  setSending(true);
  setStatus("");
  try{
   const supabase=createClient();
   const next=new URLSearchParams(window.location.search).get("next")||"/dashboard";
   const {error}=await supabase.auth.signInWithOtp({
    email,
    options:{emailRedirectTo:`${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`},
   });
   if(error)throw error;
   setStatus("Check your email for a sign-in link.");
  }catch(error){
   setStatus(error instanceof Error?error.message:"Could not send the sign-in link.");
  }finally{
   setSending(false);
  }
 }

 return <main className="mx-auto max-w-md px-5 py-16">
  <a href="/" className="text-xl font-black"><span className="text-emerald-600">Token</span>Trace</a>
  <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
   <h1 className="text-2xl font-black">Sign in to TokenTrace</h1>
   <p className="mt-2 text-sm text-slate-600">We’ll email you a one-time sign-in link.</p>
   <form onSubmit={sendMagicLink} className="mt-6 space-y-4">
    <label className="block text-sm font-semibold text-slate-700">Email
     <input type="email" autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-3" />
    </label>
    <button disabled={sending} className="w-full rounded-lg bg-emerald-700 px-5 py-3 font-bold text-white disabled:opacity-60">{sending?"Sending link…":"Email me a sign-in link"}</button>
   </form>
   {status&&<p role="status" aria-live="polite" className="mt-4 text-sm text-slate-700">{status}</p>}
  </section>
 </main>;
}
