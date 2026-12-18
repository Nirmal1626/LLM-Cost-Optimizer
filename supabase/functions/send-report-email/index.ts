const edgeRuntime=globalThis as typeof globalThis&{
 Deno:{
  env:{get(name:string):string|undefined};
  serve(handler:(request:Request)=>Response|Promise<Response>):void;
 };
};

const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{
 status,
 headers:{"content-type":"application/json"},
});

edgeRuntime.Deno.serve(async request=>{
 if(request.method!=="POST")return json({error:"Method not allowed."},405);

 let payload:{email?:unknown;reportId?:unknown};
 try{
  payload=await request.json();
 }catch{
  return json({error:"Invalid JSON body."},400);
 }
 if(typeof payload.email!=="string"||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)){
  return json({error:"A valid email address is required."},400);
 }
 if(typeof payload.reportId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.reportId)){
  return json({error:"A valid report ID is required."},400);
 }
 const token=edgeRuntime.Deno.env.get("POSTMARK_SERVER_TOKEN");
 const from=edgeRuntime.Deno.env.get("POSTMARK_FROM_EMAIL");
 const appUrl=edgeRuntime.Deno.env.get("APP_URL");
 if(!token||!from||!appUrl)return json({error:"Postmark or application URL is not configured for this function."},503);

 let appOrigin:URL;
 try{
  appOrigin=new URL(appUrl);
  if(appOrigin.protocol!=="https:"&&appOrigin.hostname!=="localhost"&&appOrigin.hostname!=="127.0.0.1"){
   return json({error:"The application URL must use HTTPS."},400);
  }
 }catch{
  return json({error:"The application URL is invalid."},400);
 }
 const reportUrl=new URL(`/report/${payload.reportId}`,appOrigin).toString();
 let emailResponse:Response;
 try{
  emailResponse=await fetch("https://api.postmarkapp.com/email",{
   method:"POST",
   headers:{
    Accept:"application/json",
    "Content-Type":"application/json",
    "X-Postmark-Server-Token":token,
   },
   body:JSON.stringify({
    From:from,
    To:payload.email,
    Subject:"Your TokenTrace LLM cost report",
    MessageStream:"outbound",
    HtmlBody:`<p>Your TokenTrace report is ready.</p><p><a href="${reportUrl}">View or share my report</a></p><p>You requested this report and provided consent.</p>`,
    TextBody:`Your TokenTrace report is ready: ${reportUrl}\n\nYou requested this report and provided consent.`,
   }),
  });
 }catch{
  return json({error:"Could not connect to Postmark."},502);
 }
 if(!emailResponse.ok)return json({error:"Postmark rejected the report email."},502);
 return json({ok:true,emailSent:true});
});
