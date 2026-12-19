let client,account,staff,sessionId
const params=new URLSearchParams(location.search),notice=t=>$('alert').textContent=t||''
root.lang=localStorage.getItem('tsm-language')==='en'?'en':'hi'
$('language').textContent=tr('English','हिन्दी');$('home').textContent=tr('मुखपृष्ठ','Home')
const act=(label,fn,el=panel)=>btn(label,async()=>{notice('');try{await fn()}catch(e){notice(e.message||'Please retry')}},el)
function field(label,type='text',value='',el=panel){let input=node(type==='textarea'?'textarea':'input','',node('label',label,el));if(type!=='textarea')input.type=type;input.value=value;return input}
function select(label,list,el=panel){let s=node('select','',node('label',label+' ',el));for(let v of list)node('option',v,s);return s}
function read(v){if(!v.value.trim()){v.focus();throw Error(tr('सभी आवश्यक विवरण भरें','Please fill required fields'))}return v.value.trim()}
function page(title){show(title);notice('');document.body.classList.add('dashboard')}
function missing(){
  node('p',tr('ऑनलाइन पोर्टल अभी सक्रिय नहीं है। सदस्यता, सहायता या पहचान पत्र की जाँच के लिए कार्यालय से संपर्क करें।','Online services are not active yet. Contact the office for membership, help or verification.'))
  let link=node('a',tr('WhatsApp पर बात करें','Contact us on WhatsApp'))
  link.href='https://wa.me/918882363779'
  link.className='direct'
  node('p','8882363779 · Utraula, Balrampur')
}
async function rpc(op,p={}){const {data,error}=await client.rpc('tsm_service',{op,p});if(error)throw Error(error.message);return data}
async function logout(){await client.auth.signOut({scope:'local'});location.replace('./admin.html')}
function loginForm(){
 const form=node('form','')
 form.className='signIn'
 const user=field(tr('यूज़रनेम या ईमेल','Username or email'),'text','',form)
 user.autocomplete='username';user.required=true;user.placeholder='trinetrasena';user.autocapitalize='none'
 const pass=field(tr('पासवर्ड','Password'),'password','',form)
 pass.autocomplete='current-password';pass.required=true
 const submit=node('button',tr('एडमिन लॉगिन','Admin login'),form)
 submit.type='submit'
 if(!configured){
   user.disabled=pass.disabled=submit.disabled=true
   node('p',tr('एडमिन लॉगिन अभी सक्रिय नहीं है। संचालक README के अनुसार Supabase सेटअप करें।','Admin access is not active yet. The site owner must finish Supabase setup using the README.'))
 }
 form.onsubmit=async event=>{
   event.preventDefault()
   if(!configured||!client||submit.disabled)return
   submit.disabled=true;notice('')
   try{
     const id=user.value.trim().toLowerCase()
     const email=id==='trinetrasena'?'trinetrasenamahasangh@gmail.com':id
     const {error}=await client.auth.signInWithPassword({email,password:pass.value})
     pass.value=''
     if(error)throw error
     location.replace('./admin.html')
   }catch{notice(tr('लॉगिन नहीं हुआ। खाता, पासवर्ड और कनेक्शन जाँचें।','Could not sign in. Check the account, password and connection.'));submit.disabled=false}
 }
}
async function start(){
try{
const isMember=params.has('member')||params.has('report')||params.has('verify')
show(isMember?tr('सदस्य पोर्टल','Member portal'):tr('एडमिन लॉगिन','Admin login'))
if(!configured){if(!isMember)loginForm();missing();return}
const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
client=createClient(api,window.TSM.key,{auth:{flowType:'pkce',storage:sessionStorage}})
if(params.has('verify'))return verify(params.get('verify'))
const {data:{session}}=await client.auth.getSession()
if(params.has('report'))sessionStorage.setItem('openReport','yes');
if(!session){
if(!isMember)loginForm()
node('p',tr('सदस्यता, सहायता अनुरोध और प्रबंधन के लिए अपने Google खाते से प्रवेश करें।','Use your Google account for membership, reports or staff access.'))
act(tr('Google से लॉगिन','Sign in with Google'),async()=>{const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:new URL('./admin.html',location.href).href}});if(error)throw error})
return}
token=session.access_token;sessionId=session.user.id
const assurance=await client.auth.mfa.getAuthenticatorAssuranceLevel()
if(assurance.data?.nextLevel==='aal2'&&assurance.data.currentLevel!=='aal2'){let {data}=await client.auth.mfa.listFactors();return mfa(data.totp[0])}
await home()
if(sessionStorage.getItem('openReport')){sessionStorage.removeItem('openReport');report()}
}catch(e){notice(e.message);if(client)act(tr('साइन आउट','Sign out'),logout)}
}
function mfa(factor){page(tr('दूसरे चरण की पुष्टि','Two-step verification'));if(factor.totp){let i=node('img','');i.style='width:200px;height:200px';i.src=factor.totp.qr_code;node('p','Scan with your authenticator app.')}const code=field('Authenticator code')
act('Verify',async()=>{let {error}=await client.auth.mfa.challengeAndVerify({factorId:factor.id,code:read(code)});if(error)throw error;location.reload()});act(tr('साइन आउट','Sign out'),logout)}
const back=()=>act(tr('मेरे खाते पर लौटें','My account'),home)
function memberStatus(m){return m.status==='Active'&&m.expires<new Date(Date.now()+19800000).toISOString().slice(0,10)?'Expired':m.status}
async function home(){
account=await rpc('mine');page(tr('मेरा खाता','My account'))
node('small',account.role.toUpperCase()+' · '+account.area);node('p','UID · '+sessionId)
const score=JSON.parse(sessionStorage.getItem('quizResult')||'null');if(score?.date===new Date(Date.now()+19800000).toISOString().slice(0,10))act('Share practice score '+score.score+'/3',async()=>{const nick=prompt('Public nickname (2–24 characters)');if(nick){await rpc('quiz',{body:nick,score:score.score});notice('Shared')}})
if(['admin','super'].includes(account.role)){
 act(tr('नई पोस्ट लिखें','New post'),async()=>{await loadPosts();if(state)edit();else notice('Please check the database connection')}).className='btn'
 act(tr('पोस्ट संपादित करें','Manage posts'),async()=>{await loadPosts();dashboard()})
}
if(account.role!=='member')act(tr('प्रबंधन डैशबोर्ड','Staff dashboard'),desk).className='btn'
const m=account.profile
if(!m||m.status==='Correction')act(tr('सदस्यता आवेदन','Membership application'),apply).className='btn'
if(m){
node('h2',m.person);node('p','TSMF-'+m.num+' · '+memberStatus(m)+'\n'+m.area+'\n'+(m.correction||''))
if(m.issued)node('p',m.position+' · '+m.issued+' — '+m.expires)
if(memberStatus(m)==='Active'){
act(tr('पहचान पत्र','ID card'),()=>documentPage(m));act(tr('सदस्यता प्रमाणपत्र','Membership certificate'),()=>documentPage(m,{kind:'Membership',issued:m.issued,body:m.position}))
}
if(m.status==='Active'&&!m.renew)act(tr('नवीनीकरण अनुरोध','Request renewal'),async()=>{await rpc('renew');await home()})
if(m.renew)node('p',tr('नवीनीकरण लंबित','Renewal pending'))
for(let d of account.documents||[])if(d.valid)act(d.kind+' · '+d.issued,()=>documentPage(m,d))
}
node('h2',tr('सहायता एवं सेवाएँ','Help and services'));act(tr('सहायता या सुधार अनुरोध','Rescue or correction request'),report)
for(let r of account.reports||[])node('p',r.kind+' · '+r.id.slice(0,8)+' · '+r.status+'\n'+r.body)
node('hr','')
act(tr('सूचना पट्ट','Notices'),()=>location.assign('./index.html#updates'))
act(tr('पहचान पत्र जाँचें','Verify ID'),()=>verify(''))
if(window.TSM.vapid)act('Push notifications',pushSettings)
act('2FA · Authenticator',async()=>{const {data}=await client.auth.mfa.listFactors();if(data.totp.length)return notice('2FA active');for(let f of data.all.filter(f=>f.factor_type==='totp'&&f.status==='unverified'))await client.auth.mfa.unenroll({factorId:f.id});let result=await client.auth.mfa.enroll({factorType:'totp'});if(result.error)throw result.error;mfa(result.data)})
act(tr('साइन आउट','Sign out'),logout)
}
function photoInput(square){
let f=field(tr('फ़ोटो','Photo'),'file');f.accept='image/*';const img=node('img','');img.hidden=true
let result=''
f.onchange=async()=>{result='';img.hidden=true;if(!f.files.length)return;try{let pic=await createImageBitmap(f.files[0]);let c=document.createElement('canvas'),w=pic.width,h=pic.height
let a=square?Math.min(w,h):w,b=square?a:h,scale=Math.min(1,(square?360:720)/Math.max(a,b))
c.width=a*scale;c.height=b*scale;c.getContext('2d').drawImage(pic,(w-a)/2,(h-b)/2,a,b,0,0,c.width,c.height);pic.close()
result=c.toDataURL('image/jpeg',.76);if(result.length>230000)result=c.toDataURL('image/jpeg',.46);img.src=result;img.hidden=false}catch{notice('Choose a JPG or PNG photo')}}
return ()=>result}
const district=()=>field(tr('जिला, राज्य (उदाहरण Balrampur, Uttar Pradesh)','District, State (e.g. Balrampur, Uttar Pradesh)'))
function apply(){
page(tr('निःशुल्क सदस्यता • एक वर्ष','Free membership • One year'))
let n=field(tr('पूरा नाम','Full name')),phone=field(tr('मोबाइल • 10 अंक','Mobile • 10 digits'),'tel'),area=district(),pic=photoInput(true)
node('p',tr('आवेदन की जाँच और पहचान पत्र के लिए जानकारी संस्था के अधिकृत कर्मचारी देखेंगे। QR से स्थिति, क्रमांक, पद, तिथियाँ और नाम का पहला अक्षर दिखेगा। आधार न भेजें। हटाने के लिए कार्यालय से संपर्क करें।','Authorised staff review your information for membership and ID issuance. QR verification shows status, number, role, dates and first initial. No Aadhaar. Contact the office for deletion.'))
let consent=field(tr('मैं 18 वर्ष या अधिक का हूँ और सहमत हूँ।','I am 18 or older and consent.'),'checkbox')
act(tr('आवेदन भेजें','Apply'),async()=>{if(!consent.checked||!pic()||!/^[6-9]\d{9}$/.test(phone.value.trim()))throw Error('Check photo, phone and consent');await rpc('apply',{person:read(n),phone:read(phone),area:read(area),photo:pic(),adult:'yes'});await home()});back()
}
function report(){
page(tr('सहायता अनुरोध','Help request'))
let kind=select(tr('अनुरोध का प्रकार','Type'),['Rescue','Feedback','Profile correction']),area=district(),body=field(tr('स्थिति और संपर्क का तरीका','Details and preferred contact'),'textarea'),pic=photoInput(false)
node('p',tr('केवल संबंधित फोटो भेजें। यह आपातकालीन सेवा नहीं है।','Include only relevant images. This is not an emergency service.'))
if(navigator.geolocation)act(tr('वर्तमान स्थान जोड़ें','Add current location'),async()=>{const pos=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{timeout:12000}));body.value+='\nhttps://maps.google.com/?q='+pos.coords.latitude+','+pos.coords.longitude})
act(tr('अनुरोध भेजें','Submit request'),async()=>{await rpc('report',{area:read(area),body:read(body),photo:pic(),kind:kind.value});await home()});back()
}
function qr(box,id){
const url=new URL('./admin.html',location.href);url.searchParams.set('verify',id)
let q=new LocalQR(-1,0);q.addData(url.href);q.make()
let c=node('canvas','',box),n=q.getModuleCount();c.width=c.height=(n+8)*5;c.style.width='158px';let ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black'
for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))ctx.fillRect((j+4)*5,(i+4)*5,5,5)
node('small',id,box)
}
function printBox(box){
const wrapper=node('div','',document.body);wrapper.id='printing';const copy=box.cloneNode(true);wrapper.append(copy);const c=box.querySelector('canvas');if(c)copy.querySelector('canvas').getContext('2d').drawImage(c,0,0)
document.body.classList.add('printing');window.print();document.body.classList.remove('printing');wrapper.remove()
}
function base(title,card=false){
let box=node('div','');box.className='doc'+(card?' card':'');node('img','',box).src='logo.webp';node('h2','त्रिनेत्र सेना महासंघ फाउंडेशन',box);node('strong','Trinetra Sena Mahasangh Foundation',box);node('p','CIN U88900UP2026NPL253706',box);node('h3',title,box);return box}
function documentPage(m,d){
page(tr('मेरे दस्तावेज़','My documents'))
let box=base(!d?'सदस्य पहचान पत्र • Member ID':d.kind+(d.kind==='Appointment'?' letter':' certificate'),!d)
if(!d){let img=node('img','',box);img.src=m.photo;img.className='photo';node('br','',box)}
node('b',m.person,box);node('p','TSMF-'+m.num+' · '+m.area,box)
node('p',d?.body||m.position,box);node('p','Issued · '+(d?.issued||m.issued)+(!d?.id?'\nValid through · '+m.expires:''),box);qr(box,d?.id||m.ticket)
node('p','केवल संगठनात्मक पहचान हेतु। कोई सरकारी या पुलिस अधिकार नहीं।\nFor organisational use only. No government or police authority.\nUtraula · Balrampur · +91 8882363779',box)
act(tr('प्रिंट / PDF सुरक्षित करें','Print / Save PDF'),()=>printBox(box));back()
}
async function verify(id){
page(tr('दस्तावेज़ सत्यापन','Document verification'))
let input=field(tr('QR के नीचे का पूरा कोड','Full code printed below QR'),'text',id)
const out=node('p','')
async function check(){out.textContent='';let code=input.value.trim().split('verify=').pop();if(!/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(code))throw Error('Check code')
let v=await rpc('verify',{id:code});out.textContent=v.type?[v.type,v.status,v.number,v.name,v.position,v.issued,v.expires].filter(Boolean).join(' · '):tr('रिकॉर्ड नहीं मिला','Record not found')}
act(tr('जाँचें','Verify'),check)
if(window.BarcodeDetector){let scan=field('Scan QR image','file');scan.accept='image/*';scan.capture='environment';scan.onchange=async()=>{try{let [v]=await new BarcodeDetector({formats:['qr_code']}).detect(await createImageBitmap(scan.files[0]));input.value=v.rawValue.split('verify=').pop();await check()}catch{notice('Enter code manually')}}}
if(account)back();if(id)await check()
}
function download(file,data){
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function csv(rows){const quote=x=>'"'+String(x??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"';const keys=Object.keys(rows[0]||{});download('TSM-members.csv','\ufeff'+[keys,...rows.map(o=>keys.map(k=>o[k]))].map(row=>row.map(quote).join(',')).join('\r\n'))}
async function change(op,p){if(confirm(tr('बदलाव की पुष्टि करें','Confirm this change?'))){await rpc(op,p);await desk()}}
async function desk(){
staff=await rpc('desk');page(tr('प्रबंधन केंद्र','Management desk'));back()
const office=account.role!=='district',people=staff.people||[],cases=staff.cases||[]
if(office){act(tr('पोस्ट और कार्यक्रम','Posts & events'),async()=>{await loadPosts();dashboard()});act(tr('कार्यालय','Office records'),officePage)}
if(account.role==='super'){act('Staff & audit',roles);act('Export private records',()=>{if(confirm('This export contains private information. Store securely.'))download('private-records.json',JSON.stringify(staff))})}
node('h2',tr('सदस्य','Members')+' · '+people.length)
for(const k of ['Active','Pending','Expired','Suspended']){const n=people.filter(m=>memberStatus(m)===k).length;node('span',k+' · '+n);let meter=node('meter','');meter.max=people.length||1;meter.value=n}
let q=field(tr('जिला, नाम, स्थिति या क्रमांक','District, name, status or number'),'search')
let list=node('div',''),rows=[]
function filter(){list.replaceChildren();rows=people.filter(m=>[m.num,m.area,m.person,memberStatus(m)].join(' ').toLowerCase().includes(q.value.toLowerCase()))
for(let m of rows)act(m.num+' · '+m.person+' · '+m.area+' · '+memberStatus(m)+(m.renew?' • Renewal':''),()=>review(m.uid),list)}
filter();q.oninput=filter;if(office)act('CSV · Excel',()=>csv(rows))
node('h2',tr('अनुरोध','Requests')+' · '+cases.length)
for(let item of cases){let d=node('details','');node('summary',item.kind+' · '+item.id.slice(0,8)+' · '+item.area+' · '+item.status,d);node('p',item.body,d);act('Photo',async()=>{let {photo}=await rpc('casephoto',{id:item.id});if(photo)node('img','',d).src=photo;else node('p','No image',d)},d)
const v=select('Status',['Pending','In progress','Resolved','Closed'],d);v.value=item.status;act('Update',()=>change('case',{id:item.id,kind:v.value}),d)}
}
async function review(uid){
const m=await rpc('profile',{uid});page(m.person);act(tr('प्रबंधन केंद्र','Dashboard'),desk)
node('img','').src=m.photo;node('p',[m.phone,m.area,memberStatus(m),m.correction,m.expires].filter(Boolean).join(' · '))
if(account.role==='district'||uid===sessionId)return
let body=field('Role for approval / correction or rejection note')
function decision(kind){act(kind,()=>change('decision',{uid,kind,body:body.value}))}
if(m.status==='Pending')['Approve','Correction','Rejected'].forEach(decision)
if(m.status==='Active'){decision('Suspend');if(m.renew)decision('Renew')}
if(m.status==='Suspended')decision('Restore')
if(m.issued&&m.status!=='Cancelled')decision('Cancel')
let n=field('Name','text',m.person),a=field('District, State','text',m.area),ph=field('Phone','tel',m.phone)
act('Update profile',()=>change('correct',{uid,person:read(n),area:read(a),phone:read(ph)}))
if(memberStatus(m)==='Active'){
node('h2','Documents')
let kind=select('Document',['Volunteer','Appointment','Appreciation','Gau Seva','Social Service','Training','Experience']),content=field('Verified details, role and dates','textarea')
act('Prepare draft',()=>{content.value=kind.value==='Appointment'?'The foundation appoints '+m.person+' as '+m.position+' in '+m.area+'. Effective date: [date]':'This recognises '+m.person+' for [verified activity] in '+m.area+' on [date].'})
act('Issue verified document',()=>{if(content.value.includes('['))throw Error('Complete the draft first');return change('issue',{uid,kind:kind.value,body:read(content)})})}
for(let d of staff.docs||[])if(d.uid===uid&&d.valid)act('Revoke '+d.kind+' · '+d.id.slice(0,8),()=>change('revoke',{id:d.id}))
}
function officePage(){
page('Office');act(tr('प्रबंधन केंद्र','Dashboard'),desk)
let type=select('Record',['Meeting','Attendance','Letter','Notice','Completed event','Plantation drive']),body=field('Date, activity, participants or letter text','textarea')
body.rows=6;act('Save internal record',()=>change('office',{kind:type.value,body:read(body)}))
act('Print letterhead',()=>{let text=read(body),box=base(type.value);node('p',text,box);printBox(box);box.remove()})
for(let o of staff.office||[]){let d=node('details','');node('summary',o.kind+' · '+o.created+' · '+o.id.slice(0,8),d);node('p',o.body,d);act('Print',()=>{let box=base(o.kind+' · '+o.id.slice(0,8));node('p',o.created+'\n'+o.body,box);printBox(box);box.remove()},d)}
}
function roles(){
page('Super admin');act(tr('प्रबंधन केंद्र','Dashboard'),desk)
let u=field('User UID'),k=select('Permission',['district','admin','remove']),a=district()
act('Change role',()=>change('staff',{uid:read(u),kind:k.value,area:a.value}))
for(let id of staff.admins||[])node('p','Admin · '+id)
for(let s of staff.staff||[])node('p',s.level+' · '+s.uid+' · '+s.area)
node('h2','Audit log')
for(let l of staff.logs||[])node('p',l.created+' • '+l.action+' • '+l.actor+' • '+l.record)
}
async function pushSettings(){
if(!('PushManager'in window))throw Error('Push unavailable')
await navigator.serviceWorker.register('./sw.js')
let reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription()
if(sub&&confirm('Unsubscribe this account?')){await sub.unsubscribe();await rpc('push');return notice('Off')}
if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:window.TSM.vapid})
await rpc('push',{sub:sub.toJSON()});notice('Notifications enabled')
}
start()
