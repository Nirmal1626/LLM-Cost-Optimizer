import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";

const schema=z.object({email:z.string().email(),company:z.string().max(100).optional(),role:z.string().max(100).optional(),spendBand:z.string().max(50).optional(),reportId:z.string().uuid()});
const buckets=new Map<string,{count:number;reset:number}>();

export async function POST(req:NextRequest){
 const ip=req.headers.get("x-forwarded-for")||"local";const now=Date.now();const b=buckets.get(ip);
 if(b&&b.reset>now&&b.count>=5)return NextResponse.json({error:"Too many submissions. Please try again later."},{status:429});
 if(!b||b.reset<=now)buckets.set(ip,{count:1,reset:now+15*60_000});else b.count++;
 const parsed=schema.safeParse(await req.json());if(!parsed.success)return NextResponse.json({error:"Invalid lead details"},{status:400});
 if(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY){
  await fetch(`${process.env.SUPABASE_URL}/rest/v1/leads`,{method:"POST",headers:{apikey:process.env.SUPABASE_SERVICE_ROLE_KEY,Authorization:`Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,prefer:"return=minimal","content-type":"application/json"},body:JSON.stringify(parsed.data)});
 }
 if(process.env.RESEND_API_KEY){
  await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,"content-type":"application/json"},body:JSON.stringify({from:process.env.EMAIL_FROM||"reports@your-domain.com",to:[parsed.data.email],subject:"Your TokenTrace cost report",html:`<p>Open your report: <a href="${process.env.APP_URL||"http://localhost:3000"}/report/${parsed.data.reportId}">View report</a></p>`})}).catch(()=>undefined);
 }
 return NextResponse.json({ok:true});
}
