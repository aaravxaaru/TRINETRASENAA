// Approximate geocentric lunar angles for the current instant, not sunrise rules.
// Periodic longitude series following Meeus, Astronomical Algorithms, ch. 47.
function tsmSky(ms){
 const T=(ms/86400000-10957.5+69.2/86400)/36525
 const sin=x=>Math.sin(x*Math.PI/180),wrap=x=>((x%360)+360)%360
 const L=218.3164477+481267.88123421*T-.0015786*T*T
 const D=297.8501921+445267.1114034*T-.0018819*T*T
 const M=357.5291092+35999.0502909*T-.0001536*T*T
 const P=134.9633964+477198.8675055*T+.0087414*T*T
 const F=93.272095+483202.0175233*T-.0036539*T*T
 const E=1-.002516*T-.0000074*T*T
 const terms=[
 [0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],
 [0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],
 [2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],
 [0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],
 [4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],
 [2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],
 [2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],
 [2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],
 [0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],
 [2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],
 [2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],
 [2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],
 [4,-1,0,0,520],[1,0,-2,0,-487],[2,1,0,-2,-399],[0,0,2,-2,-381],
 [1,1,1,0,351],[3,0,-2,0,-340],[4,0,-3,0,330],[2,-1,2,0,327],
 [0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]]
 let corr=3958*sin(119.75+131.849*T)+1962*sin(L-F)+318*sin(53.09+479264.29*T)
 for(const [d,m,p,f,a] of terms)corr+=a*E**Math.abs(m)*sin(d*D+m*M+p*P+f*F)
 const moon=L+corr/1e6
 const sun=280.46646+36000.76983*T+.0003032*T*T+(1.914602-.004817*T)*sin(M)+(.019993-.000101*T)*sin(2*M)+.000289*sin(3*M)-.00569
 const lahiri=23.85709+1.39689*T+.00031*T*T
 return [Math.floor(wrap(moon-sun)/12),Math.floor(wrap(moon-lahiri)*27/360)]
}
;(()=>{
 const tithi=['प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी पूर्णिमा','Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi Purnima']
 const stars=['अश्विनी|भरणी|कृत्तिका|रोहिणी|मृगशिरा|आर्द्रा|पुनर्वसु|पुष्य|आश्लेषा|मघा|पूर्वा फाल्गुनी|उत्तरा फाल्गुनी|हस्त|चित्रा|स्वाती|विशाखा|अनुराधा|ज्येष्ठा|मूल|पूर्वाषाढ़ा|उत्तराषाढ़ा|श्रवण|धनिष्ठा|शतभिषा|पूर्व भाद्रपद|उत्तर भाद्रपद|रेवती','Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishta|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati']
 const dates=[
 ['01-18','पौष पुत्रदा एकादशी','Pausha Putrada Ekadashi'],['02-02','षट्तिला एकादशी','Shattila Ekadashi'],['02-17','जया एकादशी','Jaya Ekadashi'],['03-04','विजया एकादशी','Vijaya Ekadashi'],['03-18','आमलकी एकादशी','Amalaki Ekadashi'],['03-21','होलिका दहन','Holika Dahan'],['04-02','पापमोचनी एकादशी','Papamochani Ekadashi'],['04-07','चैत्र नवरात्रि प्रारंभ','Chaitra Navratri begins'],['04-17','कामदा एकादशी','Kamada Ekadashi'],['05-02','वरुथिनी एकादशी','Varuthini Ekadashi'],['05-16','मोहिनी एकादशी','Mohini Ekadashi'],['06-01','अपरा एकादशी','Apara Ekadashi'],['06-04','वट सावित्री व्रत','Vat Savitri Vrat'],['06-14','निर्जला एकादशी','Nirjala Ekadashi'],['06-30','योगिनी एकादशी','Yogini Ekadashi'],['07-14','देवशयनी एकादशी','Devshayani Ekadashi'],['07-29','कामिका एकादशी','Kamika Ekadashi'],['08-06','नाग पंचमी','Nag Panchami'],['08-12','श्रावण पुत्रदा एकादशी','Shravana Putrada Ekadashi'],['08-28','अजा एकादशी','Aja Ekadashi'],['09-11','पार्श्व एकादशी','Parsva Ekadashi'],['09-26','इन्दिरा एकादशी','Indira Ekadashi'],['09-30','शारदीय नवरात्रि प्रारंभ','Navratri begins'],['10-07','दुर्गा अष्टमी','Durga Ashtami'],['10-11','पापांकुशा एकादशी','Papankusha Ekadashi'],['10-18','करवा चौथ','Karwa Chauth'],['10-25','रमा एकादशी','Rama Ekadashi'],['10-27','धनतेरस','Dhanteras'],['10-30','गोवर्धन पूजा','Govardhan Puja'],['10-31','भाई दूज','Bhai Dooj'],['11-10','देवउठनी एकादशी','Devutthana Ekadashi'],['11-11','तुलसी विवाह','Tulsi Vivah'],['11-24','उत्पन्ना एकादशी','Utpanna Ekadashi'],['12-09','मोक्षदा एकादशी','Mokshada Ekadashi']
 ]
 const events=[...days,...dates.map(([d,h,e])=>['2027-'+d,h,e])].sort((a,b)=>a[0].localeCompare(b[0]))
 $('panchang').onclick=()=>{
   show(tr('डिजिटल पंचांग','Digital Panchang'))
   const live=node('div',''),list=node('div','')
   const lang=root.lang==='hi'?0:1
   function draw(){
    const ms=Date.now(),today=new Date(ms+19800000).toISOString().slice(0,10)
    const [t,n]=tsmSky(ms)
    live.replaceChildren();list.replaceChildren()
    const format=(d,opts)=>new Date(d).toLocaleString(root.lang+'-IN',{timeZone:'Asia/Kolkata',...opts})
    node('p',format(ms,{dateStyle:'full',timeStyle:'short'})+' IST',live)
    const name=t===29?tr('अमावस्या','Amavasya'):tithi[lang].split(' ')[t%15]
    node('strong',tr('तिथि · ','Tithi · ')+(t<15?tr('शुक्ल पक्ष','Shukla Paksha'):tr('कृष्ण पक्ष','Krishna Paksha'))+' · '+name,live)
    node('p',tr('नक्षत्र · ','Nakshatra · ')+stars[lang].split('|')[n],live)
    node('small',tr('वर्तमान समय का अनुमान। व्रत और मुहूर्त के लिए स्थानीय पंचांग मिलाएँ।','Estimated for this moment. Check a local calendar for fasting and ritual timings.'),live)
    node('h3',tr('व्रत एवं त्योहार','Fasts & festivals'),list)
    const next=events.filter(x=>x[0]>=today).slice(0,6)
    for(const [date,h,e] of next)node('p',(date===today?tr('आज','Today'):format(date+'T12:00:00+05:30',{dateStyle:'medium'}))+' · '+tr(h,e),list)
    node('small',tr('नई दिल्ली की चुनिंदा तिथियाँ · दिसंबर 2027 तक','Selected New Delhi dates through December 2027'),list)
   }
   draw()
   const link=node('a',tr('दृक पंचांग पर विवरण देखें ↗','View Drik Panchang ↗'))
   link.href='https://www.drikpanchang.com/panchang/day-panchang.html';link.className='text';link.target='_blank';link.rel='noopener'
   const timer=setInterval(()=>{if(!live.isConnected)clearInterval(timer);else draw()},60000)
   dialog.addEventListener('close',()=>clearInterval(timer),{once:true})
 }
})()
