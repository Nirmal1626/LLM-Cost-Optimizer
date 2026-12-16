import { NextRequest,NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { workloadsSchema } from "@/lib/schema";

declare global { var __reports:Map<string,unknown>|undefined }
const reports=global.__reports??(global.__reports=new Map());

export async function POST(req:NextRequest){
 const body=await req.json();
 const parsed=workloadsSchema.safeParse({lines:body.lines});
 if(!parsed.success)return NextResponse.json({error:"Invalid report data"},{status:400});
 const id=randomUUID();reports.set(id,{id,lines:parsed.data.lines,createdAt:new Date().toISOString()});
 if(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY){
  await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports`,{method:"POST",headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,prefer:"return=minimal","content-type":"application/json"},body:JSON.stringify({id,lines:parsed.data.lines,created_at:new Date().toISOString()})}).catch(()=>undefined);
 }
 return NextResponse.json({id});
}
export async function GET(req:NextRequest){
 const id=req.nextUrl.searchParams.get("id");if(!id)return NextResponse.json({error:"Missing id"},{status:400});
 if(reports.has(id))return NextResponse.json(reports.get(id));
 if(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY){
  const r=await fetch(`${process.env.SUPABASE_URL}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=*`,{headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`}});
  if(r.ok){const rows=await r.json();if(rows[0])return NextResponse.json(rows[0])}
 }
 return NextResponse.json({error:"Report not found"},{status:404});
}
