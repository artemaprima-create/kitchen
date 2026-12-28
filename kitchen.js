/* ===== предзаказы ===== */
let prD=null;
const prBoss=()=>me().role!=='staff';
const prMine=(o,r)=>r.lines.filter(l=>{if(prBoss())return true;const q=tBy(o,l.id),d=(q&&q.dps)||[];return !d.length||d.includes(me().dept)});
const prAuto=(o,d)=>Math.round(d.lines.reduce((a,l)=>a+l.q*l.price,0)*100)/100;
const prSum=(o,d)=>d.sum===''?prAuto(o,d):nv(d.sum);
const prU=l=>l.kg?ul('kg'):t('por').toLowerCase();
const prNew=o=>(o.pre||[]).filter(r=>r.st==='new'&&!prBoss()&&prMine(o,r).length).length;
function prOpen(id){const r=(org().pre||[]).find(x=>x.id===id);prD=r?JSON.parse(JSON.stringify(r)):{id:'',date:tdy(),time:'12:00',guest:'',phone:'',ppl:1,lines:[],com:'',sum:'',adv:0,st:'new'};R()}
function prRest(){const o=org(),s=prSum(o,prD),e=$('prr');if(e)e.textContent=money(s-nv(prD.adv),o.cur);const i=$('prs');if(i)i.placeholder=prAuto(o,prD)}
function prF(k,v){prD[k]=v;prRest()}
function prAdd(id){const q=org().ttk.find(x=>x.id===id);if(!q)return;const h=prD.lines.find(l=>l.id===id);if(h){h.q+=h.kg?0.5:1;return R()}const a=q.status!=='approved'&&q.ap?q.ap:q;prD.lines.push({id,name:a.name,q:1,price:q.price||0,com:'',kg:q.sell==='kg'?1:0});R()}
function prSave(){const o=org(),d=prD;d.lines=d.lines.filter(l=>l.q>0);if(!d.date||!d.guest.trim()||!d.lines.length||!d.com.trim())return toast(t('prreq'));const s=prSum(o,d);if(nv(d.adv)<0||nv(d.adv)>s)return toast(t('prbad'));o.pre=o.pre||[];const i=o.pre.findIndex(x=>x.id===d.id);if(i<0){d.id=uid();d.by=me().name;o.pre.push(d)}else o.pre[i]=d;prD=null;save(o,'Предзаказ '+d.date+' '+d.time)}
function prSt(id,st){const o=org(),r=(o.pre||[]).find(x=>x.id===id);if(!r)return;r.st=st;save(o,'Предзаказ '+r.date+': '+t('pr_'+st))}
let prCat='',prCalc='';
function prQ(i,d){const l=prD.lines[i];l.q=Math.max(0,Math.round((l.q+d)*100)/100);if(!l.q)prD.lines.splice(i,1);R()}
function prChip(i,k){const l=prD.lines[i];l.com=(l.com?l.com+', ':'')+t(k);R()}
function prFind(v){const s=v.trim().toLowerCase();document.querySelectorAll('.tile').forEach(e=>e.style.display=(s?e.textContent.toLowerCase().includes(s):!prCat||e.dataset.f===prCat)?'':'none')}
function preV(){const o=org();if(prD&&prBoss()){const d=prD,inp=(k,l,ty)=>`<div class="f"><label>${t(l)}</label><input type="${ty}" value="${esc(d[k]??'')}" oninput="prF('${k}',this.value)"></div>`;
const D=o.ttk.filter(q=>!q.pf&&q.price>0&&(q.status==='approved'||q.ap)),cats=o.folders.filter(f=>D.some(q=>q.folder===f.id));
return `<button class="btn s" onclick="prD=null;R()">${ic('arrowL',16)} ${t('back')}</button>
<div class="card grid2">${inp('guest','prg','text')}${inp('phone','phone','tel')}${inp('date','date','date')}${inp('time','prt2','time')}${inp('ppl','prp','number')}${inp('hall','prh','text')}</div>
<input placeholder="${t('lyf')}" oninput="prFind(this.value)"><div class="chips">${[{id:'',name:t('all')},...cats].map(f=>`<button class="btn s ${prCat===f.id?'p':''}" onclick="prCat='${f.id}';R()">${esc(tx(f.name))}</button>`).join('')}</div>
<div class="tiles">${D.map(q=>{const c=d.lines.find(l=>l.id===q.id);return `<button class="tile ${c?'on':''}" data-f="${q.folder||''}" style="${prCat&&q.folder!==prCat?'display:none':''}" onclick="prAdd('${q.id}')"><b>${esc(nm(q))}</b><small>${money(q.price||0,o.cur)}</small>${c?`<i>${n(c.q,2)}</i>`:''}</button>`}).join('')}</div>
${d.lines.map((l,i)=>`<div class="card"><div class="row"><b class="sp">${esc(nm(tBy(o,l.id)||l))}</b><button class="btn rnd" onclick="prQ(${i},${l.kg?-0.5:-1})">−</button><span>${n(l.q,2)} ${prU(l)}</span><button class="btn rnd" onclick="prQ(${i},${l.kg?0.5:1})">+</button></div>
<input placeholder="${t('prdc')}" value="${esc(l.com||'')}" oninput="prD.lines[${i}].com=this.value"><div class="chips">${['ch1','ch2','ch3'].map(k=>`<button class="btn s" onclick="prChip(${i},'${k}')">${t(k)}</button>`).join('')}</div></div>`).join('')}
<div class="card"><label>${t('prc2')} *</label><textarea oninput="prF('com',this.value)">${esc(d.com)}</textarea>
<div class="grid2"><div><label>${t('prs')}</label><input id="prs" type="number" step="any" value="${esc(d.sum)}" placeholder="${prAuto(o,d)}" oninput="prF('sum',this.value)"></div>${inp('adv','pra','number')}</div></div>
<div class="bar"><span class="sp">${t('prr')}<br><b id="prr">${money(prSum(o,d)-nv(d.adv),o.cur)}</b></span><button class="btn p" onclick="prSave()">${t('save')}</button></div>`}
const L=(o.pre||[]).filter(r=>prMine(o,r).length).sort((a,b)=>{const c=x=>x.st==='done'||x.st==='cancel'?1:0;return c(a)-c(b)||(a.date+a.time).localeCompare(b.date+b.time)}).slice(0,60);
const B=(r,st)=>`<button class="btn s" onclick="prSt('${r.id}','${st}')">${t('pr_'+st)}</button>`;
return `<div class="row"><h2 class="sp">${t('pre')}</h2>${prBoss()?`<button class="btn p" onclick="prCat='';prOpen()">+ ${t('add')}</button>`:''}</div>`+(L.map(r=>{const open=r.st==='new'||r.st==='cook';return `<div class="card"><div class="row"><b class="sp">${esc(r.date)} · ${esc(r.time)}</b><span class="badge ${r.st==='cook'?'b-m':r.st==='done'?'b-o':''}">${t('pr_'+r.st)}</span></div>
<small>${t('prp')}: ${esc(r.ppl)}${r.hall?' · '+esc(r.hall):''}</small>${prMine(o,r).map(l=>`<div class="ln"><div class="row"><span class="sp">${esc(nm(tBy(o,l.id)||l))}</span><b>${n(l.q,3)} ${prU(l)}</b></div>${l.com?`<div class="cm">${esc(l.com)}</div>`:''}</div>`).join('')}
<p style="white-space:pre-wrap"><b>${t('prc2')}:</b> ${esc(r.com)}</p>${prBoss()?`<div>${esc(r.guest)} ${esc(r.phone)}</div><div>${t('prs')}: ${money(prSum(o,r),o.cur)} · ${t('pra')}: ${money(nv(r.adv),o.cur)} · <b>${t('prr')}: ${money(prSum(o,r)-nv(r.adv),o.cur)}</b></div>`:''}
<div class="row"><button class="btn s" onclick="bqFrom('${r.id}')">${t('bqraw')}</button>${r.st==='new'?B(r,'cook'):''}${prBoss()&&open?B(r,'done')+B(r,'cancel')+`<button class="btn s" onclick="prOpen('${r.id}')">${t('openb')}</button>`:''}</div>${prCalc===r.id?bqV():''}</div>`}).join('')||`<div class="card">${t('none')}</div>`)}
const bell0=bellM;bellM=function(){bell0();const k=prNew(org()),m=$('md');if(k&&m)m.firstElementChild.insertAdjacentHTML('beforeend',`<button class="btn p" onclick="closeM();kt='pre';go('kitchen')">${t('pre')}: ${k}</button>`)};

