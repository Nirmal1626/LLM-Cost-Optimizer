import { ImageResponse } from "next/og";
import { calculateReport } from "@/lib/cost-engine";

export const runtime="nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const base=process.env.APP_URL||"http://localhost:3000";
 let savings=0;
 try{const r=await fetch(`${base}/api/reports?id=${id}`,{cache:"no-store"});const d=await r.json();if(d.lines)savings=calculateReport(d.lines).monthlySavings}catch{}
 const amount=savings.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
 return new ImageResponse(<div style={{width:"1200px",height:"630px",background:"#13221d",color:"white",display:"flex",flexDirection:"column",justifyContent:"center",padding:"90px",fontFamily:"Arial"}}><div style={{fontSize:"34px",color:"#55d79a",fontWeight:"bold"}}>TOKENTRACE</div><div style={{fontSize:"72px",fontWeight:"bold",marginTop:"35px"}}>{amount} / month</div><div style={{fontSize:"34px",marginTop:"20px",color:"#dfe8e3"}}>potential LLM cost savings</div></div>,{width:1200,height:630});
}
