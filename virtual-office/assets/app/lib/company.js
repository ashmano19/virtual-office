// شركاتنا + لوحة الأفكار + كلّم الشركة. البيانات من /api/companies، ولوحتين المشهد بيترسموا من هنا.
const $=id=>document.getElementById(id),H=window.HQ,esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const post=(u,b)=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json','X-Office':'1'},body:JSON.stringify(b)}).then(r=>r.json());
let CO=[],tab=null,old='';
const nm=id=>(H.staff.find(s=>s.id===id)||{}).name?.replace(/ـ+/g,'')||'';
const views=n=>n>=1e6?(n/1e6).toFixed(1).replace('.0','')+' مليون':Math.round(n/1e3)+' ألف';
const day=t=>new Date(t).toLocaleString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
const open_=c=>c.ideas.filter(i=>i.state==='pending').length;
const live=i=>i.s==='scheduled'&&new Date(i.at)>new Date();

async function load(){const r=await(await fetch('/api/companies')).json();CO=r.companies;const n=CO.reduce((a,c)=>a+open_(c),0);$('coN').textContent=CO.length;$('idN').textContent=n?n+' مستني':'';
  const k=JSON.stringify(CO.map(c=>[c.name,c.items,c.ideas]))+new Date().getHours();if(k!==old){old=k;await document.fonts.load('700 40px Zain','ش');paint()}}

// ---------- شركاتنا ----------
let who='all';
const I=(p,f)=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${f?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'}>${p}</svg>`;
const IC={fb:I('<circle cx="12" cy="12" r="8.5"/><path d="M15 8h-1.200c-1 0-1.600.6-1.600 1.600V20M9.800 13h4.600"/>'),ig:I('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6" fill="currentColor"/>'),yt:I('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10.2 9 5 3-5 3z" fill="currentColor"/>'),tt:I('<path d="M13.5 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8M13.5 3.5c.3 2.700 2.200 4.700 5 4.900"/>'),tg:I('<path d="m3.500 11.500 17-7-2.800 15-6-4.200-3 2.700-.500-4.700 8.300-6.300"/>'),web:I('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17-5-5-5-12 0-17"/>'),all:I('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),reel:I('<rect x="6" y="3" width="12" height="18" rx="3"/><path d="m10.500 9.500 4 2.500-4 2.500z" fill="currentColor"/>'),post:I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m4.500 17 5-5 4 4 2.500-2.500 3.500 3.500"/><circle cx="15.500" cy="8.500" r="1.200"/>'),idea:I('<path d="M9 17.500h6M10 20.500h4M12 3.500a6 6 0 0 0-3.500 10.900c.500.400.500 1 .500 1.600h6c0-.600 0-1.200.500-1.600A6 6 0 0 0 12 3.500z"/>')};
const where=t=>[['إنستجرام','ig'],['فيسبوك','fb'],['تيك توك','tt'],['يوتيوب','yt'],['تليجرام','tg'],['الموقع','web']].filter(([w])=>String(t||'').includes(w));
const plats=t=>where(t).map(([w,k])=>`<span class="pf" title="${w}">${IC[k]}<span class="sr">${w}</span></span>`).join('');
const mark=c=>`<span class="mk" style="background:${esc(c.color)};color:${esc(c.ink)}">${c.logo?`<img src="${esc(c.logo)}" alt="">`:esc(c.mark)}</span>`;
const d0=t=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate())},gap=t=>Math.round((d0(t)-d0(Date.now()))/864e5);
const F=(t,o)=>new Date(t).toLocaleString('ar-EG-u-nu-latn',o),hour=t=>F(t,{hour:'numeric',minute:'2-digit'}).replace(':00','');
const when=t=>{const n=gap(t);return n===0?'النهارده':n===1?'بكرة':n===2?'بعد يومين':n>2&&n<11?`بعد ${n} أيام`:F(t,{weekday:'long'})};
const thumb=(i,k)=>`<span class="th">${i.img?/\.mp4/.test(i.img)?`<video src="${esc(i.img)}#t=2" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video>`:`<img src="${esc(i.img)}" alt="" loading="lazy">`:IC[k||i.kind||'post']}</span>`;
const row=(c,i,meta,act='',k)=>`<li class="rw">${thumb(i,k)}<div class="tx"><b>${esc(i.t)}</b><small>${meta}</small></div>${act}</li>`;
const tag=c=>who==='all'?`<em class="cn">${esc(c.name)}</em>`:'';
const needs=c=>[...c.pending.map(p=>row(c,p,tag(c)+'جاهز، بص عليه ووافق',`<button class="go" data-ap="${esc(p.id)}">راجعه</button>`)),
  ...(open_(c)?[row(c,{t:open_(c)===1?'فكرة جديدة مستنية رأيك':open_(c)===2?'فكرتين مستنيين رأيك':open_(c)+' أفكار مستنية رأيك'},tag(c)+'وافق على اللي يعجبك',`<button class="go" data-id="${esc(c.id)}">الأفكار</button>`,'idea')]:[]),
  ...c.items.filter(i=>i.s==='needs').map(i=>row(c,i,tag(c)+'محتاجين منك: '+esc(i.note),`<button class="go alt" data-say="${esc(i.t)}">كلّم المدير</button>`))];
