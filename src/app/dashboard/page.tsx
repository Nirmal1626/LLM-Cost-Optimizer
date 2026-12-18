import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/logout/actions";
import ReportsDashboard from "./reports-dashboard";

export default async function DashboardPage(){
 const supabase=await createClient();
 const {data:authData}=await supabase.auth.getClaims();
 const userId=typeof authData?.claims.sub==="string"?authData.claims.sub:null;
 if(!userId)redirect("/login");

 const {data:reports,error}=await supabase
  .from("reports")
  .select("id,lines,created_at,user_id")
  .eq("user_id",userId)
  .order("created_at",{ascending:false});

 return <main className="mx-auto max-w-5xl px-5 py-8">
  <header className="flex items-center justify-between gap-4">
   <Link href="/" className="text-xl font-black"><span className="text-emerald-600">Token</span>Trace</Link>
   <form action={signOut}><button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold">Sign out</button></form>
  </header>
  <h1 className="mt-10 text-3xl font-black">My saved reports</h1>
  <p className="mt-2 text-sm text-slate-600">Your reports are private to your account. New saved reports appear automatically.</p>
  {error
   ? <p role="alert" className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">Could not load reports: {error.message}</p>
   : <ReportsDashboard userId={userId} initialReports={reports??[]} />}
 </main>;
}
