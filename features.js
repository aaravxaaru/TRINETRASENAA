const $=id=>document.getElementById(id), tr=(h,e)=>root.lang==='hi'?h:e
const dialog=document.querySelector('dialog'),panel=$('panel')
function node(tag,text,parent=panel){const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
function btn(text,fn,parent=panel){let b=node('button',text,parent);b.className='btn alt';b.onclick=fn;return b}
function show(title){panel.replaceChildren();node('h3',title);if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
$('close').onclick=()=>dialog.close();dialog.onclose=()=>{panel.replaceChildren();if(location.pathname==='/admin')history.replaceState(null,'','/')}
const day=Math.floor((Date.now()+19800000)/86400000)
const verses=[
['2.47','कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥','अपना कर्तव्य निभाओ। फल की इच्छा को कर्म का कारण मत बनाओ और कर्म से पीछे भी मत हटो।','Focus on your duty without claiming its rewards. Do not let attachment to results or inaction guide you.'],
['6.5','उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः॥','अपने प्रयास से स्वयं को ऊपर उठाओ। मनुष्य स्वयं अपना मित्र और शत्रु बन सकता है।','Lift yourself up through your own efforts. You can be your own friend or your own enemy.'],
['12.13','अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च।\nनिर्ममो निरहङ्कारः समदुःखसुखः क्षमी॥','सभी प्राणियों के प्रति मैत्री और करुणा रखो। अहंकार छोड़ो और सुख-दुःख में समभाव रखो।','Cultivate kindness and compassion for all beings, humility, forgiveness and balance in joy and sorrow.'],
['2.48','योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते॥','आसक्ति छोड़कर कर्म करो। सफलता और असफलता में संतुलन ही योग है।','Act without attachment. Balance in success and failure is yoga.'],
['3.21','यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः।\nस यत्प्रमाणं कुरुते लोकस्तदनुवर्तते॥','लोग अपने आदर्शों के आचरण से सीखते हैं। अपने कर्म से अच्छा उदाहरण दें।','People follow the examples set by those they respect. Lead through your actions.']]
let audio
function refresh(){
const [ref,v,h,e]=verses[day%verses.length];$('verse').textContent=v;$('meaning').textContent=tr(h,e);$('source').textContent=tr('श्रीमद्भगवद्गीता','Bhagavad Gita')+' · '+ref
$('wa').href='https://wa.me/918882363779?text='+encodeURIComponent(tr('जय श्री राम 🙏 मुझे त्रिनेत्र सेना महासंघ फाउंडेशन के सेवा कार्यों के बारे में अधिक जानकारी चाहिए।','Jai Shri Ram, I would like to learn more about the foundation’s service activities.'))
$('om').textContent=audio?tr('Ⅱ विराम','Ⅱ Pause'):tr('▶ ॐ सुनें','▶ Listen to Om')
}
refresh();$('lang').addEventListener('click',refresh)
$('share').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent(['verse','meaning','source'].map(id=>$(id).textContent).join('\n')),'_blank','noopener')
const recording=new Audio('./om.mp3');recording.preload='metadata'
recording.onended=()=>{audio=null;refresh()}
function pauseOm(){recording.pause();audio=null;refresh()}
$('om').onclick=async()=>{if(audio)return pauseOm()
window.pauseSong?.()
try{await recording.play();audio=recording;refresh()}catch{alert('Could not play om.mp3')}}
$('play').onclick=()=>window.openChalisa()
let count=Number(localStorage.getItem('ram-jap'))||0
$('chant').onclick=()=>{show(tr('राम नाम जप','Ram Naam Jap'));let n=node('div','');n.id='count';n.setAttribute('aria-live','polite');let p=node('p','');function update(){n.textContent=count;p.textContent=tr('पूर्ण माला','Completed rounds')+' · '+Math.floor(count/108)+'  |  '+count%108+' / 108';localStorage.setItem('ram-jap',count)}update();btn('जय श्री राम  +1',()=>{count++;window.japLog?.();update()}).className='btn';btn(tr('फिर से शुरू करें','Reset'),()=>{if(confirm(tr('गिनती मिटाएँ?','Clear your count?'))){count=0;update()}});node('p',tr('गिनती इसी ब्राउज़र में सुरक्षित रहती है।','Your count is saved in this browser.'))}
const quiz=[
['गीता में अर्जुन के सारथी कौन हैं?','Who drives Arjuna’s chariot in the Gita?','श्रीकृष्ण|भीम|अर्जुन','Krishna|Bhima|Arjuna'],
['हनुमान चालीसा की रचना किसने की?','Who composed the Hanuman Chalisa?','तुलसीदास|कालिदास|कबीर','Tulsidas|Kalidasa|Kabir'],
['रामायण के आदि कवि कौन हैं?','Who is the traditional author of the Ramayana?','वाल्मीकि|वेदव्यास|सूरदास','Valmiki|Vyasa|Surdas'],
['भगवद्गीता किस महाकाव्य का भाग है?','Which epic contains the Bhagavad Gita?','महाभारत|रामायण|रघुवंश','Mahabharata|Ramayana|Raghuvamsha'],
['वसुधैव कुटुम्बकम् का भाव क्या है?','What does Vasudhaiva Kutumbakam mean?','विश्व एक परिवार है|समय अमूल्य है|सत्य की जीत होती है','The world is one family|Time is precious|Truth prevails']]
$('quiz').onclick=()=>{let i=0,score=0;function ask(){
show(tr('धर्म प्रश्नोत्तरी','Daily quiz')+' · '+(i+1)+'/3');let [h,e,a,b]=quiz[(day+i)%quiz.length],answers=tr(a,b).split('|')
node('p',tr(h,e));let group=node('div','');for(let j=0;j<3;j++){let k=(i+j+day)%3;btn(answers[k],()=>{group.replaceChildren();score+=Number(k===0);node('p',(k===0?tr('सही! ','Correct! '):tr('सही उत्तर · ','Answer · '))+answers[0]);node('p',tr('अंक','Score')+' '+score+'/3');if(++i<3)btn(tr('अगला प्रश्न','Next'),ask);else {btn(tr('दोबारा खेलें','Play again'),$('quiz').onclick);window.quizEnd?.(score)}},group)}
}ask()}
const faq=[
['गौ|गाय|cow|gau','गौ सेवा कैसे करें?','How can I help cows?','स्वच्छ पानी और उचित चारा दें। घायल गाय दिखे तो पशु चिकित्सक से संपर्क करें।','Provide clean water and suitable fodder. Contact a veterinarian for an injured cow.'],
['कर्म|karma|duty','कर्मयोग क्या है?','What is Karma Yoga?','गीता 2.47 के अनुसार फल की आसक्ति छोड़कर अपना कर्तव्य निभाना कर्मयोग की एक प्रमुख सीख है।','The Gita 2.47 teaches us to do our duty without attachment to its rewards.'],
['गीता|gita|geeta','गीता किसका संवाद है?','Who speaks in the Gita?','भगवद्गीता महाभारत में श्रीकृष्ण और अर्जुन का संवाद है।','The Bhagavad Gita is a dialogue between Krishna and Arjuna in the Mahabharata.'],
['हनुमान|hanuman|chalisa|चालीसा','हनुमान चालीसा क्या है?','What is Hanuman Chalisa?','गोस्वामी तुलसीदास की चालीस चौपाइयों वाली स्तुति, जिसमें हनुमान जी की भक्ति, बल और विनय का वर्णन है।','A hymn by Tulsidas with forty verses celebrating Hanuman’s devotion, strength and humility.'],
['त्रिशूल|शिव|trishul|shiva','त्रिशूल का अर्थ क्या है?','What does the trident signify?','एक प्रचलित व्याख्या में शिव का त्रिशूल सृष्टि, स्थिति और संहार का प्रतीक है।','In one tradition Shiva’s trident symbolises creation, preservation and dissolution.'],
['सनातन|sanatan','सनातन का क्या अर्थ है?','What does Sanatan mean?','सनातन का अर्थ है शाश्वत। सनातन धर्म में अनेक दर्शन और उपासना परंपराएँ हैं।','Sanatan means enduring or eternal. Sanatan Dharma includes many philosophical and devotional traditions.'],
['रामायण|ramayan','रामायण से क्या सीखें?','What can we learn from the Ramayana?','रामायण के प्रसंग कर्तव्य, करुणा, मित्रता और कठिन निर्णयों पर विचार करने की प्रेरणा देते हैं।','The epic invites reflection on duty, compassion, friendship and difficult choices.'],
['संस्थापक|founder','संस्थापक कौन हैं?','Who are the founders?','लवकुश साहू एवं मुकेश राणा','Lavkush Sahu and Mukesh Rana'],
['priya|प्रिया','प्रिया सिंह का पद क्या है?','What is Priya Singh’s role?','कार्यकर्ता','Volunteer'],
['office|पता|address|contact|मदद|फोन|संपर्क|help|join|जुड़','संस्था से कैसे जुड़ें?','How can I reach the foundation?','उतरौला, बलरामपुर, उत्तर प्रदेश। कार्यालय से WhatsApp पर बात करें · 8882363779','Utraula, Balrampur, Uttar Pradesh. WhatsApp the office at 8882363779.']]

function library(){show(tr('धार्मिक पुस्तकालय','Reading room'));for(const [title,body] of [['हनुमान चालीसा',chalisa],['बजरंग बाण',baan],['शिव ताण्डव स्तोत्रम्',tandav],['मंत्र संग्रह',mantra],...verses.map(v=>['गीता '+v[0],v[1]+'\n'+tr(v[2],v[3])])]){let d=node('details','');node('summary',title,d);node('p',body,d)}}
$('library').onclick=library

let state
const api=window.TSM.url.trim().replace(/\/$/,'')
const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(api)&&window.TSM.key.startsWith('sb_publishable_')
$('onlineDesk').hidden=!configured
$('directDesk').hidden=configured
function membershipContact(){
  const msg=tr('नमस्ते, मुझे फाउंडेशन की निःशुल्क सदस्यता के बारे में जानकारी चाहिए।','Hello, I would like to learn about free membership with the foundation.')
  $('contactMember').href='https://wa.me/918882363779?text='+encodeURIComponent(msg)
}
membershipContact()
$('lang').addEventListener('click',membershipContact)
async function loadPosts(){
  state={posts:[]}
  if(configured)try{
    const response=await fetch(api+'/rest/v1/tsm_posts?select=*&order=id.desc&limit=80',{headers:{apikey:window.TSM.key},cache:'no-store'})
    if(!response.ok)throw Error('Unavailable')
    state.posts=await response.json()
  }catch{state=null}
  window.displayBoard?.()
}
loadPosts()
