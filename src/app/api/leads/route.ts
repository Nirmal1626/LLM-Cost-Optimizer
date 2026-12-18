import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";

const schema=z.object({
 email:z.string().trim().toLowerCase().email(),
 company:z.string().trim().max(100).optional(),
 role:z.string().trim().max(100).optional(),
 spendBand:z.string().trim().max(50).optional(),
 reportId:z.string().uuid(),
 reportConsent:z.literal(true),
});
const buckets=new Map<string,{count:number;reset:number}>();
const SUBMISSION_LIMIT=10;
const WINDOW_MS=10*60_000;

export async function POST(req:NextRequest){
 const parsed=schema.safeParse(await req.json());if(!parsed.success)return NextResponse.json({error:"Invalid lead details"},{status:400});
 const reportResponse=await fetch(`${req.nextUrl.origin}/api/reports?id=${encodeURIComponent(parsed.data.reportId)}`,{cache:"no-store"});
 if(!reportResponse.ok)return NextResponse.json({error:"Report not found."},{status:404});

 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY){
  return NextResponse.json(
   {error:"Lead storage is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local, then restart the server."},
   {status:503},
  );
 }

 const forwarded=req.headers.get("x-forwarded-for");
 const ip=req.headers.get("x-real-ip")||(forwarded?.split(",").pop()?.trim())||"local";
 const now=Date.now();const b=buckets.get(ip);
 if(b&&b.reset>now&&b.count>=SUBMISSION_LIMIT){
  return NextResponse.json(
   {error:"Too many submissions from this network. Please wait a few minutes before trying again."},
   {status:429,headers:{"retry-after":String(Math.ceil((b.reset-now)/1000))}},
  );
 }

 const leadResponse=await fetch(`${process.env.SUPABASE_URL}/rest/v1/leads`,{
  method:"POST",
  headers:{
   apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,
   Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
   prefer:"return=minimal",
   "content-type":"application/json",
  },
  body:JSON.stringify({
   email:parsed.data.email,
   company:parsed.data.company||null,
   role:parsed.data.role||null,
   spend_band:parsed.data.spendBand||null,
   report_id:parsed.data.reportId,
   report_consent:true,
  }),
 });
 if(!leadResponse.ok){
  const detail=await leadResponse.text();
  return NextResponse.json({error:"Could not persist the lead.",detail},{status:502});
 }
 if(!b||b.reset<=now)buckets.set(ip,{count:1,reset:now+WINDOW_MS});else b.count++;

 let emailSent=false;
 if(process.env.POSTMARK_SERVER_TOKEN&&process.env.POSTMARK_FROM_EMAIL){
  const appUrl=(process.env.APP_URL||req.nextUrl.origin).replace(/\/$/,"");
  const reportUrl=`${appUrl}/report/${parsed.data.reportId}`;
  const emailResponse=await fetch("https://api.postmarkapp.com/email",{
   method:"POST",
   headers:{
    Accept:"application/json",
    "Content-Type":"application/json",
    "X-Postmark-Server-Token":process.env.POSTMARK_SERVER_TOKEN,
   },
   body:JSON.stringify({
    From:process.env.POSTMARK_FROM_EMAIL,
    To:parsed.data.email,
    Subject:"Your TokenTrace LLM cost report",
    MessageStream:"outbound",
    HtmlBody:`<p>Your TokenTrace report is ready.</p><p><a href="${reportUrl}">View or share my report</a></p><p>You requested this report and provided consent.</p>`,
    TextBody:`Your TokenTrace report is ready: ${reportUrl}\n\nYou requested this report and provided consent.`,
   }),
  });
  if(!emailResponse.ok){
   const detail=await emailResponse.text();
   return NextResponse.json({ok:true,persisted:true,emailSent:false,error:"The lead was saved, but Postmark could not send the email.",detail},{status:502});
  }
  emailSent=true;
 }

 return NextResponse.json({ok:true,persisted:true,emailSent});
}
