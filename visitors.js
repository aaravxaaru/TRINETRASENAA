// One visit per browser per Indian calendar day across public pages.
;(()=>{
 const target=document.getElementById('tsmVisits')
 if(!target)return
 const settings=window.TSM||{}
 const url=(settings.url||'').replace(/\/$/,'')
 const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&settings.key?.startsWith('sb_publishable_')
 const storageKey='tsmf:visits:'+new URL('./',location.href).pathname
 const day=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
 let shared=null,local=null,lastDay='',pending=false
 function render(){
   const hi=document.documentElement.lang==='hi'
   const fmt=n=>Number(n).toLocaleString('en-IN')
   const title=hi?'एक ब्राउज़र की प्रतिदिन एक विज़िट • भारतीय समय':'One visit per browser per day • India time'
   target.title=title
   if(shared)target.textContent=hi?'विज़िट · आज '+fmt(shared.today)+' | कुल '+fmt(shared.total):'Visits · Today '+fmt(shared.today)+' | Total '+fmt(shared.total)
   else if(local)target.textContent=(hi?'इस ब्राउज़र की विज़िट · ':'Visits on this browser · ')+fmt(local.count)
   else target.textContent=hi?'विज़िट · —':'Visits · —'
 }
 async function update(){
   if(pending||document.visibilityState==='hidden'||!/^https?:$/.test(location.protocol))return
   pending=true
   const today=day()
   if(lastDay!==today){shared=null;local=null;lastDay=today}
   try{
     let entry=JSON.parse(localStorage.getItem(storageKey)||'null')
     if(entry?.day!==today){
       entry={day:today,count:(Number(entry?.count)||0)+1,id:crypto.randomUUID()}
       localStorage.setItem(storageKey,JSON.stringify(entry))
     }
     local=entry
   }catch{}
   try{
     if(configured){
       const r=await fetch(url+'/rest/v1/rpc/tsm_visit',{method:'POST',headers:{apikey:settings.key,'Content-Type':'application/json'},body:JSON.stringify({visit_key:local?.id||null}),cache:'no-store',signal:AbortSignal.timeout(9000)})
       if(r.ok){const data=await r.json();if(Number.isFinite(data?.today)&&Number.isFinite(data?.total))shared=data}
     }
   }catch{}finally{pending=false;render()}
 }
 document.getElementById('lang')?.addEventListener('click',render)
 document.addEventListener('visibilitychange',()=>{if(day()!==lastDay||!shared)update()})
 setInterval(()=>{if(day()!==lastDay)update()},60000)
 update()
})()