const link=i=>i.url&&!live(i)?`<a class="go alt" href="${esc(i.url)}" target="_blank" rel="noopener">افتحه</a>`:'';
const sched=c=>c.items.filter(i=>i.s==='scheduled').map(i=>({c,i})).sort((a,b)=>new Date(a.i.at)-new Date(b.i.at));
const upc=L=>L.map(({c,i})=>`<li class="rw up${live(i)?'':' late'}"><span class="dt"><b>${F(i.at,{day:'numeric'})}</b>${F(i.at,{month:'short'})}</span>${thumb(i)}<div class="tx"><b>${esc(i.t)}</b><small>${tag(c)}${live(i)?`${when(i.at)} · ${hour(i.at)}`:'ميعاده عدّى، لسه ماراجعناش إنه نزل'}</small></div><span class="pfs">${plats(i.where)}</span>${link(i)}</li>`);
const sec=(t,n,L,none,cls='')=>`<section class="bx ${cls}"><h3>${t}${n?`<span>${n}</span>`:''}</h3>${L.length?`<ul>${L.join('')}</ul>`:`<p class="none">${none}</p>`}</section>`;
const EMPTY='<div class="mn"><section class="bx"><h3>لسه مفيش شركات</h3><p class="none">اكتب لـClaude: «ضيف شركة جديدة للمكتب» وقوله اسمها وشغلها، وهتظهر هنا.</p></section></div>';
function drawCo(){if(!CO.length){$('coS').textContent='';$('coL').innerHTML='<nav class="sd"></nav>'+EMPTY;return}const c=CO.find(x=>x.id===who);if(!c)who='all';const cnt=x=>needs(x).length,all=CO.flatMap(sched).filter(x=>live(x.i)).sort((a,b)=>new Date(a.i.at)-new Date(b.i.at)),nx=all[0];
  $('coS').textContent=nx?`أقرب نشر: ${nx.c.name}، ${when(nx.i.at)} ${hour(nx.i.at)}`:'مفيش نشر متجدول';
  const tab=(id,m,n,s,k)=>`<button data-c="${esc(id)}" class="${who===id?'on':''}" aria-pressed="${who===id}">${m}<span class="tx"><b>${esc(n)}</b><small>${esc(s)}</small></span>${k?`<i class="bd" title="محتاج منك">${k}</i>`:''}</button>`;
  const side=`<nav class="sd" aria-label="الشركات">${tab('all',`<span class="mk al">${IC.all}</span>`,'كل الشركات',CO.length===1?'شركة واحدة':CO.length+' شركات',CO.reduce((a,x)=>a+cnt(x),0))}${CO.map(x=>{const f=sched(x).find(y=>live(y.i));return tab(x.id,mark(x),x.name,f?`${when(f.i.at)} ${hour(f.i.at)}`:'مفيش متجدول',cnt(x))}).join('')}</nav>`;
  let main;if(!c){main=`<div class="g2">${sec('محتاج منك',CO.reduce((a,x)=>a+cnt(x),0),CO.flatMap(needs),'كله تمام، مفيش حاجة مستنياك.','hot')}${sec('مواعيد النشر',all.length,upc(CO.flatMap(sched).sort((a,b)=>new Date(a.i.at)-new Date(b.i.at))),'مفيش نشر متجدول.')}</div>`}
  else{const ok=c.ideas.filter(i=>i.state==='approved'),pub=c.items.filter(i=>i.s==='published');
    main=`<div class="hd" style="--ac:${esc(c.accent||c.ink)}">${mark(c)}<div class="tx"><h3>${esc(c.name)}</h3><p>${esc(c.what)}</p><p class="pc">${esc(c.pace)}</p></div><div class="lk">${c.links.map(([t,u])=>{const w=where(t)[0]||['','web'],h=(/@[\w.]+/.exec(t)||[])[0];return `<a href="${esc(u)}" target="_blank" rel="noopener">${IC[w[1]]}<span>${h?`<span class="sr">${esc(w[0])}</span><bdi dir="ltr">${h}</bdi>`:esc(t)}</span></a>`}).join('')}</div></div>
    <div class="tm"><span>الفريق</span>${c.team.map(id=>[id,nm(id),H.staff.find(s=>s.id===id)]).filter(x=>x[1]).map(([id,n,s])=>`<button data-p="${esc(id)}" title="${esc(s.job)}"><i class="${s.status}">${esc([...n][0])}</i>${esc(n.split(' ')[0])}</button>`).join('')}</div>
    <div class="g2">${sec('محتاج منك',cnt(c),needs(c),'مفيش حاجة مستنياك هنا.','hot')}${sec('مواعيد النشر',sched(c).length,upc(sched(c)),'مفيش نشر متجدول.')}</div>
    ${ok.length?sec('الجاي في الشغل',ok.length,ok.map((i,n)=>`<li class="rw"><span class="no">${n+1}</span><div class="tx"><b>${esc(i.title)}</b><small>${esc(i.kind)}</small></div></li>`),'','nxt'):''}${pub.length?sec('اتنشر',pub.length,pub.map(i=>row(c,i,esc(i.where||''),link(i))),''):''}`}
  $('coL').innerHTML=side+`<div class="mn">${main}</div>`}

