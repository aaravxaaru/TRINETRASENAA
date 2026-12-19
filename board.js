let section='all'
function board(){
$('tabs').replaceChildren()
for(let [v,h,e] of [['all','सभी','All'],['work','हमारे कार्य','Our work'],['event','आगामी कार्यक्रम','Upcoming events'],['notice','सूचना पट्ट','Notice board']]){let button=btn(tr(h,e),()=>{section=v;board()},$('tabs'));button.classList.toggle('alt',section!==v)}
const box=$('posts');box.replaceChildren()
if(!state){node('p',tr('समाचार लोड नहीं हुए।','Updates unavailable.'),box);btn(tr('फिर कोशिश करें','Retry'),loadPosts,box);return}
const nowDate=new Date(Date.now()+19800000).toISOString().slice(0,10)
const records=state.posts.map(p=>{let m=p.title.match(/^\[(work|notice|event)(?: (\d{4}-\d{2}-\d{2}))?\] /);return {...p,kind:m?.[1]||'work',date:m?.[2],name:p.title.slice(m?.[0].length||0)}}).filter(p=>section==='all'||(p.kind===section&&(section!=='event'||p.date>=nowDate)))
if(section==='event')records.sort((a,b)=>a.date.localeCompare(b.date))
if(!records.length)node('p',tr('इस भाग में अभी कोई नई जानकारी नहीं है।','No updates here yet.'),box)
for(const p of records){let a=node('article','',box);node('small',({work:tr('सेवा','Work'),notice:tr('सूचना','Notice'),event:tr('कार्यक्रम','Event')})[p.kind]+' · '+(p.date||new Date(Number(p.id.slice(0,13))).toLocaleDateString(root.lang+'-IN')),a);node('h3',p.name,a);node('p',p.body,a);let g=node('div','',a);g.className='photos';for(let src of p.photos){if(!src.startsWith('data:image/jpeg;base64,'))continue;let i=node('img','',g);i.alt=p.name;i.loading='lazy';i.src=src}}
}
window.displayBoard=board