/* ===== банкетный лист ===== */
let bqL=[];
function bqFrom(id){const o=org(),r=(o.pre||[]).find(x=>x.id===id);if(!r)return;prCalc=prCalc===id?'':id;bqL=prMine(o,r).map(l=>({id:l.id,q:l.q,kg:l.kg?1:0}));R()}
function bqData(){const o=lyOrg(org()),pf={},raw={},L=[];
const walk=(q,m,d)=>{if(d>3)return;q.lines.forEach(l=>{if(l.ref[0]!=='t')return;const s=tBy(o,l.ref.slice(2)),y=s&&calc(o,s).y;if(!y)return;const g=l.q*(l.u==='kg'?1000:1)*m;pf[s.id]=(pf[s.id]||0)+g;walk(s,g/y,d+1)})};
bqL.forEach(x=>{const q=tBy(o,x.id);if(!q||!vq(q))return;const y=calc(o,q).y,m=x.kg?(y?x.q*1000/y:0):x.q;L.push({x,q});if(q.pf)pf[q.id]=(pf[q.id]||0)+m*y;walk(q,m,0);need(o,q,m,raw,0)});
return{o,L,pf:Object.entries(pf).map(([id,g])=>[nm(tBy(o,id)),lyW(g)]),raw:Object.entries(raw).filter(a=>a[1]>0&&pBy(o,a[0])).map(([pid,v])=>{const p=pBy(o,pid);return{pid,p,q:p.u==='pc'?Math.ceil(v-1e-6):Math.round(v*1000)/1000}})}}
const bqRaw=D=>D.raw.map(r=>[nm(r.p),n(r.q,3)+' '+ul(r.p.u)]);
function bqPrint(){const D=bqData();prev(t('bq'),tbl([t('dish'),t('qty')],D.L.map(a=>[nm(a.q),n(a.x.q,3)+' '+(a.x.kg?ul('kg'):t('por').toLowerCase())]))+(D.pf.length?`<h4>${t('lyp')}</h4>`+tbl([t('name'),t('qty')],D.pf):'')+`<h4>${t('bqraw')}</h4>`+tbl([t('ing'),t('br')],bqRaw(D)))}
function bqReq(){const o=org(),u=me(),D=bqData(),L=D.raw.filter(r=>r.q>0).map(r=>({pid:r.pid,q:r.q}));if(!L.length)return;o.reqs=o.reqs||[];const sig=JSON.stringify(L);if(o.reqs.some(r=>r.st==='new'&&JSON.stringify(r.lines)===sig))return toast(t('bqdup'));o.reqs.push({id:uid(),date:tdy(),at:Date.now(),by:u.name,uid:u.id,dp:$('bqd')?$('bqd').value:u.dept,lines:L,note:t('bq')+': '+D.L.map(a=>a.q.name).join(', '),st:'new'});toast(t('rqsent'));save(o,'Внутренняя заявка из банкетного листа')}

