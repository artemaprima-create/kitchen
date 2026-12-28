/* ===== зал официантов ===== */
PARTS.hcf=['halls','stns','mods','bar','svcP'];PARTS.ord=['ords'];PK.push('halls','stns','mods','bar','svcP','ords');MG.ord='ords';
let hlT=null,hlC='now',stS='';
const hb=()=>me().role!=='staff',hw=()=>canHall(org(),me()),hAdd=()=>me().role==='owner'||!!posRule(org(),me()).hadd;
const oOf=(o,tid)=>(o.ords||[]).find(r=>r.tb===tid&&r.st==='open');
const lSum=l=>(l.price+l.m.reduce((a,m)=>a+m.price,0))*l.q;
const oSum=(o,r)=>{const s=r.lines.filter(l=>!l.x).reduce((a,l)=>a+lSum(l),0)*(1-(r.disc||0)/100);return Math.round(s*(r.svc?1+(o.svcP??10)/100:1)*100)/100};
const esA=s=>esc(s).replace(/'/g,'&#39;');
const mine=r=>hb()||r.w===me().id;
const hBtn=(a,x,c='')=>`<button class="btn s ${c}" onclick="${a}">${x}</button>`;
function hSave(m){const o=org();save(o,m||'Зал')}
function hOpen(tid,n){const o=org();o.ords=o.ords||[];let r=oOf(o,tid);if(!r){let i=0;while(o.ords.some(x=>x.id===tid+'-'+i))i++;r={id:tid+'-'+i,tb:tid,n,w:me().id,wn:me().name,st:'open',at:Date.now(),lines:[],svc:false};o.ords.push(r);hSave('Стол '+n)}hlT=r.id;R()}
const hCur=()=>(org().ords||[]).find(r=>r.id===hlT);
function hPut(id){const o=org(),r=hCur(),x=hMenu(o).find(i=>i.id===id);if(!r||!mine(r)||!x)return;if(x.stop)return toast(t('mnstopped'));r.lines.push({k:uid(),id,name:x.name,price:x.price,stn:x.stn||'',q:1,m:[],com:'',c:hlC,s:0});hSave()}
function hLn(k,f){const r=hCur();if(!r||!mine(r))return;const l=r.lines.find(z=>z.k===k);if(!l)return;f(l,r);hSave()}
function hQ(k,d){hLn(k,(l,r)=>{if(l.s)return;l.q+=d;if(l.q<1){(r.gone=r.gone||[]).push(l.k);r.lines.splice(r.lines.indexOf(l),1)}})}
function hMod(k,id){const m=(org().mods||[]).find(x=>x.id===id);hLn(k,l=>{if(l.s||!m)return;const i=l.m.findIndex(x=>x.name===m.name);i<0?l.m.push({name:m.name,price:m.price}):l.m.splice(i,1)})}
function hCancel(k){if(!hb())return;const why=prompt(t('hwhy'));if(why&&why.trim())hLn(k,l=>{l.x=why.trim()+' ('+me().name+')'})}
function hSend(c){const r=hCur();if(!r||!mine(r))return;const at=Date.now();r.lines.forEach(l=>{if(!l.s&&l.c===c)l.s=at});hSave('Заказ на кухню: стол '+r.n);toast(t('hsent'))}
function hMove(uidW){const r=hCur(),u=org().staff.find(x=>x.id===uidW);if(!hb()||!r||!u)return;r.w=u.id;r.wn=u.name;hSave('Стол '+r.n+' передан: '+u.name)}
function hPay(how){const o=org(),r=hCur();if(r.lines.some(l=>!l.x&&l.s&&!l.sv))return toast(t('hunsrv'));if(!r||!mine(r))return;if(r.lines.some(l=>!l.s&&!l.x))return toast(t('hunsent'));if(!confirm(t(how)+': '+money(oSum(o,r),o.cur)+'?'))return;r.st='paid';r.pay=how;r.sum=oSum(o,r);r.pat=Date.now();hlT=null;hSave('Оплата стола '+r.n+': '+r.sum)}
const lTxt=l=>`${esc(l.name)} × ${l.q}${l.m.length?' · '+l.m.map(m=>esc(m.name)).join(', '):''}${l.com?' · '+esc(l.com):''}`;
function hallV(){const o=org(),r=hCur();if(!hw())return `<div class="card">${t('noacc')}</div>`;
if(r&&r.st==='open'){const can=mine(r),M=hMenu(o),C=['now','later','des'];
return `<div class="row">${hBtn('hlT=null;R()',t('back'))}<b class="sp">${t('htbl')} ${esc(r.n)} · ${esc(r.wn)}</b></div>${can?'':`<div class="card">${t('hlock')}</div>`}
${hb()?`<select onchange="hMove(this.value)"><option value="">${t('hgive')}</option>${o.staff.filter(u=>canHall(o,u)&&(u.role==='owner'||vH(o).some(h=>h.dp===u.dept&&h.tables.some(b=>b.id===r.tb)))).map(u=>`<option value="${u.id}">${esc(u.name)}</option>`).join('')}</select>`:''}
${can?`<div class="chips">${C.map(c=>hBtn(`hlC='${c}';R()`,t('c_'+c),hlC===c?'p':'')).join('')}</div><input placeholder="${t('lyf')}" oninput="prFind(this.value)"><div class="chips">${['',...new Set(M.map(x=>x.cat).filter(Boolean))].map(c=>`<button class="btn s ${prCat===c?'p':''}" data-c="${esc(c)}" onclick="prCat=this.dataset.c;R()">${esc(c||t('all'))}</button>`).join('')}</div><div class="tiles">${M.map(x=>`<button class="tile" data-f="${esc(x.cat||'')}" style="${x.stop?'opacity:.4;':''}${prCat&&x.cat!==prCat?'display:none':''}" onclick="hPut('${x.id}')"><b>${esc(x.name)}</b><small>${x.stop?t('mnstopped'):money(x.price,o.cur)}</small></button>`).join('')}</div>`:''}
${r.lines.map(l=>`<div class="card"><div class="row"><span class="sp">${l.x?'<s>':''}${lTxt(l)}${l.x?'</s>':''}<br><small>${money(lSum(l),o.cur)} · ${t('c_'+l.c)}${l.s?' · ✓':''}${l.x?' · '+esc(l.x):''}</small></span>${!l.s&&can?`<button class="btn rnd" onclick="hQ('${l.k}',-1)">−</button><button class="btn rnd" onclick="hQ('${l.k}',1)">+</button>`:''}${l.s&&!l.x&&hb()?hBtn(`hCancel('${l.k}')`,t('hvoid'),'d'):''}</div>${!l.s&&can?`<div class="chips">${(o.mods||[]).filter(m=>!m.d||m.d===l.id).map(m=>hBtn(`hMod('${l.k}','${m.id}')`,esc(m.name)+(m.price?' +'+money(m.price,o.cur):''),l.m.some(z=>z.name===m.name)?'p':'')).join('')}</div><input placeholder="${t('prdc')}" value="${esc(l.com)}" onchange="hLn('${l.k}',z=>z.com=this.value)">`:''}</div>`).join('')}
${can?`<div class="row">${C.filter(c=>r.lines.some(l=>!l.s&&l.c===c)).map(c=>hBtn(`hSend('${c}')`,t('hsend')+': '+t('c_'+c),'p')).join('')}</div><label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" style="width:22px;min-height:22px" ${r.svc?'checked':''} onchange="hCur().svc=this.checked;hSave()"> ${t('hsvc')} ${o.svcP??10}%</label><div class="bar"><span class="sp">${t('tot')}<br><b>${money(oSum(o,r),o.cur)}</b></span></div><div class="row">${hBtn('hBill()',t('hbill'))}${hBtn("hPay('hcash')",t('hcash'))}${hBtn("hPay('hcard')",t('hcard'))}${r.lines.length?'':hBtn("hCur().st='void';hlT=null;hSave()",t('hfree'))}</div>`:''}`}
return vH(o).map(h=>`<h3>${esc(h.name)} · ${esc(tx((o.depts.find(d=>d.id===h.dp)||{}).name||''))}</h3><div class="tiles">${h.tables.map(tb=>{const x=oOf(o,tb.id);return `<button class="tile ${x?'on '+stCls(x):''}" onclick="hOpen('${tb.id}','${esA(tb.n)}')"><b>${esc(tb.n)}</b><small>${x?esc(x.wn)+'<br>'+money(oSum(o,x),o.cur):t('hempty')}</small></button>`}).join('')}${hAdd()?`<button class="tile" onclick="hTable('${h.id}')">+ ${t('htbl')}</button>`:''}</div>`).join('')+(hAdd()?hBtn('hHall()','+ '+t('hhall')):'')+(hb()?hBtn('hSet()',t('hset')):'')}
function hTable(id){const h=org().halls.find(x=>x.id===id),n=prompt(t('htbl')+' №');if(!hAdd()||!n||!n.trim())return;h.tables.push({id:uid(),n:n.trim()});hSave()}
function hHall(){const o=org(),n=prompt(t('hhall'));if(!hAdd()||!n||!n.trim())return;const names=o.depts.map((d,i)=>(i+1)+' — '+d.name).join('\n'),d=me().role==='owner'?o.depts[(+prompt(names,'1')||1)-1]:o.depts.find(x=>x.id===me().dept);if(!d)return;(o.halls=o.halls||[]).push({id:uid(),name:n.trim(),dp:d.id,tables:[]});hSave()}
function hNew(k){const o=org(),v=id=>($(id)||{value:''}).value.trim(),name=v('h_'+k);if(!name)return;const x={id:uid(),name};if(k==='mods'){x.price=nv(v('h_mp'));x.d=v('h_md')}if(k==='bar'){x.price=nv(v('h_bp'));x.stn=v('h_bs');if(!x.price)return}(o[k]=o[k]||[]).push(x);hSave();hSet()}
function hDrop(k,id){const o=org();o[k]=o[k].filter(x=>x.id!==id);hSave();hSet()}
function hStn(id,v){const o=org(),q=tBy(o,id);q.stn=v;hSave()}
function hFlag(id,k,v){org().staff.find(u=>u.id===id)[k]=v;hSave()}
function hSet(){if(!hb())return;const o=org(),S0=o.stns||[],sel=(v)=>`<option value="">—</option>${S0.map(s=>`<option value="${s.id}" ${v===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}`,D=o.ttk.filter(q=>!q.pf),li=(k,f)=>(o[k]||[]).map(x=>`<div class="row"><span class="sp">${esc(x.name)}${f?f(x):''}</span>${hBtn(`hDrop('${k}','${x.id}')`,'×','d')}</div>`).join('');
modal(t('hset'),`<h3>${t('hstn')}</h3>${li('stns')}<input id="h_stns">${hBtn("hNew('stns')",t('add'))}<h3>${t('hbind')}</h3>${D.map(q=>`<label>${esc(q.name)}</label><select onchange="hStn('${q.id}',this.value)">${sel(q.stn)}</select>`).join('')}
<h3>${t('hbar')}</h3>${li('bar',x=>' · '+money(x.price,o.cur))}<input id="h_bar" placeholder="${t('name')}"><input id="h_bp" type="number" placeholder="${t('sprice')}"><select id="h_bs">${sel('')}</select>${hBtn("hNew('bar')",t('add'))}
<h3>${t('hmods')}</h3>${li('mods',x=>x.price?' +'+money(x.price,o.cur):'')}<input id="h_mods" placeholder="${t('name')}"><input id="h_mp" type="number" placeholder="${t('sprice')}"><select id="h_md"><option value="">${t('all')}</option>${D.map(q=>`<option value="${q.id}">${esc(q.name)}</option>`).join('')}</select>${hBtn("hNew('mods')",t('add'))}
<h3>${t('hsvc')}, %</h3><input type="number" value="${o.svcP??10}" onchange="org().svcP=nv(this.value);hSave()"><h3>${t('hppl')}</h3>${o.staff.filter(u=>u.role!=='owner').map(u=>{const c=(k,l)=>`<label><input type="checkbox" style="width:auto" ${u[k]?'checked':''} onchange="hFlag('${u.id}','${k}',this.checked)"> ${t(l)}</label>`;return `<div><b>${esc(u.name)}</b> ${u.role==='staff'?c('w','hwait'):me().role==='owner'?c('ht','hcan'):''}</div>`}).join('')}`)}
function stnV(){const o=org(),B={};(o.ords||[]).filter(r=>r.st==='open'&&vH(o).some(h=>h.tables.some(b=>b.id===r.tb))).forEach(r=>r.lines.forEach(l=>{if(l.s&&(!stS||l.stn===stS))(B[r.id+'_'+l.s]=B[r.id+'_'+l.s]||{r,at:l.s,L:[]}).L.push(l)}));
return hBtn('stStop()',t('mnstop'))+`<div class="chips">${[{id:'',name:t('hpass')},...(o.stns||[])].map(s=>hBtn(`stS='${s.id}';R()`,esc(s.name),stS===s.id?'p':'')).join('')}</div>`+(Object.entries(B).sort((a,b)=>b[1].at-a[1].at).map(([k,x])=>`<div class="card" style="${Date.now()-x.at>12e5&&x.L.some(l=>!l.rd&&!l.x)?'border:2px solid #d9483b':''}"><b>${t('htbl')} ${esc(x.r.n)} · ${new Date(x.at).toLocaleTimeString().slice(0,5)} · ${esc(x.r.wn)}</b>${x.L.every(l=>l.rd||l.x)?'':hBtn(`stReady('${k}')`,t('strd'),'p')}${x.L.map(l=>`<div class="ln">${l.x?'<s>'+lTxt(l)+'</s> '+t('hdel'):lTxt(l)}</div>`).join('')}${hBtn(`stPr('${k}')`,t('pdf'))}</div>`).join('')||`<div class="card">${t('none')}</div>`)}

/* ===== зал, этап 2 ===== */
function hPrint(title,body){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);const d=f.contentDocument;d.open();d.write(`<meta charset="utf-8"><style>@page{size:80mm auto;margin:3mm}body{font:14px "Times New Roman",Tinos,serif;margin:0;width:72mm}table{width:100%;border-collapse:collapse}td{padding:2px 0;vertical-align:top}</style><h3>${esc(title)}</h3>${body}`);d.close();setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)},100)}
function hServe(k){hLn(k,l=>{l.sv=Date.now()})}
function hDisc(){const r=hCur(),v=Math.min(100,Math.max(0,nv(prompt(t('hdisc')+', %',r.dreq||r.disc||'')||'')));if(hb()){r.disc=v;r.dreq=0;r.dby=me().name;hSave('Скидка '+v+'%: стол '+r.n)}else if(mine(r)){r.dreq=v;hSave('Запрос скидки: стол '+r.n);toast(t('hwaitm'))}}
function hDok(y){const r=hCur();if(!hb())return;if(y){r.disc=r.dreq;r.dby=me().name}r.dreq=0;hSave('Скидка: стол '+r.n)}
let hSel=[];
function hPick(k,on){hSel=hSel.filter(x=>x!==k);if(on)hSel.push(k)}
function hSplit(how){const o=org(),r=hCur();if(!mine(r))return;const L=r.lines.filter(l=>hSel.includes(l.k)&&!l.x);if(!L.length)return toast(t('hpickf'));if(L.some(l=>!l.s||!l.sv))return toast(t('hunsrv'));const p={id:uid(),tb:r.tb,n:r.n,w:r.w,wn:r.wn,st:'paid',pay:how,at:r.at,pat:Date.now(),lines:L,svc:r.svc,disc:r.disc};p.sum=oSum(o,p);if(!confirm(t(how)+': '+money(p.sum,o.cur)+'?'))return;o.ords.push(p);r.gone=(r.gone||[]).concat(L.map(l=>l.k));r.lines=r.lines.filter(l=>!L.includes(l));hSel=[];if(!r.lines.some(l=>!l.x))r.st='void';hSave('Раздельная оплата стола '+r.n+': '+p.sum)}
function hTo(v){const o=org(),r=hCur();if(!v||!mine(r))return;const [tid,hid]=v.split('|'),tb=(o.halls.find(h=>h.id===hid)||{tables:[]}).tables.find(x=>x.id===tid),x=oOf(o,tid);if(!tb)return;if(x){if(!mine(x))return toast(t('hlock'));x.lines.push(...r.lines);r.gone=(r.gone||[]).concat(r.lines.map(l=>l.k));r.lines=[];r.st='void';hlT=x.id}else{r.tb=tb.id;r.n=tb.n}hSel=[];hSave('Перенос на стол '+tb.n)}
const hv0=hallV;hallV=function(){let h=hv0();const o=org(),r=hCur();if(!r||r.st!=='open'||!mine(r))return h;const L=r.lines.filter(l=>!l.x),wait=L.filter(l=>l.s&&!l.sv);
return h+(wait.length?`<div class="card"><h3>${t('hkit')}</h3>${wait.map(l=>`<div class="row"><span class="sp">${lTxt(l)}</span>${hBtn(`hServe('${l.k}')`,t('hsrv'),'p')}</div>`).join('')}</div>`:'')+
`<div class="card">${r.dreq?`<p>${t('hdisc')} ${r.dreq}% · ${t('hwaitm')}</p>${hb()?hBtn('hDok(1)',t('yes'),'p')+hBtn('hDok(0)',t('no')):''}`:''}${hBtn('hDisc()',t('hdisc')+(r.disc?' '+r.disc+'%':''))}
<select onchange="hTo(this.value)"><option value="">${t('hmove')}</option>${vH(o).map(x=>x.tables.filter(b=>b.id!==r.tb).map(b=>`<option value="${b.id}|${x.id}">${esc(x.name)} · ${esc(b.n)}${oOf(o,b.id)?' ('+t('hjoin')+')':''}</option>`).join('')).join('')}</select>
${L.length>1?`<h3>${t('hsplit')}</h3>${L.map(l=>`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:22px;min-height:22px" ${hSel.includes(l.k)?'checked':''} onchange="hPick('${l.k}',this.checked)">${lTxt(l)} · ${money(lSum(l),o.cur)}</label>`).join('')}<div class="row">${hBtn("hSplit('hcash')",t('hcash'))}${hBtn("hSplit('hcard')",t('hcard'))}</div>`:''}</div>`};
/* оплаты зала в кассу */
const toPost=o=>(o.ords||[]).filter(r=>r.st==='paid'&&!r.post);
function hPost(){const o=org();if(!hb())return;ensC(o);toPost(o).forEach(r=>{const h=(o.halls||[]).find(x=>x.tables.some(b=>b.id===r.tb)),D=cdep(o,h?h.dp:o.depts[0].id),d=new Date(r.pat-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),x=D.d[d]=D.d[d]||{},f=r.pay==='hcard'?'ib':'ic';x[f]=Math.round(((x[f]||0)+r.sum)*100)/100;r.post=1});hSave('Оплаты зала перенесены в кассу')}
const cv0=cashV;cashV=function(){const o=org(),L=toPost(o),s=k=>L.filter(r=>r.pay===k).reduce((a,r)=>a+r.sum,0);return (L.length&&hb()?`<div class="card"><h3>${t('hpost')}</h3><p>${t('hcash')}: ${money(s('hcash'),o.cur)} · ${t('hcard')}: ${money(s('hcard'),o.cur)}</p>${hBtn('hPost()',t('hpostb'),'p')}</div>`:'')+cv0()};
/* автопечать на станции */
const lsG=(k,d)=>{try{return JSON.parse(localStorage[k])}catch(e){return d}},lsS=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const stB=(o,s)=>[...new Set((o.ords||[]).filter(r=>r.st==='open').flatMap(r=>r.lines.filter(l=>l.s&&!l.x&&(!s||l.stn===s)).map(l=>r.id+'_'+l.s)))];
function stAutoSet(on){lsS('rk_auto',on?{s:stS,done:stB(org(),stS)}:null);R()}
setInterval(()=>{const a=lsG('rk_auto',null);if(!a||!ses||!org()||scr!=='stnv')return;document.dispatchEvent(new MouseEvent('click',{bubbles:true}));const k=stB(org(),a.s).find(x=>!a.done.includes(x));if(!k)return;a.done=a.done.concat(k).slice(-500);lsS('rk_auto',a);stPr(k,a.s)},4000);
const sv0=stnV;stnV=function(){const a=lsG('rk_auto',null);return `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:22px;min-height:22px" ${a?'checked':''} onchange="stAutoSet(this.checked)">${t('hauto')}${a?' · '+esc(((org().stns||[]).find(s=>s.id===a.s)||{name:t('hpass')}).name):''}</label>`+sv0()};

/* ===== должности и подразделения в зале ===== */
PARTS.hcf.push('pa');PK.push('pa');
function posRule(o,u){return (o.pa||{})[u.pos]||{hall:/официант|waiter|մատուցող/i.test(u.pos||'')?true:/повар|cook|խոհարար/i.test(u.pos||'')?false:(u.role==='manager'||!!u.w),hadd:!!u.ht}}
const canHall=(o,u)=>u.role==='owner'||!!posRule(o,u).hall;
const vH=o=>(o.halls||[]).filter(h=>me().role==='owner'||h.dp===me().dept);
const posList=o=>[...new Set([...Object.keys(o.pa||{}),...o.staff.filter(u=>u.role!=='owner').map(u=>u.pos).filter(Boolean)])];
function posAdd(){const o=org(),v=$('h_pos').value.trim();if(!v)return;o.pa=o.pa||{};o.pa[v]=o.pa[v]||{hall:false,hadd:false};save(o,'Должность: '+v);posM()}
function posSet(i,k,v){const o=org(),p=posList(o)[i];o.pa=o.pa||{};o.pa[p]=Object.assign({},o.pa[p]||posRule(o,o.staff.find(u=>u.pos===p)||{pos:p}),{[k]:v});save(o,'Права должности: '+p)}
function posUser(id,v){const o=org(),u=o.staff.find(x=>x.id===id);u.pos=v;save(o,'Должность: '+u.name+' — '+v);posM()}
function posM(){if(me().role!=='owner')return;const o=org(),L=posList(o);modal(t('posn'),L.map((p,i)=>{const r=posRule(o,o.staff.find(u=>u.pos===p)||{pos:p});return `<div class="ln"><b>${esc(p)}</b>${[['hall','hall'],['hadd','hcan']].map(([k,l])=>`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:22px;min-height:22px" ${r[k]?'checked':''} onchange="posSet(${i},'${k}',this.checked)">${t(l)}</label>`).join('')}</div>`}).join('')+`<input id="h_pos" placeholder="${t('posnew')}">${hBtn('posAdd()',t('add'),'p')}<h3>${t('hppl')}</h3>${o.staff.filter(u=>u.role!=='owner').map(u=>`<label>${esc(u.name)} · ${esc(tx((o.depts.find(d=>d.id===u.dept)||{}).name||''))}</label><select onchange="posUser('${u.id}',this.value)">${[...new Set([u.pos||'',...L])].map(p=>`<option ${p===u.pos?'selected':''}>${esc(p)}</option>`).join('')}</select>`).join('')}`)}
const sf0=staffV;staffV=function(){return (me().role==='owner'?`<div class="row" style="margin-bottom:8px">${hBtn('posM()',t('posn'),'p')}</div>`:'')+sf0()};

/* ===== чеки в стиле R-Keeper, вариант А ===== */
const rcHr='<div style="border-top:1px dashed #000;margin:4px 0"></div>';
const rcRow=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:8px"><span>${a}</span><span>${b}</span></div>`;
function hBill(){const o=org(),r=hCur(),L=r.lines.filter(l=>!l.x),sub=L.reduce((a,l)=>a+lSum(l),0),ds=sub*(r.disc||0)/100;hPrint(tx(o.name),rcRow(t('htbl')+' '+esc(r.n),t('prp')+' '+(r.g||1))+rcRow(t('hwait')+': '+esc(r.wn),new Date().toLocaleString([], {dateStyle:'short',timeStyle:'short'}))+rcHr+`<table><tr><th style="text-align:left">${t('dish')}</th><th>${t('qty')}</th><th>${t('hprice')}</th><th style="text-align:right">${t('hsum')}</th></tr>${L.map(l=>`<tr><td>${esc(l.name)}${l.m.map(m=>'<br>&nbsp; + '+esc(m.name)).join('')}</td><td style="text-align:center">${l.q}</td><td style="text-align:right">${n(lSum(l)/l.q,2)}</td><td style="text-align:right">${n(lSum(l),2)}</td></tr>`).join('')}</table>`+rcHr+rcRow(t('hsub'),money(sub,o.cur))+(r.disc?rcRow(t('hdisc')+' '+r.disc+'%','−'+money(ds,o.cur)):'')+(r.svc?rcRow(t('hsvc')+' '+(o.svcP??10)+'%',money(oSum(o,r)-(sub-ds),o.cur)):'')+`<h3>${rcRow(t('tot'),money(oSum(o,r),o.cur))}</h3><p style="text-align:center">${t('hnofis')}</p>`);if(!r.pb){r.pb=Date.now();hSave()}}
function stPr(k,stn=stS){const o=org(),[id,at]=k.split('_'),r=o.ords.find(x=>x.id===id),L=r.lines.filter(l=>l.s===+at&&!l.x&&(!stn||l.stn===stn));if(!L.length)return;hPrint(((o.stns||[]).find(s=>s.id===stn)||{name:t('hpass')}).name.toUpperCase(),`<div style="font-size:22px;font-weight:700">${t('htbl')} ${esc(r.n)}</div>`+rcRow(esc(r.wn),new Date(+at).toLocaleTimeString([], {timeStyle:'short'}))+rcHr+L.map(l=>`<div style="font-size:18px;margin:6px 0"><b>${l.q} × ${esc(l.name)}</b>${l.m.map(m=>'<div style="padding-left:16px">'+esc(m.name)+'</div>').join('')}${l.com?'<div style="padding-left:16px">'+esc(l.com)+'</div>':''}${l.c!=='now'?'<div style="padding-left:16px">['+t('c_'+l.c)+']</div>':''}</div>`).join(''))}
const hv1=hallV;hallV=function(){const h=hv1(),r=hCur();return r&&r.st==='open'&&mine(r)?`<label style="display:flex;gap:8px;align-items:center">${t('prp')} <input type="number" min="1" style="width:80px" value="${r.g||1}" onchange="hCur().g=Math.max(1,nv(this.value));hSave()"></label>`+h:h};

/* ===== просмотр: подписи только у кухонных документов ===== */
let psWho='';
function psSet(id){psWho=id;const u=org().staff.find(x=>x.id===id),e=$('psg');if(e)e.innerHTML=u?`<p style="margin-top:28px">${t('signer')}: ${esc(u.pos||'')} ____________ ${esc(u.name)}</p>`:''}
const prevBase=prev;prev=function(ti,h,m){prevBase(ti,h,m);const d=$('pr');if(!d)return;const f=d.querySelector('select[onchange^="pForm"]');if(f)(f.closest('.pb>*')||f).remove();
const kit=!!(m&&(m.dish||m.req))||['ttkf','tkf','op1','lay','layd','act','actd','actr','ccard'].some(k=>String(ti).startsWith(t(k)));if(kit)return;
d.querySelectorAll('.wm,button[onclick="subDoc()"]').forEach(e=>e.remove());const bd=$('bd');while(bd.nextElementSibling)bd.nextElementSibling.remove();bd.insertAdjacentHTML('afterend','<div id="psg"></div>');
d.querySelector('.pb').insertAdjacentHTML('beforeend',`<select style="width:auto" onchange="psSet(this.value)"><option value="">${t('signer')}: —</option>${org().staff.map(u=>`<option value="${u.id}" ${u.id===psWho?'selected':''}>${esc(u.name)}${u.pos?' · '+esc(u.pos):''}</option>`).join('')}</select>`);if(psWho)psSet(psWho)};

/* ===== меню ресторана, стоп-лист, готовность, смены ===== */
PARTS.hcf.push('sopen');PK.push('sopen');
function hMenu(o){return o.ttk.filter(q=>!q.pf&&!q.hide&&q.price>0&&(q.status==='approved'||q.ap)).map(q=>({id:q.id,name:nm(q),price:q.price,stn:q.stn,stop:!!kvGet(o,'stop:'+q.id),cat:tx((o.folders.find(f=>f.id===q.folder)||{}).name||'')})).concat((o.bar||[]).filter(x=>!x.hide).map(x=>Object.assign({},x,{stop:!!kvGet(o,'stop:'+x.id)})))}
const mnObj=id=>tBy(org(),id)||(org().bar||[]).find(x=>x.id===id);
function mnSet(id,k,v){const x=mnObj(id);if(!x)return;if(k==='stop'){kvSet('stop:'+id,v?1:null);return save(org(),'Стоп-лист: '+x.name)}x[k]=v;save(org(),'Меню: '+x.name)}
function mnAdd(){const o=org(),v=i=>$(i).value.trim(),name=v('mn_n'),price=nv(v('mn_p'));if(!name||!(price>0))return toast(t('mnreq'));(o.bar=o.bar||[]).push({id:uid(),name,price,cat:v('mn_c'),stn:v('mn_s')});save(o,'Меню: добавлено '+name)}
function mnDel(id){const o=org();if(!confirm(t('mndel')))return;o.bar=o.bar.filter(x=>x.id!==id);save(o,'Меню: удалено')}
function menuV(){const o=org(),S0=o.stns||[],sel=v=>`<option value="">${t('hstnv')}: —</option>${S0.map(s=>`<option value="${s.id}" ${v===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}`;
const row=(x0,own)=>{const x=Object.assign({},x0,{stop:!!kvGet(o,'stop:'+x0.id)});return `<div class="card"><div class="row"><b class="sp">${esc(x.name)}</b>${own?hBtn(`mnDel('${x.id}')`,'×','d'):''}</div><div class="grid2"><div>${own?`<input type="number" value="${x.price}" onchange="mnSet('${x.id}','price',nv(this.value))">`:`<p>${money(x.price||0,o.cur)}</p>`}</div><select onchange="mnSet('${x.id}','stn',this.value)">${sel(x.stn)}</select></div><div class="row">${hBtn(`mnSet('${x.id}','stop',${!x.stop})`,t(x.stop?'mnstopped':'mnsale'),x.stop?'d':'')}${hBtn(`mnSet('${x.id}','hide',${!x.hide})`,t(x.hide?'mnhid':'mnshown'),x.hide?'':'p')}</div></div>`};
return `<h2>${t('mn')}</h2><div class="card"><input id="mn_n" placeholder="${t('name')}"><div class="grid2"><input id="mn_p" type="number" placeholder="${t('sprice')}"><input id="mn_c" placeholder="${t('mncat')}" list="mn_l"></div><datalist id="mn_l">${[...new Set((o.bar||[]).map(x=>x.cat).filter(Boolean))].map(c=>`<option value="${esc(c)}">`).join('')}</datalist><select id="mn_s">${sel('')}</select>${hBtn('mnAdd()',t('add'),'p')}</div>${(o.bar||[]).map(x=>row(x,true)).join('')}${o.ttk.filter(q=>!q.pf&&(q.status==='approved'||q.ap)).map(q=>row(q,false)).join('')}`}
/* готовность и стоп-лист на станции */
function stReady(k){const o=org(),[id,at]=k.split('_'),r=o.ords.find(x=>x.id===id);r.lines.forEach(l=>{if(l.s===+at&&!l.x&&(!stS||l.stn===stS))l.rd=l.rd||Date.now()});save(o,'Готово: стол '+r.n)}
function stStop(){const o=org();modal(t('mnstop'),hMenu(o).filter(x=>!stS||x.stn===stS).map(x=>`<div class="row"><span class="sp">${esc(x.name)}</span>${hBtn(`mnSet('${x.id}','stop',${!x.stop});stStop()`,t(x.stop?'mnstopped':'mnsale'),x.stop?'d':'')}</div>`).join(''))}
const stCls=r=>r.lines.some(l=>l.rd&&!l.sv&&!l.x)?'rdy':r.pb?'pbl':'';
const rdyN=()=>{const o=org(),u=me();return !o||!u?0:(o.ords||[]).filter(r=>r.st==='open'&&r.w===u.id).reduce((a,r)=>a+r.lines.filter(l=>l.rd&&!l.sv&&!l.x).length,0)};
const bcB=bc2;bc2=function(){return bcB()+rdyN()};
setInterval(()=>{if(ses&&scr==='stnv'&&!$('md')?.innerHTML)R()},30000);
/* смены: вне рабочего дня только просмотр */
const shDay=()=>{const d=new Date(Date.now()-6*36e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const onShift=(o,u)=>isMng(u)||(o.shifts||{})[u.id+'|'+shDay()]>0||!!kvGet(o,'sopen:'+u.id+'|'+shDay());
let shSnap='';
const R1=R;R=function(){const o=ses&&org(),u=o&&me();shSnap=u&&!onShift(o,u)?JSON.stringify(o):'';R1();if(shSnap&&$('ct'))$('ct').insertAdjacentHTML('afterbegin',`<div class="card">${t('shoff')}</div>`)};
const svB=save;save=function(o,msg,nr){const c=ses&&org(),u=c&&me();if(u&&(!o||o===c)&&!onShift(c,u)){if(shSnap){const p=JSON.parse(shSnap);Object.keys(c).forEach(k=>{if(!(k in p))delete c[k]});Object.assign(c,p)}hlT=null;toast(t('shoff'));closeM();R();return Promise.resolve()}return svB(o,msg,nr)};
function shOpen(id){const o=org();kvSet('sopen:'+id+'|'+shDay(),me().name);save(o,'Смена открыта вне графика')}
const sfB=staffV;staffV=function(){const o=org(),L=isMng(me())?o.staff.filter(u=>!onShift(o,u)):[];return (L.length?`<details class="card"><summary>${t('shopen')}</summary>${L.map(u=>`<div class="row"><span class="sp">${esc(u.name)}</span>${hBtn(`shOpen('${u.id}')`,t('yes'))}</div>`).join('')}</details>`:'')+sfB()};
/* крупный шрифт */
function bigF(){try{localStorage.rk_big=localStorage.rk_big?'':'1'}catch(e){}bigA()}
function bigA(){try{document.body.style.zoom=localStorage.rk_big?'1.15':''}catch(e){}}
bigA();

/* ===== карточка с правами, график, назад, смена, повтор, поиск, чек-лист ===== */
PARTS.hcf.push('wsh','chk','chkd');PK.push('wsh','chk','chkd');
const canRights=()=>me().role==='owner'||!!me().rights;
const al0=allow;allow=function(k){const u=me();if(!u||u.role==='owner')return al0(k);const p=(u.pm||{})[k]??(((org().pa||{})[u.pos]||{}).pm||{})[k];return p!=null?p===1:al0(k)};
const pr0=posRule;posRule=function(o,u){return Object.assign({},pr0(o,u),u.hx||{})};
const RK=[['hall','hall'],['hadd','hcan'],...PKEYS.map(k=>[k,'p_'+k])];
function rtSet(id,k,v){const o=org(),u=o.staff.find(x=>x.id===id);if(!canRights()||!u||u.role==='owner'||(u.id===me().id&&me().role!=='owner'))return;const m=k==='hall'||k==='hadd'?'hx':'pm';u[m]=Object.assign({},u[m]);if(v==='')delete u[m][k];else u[m][k]=+v;save(o,'Права: '+u.name)}
const sm0=staffM;staffM=function(id){sm0(id);const o=org(),u=o.staff.find(x=>x.id===id),m=$('md'),box=m&&m.firstElementChild;if(!box||!u||u.role==='owner'||!canRights()||(u.id===me().id&&me().role!=='owner'))return;
box.insertAdjacentHTML('beforeend',`<h3>${t('rights')}</h3>${RK.map(([k,l])=>{const v=(k==='hall'||k==='hadd'?u.hx:u.pm)||{};return `<div class="row"><span class="sp">${t(l)}</span><select style="width:auto" onchange="rtSet('${u.id}','${k}',this.value)">${[['','bypos'],['1','yes'],['0','no']].map(([x,n])=>`<option value="${x}" ${String(v[k]??'')===x?'selected':''}>${t(n)}</option>`).join('')}</select></div>`}).join('')}${me().role==='owner'&&u.role==='manager'?`<label><input type="checkbox" style="width:auto" ${u.rights?'checked':''} onchange="hFlag('${u.id}','rights',this.checked)"> ${t('rmng')}</label>`:''}`)};
function posPm(i,k,v){const o=org(),p=posList(o)[i];o.pa=o.pa||{};const r=o.pa[p]=o.pa[p]||posRule(o,{pos:p});r.pm=Object.assign({},r.pm);if(v==='')delete r.pm[k];else r.pm[k]=+v;save(o,'Права должности: '+p)}
const pm0=posM;posM=function(){pm0();const o=org(),m=$('md');if(!m||!m.firstElementChild)return;m.firstElementChild.querySelectorAll('.ln').forEach((e,i)=>{const r=(o.pa||{})[posList(o)[i]]||{};e.insertAdjacentHTML('beforeend',`<details><summary>${t('rights')}</summary>${PKEYS.map(k=>`<div class="row"><span class="sp">${t('p_'+k)}</span><select style="width:auto" onchange="posPm(${i},'${k}',this.value)">${[['','dflt'],['1','yes'],['0','no']].map(([x,n])=>`<option value="${x}" ${String((r.pm||{})[k]??'')===x?'selected':''}>${t(n)}</option>`).join('')}</select></div>`).join('')}</details>`)})};
const sc0=schedV;schedV=function(){const o=org(),u=me();if(scr==='staff')return `<div class="row"><h2 class="sp">${t('cards')}</h2>${u.role==='owner'||allow('staff')?hBtn("staffM()",'+ '+t('add'),'p'):''}</div>`+visStaff().map(s=>`<div class="card" style="cursor:pointer" onclick="staffM('${s.id}')"><b>${esc(s.name)}</b><br><small>${esc(s.pos||'')} · ${esc(tx((o.depts.find(d=>d.id===s.dept)||{}).name||''))}</small></div>`).join('');
const b=document.createElement('template');b.innerHTML=sc0();b.content.querySelectorAll('[onclick*="staffM"],[onclick*="delStaff"]').forEach(e=>e.remove());if(!isMng(u))b.content.querySelectorAll('tr').forEach((tr,i)=>{if(i&&!tr.textContent.includes(u.name))tr.remove()});return b.innerHTML};
const sfC=staffV;staffV=function(){const b=document.createElement('template');if(tab==='perm'||tab==='perm2')tab='sched';b.innerHTML=sfC();b.content.querySelectorAll('button').forEach(x=>{const c=x.getAttribute('onclick')||'';if(/tab='perm2?'/.test(c))x.remove();else if(c.includes("tab='sched'"))x.textContent=t('cards')});return b.innerHTML};
const nk0=navOk;navOk=function(u,k){if(k==='sched')return true;if(k==='staff'&&u&&u.role==='staff'&&!u.rights&&!(u.pm||{}).staff)return false;return nk0(u,k)};
/* смена официанта */
function wsT(){const o=org(),id=me().id;const w=kvGet(o,'wsh:'+id);kvSet('wsh:'+id,w&&!w.to?{from:w.from,to:Date.now()}:{from:Date.now()});save(o,'Смена официанта')}
const topIds=o=>{const c={};(o.ords||[]).forEach(r=>r.lines.forEach(l=>{if(!l.x)c[l.id]=(c[l.id]||0)+l.q}));return Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,5)};
const hv2=hallV;hallV=function(){const h=hv2(),o=org(),r=hCur();if(r&&r.st==='open'){if(!mine(r))return h;const M=hMenu(o),B=(ids,l)=>{const x=ids.map(i=>M.find(m=>m.id===i)).filter(m=>m&&!m.stop);return x.length?`<small>${t(l)}</small><div class="chips">${x.map(m=>hBtn(`hPut('${m.id}')`,esc(m.name))).join('')}</div>`:''};return B([...new Set(r.lines.filter(l=>!l.x).map(l=>l.id))],'again')+B(topIds(o),'top')+h}
const w=kvGet(o,'wsh:'+me().id),P=w?(o.ords||[]).filter(x=>x.st==='paid'&&x.w===me().id&&x.pat>=w.from&&(!w.to||x.pat<=w.to)):[];return `<div class="card"><div class="row"><span class="sp">${w?new Date(w.from).toLocaleString()+(w.to?' — '+new Date(w.to).toLocaleTimeString():'')+`<br><b>${t('rev')}: ${money(P.reduce((a,x)=>a+x.sum,0),o.cur)}</b> · ${t('chks')}: ${P.length}`:t('wshift')}</span>${hBtn('wsT()',t(w&&!w.to?'wclose':'wopen'),'p')}</div></div>`+h};
/* поиск */
function gsM(){modal(t('gs'),`<input placeholder="${t('gs')}" oninput="gsRun(this.value)"><div id="gsr"></div>`)}
function gsRun(v){const o=org(),s=v.trim().toLowerCase(),has=x=>(x.name||'').toLowerCase().includes(s),mg=me().role!=='staff';$('gsr').innerHTML=s.length<2?'':hMenu(o).filter(has).map(x=>`<div class="ln">${esc(x.name)} · ${money(x.price,o.cur)}</div>`).join('')+(mg?o.ttk.filter(has).map(q=>`<div class="ln"><a onclick="closeM();go('kitchen');kt='ttk';sel='${q.id}';R()">${t('gsttk')}: ${esc(q.name)}</a></div>`).join('')+o.prods.filter(has).map(p=>`<div class="ln">${esc(p.name)} · ${ul(p.u)}</div>`).join(''):'')+(mg&&allow('staff')?visStaff().filter(has).map(u=>`<div class="ln"><a onclick="closeM();staffM('${u.id}')">${esc(u.name)} · ${esc(u.pos||'')}</a></div>`).join(''):'')}
/* чек-лист смены */
function ckDone(i,on){const o=org();kvSet('chkd:'+shDay()+'|'+me().dept+'|'+i,on?me().name:null);save(o,'Чек-лист')}
function ckAdd(){const o=org(),v=prompt(t('cknew'));if(me().role==='staff'||!v||!v.trim())return;kvSet('chk:'+uid(),v.trim());save(o,'Чек-лист: добавлен пункт')}
function ckDel(id){const o=org();if(me().role==='staff')return;kvSet('chk:'+id,null);save(o,'Чек-лист: удалён пункт')}
const td1=todayV;todayV=function(){const o=org(),mg=me().role!=='staff';return td1()+(ckL(o).length||mg?`<div class="card"><h3>${t('ck')}</h3>${ckL(o).map(c=>{const d=kvGet(o,'chkd:'+shDay()+'|'+me().dept+'|'+c.id);return `<div class="row"><label class="sp"><input type="checkbox" style="width:22px;min-height:22px" ${d?'checked':''} onchange="ckDone('${c.id}',this.checked)"> ${esc(c.name)}${d?' <small>· '+esc(d)+'</small>':''}</label>${mg?hBtn(`ckDel('${c.id}')`,'×','d'):''}</div>`}).join('')}${mg?hBtn('ckAdd()','+ '+t('add')):''}</div>`:'')};
/* кнопка «Назад» там, где её нет */
const R2=R;R=function(){R2();const c=$('ct');if(!c||!ses||scr==='today'||!NAV.length)return;if(![...c.querySelectorAll('button')].some(b=>b.textContent.trim()===t('back')))c.firstElementChild.insertAdjacentHTML('afterend',`<button class="btn s" style="margin-bottom:8px" onclick="goBack()">${ic('arrowL',16)} ${t('back')}</button>`)};


/* записи «ключ — значение»: объединяются по одной, а не всем блоком */
PARTS.kv=['kv'];PK.push('kv');MG.kv='kv';
function kvGet(o,k){const r=(o.kv||[]).find(x=>x.id===k);return r?r.v:null}
function kvSet(k,v){const o=org();o.kv=o.kv||[];const r=o.kv.find(x=>x.id===k);if(r){r.v=v;r.u=Date.now()}else o.kv.push({id:k,v,u:Date.now()})}
const ckL=o=>(o.kv||[]).filter(r=>r.id.startsWith('chk:')&&r.v).map(r=>({id:r.id.slice(4),name:r.v}));
init();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
