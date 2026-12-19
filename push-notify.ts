// Optional Supabase Edge Function. Custom webhook secret required.
import push from "npm:web-push@3.6.7";
const env = (k:string) => Deno.env.get(k) || "";
Deno.serve(async req => {
  const secret=env("HOOK_SECRET");
  if(req.method!=="POST" || secret.length<32 || req.headers.get("x-tsm-secret")!==secret)
    return new Response("Forbidden",{status:403});
  const event=await req.json().catch(()=>null);
  if(event?.type!=="INSERT" || event.schema!=="public" || event.table!=="tsm_posts")
    return new Response("Invalid event",{status:400});
  const key=env("SUPABASE_SERVICE_ROLE_KEY");
  const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/tsm_service",{
    method:"POST", headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
    body:JSON.stringify({op:"subscribe-list",p:{}})
  });
  if(!r.ok)return new Response("Database unavailable",{status:503});
  const subs=await r.json()||[];
  push.setVapidDetails("mailto:trinetrasenamahasangh@gmail.com",env("VAPID_PUBLIC_KEY"),env("VAPID_PRIVATE_KEY"));
  let sent=0;
  for(let i=0;i<subs.length;i+=10){
    await Promise.allSettled(subs.slice(i,i+10).map(async (s:any)=>{
      const url=new URL(s.endpoint);
      if(url.protocol!=="https:" || url.username || url.password || url.port ||
         !["fcm.googleapis.com","updates.push.services.mozilla.com","web.push.apple.com"].includes(url.hostname))return;
      await push.sendNotification(s,"update",{TTL:3600,timeout:5000});
      sent++;
    }));
  }
  return Response.json({sent,total:subs.length});
});
