'use strict';
/* ====== ثوابت ====== */
const TOP={ot:['📜','العهد القديم'],nt:['✝️','العهد الجديد'],bible:['📖','الكتاب المقدس: أسفار وترتيب'],doc:['🕊️','العقيدة والبدع والملائكة'],lit:['⛪','الطقس والقداس والأجبية'],sac:['🕯️','الأسرار والرتب الكنسية'],cal:['📅','الأعياد والأصوام والتقويم'],hist:['🏛️','تاريخ الكنيسة والباباوات'],saints:['🌿','القديسون والرهبنة'],copt:['🔤','اللغة والألحان القبطية'],ch:['🏫','الكنيسة والخدمة']};
const TYPES={num:'أرقام وأعداد',date:'تواريخ',order:'ترتيب (يسبق/يلي)',odd:'لا يتفق / ما عدا',verse:'آيات وأكمل',who:'أسماء وألقاب',where:'أماكن',def:'معاني ومصطلحات',story:'أمثال ومعجزات'};
const SRC={exam:'نموذج امتحان',bonus:'أسئلة إضافية',bank:'بنك الدليل',review:'مراجعة',sheet:'ورقات الاجتماع'};
const DF={1:'سهل',2:'متوسط',3:'صعب'};
const REF2TOP={bible:'bible',ot:'ot',nt:'nt',doc:'doc',sac:'sac',lit:'lit',cal:'cal',hist:'hist',saints:'saints',copt:'copt',ch:'ch'};
const INT=[0,0,1,3,7,14];
const MOCK={ot:6,nt:10,bible:3,doc:3,lit:4,sac:3,cal:3,hist:4,saints:3,copt:1};
const NAV=[['home','🏠','الرئيسية'],['study','📖','مذاكرة'],['quiz','🎯','اختبار'],['wrong','🔁','أخطائي'],['ref','📚','المرجع']];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const num=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const norm=s=>String(s).toLowerCase().replace(/<[^>]+>/g,'').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const L4=['أ','ب','ج','د'];
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}

/* ====== حفظ التقدم ====== */
const KEY='svc_guide_v1';let mem=null;
function loadS(){let d={};try{d=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){d=mem||{}}
 return Object.assign({p:{},fav:[],known:[],notes:{},hist:[],set:{theme:'auto',font:1,shuf:true},plan:{},day:{},streak:{d:'',n:0}},d)}
let S=loadS();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){mem=S}}
function applySet(){const r=document.documentElement;if(S.set.theme==='auto')r.removeAttribute('data-theme');else r.dataset.theme=S.set.theme;r.style.setProperty('--fs',[14.5,16,18][S.set.font]+'px')}

/* ====== بيانات ====== */
let QS=[],REF=[],byId={};
const inBook=id=>{const p=S.p[id];return !!(p&&p.w>0&&p.b<4)};
const isDue=id=>inBook(id)&&S.p[id].due<=Date.now();
function rec(id,ok){
 const p=S.p[id]||(S.p[id]={s:0,c:0,w:0,b:0,due:0,l:0,ok:null,lw:0});
 p.s++;p.l=Date.now();p.ok=ok;
 if(ok){p.c++;p.b=Math.min(5,(p.b||0)+1);p.due=Date.now()+INT[p.b]*864e5}else{p.w++;p.b=1;p.due=Date.now();p.lw=Date.now()}
 const t=today();S.day[t]=(S.day[t]||0)+1;
 if(S.streak.d!==t){const y=new Date(Date.now()-864e5);const ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');S.streak.n=S.streak.d===ys?S.streak.n+1:1;S.streak.d=t}
 save();
}
function counts(){let seen=0,c=0,w=0,book=0,due=0;
 QS.forEach(q=>{const p=S.p[q.id];if(p){seen++;c+=p.c;w+=p.w;if(inBook(q.id)){book++;if(isDue(q.id))due++}}});
 return {seen,c,w,book,due,acc:c+w?Math.round(c/(c+w)*100):0}}
function match(q,f){
 if(f.t.size&&!f.t.has(q.t))return false;
 if(f.d.size&&!f.d.has(q.d))return false;
 if(f.ty.size&&!q.ty.some(x=>f.ty.has(x)))return false;
 if(f.s.size&&!f.s.has(q.s))return false;
 const p=S.p[q.id];
 switch(f.st){case 'new':if(p)return false;break;case 'seen':if(!p)return false;break;case 'wrong':if(!inBook(q.id))return false;break;case 'due':if(!isDue(q.id))return false;break;case 'fav':if(!S.fav.includes(q.id))return false;break;case 'rv':if(!q.rv)return false;break;case 'known':if(!S.known.includes(q.id))return false;break;case 'unknown':if(S.known.includes(q.id))return false;break}
 if(f.q){const n=norm(f.q);const h=norm(q.q+' '+q.o.join(' ')+' '+q.e+' '+(q.x||'')+' '+(q.n||''));if(!n.split(/\s+/).every(w=>h.includes(w)))return false}
 return true}
const F0=()=>({q:'',t:new Set(),d:new Set(),ty:new Set(),s:new Set(),st:'all'});

/* ====== واجهة عامة ====== */
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),1800)}
function modal(html,cls){const m=$('#modal');m.innerHTML='<div class="modal" data-act="mclose"><div class="'+(cls||'')+'" data-stop="1">'+html+'</div></div>'}
function closeModal(){$('#modal').innerHTML=''}
function confirmBox(msg,cb,label){window._cb=cb;modal('<p style="font-weight:700">'+esc(msg)+'</p><div class="row"><button class="btn red" data-act="cok">'+(label||'تأكيد')+'</button><button class="btn g" data-act="mclose2">إلغاء</button></div>')}
function chips(map,sel,act,extra){return '<div class="chips">'+Object.entries(map).map(([k,v])=>'<button class="chip'+(sel.has?(sel.has(isNaN(k)?k:(+k))?' on':''):(sel===k?' on':''))+'" data-act="'+act+'" data-k="'+k+'"'+(extra||'')+'>'+(Array.isArray(v)?v.join(' '):v)+'</button>').join('')+'</div>'}
function dots(b){return '<span class="dots">'+[1,2,3,4].map(i=>'<i class="'+(b>=i?'on':'')+'"></i>').join('')+'</span>'}
function opOrder(q){const ix=q.o.map((_,i)=>i);let o=S.set.shuf?shuffle(ix):ix;const pin=o.filter(i=>/(كل|جميع|لا شيء من)\s*(ما\s*)?(سبق|ذلك)/.test(q.o[i]));return o.filter(i=>!pin.includes(i)).concat(pin)}
function badges(q){return '<span class="badge">'+TOP[q.t].join(' ')+'</span> <span class="badge d'+q.d+'">'+DF[q.d]+'</span> '+q.ty.filter(t=>t!=='gen').map(t=>'<span class="badge">'+TYPES[t]+'</span>').join(' ')+(q.rv?' <span class="badge rv">⚠ راجع الإجابة</span>':'')+' <span class="sub">'+SRC[q.s]+'</span>'}
function expHTML(q,ok){
 let h='<div class="exp"><div class="hd '+(ok===null?'ok':ok?'ok':'no')+'">'+(ok===null?'الإجابة':ok?'✔ إجابة صحيحة':'✖ الإجابة الصحيحة: '+L4[q.a]+'- '+esc(q.o[q.a]))+'</div><div class="bd">';
 if(ok===null)h+='<p><b>'+esc(q.o[q.a])+'</b></p>';
 if(q.e)h+='<p>'+q.e+'</p>';
 if(q.x)h+='<p>💡 '+q.x+'</p>';
 if(q.sim)h+='<p>🎯 '+q.sim+'</p>';
 if(q.n)h+='<div class="warn">ملاحظة: '+esc(q.n)+'</div>';
 else if(q.rv)h+='<div class="warn">⚠ هذه الإجابة محتاجة مراجعة من مصدر كنسي.</div>';
 h+='<div class="row" style="margin-top:8px"><a class="btn g sm" style="text-decoration:none" href="#ref-'+refOf(q.t)+'">📚 المرجع</a></div></div></div>';return h}
