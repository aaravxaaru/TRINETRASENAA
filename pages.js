const $=id=>document.getElementById(id),root=document.documentElement,tr=(hi,en)=>root.lang==='hi'?hi:en
function node(tag,text,parent){const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
function btn(text,fn,parent){const b=node('button',text,parent);b.className='btn';b.onclick=fn;return b}
let state={posts:[]}
async function loadPosts(){
 const api=window.TSM.url.trim().replace(/\/$/,'')
 if(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(api)&&window.TSM.key.startsWith('sb_publishable_')){
 $('posts').textContent=tr('पोस्ट लोड हो रही हैं…','Loading posts…')
 try{
 const r=await fetch(api+'/rest/v1/tsm_posts?select=*&order=id.desc&limit=80',{headers:{apikey:window.TSM.key},cache:'no-store'})
 if(!r.ok)throw Error()
 state={posts:await r.json()}
 }catch{state=null}
 }
 board()
}
function reading(){
 const items=[['chalisa','हनुमान चालीसा','Hanuman Chalisa',chalisa],['baan','बजरंग बाण','Bajrang Baan',baan],['tandav','शिव ताण्डव स्तोत्रम्','Shiv Tandav',tandav],['mantra','मंत्र संग्रह','Mantras',mantra]]
 const current=items.find(x=>x[0]===location.hash.slice(1))||items[0]
 $('choices').replaceChildren()
 for(const a of items){
 const b=btn(tr(a[1],a[2]),()=>location.hash=a[0],$('choices'))
 b.classList.toggle('alt',a!==current);b.setAttribute('aria-pressed',a===current)
 }
 $('prayerTitle').textContent=current[1]
 $('writing').textContent=current[3]
}
function language(lang){
 root.lang=lang
 $('lang').textContent=tr('English','हिन्दी')
 document.querySelectorAll('[data-en]').forEach(n=>{n.dataset.hi??=n.textContent;n.textContent=tr(n.dataset.hi,n.dataset.en)})
 if($('writing'))reading()
 if($('posts'))board()
}
$('lang').onclick=()=>{language(tr('en','hi'));localStorage.setItem('tsm-language',root.lang)}
function theme(dark){document.body.classList.toggle('dark',dark);$('theme').textContent=dark?'☀':'☾';$('theme').setAttribute('aria-pressed',dark)}
$('theme').onclick=()=>{const dark=!document.body.classList.contains('dark');theme(dark);localStorage.setItem('tsm-color',dark?'dark':'light')}
theme(localStorage.getItem('tsm-color')==='dark');language(localStorage.getItem('tsm-language')==='en'?'en':'hi')
if($('posts'))loadPosts()
if($('writing')){
 addEventListener('hashchange',reading)
 let size=Number(localStorage.getItem('tsm-reading-size'))||21
 function resize(d){size=Math.max(16,Math.min(36,size+d));$('writing').style.fontSize=size+'px';localStorage.setItem('tsm-reading-size',size)}
 $('less').onclick=()=>resize(-2);$('more').onclick=()=>resize(2);resize(0)
}
