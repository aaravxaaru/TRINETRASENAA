const langPref=localStorage.getItem('tsm-language')
if(langPref==='en')$('lang').click()
$('lang').addEventListener('click',()=>{localStorage.setItem('tsm-language',root.lang);metrics()})
const todayIST=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
async function publicData(op){
if(!configured)return null
try{const r=await fetch(api+'/rest/v1/rpc/tsm_service',{method:'POST',headers:{apikey:window.TSM.key,'Content-Type':'application/json'},body:JSON.stringify({op,p:{}})});if(r.ok)return await r.json()}catch{}return null}
async function metrics(){
const box=$('metrics'),data=await publicData('impact');if(!data)return
box.replaceChildren()
for(const [key,h,e] of [['members','सक्रिय सदस्य','Active members'],['districts','जिले','Districts'],['resolved','पूर्ण गौ सहायता अनुरोध','Rescue cases resolved'],['events','संपन्न कार्यक्रम','Completed events'],['trees','पौधारोपण अभियान','Plantation drives'],['certificates','जारी प्रमाणपत्र','Certificates issued']]){
let card=node('div','',box);node('b',data[key],card);node('span',tr(h,e),card)}}
metrics()
window.japLog=()=>{let entries=JSON.parse(localStorage.getItem('tsm-days')||'{}');entries[todayIST()]=(entries[todayIST()]||0)+1;localStorage.setItem('tsm-days',JSON.stringify(entries))}
$('historyJap').onclick=()=>{show(tr('जप का इतिहास','Jap history'));let entries=JSON.parse(localStorage.getItem('tsm-days')||'{}')
node('p',tr('आज का जप','Today')+' · '+(entries[todayIST()]||0));for(let day of Object.keys(entries).sort().reverse().slice(0,30))node('p',day+' · '+entries[day])
node('h3',tr('आज का सेवा संकल्प','Today’s practice'));node('p',[tr('पशुओं के लिए स्वच्छ पानी रखें।','Set out fresh water for animals.'),tr('किसी बुज़ुर्ग की बात ध्यान से सुनें।','Make time to listen to an elder.'),tr('एक श्लोक पढ़ें और उसका अर्थ लिखें।','Read one verse and write its meaning.'),tr('किसी पौधे की देखभाल करें।','Care for a plant.')][day%4])}
window.quizEnd=async score=>{
sessionStorage.setItem('quizResult',JSON.stringify({date:todayIST(),score}))
btn(tr('अभ्यास प्रमाणपत्र','Practice certificate'),()=>{let name=prompt(tr('अपना नाम','Your name'));if(!name)return
const w=window.open('','_blank');if(!w)return;w.opener=null;const b=w.document.body;b.style='padding:55px;border:6px double #a45416;text-align:center;color:#792500;font:22px Georgia';const logo=node('img','',b);logo.src=new URL('logo.webp',location.href);logo.width=110;node('h2','Trinetra Sena Mahasangh Foundation',b);node('h1','Sanatan Quiz • अभ्यास प्रमाणपत्र',b);node('h2',name.slice(0,80),b);node('p',todayIST()+' · '+score+' / 3',b);node('small','Personal practice only • No membership or official qualification',b);logo.onload=()=>w.print()})
if(configured){const a=node('a',tr('नाम साझा करें','Share nickname on leaderboard'));a.href='admin.html?quiz';a.className='text';const place=node('div','');let list=await publicData('leaders');if(list?.length){node('h3',tr('आज के अभ्यास अंक','Daily practice scores'),place);list.forEach(x=>node('p',x.nick+' · '+x.score+'/3',place))}}
}
const chapters=[
['अर्जुन विषाद','Arjuna’s distress','निर्णय से पहले मन की उलझन पहचानें।','Recognise inner conflict before acting.'],
['सांख्य','Knowledge','समभाव और कर्तव्य का संबंध।','Duty and steadiness of mind.'],['कर्म','Action','फल की आसक्ति छोड़कर कर्म।','Act without clinging to results.'],['ज्ञान कर्म संन्यास','Wisdom in action','ज्ञान के प्रकाश में कर्म।','Let understanding guide action.'],['कर्म संन्यास','Renunciation','त्याग और सेवा के संबंध को समझें।','Explore renunciation and service.'],['ध्यान','Meditation','अभ्यास से मन को स्थिर करना।','Train attention through practice.'],['ज्ञान विज्ञान','Realisation','ज्ञान और अनुभव की एकता।','Knowledge and lived experience.'],['अक्षर ब्रह्म','The eternal','अविनाशी ब्रह्म का स्मरण।','Contemplate the imperishable.'],['राजविद्या','Royal knowledge','सरल भाव से अर्पण।','Devotion in simple offerings.'],['विभूति','Divine glories','जगत में दिव्यता के संकेत।','Recognise divinity in the world.'],['विश्वरूप दर्शन','Universal form','अर्जुन को विराट रूप का दर्शन।','Arjuna witnesses the cosmic form.'],['भक्ति','Devotion','मैत्री, करुणा और क्षमा।','Friendliness, compassion and forgiveness.'],['क्षेत्र और क्षेत्रज्ञ','Field and knower','शरीर और उसके ज्ञाता में भेद।','The body and its knower.'],['गुणत्रय','Three qualities','सत्त्व, रज और तम का प्रभाव।','The influence of sattva, rajas and tamas.'],['पुरुषोत्तम','Supreme person','संसार रूपी अश्वत्थ वृक्ष।','The image of the cosmic tree.'],['दैवी और आसुरी सम्पदा','Human qualities','विनम्रता और अहंकार के प्रभाव।','Consider humility and pride.'],['श्रद्धात्रय','Faith','श्रद्धा, दान और तप के प्रकार।','Kinds of faith, giving and discipline.'],['मोक्ष संन्यास','Liberation','कर्तव्य, त्याग और समर्पण का समन्वय।','Duty, renunciation and surrender together.']]
$('learn').onclick=()=>{
show(tr('गीता • अध्याय परिचय','Gita • Chapter guide'))
for(const [i,[h,e,a,b]] of chapters.entries()){let d=node('details','');node('summary',(i+1)+' · '+tr(h,e),d);node('p',tr(a,b),d);let l=node('a',tr('गीता सुपरसाइट पर पढ़ें','Read on Gita Supersite'),d);l.href='https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value='+(i+1)+'&field_nsutra_value=1&htrskd=1&etsiva=1';l.target='_blank';l.rel='noopener';l.className='text'}
node('h3',tr('संस्कृत शब्दावली','Sanskrit glossary'))
for(const [word,h,e] of [['श्रद्धा','विश्वास','Faith'],['मैत्री','मित्रता','Friendship'],['करुणा','दया','Compassion'],['सेवा','निःस्वार्थ सहायता','Service'],['ज्ञान','बोध','Knowledge'],['क्षमा','माफ़ करना','Forgiveness'],['समत्व','समभाव','Equanimity'],['अहिंसा','हानि न पहुँचाना','Non-harming'],['ध्यान','मन की एकाग्रता','Meditation'],['भक्ति','ईश्वर के प्रति प्रेम','Devotion']])node('p',word+' · '+tr(h,e))
let a=node('a',tr('आज का पंचांग','Daily Panchang'));a.className='text';a.href='https://www.drikpanchang.com/';a.target='_blank';a.rel='noopener'
}
$('calendar').addEventListener('click',()=>{const next=days.find(d=>d[0]>=todayIST());if(next){let p=node('p',tr(next[1],next[2])+' · '+Math.round((Date.parse(next[0])-Date.parse(todayIST()))/86400000)+tr(' दिन',' days'));panel.firstChild.after(p)}})
$('chat').addEventListener('click',()=>{
let q=panel.querySelector('input'),answer=panel.querySelector('[role=status]'),controls=node('div','')
q.closest('form').after(controls)
const SR=window.SpeechRecognition||window.webkitSpeechRecognition
if(SR)btn(tr('बोलकर पूछें','Voice input'),()=>{if(!confirm(tr('ब्राउज़र आवाज़ को सेवा प्रदाता को भेज सकता है। जारी रखें?','Speech may be sent to your browser provider. Continue?')))return;let r=new SR();r.lang=root.lang+'-IN';r.onresult=e=>{q.value=e.results[0][0].transcript;q.form.requestSubmit()};r.onerror=()=>answer.textContent=tr('कृपया टाइप करें','Please type instead');r.start()},controls)
if('speechSynthesis'in window){btn(tr('उत्तर सुनें','Read aloud'),()=>{speechSynthesis.cancel();let speech=new SpeechSynthesisUtterance(answer.textContent);speech.lang=root.lang+'-IN';speechSynthesis.speak(speech)},controls);dialog.addEventListener('close',()=>speechSynthesis.cancel(),{once:true})}
})
let installPrompt
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;return}
show(tr('ऐप इंस्टॉल करें','Install app'));node('p',tr('ब्राउज़र मेनू में “होम स्क्रीन पर जोड़ें” या “ऐप इंस्टॉल करें” चुनें। iPhone में Safari का शेयर मेनू खोलें।','Choose Install app or Add to Home Screen from your browser menu. On iPhone use the Safari share menu.'))}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})

