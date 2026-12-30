{
const $=i=>document.getElementById(i),fmt=(d,o)=>d.toLocaleDateString('en-ZA',o);
const days=[];for(let d=new Date(),i=1;days.length<6;i++){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);const hol=x.getMonth()===0&&x.getDate()===1;if(x.getDay()&&x.getDay()<6&&!hol)days.push(x)}
const lab=d=>fmt(d,{weekday:'short',day:'numeric',month:'short'});
const sample=()=>[{n:'Mpho (sample)',c:'000 000 0001',w:lab(days[0])+', morning',s:'New'},{n:'Rudzani (sample)',c:'000 000 0002',w:lab(days[0])+', afternoon',s:'Confirmed'},{n:'Thabelo (sample)',c:'000 000 0003',w:lab(days[1])+', morning',s:'New'}];
let mem=null;const load=()=>{try{const v=JSON.parse(sessionStorage.getItem('demo-visits'));return Array.isArray(v)?v:mem}catch{return mem}},save=v=>{mem=v;try{sessionStorage.setItem('demo-visits',JSON.stringify(v))}catch{}};
$('mb').onclick=()=>{const o=$('nav').classList.toggle('open');$('mb').setAttribute('aria-expanded',o);$('mb').textContent=o?'Close':'Menu'};
if($('f')){$('days').innerHTML=days.map((d,i)=>`<label class="opt"><input type="radio" name="day" id="d${i}" value="${i}"${i?'':' checked'}><span>${fmt(d,{weekday:'short'})}<br>${fmt(d,{day:'numeric',month:'short'})}</span></label>`).join('');
$('f').onsubmit=e=>{e.preventDefault();const n=$('nm').value.trim(),c=$('cell').value.replace(/[\s-]/g,'').replace(/^\+27/,'0');
const bad=!n?['nm','Enter your name and surname.']:!/^0\d{9}$/.test(c)?['cell','Enter a 10-digit cellphone number that starts with 0.']:!$('ok').checked?['ok','Tick the box so the practice can contact you.']:0;
$('err').textContent=bad?bad[1]:'';if(bad){$(bad[0]).focus();return}
const d=days[+document.querySelector('[name=day]:checked').value],p=document.querySelector('[name=part]:checked').value.toLowerCase();
save([{n,c,w:lab(d)+', '+p,s:'New'},...(load()||sample())]);$('sum').textContent=`${n}, you asked for ${fmt(d,{weekday:'long',day:'numeric',month:'long'})} in the ${p}.`;
$('f').hidden=true;$('done').hidden=false;$('done').focus()};
$('again').onclick=()=>{$('f').reset();$('f').hidden=false;$('done').hidden=true};
}
if($('rows')){const reqs=sample();
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const saved=load();if(saved)reqs.splice(0,reqs.length,...saved);const draw=()=>{save(reqs);const R=$('rows');R.textContent='';reqs.forEach(r=>{const a=el('div','row'),w=el('div');w.append(el('b','',r.n),el('small','',r.c));const act=el('div','act');
const b=(t,c,s)=>{const x=el('button','btn '+c,t);x.type='button';x.onclick=()=>{r.s=s;draw()};act.append(x)};
if(r.s==='New'){b('Confirm','fill','Confirmed');b('Decline','','Declined')}else b('Undo','','New');
a.append(w,el('span','st '+r.s,r.s),el('span','',r.w),act);R.append(a)});
const n=reqs.filter(r=>r.s==='New').length;$('count').textContent=n+(n===1?' request':' requests')+' waiting'};draw();
}
}