function refOf(t){return t}
function favBtn(id){return '<button class="fav'+(S.fav.includes(id)?' on':'')+'" data-act="fav" data-id="'+id+'" aria-label="مفضلة">'+(S.fav.includes(id)?'★':'☆')+'</button>'}
function noteBox(id){return '<details class="note-box"><summary>📝 ملاحظتي'+(S.notes[id]?' ●':'')+'</summary><textarea data-note="'+id+'" placeholder="اكتب ملاحظتك هنا...">'+esc(S.notes[id]||'')+'</textarea></details>'}

/* ====== الرئيسية ====== */
function vHome(){
 const c=counts(),tot=QS.length;
 const days=S.plan.date?Math.ceil((new Date(S.plan.date)-new Date(today()))/864e5):null;
 let h='<div class="card"><div class="row"><div class="ring" style="--p:'+Math.round(c.seen/tot*100)+'"><div>'+num(Math.round(c.seen/tot*100))+'٪</div></div><div class="grow"><h2 style="margin-bottom:2px">أهلاً بيك 👋</h2><div class="sub">جاوبت على '+num(c.seen)+' من '+num(tot)+' سؤال · نسبة الصح '+num(c.acc)+'٪ · 🔥 '+num(S.streak.n)+' يوم متتالي</div></div></div>';
 if(days!==null)h+='<div class="sub" style="margin-top:8px">⏳ '+(days>0?'فاضل '+num(days)+' يوم على الامتحان':days===0?'الامتحان النهارده، بالتوفيق!':'ميعاد الامتحان عدّى')+' — <a href="#more">خطة المذاكرة</a></div>';
 h+='</div>';
 if(c.due)h+='<div class="card" style="border-color:var(--gold)"><div class="row"><div class="grow"><b>🔁 عندك '+num(c.due)+' سؤال مستحق للمراجعة</b><div class="sub">المراجعة المتباعدة بتثبّت المعلومة، ابدأ بيهم الأول.</div></div><button class="btn gold" data-act="q-due">ابدأ</button></div></div>';
 h+='<div class="sec">⚡ ابدأ بسرعة</div><div class="grid">'
 +tile('q-quick','🎲','اختبار سريع','10 أسئلة ذكية (مستحق ← جديد)')
 +tile('q-mock','📝','امتحان تجريبي','40 سؤال بمؤقت وبدون شرح')
 +tile('q-hard','🔥','الأسئلة الصعبة','20 سؤال صعب')
 +tile('q-new','🆕','أسئلة جديدة','20 سؤال لسه ماجاوبتهاش')
 +tile('q-wrongall','🔁','كل أخطائي',num(c.book)+' سؤال في الدفتر')
 +tile('q-fav','⭐','المفضلة',num(S.fav.length)+' سؤال')
 +'</div>';
 h+='<div class="sec">🎯 اختار نوع الأسئلة</div><div class="chips">'+Object.entries(TYPES).map(([k,v])=>'<button class="chip" data-act="q-type" data-k="'+k+'">'+v+' <span class="sub">('+num(QS.filter(q=>q.ty.includes(k)).length)+')</span></button>').join('')+'</div>';
 h+='<div class="sec">🗂️ المواضيع</div>';
 Object.entries(TOP).forEach(([k,[ic,nm]])=>{
  const l=QS.filter(q=>q.t===k);let seen=0,cc=0,ww=0;l.forEach(q=>{const p=S.p[q.id];if(p){seen++;cc+=p.c;ww+=p.w}});
  const acc=cc+ww?Math.round(cc/(cc+ww)*100):null;
  h+='<div class="card" style="padding:12px"><div class="row"><b class="grow">'+ic+' '+nm+'</b><span class="sub">'+num(l.length)+' سؤال'+(acc!==null?' · صح '+num(acc)+'٪':'')+'</span></div><div class="bar" style="margin:6px 0 8px"><i style="width:'+Math.round(seen/l.length*100)+'%"></i></div><div class="row"><button class="btn sm g" data-act="st-topic" data-k="'+k+'">📖 مذاكرة</button><button class="btn sm" data-act="qb-topic" data-k="'+k+'">🎯 اختبار</button><a class="btn sm g" style="text-decoration:none" href="#ref-'+k+'">📚 مرجع</a></div></div>'});
 const weak=Object.keys(TOP).map(k=>{let c1=0,w1=0;QS.filter(q=>q.t===k).forEach(q=>{const p=S.p[q.id];if(p){c1+=p.c;w1+=p.w}});return [k,c1+w1,c1+w1?c1/(c1+w1):1]}).filter(x=>x[1]>=5).sort((a,b)=>a[2]-b[2]).slice(0,3);
 if(weak.length)h+='<div class="card"><h3>🩺 أضعف مواضيعك</h3>'+weak.map(x=>'<div class="row" style="margin:6px 0"><span class="grow">'+TOP[x[0]].join(' ')+' — '+num(Math.round(x[2]*100))+'٪</span><button class="btn sm" data-act="qb-topic" data-k="'+x[0]+'">ركّز عليه</button></div>').join('')+'</div>';
 return h}
function tile(a,ic,t,s){return '<button class="tile" data-act="'+a+'"><span class="big">'+ic+'</span><b>'+t+'</b><span>'+s+'</span></button>'}

/* ====== المذاكرة ====== */
let SF=F0(),SV={hide:false,mode:'list',shown:25,ci:0,flip:false,sort:'orig'};
function filterBar(f,act,opts){
 opts=opts||{};
 let h='<div class="card" style="padding:12px">';
 if(!opts.noSearch)h+='<input id="fq" data-in="'+act+'" value="'+esc(f.q)+'" placeholder="🔍 ابحث في الأسئلة والشرح..." style="width:100%;margin-bottom:8px">';
 h+='<div class="sub">الموضوع</div>'+chipsMulti(Object.fromEntries(Object.entries(TOP).map(([k,v])=>[k,v.join(' ')])),f.t,act+'t');
 h+='<div class="sub" style="margin-top:6px">المستوى</div>'+chipsMulti(DF,f.d,act+'d',true);
 h+='<div class="sub" style="margin-top:6px">نوع السؤال</div>'+chipsMulti(TYPES,f.ty,act+'y');
 h+='<div class="sub" style="margin-top:6px">المصدر</div>'+chipsMulti(SRC,f.s,act+'s');
 h+='<div class="sub" style="margin-top:6px">الحالة</div>'+chipsOne({all:'الكل','new':'🆕 لم أحلها',seen:'محلولة',wrong:'🔁 دفتر الأخطاء',due:'⏰ مستحقة',fav:'⭐ مفضلة',rv:'⚠ راجع الإجابة',known:'✅ عارفها',unknown:'مش عارفها'},f.st,act+'st');
 return h+'</div>'}