/* ===== армянский ===== */


function setHy(el){const o=org(),x=(el.dataset.p?pBy:tBy)(o,el.dataset.i);x[el.dataset.k]=el.value.trim();save(o,undefined,true)}
function hyM(){modal(t('hyb'),org().prods.map(p=>`<label>${esc(p.name)}</label><input data-p="1" data-i="${p.id}" data-k="nh" value="${esc(p.nh||'')}" onchange="setHy(this)">`).join(''))}
function bqV(){const D=bqData(),o=D.o,u=me();
const tb=(h,r)=>`<div class="scroll"><table style="min-width:0"><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(a=>`<tr>${a.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
return (D.pf.length?`<h3>${t('lyp')}</h3>`+tb([t('name'),t('qty')],D.pf):'')+`<h3>${t('bqraw')}</h3>${tb([t('ing'),t('br')],bqRaw(D))}${u.role==='owner'?`<select id="bqd">${o.depts.map(x=>`<option value="${x.id}">${esc(tx(x.name))}</option>`).join('')}</select>`:''}<div class="row"><button class="btn p" onclick="bqReq()">${t('bqreq')}</button><button class="btn" onclick="bqPrint()">${t('pdf')}</button></div>`}

/* ===== проработка из ТТК, подписи трёх руководителей ===== */
const isMng=u=>u.role==='owner'||u.role==='manager'||!!u.head;
actElig=function(o,a,u){return isMng(u)?['own','mgr','head'].filter(k=>!a.sign[k]).slice(0,1):[]};
function syncAct(o,a){const q=tBy(o,a.ref);if(!q)return;const old=a.lines;a.lines=q.lines.map(l=>{const src=l.ref[0]==='t'?tBy(o,l.ref.slice(2)):pBy(o,l.ref.slice(2));if(!src)return null;const x=lc(o,l,0,[q.id]),b=Math.round(x.b),p=old.find(z=>z.ref===l.ref&&z.b===b);return p||{ref:l.ref,n:src.name,b,nt:Math.round(x.n),y:Math.round(x.y)}}).filter(Boolean);a.name=q.name;a.yfin=Math.round(calc(o,q).y);delete a.stale}
function goAct(){const o=org(),q=tBy(o,sel);if(!q||!q.lines.length)return toast(t('none'));let a=actFor(o,q.id);if(!a||a.st==='approved')a=mkAct(o,'dish',q.id);else if(a.stale)syncAct(o,a);sel=null;scr='docs';ac=a.id;R();scrollTo(0,0)}
function actUpd(){const o=org(),a=o.acts.find(x=>x.id===ac),q=a&&tBy(o,a.ref);if(!q||a.st==='approved'||!allow('ttk'))return;a.lines.forEach(al=>{const l=q.lines.find(x=>x.ref===al.ref);if(l&&al.ref[0]==='p'&&al.b&&al.nt){l.w=Math.round((1-al.nt/al.b)*1000)/10;l.s=Math.round((1-al.y/al.nt)*1000)/10}});toast(t('saved'));save(o,'ТТК обновлена по акту: '+q.name)}
const actV0=actV;actV=function(o,a){if(a.st!=='approved'&&a.stale)syncAct(o,a);let h=actV0(o,a);if(a.type!=='dish'||a.st==='approved')return h;const q=tBy(o,a.ref),y=q?Math.round(calc(o,q).y):0,few=o.staff.filter(isMng).length<3;
return (few?`<div class="card err">${t('few3')}</div>`:'')+(q&&allow('ttk')&&Math.abs(a.yfin-y)>0?`<div class="card">${t('ydif')}: ${n(y,0)} → ${n(a.yfin,0)} ${ul('g')}<br><button class="btn s" onclick="actUpd()">${t('updttk')}</button></div>`:'')+h};

/* ===== слияние записей, сегодня, календарь, уведомления ===== */
const MG={pre:'pre',doc:'acts'},stm={};
const recJ=r=>JSON.stringify(Object.assign({},r,{u:0}));
function stamp(o){Object.values(MG).forEach(k=>(o[k]||[]).forEach(r=>{const j=recJ(r),h=stm[r.id];if(h!==undefined&&h!==j)r.u=Date.now();else if(h===undefined&&!r.u)r.u=Date.now();stm[r.id]=j}))}
function mergeRec(k,mine,theirs){const M=new Map((theirs||[]).map(r=>[r.id,r]));(mine||[]).forEach(a=>{const b=M.get(a.id);if(!b)return M.set(a.id,a);const w=(a.u||0)>(b.u||0)?a:b;if(k==='acts'&&a.st==='review'&&b.st==='review'&&a.sent===b.sent)w.sign=Object.assign({},(w===a?b:a).sign,w.sign);if(k==='ords'){const l=w===a?b:a,gone=[...new Set([...(a.gone||[]),...(b.gone||[])])],L=new Map((w.lines||[]).map(z=>[z.k,z]));(l.lines||[]).forEach(y=>{const z=L.get(y.k);if(!z)L.set(y.k,y);else{z.rd=z.rd||y.rd;z.sv=z.sv||y.sv;z.s=z.s||y.s;z.x=z.x||y.x}});w.lines=[...L.values()].filter(z=>!gone.includes(z.k));w.gone=gone}M.set(a.id,w)});return [...M.values()]}
const ap0=applyPart;applyPart=function(o,p,d,ts){const k=MG[p],mine=k&&o[k];ap0(o,p,d,ts);if(k&&mine){o[k]=mergeRec(k,mine,o[k]);o[k].forEach(r=>stm[r.id]=recJ(r))}};
async function putPart(ref,p,data){const doc=ref.collection('parts').doc(p),k=MG[p];if(!k||!navigator.onLine)return doc.set(data);return db.runTransaction(async x=>{const s=await x.get(doc),old=s.exists&&s.data().d;if(old&&old[k])data.d[k]=JSON.parse(JSON.stringify(mergeRec(k,data.d[k],old[k])));x.set(doc,data)}).catch(e=>{delete PH[pkey(org(),p)];throw e})}
const dayS=i=>{const d=new Date(Date.parse(tdy())+i*864e5);return d.toISOString().slice(0,10)};
const prOn=(o,d)=>(o.pre||[]).filter(r=>r.date===d&&r.st!=='cancel'&&prMine(o,r).length).sort((a,b)=>a.time.localeCompare(b.time));
const prRow=(o,r)=>`<div class="ln"><b>${esc(r.time)}</b> · ${t('prp')}: ${esc(r.ppl)} ${r.hall?'· '+esc(r.hall):''} <span class="badge">${t('pr_'+r.st)}</span><br><small>${prMine(o,r).map(l=>esc(nm(tBy(o,l.id)||l))+' × '+n(l.q,2)+(l.com?' ('+esc(l.com)+')':'')).join(', ')}</small></div>`;
const td0=todayV;todayV=function(){const o=org();const b=document.createElement('template');b.innerHTML=td0();const c=b.content.firstElementChild,h=[0,1].map(i=>{const L=prOn(o,dayS(i));return !L.length&&i?'':`<div class="card" style="cursor:pointer" onclick="kt='pre';go('kitchen')"><h3>${t(i?'tmrw':'prtd')}</h3>${L.map(r=>prRow(o,r)).join('')||t('none')}</div>`}).join('');if(!c)return h+td0();c.insertAdjacentHTML('afterend',h);return b.innerHTML};
let calM=0,calD='';
function calV(){const o=org(),b=new Date(tdy()+'T12:00:00Z');b.setUTCDate(1);b.setUTCMonth(b.getUTCMonth()+calM);const ym=b.toISOString().slice(0,7),len=new Date(Date.UTC(b.getUTCFullYear(),b.getUTCMonth()+1,0)).getUTCDate(),pad=(b.getUTCDay()+6)%7;
let c='<i></i>'.repeat(pad);for(let i=1;i<=len;i++){const d=ym+'-'+String(i).padStart(2,'0'),k=prOn(o,d).length;c+=`<button class="btn s ${d===calD?'p':''}" style="padding:4px 0;${d===tdy()?'outline:2px solid var(--ac)':''}" onclick="calD='${d}';R()">${i}<br><small>${k?'●'+k:'&nbsp;'}</small></button>`}
return `<div class="card"><div class="row"><button class="btn s" onclick="calM--;R()">‹</button><b class="sp" style="text-align:center">${ym}</b><button class="btn s" onclick="calM++;R()">›</button></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">${c}</div>${calD?`<h3>${calD}</h3>`+(prOn(o,calD).map(r=>prRow(o,r)).join('')||t('none')):''}</div>`}
const pv0=preV;preV=function(){return prD?pv0():calV()+pv0()};
const bl0=bellM;bellM=function(){bl0();const m=$('md');if(!m)return;const o=org(),key='rk_seen_'+me().id;let seen=[];try{seen=JSON.parse(localStorage[key]||'[]')}catch(e){}
m.querySelectorAll('a[data-i]').forEach(a=>{const r=(o.appr||[]).find(x=>x.id===a.dataset.i);if(!r)return;if(r.st!=='pending'&&r.at<Date.now()-14*864e5)return a.parentNode.remove();const id=r.id+r.st;if(!seen.includes(id)){a.parentNode.classList.add('unread');seen.push(id)}});
try{localStorage[key]=JSON.stringify(seen.slice(-500))}catch(e){}};


const R0=R;R=function(){R0();const a=document.querySelector('#ct button.p[onclick^="kt="]');if(a){const p=a.parentNode;p.scrollLeft=a.offsetLeft-p.offsetLeft-(p.clientWidth-a.offsetWidth)/2}};
/* удалённые акты не должны возвращаться при слиянии */

PARTS.doc.push('delA');PK.push('delA');
const dead=(o,d)=>{const x=[...new Set([...(o.delA||[]),...(d||[])])];if(x.length){o.delA=x;o.acts=(o.acts||[]).filter(a=>!x.includes(a.id))}};
const ap1=applyPart;applyPart=function(o,p,d,ts){const mine=o.delA;ap1(o,p,d,ts);if(p==='doc')dead(o,mine)};
const pp0=putPart;putPart=function(ref,p,data){if(p!=='doc'||!navigator.onLine)return pp0(ref,p,data);const doc=ref.collection('parts').doc(p);return db.runTransaction(async x=>{const s=await x.get(doc),old=(s.exists&&s.data().d)||{},m={acts:mergeRec('acts',data.d.acts,old.acts),delA:data.d.delA};dead(m,old.delA);x.set(doc,{ts:data.ts,d:JSON.parse(JSON.stringify(Object.assign({},data.d,m)))})}).catch(e=>{delete PH[pkey(org(),p)];throw e})};
const dd0=doActDel;doActDel=function(){const o=org(),a=o.acts.find(x=>x.id===ac);if(a&&a.st==='draft')(o.delA=o.delA||[]).push(a.id);return dd0.apply(this,arguments)};
