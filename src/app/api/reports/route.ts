import { NextRequest,NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { workloadsSchema } from "@/lib/schema";
import { createClient } from "@/lib/supabase/server";

declare global { var __reports:Map<string,unknown>|undefined }
const reports=global.__reports??(global.__reports=new Map());

export async function POST(req:NextRequest){
 const body=await req.json();
 const parsed=workloadsSchema.safeParse({lines:body.lines});
 if(!parsed.success)return NextResponse.json({error:"Invalid report data"},{status:400});
 const createdAt=new Date().toISOString();
 const id=randomUUID();
 let userId:string|null=null;
 if(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY){
  const authClient=await createClient();
  const {data:authData}=await authClient.auth.getClaims();
  userId=typeof authData?.claims.sub==="string"?authData.claims.sub:null;
 }
 if(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY){
  let response:Response;
  try{
   response=await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports`,{
    method:"POST",
    headers:{
     apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,
     Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
     prefer:"return=minimal",
     "content-type":"application/json",
    },
    body:JSON.stringify({id,lines:parsed.data.lines,created_at:createdAt,user_id:userId}),
   });
  }catch{
   return NextResponse.json({error:"Could not connect to report storage."},{status:502});
  }
  if(!response.ok){
   const detail=await response.text();
   let providerError:{code?:string;message?:string};
   try{
    providerError=JSON.parse(detail);
   }catch(error){
    if(!(error instanceof SyntaxError))throw error;
    return NextResponse.json({error:`Could not save the report. ${detail}`},{status:502});
   }
   const message=providerError.message||detail;
   if(providerError.code==="PGRST205"&&message.includes("public.reports")){
    return NextResponse.json(
     {error:"Supabase cannot find the public.reports table. Run SUPABASE_SCHEMA.sql in the SQL Editor for the project in .env.local, then retry. If the table already exists, refresh the Supabase API schema cache."},
     {status:502},
    );
   }
   return NextResponse.json({error:`Could not save the report. ${message}`},{status:502});
  }
 }else if(process.env.NODE_ENV==="production"){
  return NextResponse.json({error:"Report storage is not configured."},{status:503});
 }
 reports.set(id,{id,lines:parsed.data.lines,createdAt,user_id:userId});
 return NextResponse.json({id});
}
export async function GET(req:NextRequest){
 const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"Missing id"},{status:400});
 if(reports.has(id)){
  const saved=reports.get(id);
  if(typeof saved==="object"&&saved!==null){
   const report=saved as Record<string,unknown>;
   return NextResponse.json({id:report.id,lines:report.lines,created_at:report.created_at??report.createdAt});
  }
 }
 if(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY){
  const r=await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=id,lines,created_at`,{headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`}});
  if(r.ok){const rows=await r.json();if(rows[0])return NextResponse.json(rows[0])}
 }
 return NextResponse.json({error:"Report not found"},{status:404});
}