function chipsMulti(map,set,act,numeric){return '<div class="chips">'+Object.entries(map).map(([k,v])=>{const key=numeric?+k:k;return '<button class="chip'+(set.has(key)?' on':'')+'" data-act="'+act+'" data-k="'+k+'">'+v+'</button>'}).join('')+'</div>'}
function chipsOne(map,cur,act){return '<div class="chips">'+Object.entries(map).map(([k,v])=>'<button class="chip'+(cur===k?' on':'')+'" data-act="'+act+'" data-k="'+k+'">'+v+'</button>').join('')+'</div>'}
function studyList(){let l=QS.filter(q=>match(q,SF));if(SV.sort==='rand')l=shuffle(l);return l}
function qCard(q,opt){
 opt=opt||{};const show=!SV.hide||opt.forceShow;
 let h='<div class="card" data-q="'+q.id+'"><div class="row"><div class="grow">'+badges(q)+'</div>'+favBtn(q.id)+'</div><div class="q">'+esc(q.q)+'</div>';
 if(q.img==='saint')h+='<img src="saint.jpg" alt="" style="max-width:220px;width:100%;border-radius:12px">';
 q.o.forEach((o,i)=>{h+='<div class="opt'+(show&&i===q.a?' ok':'')+'"><span class="l">'+L4[i]+'</span><span>'+esc(o)+'</span></div>'});
 if(show)h+=expHTML(q,null);else h+='<button class="btn sm" data-act="reveal" data-id="'+q.id+'">أظهر الإجابة</button>';
 return h+noteBox(q.id)+'</div>'}
function vStudy(){
 let h='<div class="row" style="margin-bottom:8px"><div class="chips grow">'+[['list','📋 قائمة'],['cards','🃏 بطاقات حفظ']].map(([k,v])=>'<button class="chip'+(SV.mode===k?' on':'')+'" data-act="smode" data-k="'+k+'">'+v+'</button>').join('')+'</div>'
 +'<button class="chip'+(SV.hide?' on':'')+'" data-act="shide">🙈 إخفاء الإجابات</button><button class="chip'+(SV.sort==='rand'?' on':'')+'" data-act="ssort">🔀 عشوائي</button></div>';
 h+=filterBar(SF,'sf');
 h+='<div id="sl">'+studyBody()+'</div>';return h}
function studyBody(){
 const l=studyList();let h='<div class="sub" style="margin:4px 2px 8px"><b>'+num(l.length)+'</b> سؤال'+' <button class="btn sm g" data-act="sreset">مسح الفلاتر</button> <button class="btn sm" data-act="sstart" '+(l.length?'':'disabled')+'>🎯 اختبرني فيهم</button></div>';
 if(!l.length)return h+'<div class="empty">مفيش أسئلة بالفلاتر دي.</div>';
 if(SV.mode==='cards'){
  if(SV.ci>=l.length)SV.ci=0;const q=l[SV.ci];
  h+='<div class="card fc" data-act="flip"><div>'+badges(q)+'</div><div class="q">'+esc(q.q)+'</div>'
  +(SV.flip?'<div class="ans">'+esc(q.o[q.a])+'<div class="sub" style="font-weight:400;margin-top:6px">'+(q.e||'')+'</div></div>':'<div class="sub">اضغط لإظهار الإجابة</div>')+'</div>'
  +'<div class="row"><button class="btn g" data-act="cprev">→ السابق</button><span class="grow" style="text-align:center">'+num(SV.ci+1)+' / '+num(l.length)+'</span><button class="btn g" data-act="cnext">التالي ←</button></div>'
  +(SV.flip?'<div class="row" style="margin-top:10px"><button class="btn" style="background:var(--ok)" data-act="cknow" data-id="'+q.id+'">✅ عرفتها</button><button class="btn red" data-act="cdont" data-id="'+q.id+'">❌ مش عارفها</button>'+favBtn(q.id)+'</div>':'');
  return h}
 l.slice(0,SV.shown).forEach(q=>h+=qCard(q));
 if(l.length>SV.shown)h+='<button class="btn g" style="width:100%" data-act="smore">عرض المزيد ('+num(l.length-SV.shown)+' متبقي)</button>';
 return h}

/* ====== الاختبار ====== */
let QB={f:F0(),n:20,order:'rand',mode:'instant',timer:0,smart:true};
let Q=null,tick=null;
function vQuiz(){if(Q)return Q.done?vResult():vRun();
 const l=QS.filter(q=>match(q,QB.f));
 let h='<div class="card"><h2>🎯 ابني اختبارك</h2><div class="sub">اختار الفلاتر اللي تناسبك، وعدد الأسئلة، ونمط الاختبار.</div></div>';
 h+=filterBar(QB.f,'qf',{noSearch:false});
 h+='<div class="card"><h3>الإعدادات</h3><div class="sub">عدد الأسئلة</div>'+chipsOne({10:'١٠',20:'٢٠',40:'٤٠',0:'الكل'},String(QB.n),'qn')
 +'<div class="sub" style="margin-top:8px">الترتيب</div>'+chipsOne({rand:'🔀 عشوائي',seq:'🔢 بالترتيب',smart:'🧠 ذكي (المستحق ثم الجديد)'},QB.order,'qo')
 +'<div class="sub" style="margin-top:8px">نمط الاختبار</div>'+chipsOne({instant:'💡 شرح فوري بعد كل سؤال',exam:'📝 امتحان (النتيجة في الآخر)'},QB.mode,'qm')
 +'<div class="sub" style="margin-top:8px">مؤقت</div>'+chipsOne({0:'بدون',10:'١٠ د',20:'٢٠ د',40:'٤٠ د',60:'٦٠ د'},String(QB.timer),'qt')+'</div>';
 h+='<div class="card"><div class="row"><div class="grow"><b>'+num(l.length)+'</b> سؤال مطابق للفلاتر'+(QB.n&&l.length>QB.n?' (هيتاخد '+num(QB.n)+')':'')+'</div><button class="btn" data-act="qgo" '+(l.length?'':'disabled')+'>ابدأ الاختبار ←</button></div></div>';
 return h}
function smartPick(l,n){const due=shuffle(l.filter(q=>isDue(q.id))),nw=shuffle(l.filter(q=>!S.p[q.id])),rest=shuffle(l.filter(q=>S.p[q.id]&&!isDue(q.id)));return due.concat(nw,rest).slice(0,n||l.length)}
function startQuiz(list,o){
 o=o||{};if(!list.length){toast('مفيش أسئلة مطابقة');return}
 Q={items:list.map(q=>({q,ord:opOrder(q),ans:null,flag:false})),i:0,mode:o.mode||'instant',start:Date.now(),limit:(o.timer||0)*60000,label:o.label||'اختبار',done:false,nav:false};
 clearInterval(tick);if(Q.limit)tick=setInterval(tickFn,1000);
 location.hash!=='#quiz'?location.hash='#quiz':render()}