// ---------- الأفكار ----------
function drawId(){const L=CO.filter(c=>c.ideas.length);if(!L.some(c=>c.id===tab))tab=(L.find(open_)||L[0])?.id;const c=L.find(c=>c.id===tab);
  $('idT').innerHTML=L.map(x=>`<button data-t="${esc(x.id)}" class="${x.id===tab?'on':''}" aria-pressed="${x.id===tab}">${esc(x.name)} (${open_(x)})</button>`).join('');
  if(!c){$('idL').innerHTML='<p>مفيش أفكار دلوقتي. اكتب لـClaude: «خلي باحث السوق يقترح أفكار».</p>';return}
  const max=Math.max(1,...c.ideas.map(i=>i.views)),rank={approved:0,pending:1,rejected:2};
  $('idL').innerHTML=[...c.ideas].sort((a,b)=>rank[a.state]-rank[b.state]).map(i=>`<article class="idea ${i.state}"><small>${esc(i.kind)} · من ${esc(nm(i.by))}</small><h3>${esc(i.title)}</h3><p>${esc(i.why)}</p>${i.views?`<div class="bar"><i style="width:${i.views/max*100}%"></i></div><small>${views(i.views)} مشاهدة لفيديو ${esc(i.src)} عن نفس الموضوع</small>`:'<small>لسه مفيش رقم طلب عليها</small>'}
  <div class="act">${i.state==='pending'?`<button class="ok" data-i="${esc(i.id)}" data-s="approved">موافق</button><button class="no" data-i="${esc(i.id)}" data-s="rejected">لأ</button>`:`<b>${i.state==='approved'?'✓ وافقت عليها':'مرفوضة'}</b><button data-i="${esc(i.id)}" data-s="pending">رجّعها</button>`}</div></article>`).join('');
  $('idM').textContent='موافقتك هنا على الفكرة بس. الشغل نفسه بيستنى موافقتك قبل ما يتنشر.'}