for(const [i,[hi,en,h,e]] of chapters.entries()){
 const n=i+1
 faq.push(['chapter '+n+'|अध्याय '+n+'|adhyay '+n,'गीता अध्याय '+n+' में क्या है?','What is Gita chapter '+n+' about?',hi+' — '+h,en+' — '+e])
}
faq.push(
 ['तुलसीदास|tulsidas|chalisa kisne|चालीसा किसने|wrote the hanuman chalisa','हनुमान चालीसा किसने लिखी?','Who wrote the Hanuman Chalisa?','हनुमान चालीसा के रचयिता गोस्वामी तुलसीदास माने जाते हैं।','The Hanuman Chalisa is traditionally attributed to Goswami Tulsidas.'],
 ['गायत्री|gayatri','गायत्री मंत्र का भाव क्या है?','What is the meaning of the Gayatri mantra?','यह प्रार्थना हमारी बुद्धि को सही दिशा देने वाले दिव्य प्रकाश के लिए है।','It is a prayer for divine light to guide our understanding.'],
 ['महामृत्युंजय|mahamrityunjay|mrityunjaya','महामृत्युंजय मंत्र का भाव क्या है?','What is the Mahamrityunjaya mantra about?','इस मंत्र में त्र्यम्बक से बंधनों और मृत्यु के भय से मुक्ति की प्रार्थना की जाती है।','This prayer to Tryambaka seeks release from bondage and the fear of death.'],
 ['ध्यान|dhyan|meditation','ध्यान कैसे शुरू करें?','How can I begin meditating?','आराम से बैठें और कुछ मिनट सहज श्वास को देखें। मन भटके तो धीरे से श्वास पर लौटें।','Sit comfortably and observe your natural breath for a few minutes. When distracted, gently return to the breath.'],
 ['अहिंसा|ahimsa','अहिंसा क्या है?','What is ahimsa?','अहिंसा का अभ्यास मन, वचन और कर्म से दूसरों को हानि पहुँचाने से बचना है।','Ahimsa is the practice of avoiding harm in thought, speech and action.'],
 ['नमस्ते|namaste','नमस्ते का अर्थ क्या है?','What does namaste mean?','नमस्ते का सामान्य अर्थ है “आपको नमन”। यह आदर का अभिवादन है।','Namaste means “I bow to you”, a greeting that expresses respect.'],
 ['कितने अध्याय|kitne adhyay|how many chapters','भगवद्गीता में कितने अध्याय हैं?','How many chapters are in the Gita?','भगवद्गीता में 18 अध्याय हैं।','The Bhagavad Gita has 18 chapters.'],
 ['मोक्ष|moksha','मोक्ष क्या है?','What is moksha?','मोक्ष का अर्थ जन्म-मृत्यु के चक्र से मुक्ति है। इसकी व्याख्या अलग-अलग दर्शन में भिन्न है।','Moksha means liberation from the cycle of rebirth. Its interpretation varies across traditions.'])