function tickFn(){if(!Q||Q.done){clearInterval(tick);return}const left=Q.limit-(Date.now()-Q.start);const el=$('#tm');if(left<=0){finish();return}if(el){const m=Math.floor(left/60000),s=Math.floor(left/1000)%60;el.textContent='⏱ '+num(m)+':'+num(String(s).padStart(2,'0'));el.classList.toggle('low',left<60000)}}
function vRun(){
 const it=Q.items[Q.i],q=it.q,n=Q.items.length,ans=Q.items.filter(x=>x.ans!==null).length;
 const locked=Q.mode==='instant'&&it.ans!==null;
 let h='<div class="row" style="margin-bottom:8px"><button class="btn g sm" data-act="qexit">✖ خروج</button><b class="grow" style="text-align:center">'+Q.label+' · '+num(Q.i+1)+'/'+num(n)+'</b>'+(Q.limit?'<span class="tm" id="tm"></span>':'')+'<button class="btn g sm" data-act="qnav">🗂️</button></div>'
 +'<div class="bar" style="margin-bottom:10px"><i style="width:'+Math.round(ans/n*100)+'%"></i></div>';
 if(Q.nav)h+='<div class="card" style="padding:10px"><div class="nv">'+Q.items.map((x,i)=>{let c='';if(i===Q.i)c+=' cur';if(x.ans!==null){if(Q.mode==='instant')c+=x.ans===x.q.a?' ok':' no';else c+=' ans'}if(x.flag)c+=' fl';return '<button class="'+c+'" data-act="qjump" data-k="'+i+'">'+num(i+1)+'</button>'}).join('')+'</div></div>';
 h+='<div class="card"><div class="row"><div class="grow">'+badges(q)+'</div>'+(Q.mode==='exam'?'<button class="fav'+(it.flag?' on':'')+'" data-act="qflag" title="علّم للمراجعة">🚩</button>':'')+favBtn(q.id)+'</div><div class="q">'+esc(q.q)+'</div>';
 if(q.img==='saint')h+='<img src="saint.jpg" alt="" style="max-width:220px;width:100%;border-radius:12px">';
 it.ord.forEach((oi,k)=>{let c='opt';
  if(Q.mode==='instant'&&it.ans!==null){if(oi===q.a)c+=' ok';else if(oi===it.ans)c+=' no';else c+=' dim'}
  else if(it.ans===oi)c+=' sel';
  h+='<button class="'+c+'" '+(locked?'disabled':'')+' data-act="qpick" data-k="'+oi+'"><span class="l">'+L4[k]+'</span><span>'+esc(q.o[oi])+'</span></button>'});
 if(locked)h+=expHTML(q,it.ans===q.a);
 h+='<div class="row" style="margin-top:14px"><button class="btn g" data-act="qprev" '+(Q.i?'':'disabled')+'>→ السابق</button><span class="grow"></span>'
 +(Q.i<n-1?'<button class="btn" data-act="qnext">'+(Q.mode==='instant'&&it.ans===null?'تخطي ←':'التالي ←')+'</button>':'<button class="btn gold" data-act="qfin">إنهاء 🏁</button>')+'</div>';
 if(Q.mode==='exam'&&Q.i===n-1&&ans<n)h+='<div class="sub" style="margin-top:6px">⚠ لسه '+num(n-ans)+' سؤال من غير إجابة.</div>';
 return h+'</div>'}
function pick(oi){const it=Q.items[Q.i];if(Q.mode==='instant'){if(it.ans!==null)return;it.ans=oi;rec(it.q.id,oi===it.q.a)}else it.ans=oi;render()}
function finish(){
 if(!Q||Q.done)return;clearInterval(tick);
 if(Q.mode==='exam')Q.items.forEach(x=>{if(x.ans!==null)rec(x.q.id,x.ans===x.q.a);else rec(x.q.id,false)});
 else Q.items.forEach(x=>{if(x.ans===null)x.skipped=true});
 Q.dur=Date.now()-Q.start;Q.done=true;Q.rf='all';
 const c=Q.items.filter(x=>x.ans===x.q.a).length,tp={};
 Q.items.forEach(x=>{const t=tp[x.q.t]||(tp[x.q.t]=[0,0]);t[1]++;if(x.ans===x.q.a)t[0]++});
 S.hist.push({ts:Date.now(),n:Q.items.length,c,m:Q.mode,d:Math.round(Q.dur/1000),l:Q.label,tp});S.hist=S.hist.slice(-60);save();render()}
function vResult(){
 const n=Q.items.length,c=Q.items.filter(x=>x.ans===x.q.a).length,pc=Math.round(c/n*100),sk=Q.items.filter(x=>x.ans===null).length;
 const tp={},ty={};Q.items.forEach(x=>{const t=tp[x.q.t]||(tp[x.q.t]=[0,0]);t[1]++;if(x.ans===x.q.a)t[0]++;x.q.ty.filter(y=>y!=='gen').forEach(y=>{const z=ty[y]||(ty[y]=[0,0]);z[1]++;if(x.ans===x.q.a)z[0]++})});
 const wr=Q.items.filter(x=>x.ans!==x.q.a);
 let h='<div class="card" style="text-align:center"><div class="ring" style="margin:0 auto 8px;--p:'+pc+'"><div>'+num(pc)+'٪</div></div><h2>'+(pc>=90?'ممتاز جداً! 🌟':pc>=75?'جيد جداً 👏':pc>=60?'ناجح، وفيه مجال للتحسين 💪':'محتاج مراجعة أكتر 📚')+'</h2><div class="sub">'+num(c)+' صح من '+num(n)+(sk?' · '+num(sk)+' بدون إجابة':'')+' · الوقت '+num(Math.floor(Q.dur/60000))+' د '+num(Math.floor(Q.dur/1000)%60)+' ث</div>'
 +'<div class="row" style="justify-content:center;margin-top:12px">'+(wr.length?'<button class="btn red" data-act="qretry">🔁 أعد أخطائي ('+num(wr.length)+')</button>':'')+'<button class="btn" data-act="qnew">اختبار جديد</button><button class="btn g" data-act="go" data-to="wrong">دفتر الأخطاء</button></div></div>';
 h+='<div class="card"><h3>حسب الموضوع</h3>'+Object.entries(tp).map(([k,v])=>'<div style="margin:6px 0"><div class="row"><span class="grow">'+TOP[k].join(' ')+'</span><b>'+num(v[0])+'/'+num(v[1])+'</b></div><div class="bar"><i style="width:'+Math.round(v[0]/v[1]*100)+'%"></i></div></div>').join('')+'</div>';
 if(Object.keys(ty).length>1)h+='<div class="card"><h3>حسب نوع السؤال</h3>'+Object.entries(ty).map(([k,v])=>'<div class="row" style="margin:4px 0"><span class="grow">'+TYPES[k]+'</span><b>'+num(v[0])+'/'+num(v[1])+'</b></div>').join('')+'</div>';
 h+='<div class="row" style="margin:10px 0"><b class="grow">مراجعة الإجابات</b>'+chipsOne({all:'الكل',wrong:'الأخطاء فقط'},Q.rf,'qrf')+'</div>';
 (Q.rf==='wrong'?wr:Q.items).forEach(x=>{const q=x.q,ok=x.ans===q.a;
  h+='<div class="card" style="border-right:5px solid var(--'+(ok?'ok':'no')+')"><div class="row"><div class="grow">'+badges(q)+'</div>'+favBtn(q.id)+'</div><div class="q">'+esc(q.q)+'</div>'
  +(x.ans===null?'<div class="sub">لم تُجب</div>':ok?'':'<div style="color:var(--no)">إجابتك: '+esc(q.o[x.ans])+'</div>')
  +expHTML(q,ok)+'</div>'});
 return h}