// ---------- كلّم الشركة ----------
const plain=s=>s.replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const WHO={voice:'صوت صوتي تعليق موسيقي مؤثرات',writer:'سكريبت كابشن اكتب اكتبي نص قصه كلام',editor:'فيديو مونتاج منتج ريل ريلز شورت شورتس قص',designer:'تصميم صمم بوست كاروسيل صوره غلاف بوستر لوجو الوان ستوري',social:'خطه محتوي سوشيال حساب بايو',publisher:'انشر نشر جدول نزل ميعاد',dev:'برمج كود اداه برنامج تطبيق المكتب',sites:'موقع المواقع سيرفر واقع',ads:'اعلان اعلانات حمله ممول ميزانيه',research:'سوق ترند منافس منافسين ابحث دور افكار',daily:'ارقام تقرير احصائيات مشاهدات',qa:'راجع مراجعه جوده غلط'};
const RX=Object.entries(WHO).map(([id,w])=>[id,new RegExp('(?:^|[^\\p{L}])(?:و|ل|ف|ب|ال|لل|بال|وال)?(?:'+w.split(' ').join('|')+')(?=$|[^\\p{L}])','gu')]);
// المدير بيوزّع: لو ناديت حد باسمه يروح له لوحده، غير كده كل تخصص مذكور ياخد نصيبه، ولو مش واضح يروح لمدير السوشيال
const split=t=>{const s=plain(t),named=H.staff.filter(p=>p.name&&plain(p.name).length>2&&new RegExp('(?:^|\\s)يا '+plain(p.name).split(' ')[0]+'(?=$|[\\s،,.])').test(s)).map(p=>p.id);if(named.length)return named;const hit=RX.filter(([,r])=>s.match(r)).map(([id])=>id);return hit.length?hit:['social']};
let audio=null;
function talk(){const t=$('tkT').value.trim();$('tkS').disabled=!t&&!audio;$('tkW').innerHTML=t?'المدير هيوزّعه على: '+split(t).map(id=>`<span>${esc(nm(id))}</span>`).join(' '):'قول المطلوب كله مرة واحدة، والمدير يوزّعه على الفريق.'}
$('tkT').oninput=talk;
$('tkB').onclick=()=>rec({b:$('tkB'),l:$('tkL'),t:$('tkT'),idle:'دوس واتكلم',note:t=>$('tkN').textContent=t,done:a=>{if(!$('tk').open)return;audio=a;$('tkT').oninput();$('tkN').textContent=$('tkT').value.trim()?'راجع الكلام وابعت.':'الصوت اتسجل من غير نص. اكتب كلمتين عشان المدير يعرف يوزّعه صح.'}});
$('tkS').onclick=async()=>{const b=$('tkS'),text=$('tkT').value.trim(),to=split(text);b.disabled=true;try{await H.order({staff:'manager',to,text,...(audio&&{audio})});$('tkT').value='';audio=null;talk();$('tkN').textContent=`المدير استلم ووزّعه على ${to.map(nm).join('، ')} ✓`}catch(e){b.disabled=false;$('tkN').textContent='ماتبعتش، جرّب تاني.'}};
$('tk').onclose=()=>{if($('tkB').classList.contains('rec'))$('tkB').click();audio=null;$('tkN').textContent=''};

