import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const publishableKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!publishableKey){
  return NextResponse.json({error:"Supabase public connection settings are missing."},{status:503});
 }

 const supabase=createClient(url,publishableKey,{
  auth:{
   autoRefreshToken:false,
   detectSessionInUrl:false,
   persistSession:false,
  },
 });
 const {data,error}=await supabase
  .from("todos")
  .select("id,title")
  .eq("title","Supabase connection check")
  .limit(1)
  .maybeSingle();

 if(error)return NextResponse.json({error:error.message},{status:502});
 if(!data)return NextResponse.json({error:"Connection check row was not found."},{status:404});
 return NextResponse.json(data);
}