/* ====== دفتر الأخطاء ====== */
let WS={sort:'most',t:'all'};
function vWrong(){
 const c=counts(),mastered=QS.filter(q=>{const p=S.p[q.id];return p&&p.w>0&&p.b>=4}).length;
 let l=QS.filter(q=>inBook(q.id));if(WS.t!=='all')l=l.filter(q=>q.t===WS.t);
 const key={most:q=>-S.p[q.id].w,recent:q=>-(S.p[q.id].lw||0),topic:q=>Object.keys(TOP).indexOf(q.t),due:q=>S.p[q.id].due}[WS.sort];
 l.sort((a,b)=>key(a)-key(b));
 let h='<div class="card"><h2>🔁 دفتر الأخطاء</h2><div class="sub">أي سؤال تغلط فيه بينزل هنا، وبيطلع منه لما تجاوبه صح 3 مرات ورا بعض على فترات (مراجعة متباعدة).</div>'
 +'<div class="grid" style="margin-top:10px"><div class="tile"><span class="big">'+num(c.book)+'</span><span>في الدفتر</span></div><div class="tile"><span class="big">'+num(c.due)+'</span><span>مستحق الآن</span></div><div class="tile"><span class="big">'+num(mastered)+'</span><span>اتقنتها ✅</span></div></div>'
 +'<div class="row" style="margin-top:12px"><button class="btn gold" data-act="q-due" '+(c.due?'':'disabled')+'>⏰ راجع المستحق ('+num(c.due)+')</button><button class="btn" data-act="q-wrongall" '+(c.book?'':'disabled')+'>راجع الكل</button><button class="btn g" data-act="q-wrong2" '+(QS.some(q=>inBook(q.id)&&S.p[q.id].w>1)?'':'disabled')+'>اللي غلطت فيها أكتر من مرة</button></div></div>';
 if(!l.length)return h+'<div class="empty">'+(c.book?'مفيش أخطاء في الموضوع ده 👌':'دفترك فاضي! حل اختبار وأي سؤال تغلط فيه هيظهر هنا.')+'</div>';
 h+='<div class="sub">الموضوع</div>'+chipsOne(Object.assign({all:'الكل'},Object.fromEntries(Object.entries(TOP).map(([k,v])=>[k,v.join(' ')]))),WS.t,'wt')
 +'<div class="sub" style="margin-top:6px">الترتيب</div>'+chipsOne({most:'الأكثر خطأً',recent:'الأحدث',due:'الأقرب للمراجعة',topic:'حسب الموضوع'},WS.sort,'ws')+'<div style="height:10px"></div>';
 l.forEach(q=>{const p=S.p[q.id];
  h+='<div class="card" data-q="'+q.id+'"><div class="row"><div class="grow">'+badges(q)+'</div>'+favBtn(q.id)+'</div><div class="q">'+esc(q.q)+'</div><div class="row sub"><span>غلطت '+num(p.w)+' · صح '+num(p.c)+'</span>'+dots(p.b)+(p.due<=Date.now()?'<span class="badge d2">مستحقة</span>':'<span>المراجعة بعد '+num(Math.max(1,Math.ceil((p.due-Date.now())/864e5)))+' يوم</span>')+'</div>'
  +'<details style="margin-top:8px"><summary>أظهر الإجابة</summary>'+expHTML(q,null)+'</details><div class="row" style="margin-top:8px"><button class="btn sm g" data-act="master" data-id="'+q.id+'">✅ اتقنتها (شيلها)</button></div>'+noteBox(q.id)+'</div>'});
 return h}

/* ====== المرجع ====== */
let RS={q:''};
function vRef(a){
 const sec=REF.find(s=>s.id===a)||REF[0];
 let h='<div class="tabs">'+REF.map(s=>'<a class="chip'+(s.id===sec.id?' on':'')+'" style="text-decoration:none;color:inherit" href="#ref-'+s.id+'">'+s.icon+' '+s.title+'</a>').join('')+'</div>';
 h+='<div class="row" style="margin-bottom:8px"><input class="grow" id="rq" data-in="rq" value="'+esc(RS.q)+'" placeholder="🔍 ابحث داخل القسم..."><button class="btn" data-act="rquiz" data-k="'+sec.id+'">🎯 اختبرني</button></div>';
 h+='<div id="rb">'+refBody(sec)+'</div>';return h}
