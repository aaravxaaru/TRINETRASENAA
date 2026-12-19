const prefs=k=>JSON.parse(localStorage.getItem('tsm-'+k)||'[]'),saveList=(k,v)=>localStorage.setItem('tsm-'+k,JSON.stringify(v))
function theme(dark){$('theme').setAttribute('aria-pressed',dark);document.body.classList.toggle('dark',dark);$('theme').textContent=dark?'☀':'☾';localStorage.setItem('tsm-color',dark?'dark':'light')}
theme(localStorage.getItem('tsm-color')==='dark');$('theme').onclick=()=>theme(!document.body.classList.contains('dark'))
const loop=btn('↻ ॐ',()=>{recording.loop=!recording.loop;loop.setAttribute('aria-pressed',recording.loop);loop.classList.toggle('alt',!recording.loop)},$('om').parentNode)
loop.setAttribute('aria-pressed','false');loop.title='Repeat Om';loop.setAttribute('aria-label','Repeat Om')
board()
function wa(message){window.open('https://wa.me/918882363779?text='+encodeURIComponent(message),'_blank','noopener')}
function contact(cow){
show(cow?tr('गौ रक्षा सहायता','Cow protection help'):tr('सुझाव पेटी','Suggestion box'))
node('p',cow?tr('जगह और स्थिति बताएं। WhatsApp खुलने पर + या पेपरक्लिप से फ़ोटो जोड़ें। तत्काल मदद के लिए स्थानीय पशु चिकित्सक से भी संपर्क करें।','Describe the location and situation. Attach a photo using + or the paperclip in WhatsApp. For urgent care also call a local veterinarian.'):tr('आपका सुझाव WhatsApp पर कार्यालय को भेजा जाएगा।','Review and send your suggestion in WhatsApp.'))
let f=node('form',''),q=node('textarea','',f);q.required=true;q.maxLength=900;q.placeholder=cow?tr('स्थान और स्थिति','Place and situation'):tr('अपना सुझाव लिखें','Your suggestion')
if(cow){let b=btn(tr('मेरा वर्तमान स्थान जोड़ें','Add my current location'),()=>{if(!navigator.geolocation)return q.focus();b.disabled=true; navigator.geolocation.getCurrentPosition(({coords:c})=>{q.value+='\nhttps://maps.google.com/?q='+c.latitude+','+c.longitude;b.disabled=false},()=>{b.disabled=false;node('p',tr('स्थान स्वयं लिखें।','Type your location manually.'),f)},{timeout:10000})},f);b.type='button'}
node('button',tr('WhatsApp खोलें','Open WhatsApp'),f).className='btn';f.onsubmit=e=>{e.preventDefault();if(q.value.trim())wa((cow?'Gau Seva':'Suggestion')+'\n'+q.value)}
}
$('rescue').onclick=()=>contact(true);$('suggest').onclick=()=>contact(false)
$('cert').onclick=()=>{show(tr('पंजीकरण प्रमाणपत्र','Registration certificate'));node('p','Trinetra Sena Mahasangh Foundation\nSection 8 Company · 12 October 2026\nCIN U88900UP2026NPL253706');if(window.TSM.certificate){const l=node('a',tr('प्रमाणपत्र देखें','View certificate'));l.href='./certificate.pdf';l.className='text'}else btn(tr('प्रति माँगें','Request a copy'),()=>wa(tr('कृपया पंजीकरण प्रमाणपत्र की प्रति भेजें।','Please share your certificate of incorporation.')))}
const groups={all:'सभी',Shiva:'शिव',Krishna:'कृष्ण',Hanuman:'हनुमान',Ram:'राम',Devi:'देवी',Ganesh:'गणेश',Vishnu:'विष्णु',Morning:'सुबह',Evening:'संध्या',Favourites:'पसंदीदा',Recent:'हाल ही में सुने'}
let cat='all',current=songs.find(s=>s[0]==='LUx8wlA_dk8'),queue=songs.slice(),player,ready=false,repeat=false,mix=false,visible=[]
const byId=id=>songs.find(t=>t[0]===id)
function music(){
$('search').placeholder=tr('भजन खोजें…','Search bhajans…')
$('cats').replaceChildren()
for(let k in groups){let b=btn(tr(groups[k],k==='all'?'All':k),()=>{cat=k;$('search').value='';music();if(!player&&visible.length){queue=visible.slice();current=queue[0];music()}$('tracks').scrollTop=0},$('cats'));b.classList.toggle('alt',cat!==k)}
let list=['Favourites','Recent'].includes(cat)?prefs(cat).map(byId).filter(Boolean):songs.filter(t=>cat==='all'||cat===t[3])
visible=list.filter(t=>(t.join(' ')+' '+groups[t[3]]).toLowerCase().includes($('search').value.trim().toLowerCase()))
let area=$('tracks'),fav=prefs('Favourites');area.replaceChildren()
node('small',visible.length+tr(' वीडियो',' videos'),area)
if(!visible.length)node('p',$('search').value.trim()?tr('इस सूची में भजन नहीं मिला। दूसरे शब्द से खोजें।','No matches here. Try another search.'):cat==='Favourites'?tr('भजन के पास ♡ दबाकर उसे यहाँ जोड़ें।','Tap ♡ beside a bhajan to save it here.'):tr('आपके सुने हुए भजन यहाँ दिखेंगे।','Bhajans you play will appear here.'),area)
for(let t of visible){
let row=node('div','',area);row.className='track';let img=node('img','',row);img.loading='lazy';img.alt='';img.onerror=()=>{img.onerror=null;img.src='./logo.webp'};img.src='https://i.ytimg.com/vi/'+t[0]+'/default.jpg'
let b=btn(t[1],()=>{queue=visible.slice();play(t)},row);b.title=t[1];b.className=t===current?'selected':''
const on=fav.includes(t[0]);let heart=btn(on?'♥':'♡',()=>{saveList('Favourites',on?fav.filter(x=>x!==t[0]):[t[0],...fav]);music()},row);heart.className=on?'selected':'';heart.setAttribute('aria-label',tr('पसंदीदा','Favourite')+' · '+t[1]);heart.setAttribute('aria-pressed',on)
}
$('now').textContent=current[1];$('controls').replaceChildren()
for(const [title,action,pressed] of [[tr('पिछला','Previous'),()=>step(-1)],[tr('अगला','Next'),()=>step(1)],[tr('फेरबदल','Shuffle'),()=>{mix=!mix;music()},mix],[tr('दोहराएँ','Repeat'),()=>{repeat=!repeat;music()},repeat]]){let b=btn(title,action,$('controls'));b.classList.toggle('alt',!pressed);if(pressed!==undefined)b.setAttribute('aria-pressed',pressed)}
}
function step(n){let i=queue.indexOf(current);play(queue[(i+(mix&&queue.length>1?1+Math.floor(Math.random()*(queue.length-1)):n)+queue.length)%queue.length])}
function initYT(){
player=new YT.Player('movie',{width:'100%',height:'100%',videoId:current[0],playerVars:{playsinline:1,autoplay:1,origin:location.origin},events:{
onReady:e=>{ready=true;e.target.loadVideoById(current[0]);$('musicStatus').textContent=''},
onAutoplayBlocked:()=>{$('musicStatus').textContent=tr('वीडियो पर प्ले दबाएँ।','Tap play on the video.')},
onStateChange:e=>{if(e.data===1){pauseOm();$('musicStatus').textContent='';saveList('Recent',[current[0],...prefs('Recent').filter(x=>x!==current[0])].slice(0,30))}
if(e.data===0){if(repeat)play(current);else step(1)}},
onError:()=>{$('musicStatus').textContent=tr('यह वीडियो यहाँ उपलब्ध नहीं है। अगला चुनें।','This video cannot play here. Select Next.')}
}})
}
window.onYouTubeIframeAPIReady=initYT
window.pauseSong=()=>{if(ready)player.pauseVideo()}
function play(t){pauseOm();current=t;music();$('startSong').hidden=true;$('musicStatus').textContent=''
if(ready)player.loadVideoById(t[0]);else if(!$('ytApi')){let tag=document.createElement('script');tag.id='ytApi';tag.src='https://www.youtube.com/iframe_api';tag.onerror=()=>{tag.remove();$('startSong').hidden=false;$('musicStatus').textContent=tr('कनेक्शन जाँचें।','Check your connection.')};document.head.append(tag)}}
window.openChalisa=()=>{cat='Hanuman';$('search').value='';queue=songs.filter(s=>s[3]===cat);play(byId('LUx8wlA_dk8'));$('screen').scrollIntoView()}
$('startSong').onclick=()=>play(current);$('search').oninput=music;music()
$('lang').addEventListener('click',()=>{music();board()})
const days=[
['2026-12-20','मोक्षदा एकादशी','Mokshada Ekadashi'],['2027-01-03','सफला एकादशी','Saphala Ekadashi'],['2027-01-15','मकर संक्रांति','Makar Sankranti'],['2027-02-11','वसंत पंचमी','Vasant Panchami'],['2027-03-06','महाशिवरात्रि','Maha Shivaratri'],['2027-03-22','होली','Holi'],['2027-04-15','राम नवमी','Ram Navami'],['2027-04-20','हनुमान जयंती','Hanuman Jayanti'],['2027-05-09','अक्षय तृतीया','Akshaya Tritiya'],['2027-06-13','गंगा दशहरा','Ganga Dussehra'],['2027-07-05','जगन्नाथ रथयात्रा','Jagannath Rath Yatra'],['2027-07-18','गुरु पूर्णिमा','Guru Purnima'],['2027-08-17','रक्षाबंधन','Raksha Bandhan'],['2027-08-25','जन्माष्टमी','Janmashtami'],['2027-09-04','गणेश चतुर्थी','Ganesh Chaturthi'],['2027-10-09','दशहरा','Dussehra'],['2027-10-29','दीपावली','Diwali'],['2027-11-04','छठ पूजा','Chhath Puja'],['2027-12-03','विवाह पंचमी','Vivah Panchami'],['2027-12-09','गीता जयंती','Gita Jayanti']]
$('calendar').onclick=()=>{show(tr('प्रमुख पर्व • 2026–27','Festival calendar • 2026–27'));node('p',tr('दिल्ली के अनुसार चुनिंदा तिथियाँ। स्थानीय परंपरा में अंतर हो सकता है।','Selected dates for Delhi. Local observances can vary.'));for(let [d,h,e] of days)node('p',new Date(d+'T12:00:00').toLocaleDateString(root.lang+'-IN',{dateStyle:'medium'})+' · '+tr(h,e));let a=node('a','Drik Panchang');a.href='https://www.drikpanchang.com/calendars/hindu/hinducalendar.html?geoname-id=1261481&year=2027';a.className='text'}
const jyot=[
['सोमनाथ','Somnath','प्रभास पाटन, गुजरात • अरब सागर के तट पर','Prabhas Patan, Gujarat, by the Arabian Sea'],
['मल्लिकार्जुन','Mallikarjuna','श्रीशैलम, आंध्र प्रदेश • नल्लमाला पहाड़ियाँ','Srisailam, Andhra Pradesh, in the Nallamala hills'],
['महाकालेश्वर','Mahakaleshwar','उज्जैन, मध्य प्रदेश • भस्म आरती के लिए प्रसिद्ध','Ujjain, Madhya Pradesh, known for Bhasma Aarti'],
['ओंकारेश्वर','Omkareshwar','मध्य प्रदेश • नर्मदा नदी में मांधाता द्वीप','Mandhata island in the Narmada, Madhya Pradesh'],
['केदारनाथ','Kedarnath','उत्तराखंड • हिमालय में मंदाकिनी नदी के पास','Uttarakhand, near the Mandakini in the Himalayas'],
['भीमाशंकर','Bhimashankar','महाराष्ट्र • सह्याद्रि की पहाड़ियाँ','Sahyadri hills, Maharashtra'],
['काशी विश्वनाथ','Kashi Vishwanath','वाराणसी, उत्तर प्रदेश • गंगा के निकट','Varanasi, Uttar Pradesh, near the Ganga'],
['त्र्यंबकेश्वर','Trimbakeshwar','नाशिक, महाराष्ट्र • गोदावरी के उद्गम के निकट','Near the source of the Godavari, Maharashtra'],
['वैद्यनाथ','Vaidyanath','देवघर, झारखंड • श्रावणी यात्रा से जुड़ा तीर्थ','Deoghar, Jharkhand, associated with the Shravan pilgrimage'],
['नागेश्वर','Nageshwar','द्वारका के निकट, गुजरात','Near Dwarka in Gujarat'],
['रामेश्वरम्','Rameswaram','तमिलनाडु • रामनाथस्वामी मंदिर, शिव को समर्पित','Tamil Nadu, home of Ramanathaswamy temple dedicated to Shiva'],
['घृष्णेश्वर','Grishneshwar','महाराष्ट्र • एलोरा गुफाओं के पास','Maharashtra, near the Ellora caves']]
const dham=[['बद्रीनाथ','Badrinath','उत्तराखंड • अलकनंदा तट पर भगवान विष्णु का धाम','Vishnu shrine on the Alaknanda, Uttarakhand'],['द्वारका','Dwarka','गुजरात • श्रीकृष्ण का द्वारकाधीश मंदिर','Krishna’s Dwarkadhish temple, Gujarat'],['पुरी','Puri','ओडिशा • भगवान जगन्नाथ की रथयात्रा','Odisha, known for Lord Jagannath’s chariot festival'],jyot[10]]
$('places').onclick=()=>{show(tr('तीर्थ परिचय','Pilgrimage guide'));node('p',tr('एक प्रचलित सूची। कुछ ज्योतिर्लिंगों के स्थान पर परंपराएँ भिन्न हैं।','One traditional list. Regional traditions differ on some locations.'));for(let [t,list] of [[tr('चार धाम','Char Dham'),dham],[tr('बारह ज्योतिर्लिंग','12 Jyotirlingas'),jyot]]){node('h3',t);for(let [h,e,a,b] of list){let d=node('details','');node('summary',tr(h,e),d);node('p',tr(a,b),d)}}}
for(let [h,e,a,b] of [...jyot,...dham])faq.push([h+'|'+e.toLowerCase(),h+' कहाँ है?','Where is '+e+'?',a,b])
faq.push(
['जप|jap|japa','जप कैसे करें?','How can I practise japa?','शांत बैठकर एक नाम या मंत्र दोहराएँ। हर बार एक मनका गिनें।','Sit comfortably and repeat a name or mantra, counting one bead each time.'],
['माला|mala|108','जप माला में कितने मनके होते हैं?','How many beads are in a mala?','एक प्रचलित माला में 108 जप के मनके और एक गुरु मनका होता है।','A common mala has 108 counting beads and a guru bead.'],
['भक्ति|bhakti','भक्ति क्या है?','What is bhakti?','भक्ति ईश्वर के प्रति प्रेम है। इसे स्मरण, कीर्तन और सेवा से व्यक्त किया जा सकता है।','Bhakti is devotion expressed through remembrance, singing or service.'],
['आरती|aarti','आरती क्या है?','What is aarti?','आरती में दीप दिखाकर प्रार्थना और स्तुति की जाती है।','Aarti is an offering of light accompanied by praise and prayer.'],
['एकादशी|ekadashi','एकादशी कब आती है?','When is Ekadashi?','प्रत्येक चंद्र पक्ष की ग्यारहवीं तिथि एकादशी है।','Ekadashi is the eleventh lunar day of each fortnight.'],
['सेवा|seva','निस्वार्थ सेवा क्या है?','What is selfless service?','बिना प्रतिफल की अपेक्षा किसी की भलाई करना।','Helping others without expecting a reward.'],
['वसुधैव|vasudhaiva','वसुधैव कुटुम्बकम् का अर्थ?','What does Vasudhaiva Kutumbakam mean?','सारी पृथ्वी एक परिवार है।','The whole world is one family.'],
['चार धाम|char dham','चार धाम कौन से हैं?','Which are the four Dhams?',dham.map(x=>x[0]).join(', '),dham.map(x=>x[1]).join(', ')],
['ज्योतिर्लिंग|jyotirling','बारह ज्योतिर्लिंग कौन से हैं?','Name the 12 Jyotirlingas.',jyot.map(x=>x[0]).join(', '),jyot.map(x=>x[1]).join(', ')],
['ॐ|om mantra|ओम','ॐ का क्या महत्व है?','Why is Om sacred?','ॐ को प्रणव भी कहा जाता है। ध्यान और मंत्रों में इसका प्रयोग होता है।','Om, also called Pranava, is a sacred syllable used in meditation and recitation.'])
let engine
$('chat').onclick=()=>{
show(tr('सनातन सारथी','Sanatan Sarathi'))
let f=node('form',''),q=node('input','',f);q.maxLength=300;q.required=true;q.placeholder=tr('अपना प्रश्न लिखें','Ask a question');node('button',tr('उत्तर खोजें','Find answer'),f).className='btn'
let answer=node('p','');answer.setAttribute('role','status')
const ai=btn(tr('डिवाइस पर AI से पूछें','Ask on-device AI'),async()=>{
if(!q.reportValidity())return
if(!navigator.gpu){answer.textContent=tr('WebGPU उपलब्ध नहीं है। नीचे दिए प्रश्न चुनें।','WebGPU unavailable. Use the suggested questions below.');return}
if(!engine&&!confirm(tr('पहली बार लगभग 1 GB या अधिक डाउनलोड होगा। Wi-Fi पर जारी रखें?','Initial model download can exceed 1 GB. Continue on Wi-Fi?')))return
ai.disabled=true
try{
if(!engine){answer.textContent=tr('AI लोड हो रहा है…','Loading AI…');const ml=await import('https://esm.run/@mlc-ai/web-llm@0.2.89');engine=await ml.CreateMLCEngine('Qwen2.5-1.5B-Instruct-q4f32_1-MLC',{initProgressCallback:r=>answer.textContent=r.text})}
const out=await engine.chat.completions.create({messages:[{role:'system',content:'Briefly explain Hindu traditions in '+tr('Hindi','English')+'. Only answer spiritual questions. Respect diverse beliefs. If uncertain say so. Do not invent scripture citations, predictions, NGO facts or medical advice.'},{role:'user',content:q.value}],max_tokens:320,temperature:.3})
answer.textContent='AI · '+out.choices[0].message.content
}catch{engine=null;answer.textContent=tr('AI नहीं चल सका। नीचे दिए उत्तर उपलब्ध हैं।','AI unavailable. Select a prepared answer below.')}finally{ai.disabled=false}
})
node('small',tr('वैकल्पिक AI • WebGPU आवश्यक। AI के उत्तर गलत हो सकते हैं।','Optional AI needs WebGPU. Answers may contain errors.'))
node('h3',tr('सुझाए गए प्रश्न','Suggested questions'))
function respond(entry){answer.textContent=entry?tr(entry[3],entry[4]):tr('मिलता हुआ उत्तर नहीं मिला। AI या सुझाए गए प्रश्न चुनें।','No saved match. Try AI or a suggested question.');dialog.scrollTop=0}
f.onsubmit=e=>{
 e.preventDefault()
 const v=q.value.toLowerCase().trim().replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406))
 const exact=faq.find(x=>x[1]===v||x[2].toLowerCase()===v)
 const hit=faq.flatMap(x=>x[0].split('|').map(k=>[x,k])).filter(([,k])=>k&&v.includes(k)).sort((a,b)=>b[1].length-a[1].length)[0]
 const entry=exact||hit?.[0]
 respond(entry)
 if(entry&&!exact)answer.textContent=tr('संबंधित प्रश्न · ','Related question · ')+tr(entry[1],entry[2])+'\n'+answer.textContent
}
for(const entry of faq)btn(tr(entry[1],entry[2]),()=>{q.value=tr(entry[1],entry[2]);respond(entry)})
}
quiz.push(['काशी विश्वनाथ किस नगर में है?','Where is Kashi Vishwanath?','वाराणसी|द्वारका|पुरी','Varanasi|Dwarka|Puri'],['जगन्नाथ रथयात्रा किस धाम से जुड़ी है?','Which Dham is famous for Jagannath Rath Yatra?','पुरी|केदारनाथ|द्वारका','Puri|Kedarnath|Dwarka'],['ओंकारेश्वर किस नदी पर है?','Which river surrounds Omkareshwar island?','नर्मदा|यमुना|गंगा','Narmada|Yamuna|Ganga'])