// ---------- اللوحتين في المشهد ----------
function wrap(g,t,x,y,w,lh,n){const L=[];let l='';for(const k of t.split(' ')){const q=l?l+' '+k:k;if(l&&g.measureText(q).width>w){L.push(l);l=k}else l=q}L.push(l);L.slice(0,n).forEach((s,i)=>g.fillText(i===n-1&&L.length>n?s+'…':s,x,y+i*lh))}
function paint(){const F='Zain,Taj,"Segoe UI"';{const {g,c,t}=H.ideaB,w=c.width,h=c.height;g.setTransform(1,0,0,1,0,0);g.direction='rtl';g.textAlign='right';g.fillStyle='#faf8f5';g.fillRect(0,0,w,h);g.fillStyle='#17605a';g.fillRect(0,0,w,190);g.fillStyle='#fff';g.font='700 112px '+F;g.fillText('أفكار الفريق',w-80,132);
    const all=CO.flatMap(c=>c.ideas.map(i=>({...i,c}))).filter(i=>i.state!=='rejected'),n=all.filter(i=>i.state==='pending').length;g.textAlign='left';g.font='400 72px '+F;g.fillText(n?n+' مستنية رأيك':all.length?'كله متراجع':'',80,122);g.textAlign='right';if(!all.length){g.fillStyle='#8b867f';g.font='400 84px '+F;g.fillText('أول فكرة هتظهر هنا',w-80,430)}
    const W=(w-160-3*40)/4,Hh=(h-190-3*50)/2;all.slice(0,8).forEach((i,k)=>{const x=w-80-(k%4)*(W+40),y=240+Math.floor(k/4)*(Hh+50);g.fillStyle=i.state==='approved'?'#dff3e5':'#fff';g.strokeStyle=i.state==='approved'?'#15803d':'#d9d3ca';g.lineWidth=5;g.beginPath();g.roundRect(x-W,y,W,Hh,28);g.fill();g.stroke();g.fillStyle=i.c.color;g.fillRect(x-W+30,y+30,W-60,14);g.fillStyle='#6d6d75';g.font='400 48px '+F;g.fillText(i.kind,x-34,y+112);g.fillStyle='#17171a';g.font='700 64px '+F;wrap(g,i.title,x-34,y+192,W-68,78,3);g.fillStyle=i.state==='approved'?'#15803d':'#8a5a10';g.font='700 48px '+F;g.fillText(i.state==='approved'?'✓ موافق عليها':i.views?views(i.views)+' مشاهدة':'',x-34,y+Hh-38)});t.needsUpdate=true}
  {const {g,c,t}=H.compB,w=c.width,h=c.height;g.setTransform(1,0,0,1,0,0);g.direction='rtl';g.fillStyle='#17171a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='right';g.font='700 120px '+F;g.fillText('شركاتنا',w-90,170);if(!CO.length){g.fillStyle='#b9b6b2';g.font='400 84px '+F;g.fillText('أول عميل هيظهر هنا',w-90,430)}const n=Math.min(CO.length,5),R=(h-250-60)/Math.max(n,3);
    CO.slice(0,5).forEach((k,i)=>{const y=250+i*R,z=R-40;g.fillStyle='#26262b';g.beginPath();g.roundRect(90,y,w-180,z,36);g.fill();g.fillStyle=k.color;g.beginPath();g.roundRect(w-90-40-z+80,y+40,z-80,z-80,40);g.fill();g.fillStyle=k.ink;const cx=w-130-(z-80)/2,cy=y+z/2;
      g.textAlign='center';g.font=`700 ${Math.round(z*.42)}px `+F;g.fillText(k.mark,cx,cy+z*.13)
      g.textAlign='right';g.fillStyle='#fff';g.font='700 104px '+F;g.fillText(k.name,w-130-z+20,cy-4);g.fillStyle='#b9b6b2';g.font='400 62px '+F;g.fillText(k.pace,w-130-z+20,cy+88);const s=k.items.filter(live).length;if(s){g.textAlign='left';g.fillStyle='#e8c07a';g.font='700 68px '+F;g.fillText(s+' متجدول',140,cy+20)}});t.needsUpdate=true}}

// ---------- الفتح والقفل ----------
async function show(k,t){try{await load()}catch(e){if(!CO.length){$('idL').innerHTML=$('coL').innerHTML='<p>السيرفر مش بيرد. اقفل المكتب وافتحه تاني.</p>';$(k==='companies'?'cos':'ids').showModal();return}}if(k==='companies'){drawCo();$('cos').showModal()}else{if(t)tab=t;drawId();$('ids').showModal()}}
H.onBoard=show;$('coO').onclick=()=>show('companies');$('idO').onclick=()=>show('ideas');$('tkO').onclick=()=>{talk();$('tk').showModal();$('tkT').focus()};
document.querySelectorAll('.dlg').forEach(d=>{d.querySelector('.x').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()})});
$('coL').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.c){who=d.c;drawCo();$('coL').querySelector(`[data-c="${who}"]`).focus();$('coL').querySelector('.mn').scrollTop=0;return}
  $('cos').close();if(d.ap)location.hash='approve='+d.ap;else if(d.p)document.querySelector(`#team [data-id="${d.p}"]`)?.click();else if(d.say){$('tkO').click();$('tkT').value=`بخصوص «${d.say}»: `;talk()}else show('ideas',d.id)};
$('idT').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;drawId()}};
$('idL').onclick=async e=>{const b=e.target.closest('[data-s]');if(!b)return;b.disabled=true;let ok=false;try{ok=(await post('/api/idea',{company:tab,idea:b.dataset.i,state:b.dataset.s})).ok;await load()}catch(_){}drawId();if(!ok)$('idM').textContent='ماتسجلتش، جرّب تاني.'};
document.querySelector('#views [data-v=meet]').addEventListener('click',()=>H.meet());
await load().catch(()=>{});setInterval(()=>{if(!document.hidden)load().catch(()=>{})},60000);
