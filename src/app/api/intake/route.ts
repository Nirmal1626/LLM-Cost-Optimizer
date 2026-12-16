import { NextRequest,NextResponse } from "next/server";
import { workloadsSchema } from "@/lib/schema";

const buckets=new Map<string,{count:number;reset:number}>();
const daily={date:"",calls:0};
export async function POST(req:NextRequest){
 const ip=req.headers.get("x-forwarded-for")||"local";
 const now=Date.now();const b=buckets.get(ip);
 if(b&&b.reset>now&&b.count>=10)return NextResponse.json({error:"Rate limit reached. Please wait before trying again."},{status:429});
 if(!b||b.reset<=now)buckets.set(ip,{count:1,reset:now+60_000});else b.count++;
 const body=await req.json();const text=typeof body.text==="string"?body.text.slice(0,1500):"";
 if(text.length<8)return NextResponse.json({error:"Please describe at least 8 characters of your workload."},{status:400});
 if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:"AI intake is unavailable. The manual form is ready to use."},{status:503});
 const today=new Date().toISOString().slice(0,10);if(daily.date!==today){daily.date=today;daily.calls=0}
 if(daily.calls>=40)return NextResponse.json({error:"The daily AI intake limit is reached. The manual form remains available."},{status:503});
 daily.calls++;
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12_000);
 try{
  const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",signal:controller.signal,headers:{Authorization:`Bearer ${process.env.OPENAI_API_KEY}`,"content-type":"application/json"},
   body:JSON.stringify({model:"gpt-4.1-mini",max_tokens:700,temperature:0,
    messages:[{role:"system",content:"Extract LLM workload lines. Return only JSON matching this shape: {\"lines\":[{\"provider\":\"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq\",\"model\":\"catalog model id\",\"requests\":number,\"inputTokens\":number,\"outputTokens\":number,\"task\":\"chat|classification/extraction|summarisation|code generation|RAG/Q&A|agentic/multi-step\",\"quality\":\"frontier|good enough|cheapest\",\"repeatedPrefixShare\":number,\"batchShare\":number,\"inferred\":[\"field names inferred\"]}]}."},{role:"user",content:text}],
    response_format:{type:"json_object"}})});
  if(!r.ok)throw new Error("AI provider unavailable");
  const data=await r.json();const parsed=workloadsSchema.safeParse(JSON.parse(data.choices?.[0]?.message?.content||"{}"));
  if(!parsed.success)throw new Error("AI returned invalid structured data");
  return NextResponse.json(parsed.data);
 }catch(e){return NextResponse.json({error:e instanceof Error&&e.name==="AbortError"?"AI intake timed out. The manual form is ready.":"AI intake failed. The manual form is ready."},{status:502})}finally{clearTimeout(timer)}
}
