{
const KIND={"consult": "Consultation, not sure", "everyday": "Everyday illness", "child": "Baby and child", "pressure": "Blood pressure and sugar", "eye": "Eye check", "tooth": "Tooth and mouth", "women": "Women's health", "checkup": "Check-ups and sick notes"};
const $=i=>document.getElementById(i),fmt=(d,o)=>d.toLocaleDateString('en-ZA',o);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const days=[];for(let d=new Date(),i=1;days.length<6;i++){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);if(x.getDay()&&x.getDay()<6&&!(x.getMonth()===0&&x.getDate()===1))days.push(x)}
const id=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),long=d=>fmt(d,{weekday:'long',day:'numeric',month:'long'});
// Sample diary: 30-minute visits, lunch 13:00 to 14:00
const TIMES=[];for(let m=480;m<990;m+=30)if(m<780||m>=840)TIMES.push(String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));
const SEED=[[0,1,4],[0,2,3,6,7,11],[1,5,8],[0,1,2,3,9],[4,6],[0,3,5,10]],WHO=['Mpho','Rudzani','Thabelo','Ndivhuwo','Livhuwani','Khathutshelo','Azwinndini','Tendani'],KS=Object.keys(KIND);
const KEY='demo-diary-3';let D=null;try{D=JSON.parse(sessionStorage.getItem(KEY))}catch{}
if(!D||typeof D!=='object')D={v:{},off:{},log:[]};
days.forEach((d,i)=>{const k=id(d);if(!D.v[k]){D.v[k]=SEED[i].map((t,j)=>({t:TIMES[t],n:WHO[(i*3+j)%8]+' (sample)',c:'000 000 000'+(j+1),k:KS[(i+j*3+1)%8],s:'Booked'}));D.off[k]=i===1?[TIMES[15]]:[]}});
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(D))}catch{}};save();
const on=k=>D.v[k].filter(x=>x.s!=='Cancelled').sort((a,b)=>a.t<b.t?-1:1),free=k=>TIMES.filter(t=>!on(k).some(x=>x.t===t)&&!D.off[k].includes(t));
const pos=(k,t)=>on(k).filter(x=>x.t<t).length+1,ppl=n=>n===0?'You are first that day.':n===1?'1 person is before you.':n+' people are before you.';
const text=(r,d,first)=>`DEMO, not a real booking\nDr T.V. Malima's practice\n\nHello ${r.n}. ${first}\n${long(d)} at ${r.t}\nYou are number ${pos(id(d),r.t)} for the day. ${ppl(pos(id(d),r.t)-1)}\n\nPlease come 10 minutes early.\nTo change or cancel, call 015 963 6439.`;
$('mb').onclick=()=>{const o=$('nav').classList.toggle('open');$('mb').setAttribute('aria-expanded',o);$('mb').textContent=o?'Close':'Menu'};
if($('f')){let di=0,tm='';
const drawDays=()=>{$('days').innerHTML=days.map((d,i)=>{const n=free(id(d)).length;return `<label class="opt"><input type="radio" name="day" id="d${i}" value="${i}"${i===di?' checked':''}${n?'':' disabled'}><span>${fmt(d,{weekday:'short'})}<br>${d.getDate()} ${fmt(d,{month:'short'})}<small>${n} open</small></span></label>`}).join('')};
const drawSlots=()=>{const F=free(id(days[di]));if(!F.includes(tm))tm='';$('slots').innerHTML=TIMES.map((t,i)=>`<label class="opt"><input type="radio" name="slot" id="t${i}" value="${t}"${t===tm?' checked':''}${F.includes(t)?'':' disabled aria-label="'+t+', taken"'}><span>${t}</span></label>`).join('');queue()};
const queue=()=>{if(!tm){$('q').textContent='';return}const p=pos(id(days[di]),tm);$('q').textContent=`You will be number ${p} on ${long(days[di])}. ${ppl(p-1)}`};
drawDays();drawSlots();
$('days').onchange=e=>{di=+e.target.value;drawSlots()};$('slots').onchange=e=>{tm=e.target.value;queue()};
$('f').onsubmit=e=>{e.preventDefault();const n=$('nm').value.trim(),c=$('cell').value.replace(/[\s-]/g,'').replace(/^\+27/,'0');
const bad=!tm?[free(id(days[di]))[0]&&'t'+TIMES.indexOf(free(id(days[di]))[0]),'Choose a time first.']:!n?['nm','Enter your name and surname.']:!/^0\d{9}$/.test(c)?['cell','Enter a 10-digit cellphone number that starts with 0.']:!$('ok').checked?['ok','Tick the box so the practice can message you.']:0;
$('err').textContent=bad?bad[1]:'';if(bad){$(bad[0])?.focus();return}
const d=days[di],k=id(d),r={t:tm,n,c,k:$('f').dataset.kind||$('kind').value,s:'Booked',me:1};D.v[k].push(r);D.last=di;save();
const p=pos(k,tm),by=document.querySelector('[name=by]:checked').value,m=text(r,d,'Your visit is booked for:');
$('no').textContent=p;$('sum').textContent=`You are number ${p} on ${long(d)} at ${tm}. ${ppl(p-1)}`;$('via').textContent=by==='Both'?'WhatsApp and SMS':by;$('msg').textContent=m;
$('wa').href='https://wa.me/27'+c.slice(1)+'?text='+encodeURIComponent(m);$('sms').href='sms:+27'+c.slice(1)+'?body='+encodeURIComponent(m);$('wa').hidden=by==='SMS';$('sms').hidden=by==='WhatsApp';
$('f').hidden=true;$('done').hidden=false;$('done').focus({preventScroll:true});$('done').scrollIntoView({block:'start',behavior:'instant'})};
$('again').onclick=()=>{tm='';$('f').reset();drawDays();drawSlots();$('f').hidden=false;$('done').hidden=true}}
if($('rows')){let di=D.last||0;
const say=(r,d,m)=>{D.log.unshift(m||text(r,d,'Your visit has moved to:'));D.log=D.log.slice(0,3)};
const btn=(a,t,c,f)=>{const b=el('button','btn '+c,t);b.type='button';b.onclick=()=>{f();save();draw()};a.append(b)};
const draw=()=>{const d=days[di],k=id(d),L=on(k),F=free(k);$('tabs').textContent='';days.forEach((x,i)=>{const b=el('button','',fmt(x,{weekday:'short',day:'numeric',month:'short'}));b.type='button';b.setAttribute('aria-pressed',i===di);b.onclick=()=>{di=i;draw()};$('tabs').append(b)});
$('dt').textContent=long(d);$('count').textContent=`${L.length} booked, ${F.length} open. Next open: ${F[0]||'none'}`;const R=$('rows');R.textContent='';
TIMES.forEach(t=>{const r=L.find(x=>x.t===t),off=D.off[k].includes(t),a=el('div','slot'+(r?'':off?' off':' free')),w=el('div'),act=el('div','act');
if(r){w.append(el('b','',r.n+(r.me?' (you)':'')),el('small','',KIND[r.k]||''),el('small','',r.c));
if(r.s==='Booked'){btn(act,'Arrived','fill',()=>{r.s='Arrived'});const s=el('select');s.setAttribute('aria-label','Move '+r.n);s.append(new Option('Move to',''));F.forEach(x=>s.append(new Option(x,x)));s.onchange=()=>{if(!s.value)return;r.t=s.value;say(r,d);save();draw()};act.append(s);
btn(act,'Cancel','',()=>{r.s='Cancelled';say(r,d,`DEMO, not a real message\nDr T.V. Malima's practice\n\nHello ${r.n}. Your visit on ${long(d)} at ${r.t} was cancelled. Call 015 963 6439 to choose another time.`)})}
else if(r.s==='Arrived')btn(act,'Seen','fill',()=>{r.s='Seen'});else btn(act,'Undo','',()=>{r.s='Arrived'})}
else{w.append(el('span','',off?'Doctor not available':'Open'));btn(act,off?'Open':'Block','',()=>{D.off[k]=off?D.off[k].filter(x=>x!==t):[...D.off[k],t]})}
a.append(el('span','k',r?pos(k,t):''),el('span','tm',t),w,el('span','st '+(r?r.s:''),r?r.s:''),act);R.append(a)});
const G=$('log');G.textContent='';if(D.log.length){G.append(el('h3','','Messages that would be sent'));D.log.forEach(m=>G.append(el('div','msg',m)))}};draw()}
}