function hl(t){t=esc(t);if(!RS.q)return t;const w=norm(RS.q);try{const nt=norm(t);const i=nt.indexOf(w);if(i>=0&&nt.length===t.length)return t.slice(0,i)+'<span class="hl">'+t.slice(i,i+w.length)+'</span>'+t.slice(i+w.length)}catch(e){}return t}
function refBody(sec){
 const f=norm(RS.q||'');let h='';
 sec.blocks.forEach((b,bi)=>{
  if(b.type==='note'){h+='<div class="card sub">'+esc(b.text)+'</div>';return}
  if(b.type==='list'){h+='<div class="sec">'+esc(b.title)+'</div><div class="chips" style="margin-bottom:10px">'+b.items.filter(x=>!f||norm(x).includes(f)).map(x=>'<span class="chip">'+hl(x)+'</span>').join('')+'</div>';return}
  if(b.type==='popes'){const r=b.rows.filter(x=>!f||norm(x[0]+' '+x[1]).includes(f));
   h+='<div class="sec">'+esc(b.title)+' <button class="btn sm g" data-act="drill" data-s="'+sec.id+'" data-b="'+bi+'">🧠 حفّظ</button></div><div class="pg">'+r.map(x=>'<div><b>'+esc(x[0].replace('رقم ',''))+'</b>'+hl(x[1])+'</div>').join('')+'</div>';return}
  const rows=b.rows.filter(r=>!f||norm(r.join(' ')).includes(f));
  if(f&&!rows.length)return;
  h+='<div class="sec">'+esc(b.title)+(b.cols.length>=2?' <button class="btn sm g" data-act="drill" data-s="'+sec.id+'" data-b="'+bi+'">🧠 حفّظ</button>':'')+'</div><div class="tw"><table><thead><tr>'+b.cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+hl(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(b.note?'<div class="sub" style="margin:-6px 2px 10px">'+esc(b.note)+'</div>':'')});
 return h||'<div class="empty">مفيش نتائج.</div>'}
let DR=null;
function startDrill(secId,bi){
 const b=REF.find(s=>s.id===secId).blocks[bi];
 const rows=b.type==='popes'?b.rows.map(r=>[r[0],r[1]]):b.rows.map(r=>[r[0],r.slice(1).join(' — ')]);
 DR={t:b.title,rows:shuffle(rows.filter(r=>r[1])),i:0,flip:false,miss:[],ok:0,total:0};DR.total=DR.rows.length;drillShow()}
function drillShow(){
 if(DR.i>=DR.rows.length){modal('<h2>🧠 انتهت الجلسة</h2><p>عرفت <b>'+num(DR.ok)+'</b> من '+num(DR.total)+'</p><div class="row">'+(DR.miss.length?'<button class="btn" data-act="drepeat">كرر اللي مش عارفها ('+num(DR.miss.length)+')</button>':'')+'<button class="btn g" data-act="mclose2">إغلاق</button></div>');return}
 const r=DR.rows[DR.i];
 modal('<div class="sub">'+esc(DR.t)+' · '+num(DR.i+1)+'/'+num(DR.rows.length)+'</div><div class="card fc" data-act="dflip"><div class="q">'+esc(r[0])+'</div>'+(DR.flip?'<div class="ans">'+esc(r[1])+'</div>':'<div class="sub">اضغط لإظهار الإجابة</div>')+'</div>'+(DR.flip?'<div class="row"><button class="btn" style="background:var(--ok)" data-act="dknow">✅ عرفتها</button><button class="btn red" data-act="ddont">❌ مش عارفها</button></div>':'')+'<div class="row" style="margin-top:8px"><button class="btn g sm" data-act="mclose2">إنهاء</button></div>')}

/* ====== المزيد ====== */
function vMore(){
 const c=counts();
 const tpAcc=Object.entries(TOP).map(([k,[ic,nm]])=>{let c1=0,w1=0;QS.filter(q=>q.t===k).forEach(q=>{const p=S.p[q.id];if(p){c1+=p.c;w1+=p.w}});return '<div style="margin:6px 0"><div class="row"><span class="grow">'+ic+' '+nm+'</span><b>'+(c1+w1?num(Math.round(c1/(c1+w1)*100))+'٪':'—')+'</b></div><div class="bar"><i style="width:'+(c1+w1?Math.round(c1/(c1+w1)*100):0)+'%"></i></div></div>'}).join('');
 const tyAcc=Object.entries(TYPES).map(([k,nm])=>{let c1=0,w1=0;QS.filter(q=>q.ty.includes(k)).forEach(q=>{const p=S.p[q.id];if(p){c1+=p.c;w1+=p.w}});return '<div class="row" style="margin:4px 0"><span class="grow">'+nm+'</span><b>'+(c1+w1?num(Math.round(c1/(c1+w1)*100))+'٪ ('+num(c1+w1)+')':'—')+'</b></div>'}).join('');
 const hs=S.hist.slice(-20);let spark='';
 if(hs.length>1){const W=300,H=60,pts=hs.map((h,i)=>[i/(hs.length-1)*W,H-4-(h.c/h.n)*(H-10)]);spark='<svg class="spark" viewBox="0 0 300 60" preserveAspectRatio="none"><polyline fill="none" stroke="var(--ac)" stroke-width="2.5" points="'+pts.map(p=>p.join(',')).join(' ')+'"/></svg>'}
 const days=S.plan.date?Math.ceil((new Date(S.plan.date)-new Date(today()))/864e5):null;
 const unseen=QS.length-c.seen;
 let h='<div class="card"><h2>📊 الإحصائيات</h2><div class="grid"><div class="tile"><span class="big">'+num(c.seen)+'/'+num(QS.length)+'</span><span>أسئلة اتحلت</span></div><div class="tile"><span class="big">'+num(c.acc)+'٪</span><span>نسبة الصح</span></div><div class="tile"><span class="big">'+num(S.streak.n)+'</span><span>🔥 أيام متتالية</span></div><div class="tile"><span class="big">'+num(S.day[today()]||0)+'</span><span>أسئلة النهارده</span></div></div>'
 +'<div class="sec">حسب الموضوع</div>'+tpAcc+'<div class="sec">حسب نوع السؤال (عشان تعرف نقط ضعفك)</div>'+tyAcc
 +'<div class="sec">آخر الاختبارات</div>'+(hs.length?spark+'<div class="sub">'+hs.slice(-5).reverse().map(x=>new Date(x.ts).toLocaleDateString('ar-EG')+' — '+esc(x.l)+': '+num(x.c)+'/'+num(x.n)).join('<br>')+'</div>':'<div class="sub">لسه ماعملتش اختبارات.</div>')+'</div>';
 h+='<div class="card"><h2>🗓️ خطة المذاكرة</h2><div class="sub">حدد ميعاد الامتحان والموقع يحسبلك هدف يومي.</div><div class="row" style="margin-top:8px"><input type="date" id="pd" value="'+esc(S.plan.date||'')+'"><button class="btn" data-act="plan">حفظ</button></div>';
 if(days!==null&&days>0){const per=Math.ceil(unseen/Math.max(1,days-Math.min(3,Math.floor(days/4))));h+='<div style="margin-top:10px">فاضل <b>'+num(days)+'</b> يوم · لسه <b>'+num(unseen)+'</b> سؤال ماجاوبتهمش.<br>🎯 هدفك اليومي: <b>'+num(per)+'</b> سؤال جديد + مراجعة دفتر الأخطاء ('+num(c.due)+' مستحق).<div class="bar" style="margin:8px 0"><i style="width:'+Math.min(100,Math.round((S.day[today()]||0)/Math.max(1,per)*100))+'%"></i></div><div class="sub">النهارده: '+num(S.day[today()]||0)+' من '+num(per)+'. وآخر 3 أيام اعمل امتحانات تجريبية بس.</div></div>'}
 else if(days!==null)h+='<div class="sub" style="margin-top:8px">ميعاد الامتحان بيقول '+(days===0?'النهارده 🙏':'إنه عدّى.')+'</div>';
 h+='</div>';
 h+='<div class="card"><h2>⚙️ الإعدادات</h2><div class="sub">المظهر</div>'+chipsOne({auto:'تلقائي',light:'فاتح',dark:'داكن'},S.set.theme,'th')+'<div class="sub" style="margin-top:8px">حجم الخط</div>'+chipsOne({0:'صغير',1:'متوسط',2:'كبير'},String(S.set.font),'fs')+'<div class="sub" style="margin-top:8px">ترتيب الاختيارات</div>'+chipsOne({1:'🔀 اخلطها كل مرة',0:'زي ما هي'},S.set.shuf?'1':'0','sh')
 +'<div class="sub" style="margin-top:10px">اختصارات الكيبورد في الاختبار: <kbd>1</kbd>–<kbd>4</kbd> للاختيار، <kbd>←</kbd> التالي، <kbd>→</kbd> السابق.</div></div>';
 h+='<div class="card"><h2>💾 نسخة احتياطية</h2><div class="sub">تقدمك محفوظ في المتصفح ده فقط. انسخ الكود واحفظه، وللنقل لجهاز تاني الصقه واضغط استرجاع.</div><div class="row" style="margin:8px 0"><button class="btn" data-act="bk-copy">📋 انسخ الكود</button><button class="btn g" data-act="bk-show">عرض الكود</button></div><textarea id="bk" placeholder="الصق الكود هنا للاسترجاع..."></textarea><div class="row" style="margin-top:8px"><button class="btn" data-act="bk-restore">استرجاع</button><button class="btn red" data-act="bk-reset">مسح كل التقدم</button></div></div>';
 h+='<div class="card sub">الإجابات مأخوذة من ورقات الاجتماع الممسوحة ومن الملفات المرفقة، وبعضها معلّم بـ ⚠ للمراجعة من مصدر كنسي. أي معلومة مرتبطة بمنصب أو وقت (زي مين مسؤول عن إيبارشية) ممكن تكون اتغيّرت.</div>';
 return h}
function encodeS(){return btoa(unescape(encodeURIComponent(JSON.stringify(S))))}

/* ====== بحث عام ====== */
function openSearch(){modal('<input id="gq" data-in="gq" placeholder="🔍 ابحث في كل الأسئلة والمرجع..." style="width:100%" autofocus><div id="gr" class="sub" style="margin-top:10px">اكتب كلمة (اسم، تاريخ، آية...)</div>');setTimeout(()=>{const i=$('#gq');i&&i.focus()},50)}
function doSearch(v){
 const n=norm(v.trim());const el=$('#gr');if(!el)return;if(n.length<2){el.innerHTML='اكتب حرفين على الأقل';return}
 const ws=n.split(/\s+/);
 const qs=QS.filter(q=>{const h=norm(q.q+' '+q.o.join(' ')+' '+q.e+' '+(q.x||''));return ws.every(w=>h.includes(w))});
 const rr=[];REF.forEach(s=>s.blocks.forEach(b=>{if(b.type==='table')b.rows.forEach(r=>{if(ws.every(w=>norm(r.join(' ')).includes(w)))rr.push([s,b.title,r])});if(b.type==='popes')b.rows.forEach(r=>{if(ws.every(w=>norm(r.join(' ')).includes(w)))rr.push([s,b.title,r])})}));
 let h='<div class="sec">📚 المرجع ('+num(rr.length)+')</div>'+rr.slice(0,15).map(([s,t,r])=>'<div class="card" style="padding:10px"><a href="#ref-'+s.id+'" data-act="mclose2"><b>'+esc(r[0])+'</b></a> — '+esc(r.slice(1).join(' — '))+'<div class="sub">'+s.icon+' '+esc(s.title)+' › '+esc(t)+'</div></div>').join('');
 h+='<div class="sec">🎯 الأسئلة ('+num(qs.length)+')</div>'+qs.slice(0,15).map(q=>'<div class="card" style="padding:10px"><div><b>'+esc(q.q)+'</b></div><div style="color:var(--ok)">✔ '+esc(q.o[q.a])+'</div><div class="sub">'+(q.e?q.e.replace(/<[^>]+>/g,'').slice(0,140):'')+'</div></div>').join('');
 el.innerHTML=h}

/* ====== التوجيه والرسم ====== */
function route(){const h=(location.hash||'#home').slice(1);const [r,...a]=h.split('-');return {r:r||'home',a:a.join('-')}}
function render(){
 const {r,a}=route();const c=counts();
 $('#nav').innerHTML=NAV.map(([k,ic,t])=>'<a href="#'+k+'" class="'+(r===k?'on':'')+'"><i>'+ic+'</i>'+t+(k==='wrong'&&c.due?'<b>'+num(c.due)+'</b>':'')+'</a>').join('');
 const v={home:vHome,study:vStudy,quiz:vQuiz,wrong:vWrong,ref:()=>vRef(a),more:vMore}[r]||vHome;
 $('#app').innerHTML=v();if(r==='quiz'&&Q&&!Q.done&&Q.limit)tickFn();
 window.scrollTo(0,0)}
window.addEventListener('hashchange',()=>{closeModal();render()});

/* ====== الأحداث ====== */
function toggle(set,k){set.has(k)?set.delete(k):set.add(k)}
const FILT={sf:SF,qf:QB.f};
function fobj(p){return p==='sf'?SF:QB.f}
document.addEventListener('click',e=>{
 const stop=e.target.closest('[data-stop]');const el=e.target.closest('[data-act]');
 if(!el)return;const act=el.dataset.act,k=el.dataset.k,id=el.dataset.id;
 if(act==='mclose'){if(!stop)closeModal();return}
 if(stop&&act==='mclose'){return}
 const pre=act.slice(0,2);
 /* فلاتر */
 const fm={sft:['t',0],sfd:['d',1],sfy:['ty',0],sfs:['s',0],qft:['t',0],qfd:['d',1],qfy:['ty',0],qfs:['s',0]}[act];
 if(fm){const f=fobj(act.slice(0,2));toggle(f[fm[0]],fm[1]?+k:k);SV.shown=25;SV.ci=0;SV.flip=false;e.preventDefault();return refresh(act.slice(0,2))}
 if(act==='sfst'||act==='qfst'){fobj(act.slice(0,2)).st=k;SV.shown=25;SV.ci=0;SV.flip=false;return refresh(act.slice(0,2))}
 switch(act){
  case 'go':location.hash='#'+el.dataset.to;break;
  case 'search':openSearch();break;
  case 'mclose2':closeModal();DR=null;break;
  case 'cok':closeModal();window._cb&&window._cb();window._cb=null;break;
  case 'fav':{const i=S.fav.indexOf(id);i>=0?S.fav.splice(i,1):S.fav.push(id);save();el.classList.toggle('on');el.textContent=el.classList.contains('on')?'★':'☆';break}
  case 'reveal':{const q=byId[id];const card=el.closest('.card');el.outerHTML=expHTML(q,null);break}
  case 'smode':SV.mode=k;SV.ci=0;SV.flip=false;render();break;
  case 'shide':SV.hide=!SV.hide;render();break;
  case 'ssort':SV.sort=SV.sort==='rand'?'orig':'rand';render();break;
  case 'smore':SV.shown+=25;$('#sl').innerHTML=studyBody();break;
  case 'sreset':Object.assign(SF,F0());render();break;
  case 'flip':SV.flip=!SV.flip;$('#sl').innerHTML=studyBody();break;
  case 'cnext':SV.ci++;SV.flip=false;$('#sl').innerHTML=studyBody();break;
  case 'cprev':SV.ci=Math.max(0,SV.ci-1);SV.flip=false;$('#sl').innerHTML=studyBody();break;
  case 'cknow':if(!S.known.includes(id))S.known.push(id);rec(id,true);SV.ci++;SV.flip=false;$('#sl').innerHTML=studyBody();break;
  case 'cdont':{const i=S.known.indexOf(id);if(i>=0)S.known.splice(i,1);rec(id,false);SV.ci++;SV.flip=false;$('#sl').innerHTML=studyBody();toast('اتضافت لدفتر الأخطاء');break}
  case 'sstart':startQuiz(smartPick(studyList(),0).slice(0,40),{label:'اختبار من المذاكرة'});break;
  /* بدء سريع */
  case 'q-quick':startQuiz(smartPick(QS,10),{label:'اختبار سريع'});break;
  case 'q-due':startQuiz(shuffle(QS.filter(q=>isDue(q.id))).slice(0,30),{label:'مراجعة مستحقة'});break;
  case 'q-hard':startQuiz(smartPick(QS.filter(q=>q.d===3),20),{label:'أسئلة صعبة'});break;
  case 'q-new':startQuiz(shuffle(QS.filter(q=>!S.p[q.id])).slice(0,20),{label:'أسئلة جديدة'});break;
  case 'q-wrongall':startQuiz(shuffle(QS.filter(q=>inBook(q.id))).slice(0,40),{label:'مراجعة الأخطاء'});break;
  case 'q-wrong2':startQuiz(shuffle(QS.filter(q=>inBook(q.id)&&S.p[q.id].w>1)).slice(0,40),{label:'الأخطاء المتكررة'});break;
  case 'q-fav':startQuiz(shuffle(QS.filter(q=>S.fav.includes(q.id))),{label:'المفضلة'});break;
  case 'q-mock':{let l=[];Object.entries(MOCK).forEach(([t,n])=>{l=l.concat(smartPick(QS.filter(q=>q.t===t&&!q.rv),n))});l=shuffle(l);startQuiz(l,{mode:'exam',timer:40,label:'امتحان تجريبي'});break}
  case 'q-type':QB.f=F0();QB.f.ty.add(k);QB.n=20;QB.mode='instant';location.hash='#quiz';Q=null;render();break;
  case 'qb-topic':QB.f=F0();QB.f.t.add(k);Q=null;location.hash='#quiz';render();break;
  case 'st-topic':SF=F0();SF.t.add(k);SV.shown=25;SV.mode='list';location.hash='#study';render();break;
  /* الاختبار */
  case 'qn':QB.n=+k;render();break;
  case 'qo':QB.order=k;render();break;
  case 'qm':QB.mode=k;render();break;
  case 'qt':QB.timer=+k;render();break;
  case 'qgo':{let l=QS.filter(q=>match(q,QB.f));l=QB.order==='seq'?l:QB.order==='smart'?smartPick(l,0):shuffle(l);if(QB.n)l=l.slice(0,QB.n);startQuiz(l,{mode:QB.mode,timer:QB.timer,label:'اختبار مخصص'});break}
  case 'qpick':pick(+k);break;
  case 'qnext':if(Q.i<Q.items.length-1){Q.i++;render()}break;
  case 'qprev':if(Q.i>0){Q.i--;render()}break;
  case 'qjump':Q.i=+k;render();break;
  case 'qnav':Q.nav=!Q.nav;render();break;
  case 'qflag':Q.items[Q.i].flag=!Q.items[Q.i].flag;render();break;
  case 'qfin':{const un=Q.items.filter(x=>x.ans===null).length;un?confirmBox('لسه '+un+' سؤال بدون إجابة. تنهي الاختبار؟',finish,'إنهاء'):finish();break}
  case 'qexit':confirmBox('تخرج من الاختبار؟ الأسئلة اللي جاوبتها محفوظة.',()=>{clearInterval(tick);if(Q&&Q.mode==='exam'&&!Q.done){Q.items.forEach(x=>{if(x.ans!==null)rec(x.q.id,x.ans===x.q.a)})}Q=null;render()},'خروج');break;
  case 'qrf':Q.rf=k;render();break;
  case 'qretry':startQuiz(Q.items.filter(x=>x.ans!==x.q.a).map(x=>x.q),{label:'إعادة الأخطاء'});break;
  case 'qnew':Q=null;render();break;
  /* دفتر الأخطاء */
  case 'wt':WS.t=k;render();break;
  case 'ws':WS.sort=k;render();break;
  case 'master':{const p=S.p[id];if(p){p.b=4;save()}render();toast('اتشالت من الدفتر');break}
  /* مرجع */
  case 'rquiz':{QB.f=F0();if(k!=='quick')QB.f.t.add(REF2TOP[k]);Q=null;location.hash='#quiz';render();break}
  case 'drill':startDrill(el.dataset.s,+el.dataset.b);break;
  case 'dflip':DR.flip=!DR.flip;drillShow();break;
  case 'dknow':DR.ok++;DR.i++;DR.flip=false;drillShow();break;
  case 'ddont':DR.miss.push(DR.rows[DR.i]);DR.i++;DR.flip=false;drillShow();break;
  case 'drepeat':DR.rows=shuffle(DR.miss);DR.total=DR.rows.length;DR.miss=[];DR.i=0;DR.ok=0;DR.flip=false;drillShow();break;
  /* المزيد */
  case 'plan':{const v=$('#pd').value;S.plan.date=v;save();render();toast('اتحفظ');break}
  case 'th':S.set.theme=k;save();applySet();render();break;
  case 'fs':S.set.font=+k;save();applySet();render();break;
  case 'sh':S.set.shuf=k==='1';save();render();break;
  case 'bk-show':$('#bk').value=encodeS();break;
  case 'bk-copy':{const c=encodeS();$('#bk').value=c;try{navigator.clipboard.writeText(c).then(()=>toast('اتنسخ ✔'),()=>toast('انسخه يدوياً من المربع'))}catch(e){toast('انسخه يدوياً من المربع')}break}
  case 'bk-restore':{try{const d=JSON.parse(decodeURIComponent(escape(atob($('#bk').value.trim()))));if(!d.p)throw 0;S=Object.assign(loadS(),d);save();applySet();render();toast('اتسترجع ✔')}catch(err){toast('الكود غير صالح')}break}
  case 'bk-reset':confirmBox('هتمسح كل تقدمك والمفضلة والملاحظات. متأكد؟',()=>{S=Object.assign(loadS(),{p:{},fav:[],known:[],notes:{},hist:[],plan:{},day:{},streak:{d:'',n:0}});try{localStorage.removeItem(KEY)}catch(e){}save();render();toast('اتمسح')},'امسح كل شيء');break;
 }
});
function refresh(pre){if(pre==='sf')render();else render()}
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.dataset.in==='sf'){SF.q=t.value;SV.shown=25;SV.ci=0;$('#sl').innerHTML=studyBody()}
 else if(t.dataset.in==='qf'){QB.f.q=t.value;clearTimeout(window._qt);window._qt=setTimeout(()=>{const p=t.selectionStart;render();const i=$('#fq');i.focus();i.setSelectionRange(p,p)},350)}
 else if(t.dataset.in==='rq'){RS.q=t.value;const sec=REF.find(s=>s.id===route().a)||REF[0];$('#rb').innerHTML=refBody(sec)}
 else if(t.dataset.in==='gq'){doSearch(t.value)}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.note){S.notes[t.dataset.note]=t.value.trim();if(!S.notes[t.dataset.note])delete S.notes[t.dataset.note];save()}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeModal();return}
 if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||$('#modal').innerHTML)return;
 if(route().r!=='quiz'||!Q||Q.done)return;const it=Q.items[Q.i];
 if(/^[1-4]$/.test(e.key)){const oi=it.ord[+e.key-1];if(oi!==undefined)pick(oi)}
 else if(e.key==='ArrowLeft'||e.key==='Enter'){if(Q.i<Q.items.length-1){Q.i++;render()}}
 else if(e.key==='ArrowRight'){if(Q.i>0){Q.i--;render()}}
});

/* ====== تشغيل ====== */
applySet();
Promise.all([fetch('questions.json').then(r=>r.json()),fetch('reference.json').then(r=>r.json())]).then(([q,r])=>{QS=q;REF=r;q.forEach(x=>byId[x.id]=x);render()}).catch(()=>{$('#app').innerHTML='<div class="card">تعذّر تحميل البيانات. لو فاتح الملف مباشرة من الجهاز، شغّله من خلال موقع (GitHub Pages أو سيرفر محلي).</div>'});
