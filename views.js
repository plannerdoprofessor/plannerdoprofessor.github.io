/* ===== Telas: Início, Agenda, Chamada, Planos, Grade, Notas ===== */
'use strict';
const EVT={aula:['Aula/atividade especial','#1b6aa0'],avaliacao:['Avaliação/prova','#c62f2f'],entrega:['Entrega/prazo','#a8670a'],festa:['Festa/evento escolar','#bb3f74'],
 reuniao_ped:['Reunião pedagógica','#6a4fb8'],reuniao_pais:['Reunião de pais','#7d3fa8'],conselho:['Conselho de classe','#4a6b8a'],feriado:['Feriado/recesso','#5d6970'],
 formacao:['Formação','#2d5c4c'],passeio:['Passeio/excursão','#1f8a6b'],aniv:['Aniversário','#e08a00'],outro:['Outro','#7a7a7a']};
const evC=t=>(EVT[t]||EVT.outro)[1];
const slug=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'x';
function grade(){const g=get('cfg','grade-'+viewAno())||(viewAno()===anoAtivo()?get('cfg','grade'):null)||{};return Object.assign({dias:[1,2,3,4,5],per:[],cel:{}},clone(g))}
function weekday(s){return pd(s).getDay()}
function itemsOn(d){const out=[];const md=d.slice(5);
 all('eventos').forEach(e=>{if(e.data&&d>=e.data&&d<=(e.fim||e.data))out.push({k:'ev',t:e.titulo,c:evC(e.tipo),tipo:EVT[e.tipo]?.[0],h:e.hi,id:e.id})});
 all('reunioes').forEach(r=>{if(r.data===d)out.push({k:'re',t:r.titulo||'Reunião',c:r.tipo==='ped'?evC('reuniao_ped'):evC('reuniao_pais'),tipo:r.tipo==='ped'?'Reunião pedagógica':'Reunião de pais',h:r.hora,id:r.id})});
 all('alunos').forEach(a=>{if(!a.inativo&&a.nasc&&a.nasc.slice(5)===md)out.push({k:'an',t:'Aniversário: '+a.nome.split(' ')[0],c:evC('aniv'),tipo:'Aniversário',id:a.id})});
 return out.sort((a,b)=>(a.h||'99').localeCompare(b.h||'99'))}
function openItem(it){if(it.k==='ev')editEvento(it.id);else if(it.k==='re')go('reunioes',{edit:it.id});else go('alunos',{aluno:it.id})}

/* ---------------- INÍCIO ---------------- */
V.inicio=()=>{const p=prefs(),hj=today(),h=new Date().getHours(),sau=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
 const ts=turmas(),g=grade(),wd=new Date().getDay();
 let html=`<section class="hero ${p.capa?'capa':''}" ${p.capa?`style="background-image:linear-gradient(90deg,color-mix(in srgb,var(--pri) 92%,transparent),color-mix(in srgb,var(--pri) 35%,transparent)),url(${esc(p.capa)})"`:''}>${p.foto?`<img class="me" src="${esc(p.foto)}" alt="">`:p.mascote===false?'':'<svg class="owl"><use href="#owl"/></svg>'}<div><h2>${sau}${p.nome?', '+esc(p.nome.split(' ')[0]):''}!</h2><p>${esc(fdl(hj))}${p.escola?' · '+esc(p.escola):''}</p>
 <div class="quick"><button class="btn sm" data-act="goChamada">${ic('check')}Fazer chamada</button><button class="btn sm" data-act="novoPlano">${ic('book')}Planejar aula</button><button class="btn sm" data-act="novoRel">${ic('doc')}Novo relatório</button><button class="btn sm" data-act="novaAnot">${ic('note')}Anotar</button></div></div></section>`;
 if(!ts.length)return html+`<div class="card"><h3>Vamos começar? É rapidinho.</h3><div class="list">
  <div class="li">${ic('cog')}<span class="sp"><b>1. Seu nome e escola</b><br><span class="mut small">Aparecem nos relatórios exportados.</span></span><button class="btn sm" data-act="goConfig">Abrir</button></div>
  <div class="li">${ic('home')}<span class="sp"><b>2. Cadastre sua(s) escola(s)</b><br><span class="mut small">Trabalha em mais de uma? Cadastre todas — cada uma com seu horário.</span></span><button class="btn sm" data-act="novaEscola">Cadastrar escola</button></div>
  <div class="li">${ic('users')}<span class="sp"><b>3. Crie suas turmas</b><br><span class="mut small">Educação Infantil, Fundamental ou Médio — com o regime de avaliação de cada escola.</span></span><button class="btn sm pri" data-act="novaTurma">Criar turma</button></div>
  <div class="li">${ic('users')}<span class="sp"><b>4. Adicione os alunos</b><br><span class="mut small">Cole a lista de nomes de uma vez; depois complete a ficha de cada um.</span></span></div>
  <div class="li">${ic('grid')}<span class="sp"><b>5. Monte sua grade de horários</b> <span class="chip gray">opcional</span><br><span class="mut small">Os planos de aula se organizam por ela.</span></span></div></div>
  <div class="alert info" style="margin-top:14px">${ic('spark')}<span class="sp">Quer ver tudo funcionando antes? Abra a turma modelo: dados fictícios com todos os recursos preenchidos, separados dos seus.</span><button class="btn sm" data-act="demo">Ver turma modelo</button></div>
  ${DRV.tc&&!DRV.tok?`<div class="alert amb" style="margin-top:10px">${ic('alert')}<span class="sp">Já usa o planner em outro aparelho? Conecte seu Google Drive para trazer seus dados.</span><button class="btn sm" data-act="drive">Conectar Drive</button></div>`:''}</div>`;
 // aulas de hoje
 const aulas=g.per.map((pe,i)=>({pe,i,c:g.cel[wd+'_'+i]})).filter(x=>x.c&&(x.c.turma||x.c.comp));
 const aulasH=aulas.length?`<div class="list">${aulas.map(({pe,i,c})=>{if(matCor(c.comp).vaga)return`<div class="li"><span class="b" style="width:52px">${esc(pe.ini)}</span><span class="sp">${matChip(c.comp)}${c.turma?' <span class="small mut">'+esc(turmaNome(get('turmas',c.turma),true))+(c.esp?' com '+esc(c.esp):'')+'</span>':''}<br><span class="small">${c.ativ?'Você: '+esc(c.ativ):'Horário livre para outra atividade'}</span></span><span class="chip gray">Vaga</span></div>`;const pl=all('planos').find(x=>x.data===hj&&x.turma===c.turma&&String(x.slot)===String(i));
   return`<div class="li click" data-act="${pl?'abrePlano':'planejar'}" data-id="${pl?.id||''}" data-slot="${i}" data-turma="${esc(c.turma)}" data-comp="${esc(c.comp||'')}"><span class="b" style="width:52px">${esc(pe.ini)}</span><span class="sp"><b>${esc(turmaNome(get('turmas',c.turma),true))}</b> ${matChip(c.comp)}<br><span class="small ${pl?'':'mut'}">${pl?esc(pl.titulo||'Plano pronto'):'Sem plano — toque para planejar'}</span></span>${pl?'<span class="chip grn">Planejado</span>':'<span class="chip amb">Planejar</span>'}</div>`}).join('')}</div>`
  :`<p class="mut">${wd===0||wd===6?'Hoje não há aulas na sua grade. Bom descanso!':'Nenhuma aula na grade para hoje.'} <a href="#grade">Montar grade</a></p>`;
 const chamH=ts.map(t=>{const c=get('chamadas',t.id+'_'+hj),n=alunosDe(t.id).length,f=c?Object.values(c.regs||{}).filter(r=>r.s).length:0;
  return`<div class="li click" data-act="goChamada" data-turma="${t.id}"><span class="sp b">${esc(turmaNome(t,true))}</span>${f?`<span class="chip grn">${f}/${n} registrados</span>`:'<span class="chip amb">Pendente</span>'}</div>`}).join('');
 const prox=[];for(let i=0;i<15;i++){const d=addDays(hj,i);itemsOn(d).forEach(it=>prox.push({...it,d}))}
 const tarefas=all('tarefas').filter(t=>!t.feito).sort((a,b)=>(a.prazo||'9').localeCompare(b.prazo||'9')).slice(0,7);
 const mes=hj.slice(5,7),aniv=all('alunos').filter(a=>!a.inativo&&a.nasc&&a.nasc.slice(5,7)===mes).sort((a,b)=>a.nasc.slice(8).localeCompare(b.nasc.slice(8)));
 // atenção
 const att=[];all('alunos').filter(a=>!a.inativo).forEach(a=>{const r=regsAluno(a.id).slice(-10);const f=r.filter(x=>x.s==='F').length;const lastH=r.filter(x=>x.h).slice(-3);
  if(f>=3)att.push([a,f+' faltas nos últimos '+r.length+' registros','red']);if(lastH.length>=2&&lastH.filter(x=>x.h<=2).length>=2)att.push([a,'Dias difíceis recentes (humor)','amb'])});
 html+=`<div class="grid2"><div style="display:flex;flex-direction:column;gap:16px">
  ${modOn('grade')||modOn('planos')?`<div class="card"><h3>${ic('book')}Aulas de hoje</h3>${aulasH}</div>`:''}
  <div class="card"><h3>${ic('cal')}Próximos 15 dias</h3>${prox.length?`<div class="list">${prox.slice(0,10).map(it=>`<div class="li click" data-act="openIt" data-k="${it.k}" data-id="${it.id}"><span class="b small" style="width:58px">${esc(fd(it.d).slice(0,5))}</span><span class="ev" style="background:${it.c};width:8px;height:28px;padding:0"></span><span class="sp">${esc(it.t)}<br><span class="small mut">${esc(it.tipo||'')}${it.h?' · '+esc(it.h):''}</span></span></div>`).join('')}</div>`:'<p class="mut">Nada marcado. <a href="#agenda">Abrir agenda</a></p>'}</div>
 </div><div style="display:flex;flex-direction:column;gap:16px">
  ${modOn('chamada')?`<div class="card"><h3>${ic('check')}Chamada de hoje</h3><div class="list">${chamH}</div></div>`:''}
  ${att.length?`<div class="card"><h3>${ic('alert')}Pede atenção</h3><div class="list">${att.slice(0,6).map(([a,t,c])=>`<div class="li click" data-act="abreAluno" data-id="${a.id}">${avatar(a)}<span class="sp"><b>${esc(a.nome)}</b><br><span class="chip ${c}">${esc(t)}</span></span></div>`).join('')}</div></div>`:''}
  ${!modOn('anotacoes')?'':`<div class="card"><h3>${ic('note')}Tarefas<span class="sp"></span><button class="btn sm soft" data-act="novaTarefa">${ic('plus')}</button></h3>${tarefas.length?tarefas.map(t=>`<label class="task"><input type="checkbox" data-act="feito" data-id="${t.id}"><span class="sp">${esc(t.titulo)}</span>${t.prazo?`<span class="chip ${t.prazo<hj?'red':'gray'}">${esc(fd(t.prazo).slice(0,5))}</span>`:''}</label>`).join(''):'<p class="mut">Tudo em dia!</p>'}</div>`}
  ${aniv.length?`<div class="card"><h3>${ic('party')}Aniversários de ${MESES[+mes-1]}</h3><div class="list">${aniv.map(a=>`<div class="li click" data-act="abreAluno" data-id="${a.id}">${avatar(a)}<span class="sp">${esc(a.nome)}</span><span class="chip ${a.nasc.slice(5)===hj.slice(5)?'grn':'gray'}">${esc(a.nasc.slice(8))}/${mes}</span></div>`).join('')}</div></div>`:''}
 </div></div>`;return html};
ACT.goChamada=b=>go('chamada',{turma:b.dataset.turma||''});ACT.novoPlano=()=>editPlano();ACT.novoRel=()=>go('relatorios',{edit:'novo'});ACT.novaAnot=()=>editAnot();ACT.novaTarefa=()=>editTarefa();
ACT.goConfig=()=>go('config');ACT.novaTurma=()=>editTurma();ACT.abreAluno=b=>go('alunos',{aluno:b.dataset.id});ACT.abrePlano=b=>editPlano(b.dataset.id);
ACT.planejar=b=>editPlano(null,{data:today(),turma:b.dataset.turma,slot:b.dataset.slot,comp:b.dataset.comp});
ACT.openIt=b=>openItem({k:b.dataset.k,id:b.dataset.id});
ACT.feito=b=>{const t=get('tarefas',b.dataset.id);if(t){t.feito=b.checked;put('tarefas',t);setTimeout(render,350)}};

/* registros de presença/humor de um aluno */
function regsAluno(aid,de,ate){const out=[];all('chamadas').forEach(c=>{const r=c.regs?.[aid];if(r&&(r.s||r.h||r.o)&&(!de||c.data>=de)&&(!ate||c.data<=ate))out.push({data:c.data,...r})});return out.sort((a,b)=>a.data.localeCompare(b.data))}

/* ---------------- AGENDA ---------------- */
V.agenda=()=>{const hj=today();const m=SUB.mes||hj.slice(0,7);const[y,mo]=m.split('-').map(Number);const first=new Date(y,mo-1,1);const start=addDays(iso(first),-first.getDay());
 const sel=SUB.dia||hj;let cells='';
 for(let i=0;i<42;i++){const d=addDays(start,i);if(i>=35&&d.slice(0,7)!==m)break;const its=itemsOn(d),pl=all('planos').filter(p=>p.data===d).length;
  cells+=`<button class="d ${d.slice(0,7)!==m?'out':''} ${d===hj?'today':''} ${d===sel?'sel':''}" data-act="dia" data-d="${d}"><span class="row" style="gap:4px"><span class="n">${+d.slice(8)}</span>${pl?`<span class="chip gray" style="font-size:10.5px;padding:0 6px">${pl} aula${pl>1?'s':''}</span>`:''}</span>${its.slice(0,3).map(it=>`<span class="ev" style="background:${it.c}">${esc(it.t)}</span>`).join('')}${its.length>3?`<span class="small mut">+${its.length-3}</span>`:''}</button>`}
 const its=itemsOn(sel),pls=all('planos').filter(p=>p.data===sel);
 const lista=SUB.lista;const up=all('eventos').filter(e=>(e.fim||e.data)>=hj).sort((a,b)=>a.data.localeCompare(b.data));
 return`<div class="toolbar"><div class="row"><button class="iconbtn" data-act="mes" data-n="-1" aria-label="Mês anterior">${ic('left')}</button><h2 style="min-width:190px;text-align:center;text-transform:capitalize">${MESES[mo-1]} ${y}</h2><button class="iconbtn" data-act="mes" data-n="1" aria-label="Próximo mês">${ic('right')}</button><button class="btn sm" data-act="mes" data-n="0">Hoje</button></div>
 <span class="sp"></span><div class="tabs" style="margin:0"><button class="${lista?'':'on'}" data-act="calv" data-v="">Calendário</button><button class="${lista?'on':''}" data-act="calv" data-v="1">Lista de eventos</button></div><button class="btn pri" data-act="novoEv" data-d="${sel}">${ic('plus')}Evento</button></div>
 ${lista?`<div class="card">${up.length?`<div class="list">${up.map(e=>{const ck=e.check||[];const ok=ck.filter(c=>c.ok).length;return`<div class="li click" data-act="openIt" data-k="ev" data-id="${e.id}"><span class="ev" style="background:${evC(e.tipo)};width:8px;height:36px;padding:0"></span><span class="sp"><b>${esc(e.titulo)}</b><br><span class="small mut">${esc(fd(e.data))}${e.fim&&e.fim!==e.data?' a '+esc(fd(e.fim)):''} · ${esc(EVT[e.tipo]?.[0]||'')}${e.local?' · '+esc(e.local):''}</span></span>${ck.length?`<span class="chip ${ok===ck.length?'grn':'amb'}">${ok}/${ck.length} itens</span>`:''}</div>`}).join('')}</div>`:empty('Nenhum evento futuro. Que tal já marcar a festa junina, o dia da família ou as reuniões de pais?')}</div>`
 :`<div class="grid2 g21"><div><div class="cal">${DIAS3.map(d=>`<div class="wd">${d}</div>`).join('')}${cells}</div>
  <div class="legend" style="margin-top:10px">${['avaliacao','festa','reuniao_ped','reuniao_pais','feriado','aniv'].map(k=>`<span><i style="background:${evC(k)}"></i>${EVT[k][0]}</span>`).join('')}</div></div>
  <div class="card"><h3 style="text-transform:capitalize">${esc(fdl(sel))}</h3>
   ${its.length?`<div class="list">${its.map(it=>`<div class="li click" data-act="openIt" data-k="${it.k}" data-id="${it.id}"><span class="ev" style="background:${it.c};width:8px;height:30px;padding:0"></span><span class="sp">${esc(it.t)}<br><span class="small mut">${esc(it.tipo||'')}${it.h?' · '+esc(it.h):''}</span></span></div>`).join('')}</div>`:'<p class="mut">Nada marcado neste dia.</p>'}
   <h3 style="margin-top:14px">${ic('book')}Aulas planejadas</h3>${pls.length?`<div class="list">${pls.map(p=>`<div class="li click" data-act="abrePlano" data-id="${p.id}"><span class="sp"><b>${esc(get('turmas',p.turma)?.nome||'')}</b> · ${esc(p.comp||'')}<br><span class="small">${esc(p.titulo||'')}</span></span></div>`).join('')}</div>`:'<p class="mut small">Nenhum plano para este dia.</p>'}
   <div class="row" style="margin-top:12px"><button class="btn sm soft" data-act="novoEv" data-d="${sel}">${ic('plus')}Evento</button><button class="btn sm soft" data-act="planejarDia" data-d="${sel}">${ic('plus')}Plano</button><button class="btn sm soft" data-act="novaReu" data-d="${sel}">${ic('plus')}Reunião</button></div></div></div>`}`};
ACT.mes=b=>{const n=+b.dataset.n,hj=today();if(!n){SUB.mes=hj.slice(0,7);SUB.dia=hj}else{const[y,m]=(SUB.mes||hj.slice(0,7)).split('-').map(Number);const d=new Date(y,m-1+n,1);SUB.mes=iso(d).slice(0,7)}render()};
ACT.dia=b=>{SUB.dia=b.dataset.d;render();if(matchMedia('(max-width:980px)').matches)$('.grid2>.card')?.scrollIntoView({behavior:'smooth'})};
ACT.calv=b=>{SUB.lista=!!b.dataset.v;render()};ACT.novoEv=b=>editEvento(null,{data:b.dataset.d});ACT.planejarDia=b=>editPlano(null,{data:b.dataset.d});
ACT.novaReu=b=>go('reunioes',{edit:'novo',data:b.dataset.d});
function editEvento(id,pre={}){const e=id?get('eventos',id):{tipo:'festa',data:pre.data||today(),check:[]};if(!e)return;
 modal({title:id?'Evento':'Novo evento',wide:true,del:id?()=>{del('eventos',id);render()}:null,
  body:`<div class="fg">${F('Título',inp('titulo',e.titulo,'text','placeholder="Ex.: Festa junina, Dia da família"'),'full')}${F('Tipo',sel('tipo',Object.entries(EVT).filter(([k])=>k!=='aniv').map(([k,v])=>[k,v[0]]),e.tipo))}
  ${F('Data',inp('data',e.data,'date'))}${F('Até (opcional)',inp('fim',e.fim,'date'))}${F('Início',inp('hi',e.hi,'time'))}${F('Fim',inp('hf',e.hf,'time'))}${F('Local',inp('local',e.local))}${F('Turma',sel('turma',turmaOpts('Todas / escola'),e.turma))}
  ${F('Descrição e organização',ta('desc',e.desc,'placeholder="Programação, apresentações, figurinos, comidas, combinados com as famílias…"'),'full')}</div>
  <h3 style="margin:16px 0 8px">Checklist do evento</h3><div id="ck">${(e.check||[]).map((c,i)=>ckRow(c,i)).join('')}</div>
  <div class="row" style="margin-top:8px"><input id="ckn" placeholder="Adicionar item (ex.: enviar bilhete às famílias)" style="flex:1"><button class="btn sm" data-ckadd>Adicionar</button></div>`,
  onOpen:md=>{const add=()=>{const v=$('#ckn',md).value.trim();if(!v)return;$('#ck',md).insertAdjacentHTML('beforeend',ckRow({t:v,ok:false},Date.now()));$('#ckn',md).value=''};
   $('[data-ckadd]',md).onclick=add;$('#ckn',md).onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();add()}};md.addEventListener('click',ev=>{if(ev.target.closest('[data-ckdel]'))ev.target.closest('.task').remove()})},
  save:md=>{const f=form(md);if(!f.titulo){toast('Dê um título ao evento');return false}const check=$$('#ck .task',md).map(r=>({t:$('[data-t]',r).value,ok:$('[type=checkbox]',r).checked})).filter(c=>c.t);
   put('eventos',Object.assign(e,f,{check}));toast('Evento salvo');render()}})}
const ckRow=(c,i)=>`<div class="task"><input type="checkbox" ${c.ok?'checked':''}><input data-t value="${esc(c.t)}" style="flex:1;min-height:36px"><button class="iconbtn sm ghost" data-ckdel aria-label="Remover">${ic('x')}</button></div>`;

/* ---------------- CHAMADA ---------------- */
V.chamada=()=>{const ts=turmas();if(!ts.length)return empty('Crie uma turma e adicione alunos para fazer a chamada.','<button class="btn pri" data-act="novaTurma">Criar turma</button>');
 const tid=SUB.turma||curTurma();if(SUB.turma)setTurma(tid);const d=SUB.data||today();const doc=get('chamadas',tid+'_'+d)||{regs:{}};const als=alunosDe(tid);
 const cnt={P:0,F:0,FJ:0,A:0};als.forEach(a=>{const s=doc.regs?.[a.id]?.s;if(s)cnt[s]++});
 return`<div class="toolbar">${F('Turma',sel('t',turmaOpts(),tid,'id="chT"'))}<div class="row" style="align-items:end"><button class="iconbtn" data-act="chDia" data-n="-1" aria-label="Dia anterior">${ic('left')}</button>${F('Data',inp('d',d,'date','id="chD"'))}<button class="iconbtn" data-act="chDia" data-n="1" aria-label="Próximo dia">${ic('right')}</button></div>
  <span class="sp"></span><button class="btn soft" data-act="todosP">${ic('check')}Todos presentes</button></div>
 <div class="kpis" id="chK"><div class="kpi"><b>${cnt.P+cnt.A}</b><span>presentes${cnt.A?` (${cnt.A} atraso)`:''}</span></div><div class="kpi"><b style="color:var(--red)">${cnt.F+cnt.FJ}</b><span>faltas${cnt.FJ?` (${cnt.FJ} justif.)`:''}</span></div><div class="kpi"><b>${als.length-cnt.P-cnt.F-cnt.FJ-cnt.A}</b><span>sem registro</span></div></div>
 ${als.length?`<div class="card" style="padding:0">${als.map(a=>{const r=doc.regs?.[a.id]||{};const al=[a.alergias,a.restricoes].filter(Boolean).join(' · ');
  return`<div class="att" data-a="${a.id}"><div class="nm">${avatar(a)}<span><span class="click" data-act="abreAluno" data-id="${a.id}" style="cursor:pointer">${esc(a.nome)}</span>${al?`<br><span class="chip red alergy" title="${esc(al)}">${ic('alert')}${esc(al.length>28?al.slice(0,28)+'…':al)}</span>`:''}${a.pei?' <span class="chip amb">PEI</span>':''}</span></div>
  <div class="seg">${['P','F','FJ','A'].map(s=>`<button data-st="${s}" data-v="${s}" class="${r.s===s?'on':''}" title="${STATUS[s]}">${s}</button>`).join('')}</div>
  <div class="emo">${[1,2,3,4,5].map(h=>`<button data-h="${h}" class="${r.h===h?'on':''}" title="${EMO[h].t}" aria-label="${EMO[h].t}">${EMO[h].e}</button>`).join('')}</div>
  <input class="ob" data-o placeholder="Como foi o dia? (observação)" value="${esc(r.o||'')}"></div>`}).join('')}</div>
  ${F('Registro do dia da turma',ta('obs',doc.obs,'id="chObs" placeholder="Atividades realizadas, ocorrências, recados para lembrar…"'),'card')}
  <p class="mut small">Salva sozinho a cada toque. P = presente · F = falta · FJ = falta justificada · A = atraso.</p>`
 :empty('Esta turma ainda não tem alunos.','<button class="btn pri" data-act="novoAluno">Adicionar alunos</button>')}`};
A.chamada=()=>{const tid=$('#chT')?.value,d=$('#chD')?.value;if(!tid)return;
 $('#chT').onchange=e=>{SUB.turma=e.target.value;setTurma(SUB.turma);render()};$('#chD').onchange=e=>{SUB.data=e.target.value;render()};
 const docOf=()=>{const k=tid+'_'+d;return get('chamadas',k)||{id:k,turma:tid,data:d,regs:{},obs:''}};
 const set=(aid,f,v)=>{const doc=docOf();doc.regs[aid]=Object.assign({},doc.regs[aid],{[f]:v});if(f==='h'&&!doc.regs[aid].s)doc.regs[aid].s='P';put('chamadas',doc);return doc.regs[aid]};
 const kp=()=>{const doc=docOf(),c={P:0,F:0,FJ:0,A:0},n=alunosDe(tid).length;Object.values(doc.regs).forEach(r=>{if(r.s)c[r.s]++});const k=$$('#chK .kpi b');if(k.length){k[0].textContent=c.P+c.A;k[1].textContent=c.F+c.FJ;k[2].textContent=n-c.P-c.F-c.FJ-c.A}};
 $('#main').onclick=e=>{const row=e.target.closest('.att');if(!row)return;const aid=row.dataset.a;const st=e.target.closest('[data-st]'),h=e.target.closest('[data-h]');
  if(st){const cur=docOf().regs[aid]?.s;const r=set(aid,'s',cur===st.dataset.st?'':st.dataset.st);$$('[data-st]',row).forEach(b=>b.classList.toggle('on',b.dataset.st===r.s));kp()}
  if(h){const v=+h.dataset.h,cur=docOf().regs[aid]?.h;const r=set(aid,'h',cur===v?0:v);$$('[data-h]',row).forEach(b=>b.classList.toggle('on',+b.dataset.h===r.h));$$('[data-st]',row).forEach(b=>b.classList.toggle('on',b.dataset.st===r.s));kp()}};
 $('#main').oninput=e=>{if(e.target.matches('[data-o]'))set(e.target.closest('.att').dataset.a,'o',e.target.value);if(e.target.id==='chObs'){const doc=docOf();doc.obs=e.target.value;put('chamadas',doc)}}};
ACT.chDia=b=>{SUB.data=addDays(SUB.data||today(),+b.dataset.n);SUB.turma=$('#chT').value;render()};
ACT.todosP=()=>{const tid=$('#chT').value,d=$('#chD').value,k=tid+'_'+d;const doc=get('chamadas',k)||{id:k,turma:tid,data:d,regs:{},obs:''};alunosDe(tid).forEach(a=>{doc.regs[a.id]=Object.assign({},doc.regs[a.id]);if(!doc.regs[a.id].s)doc.regs[a.id].s='P'});put('chamadas',doc,{now:1});SUB.turma=tid;SUB.data=d;render();toast('Presença marcada para todos sem registro')};

/* ---------------- PLANOS ---------------- */
const PSTAT={planejado:['Planejado','gray'],realizado:['Realizado','grn'],replanejar:['Replanejar','amb']};
function mondayOf(s){const d=pd(s),w=d.getDay();return addDays(s,w===0?-6:1-w)}
V.planos=()=>{const g=grade(),ts=turmas();const sem=SUB.sem||mondayOf(today());const tf=SUB.tf??'';const lista=SUB.lista;
 const head=`<div class="toolbar">${lista?'':`<div class="row"><button class="iconbtn" data-act="sem" data-n="-7" aria-label="Semana anterior">${ic('left')}</button><b style="min-width:170px;text-align:center">${esc(fd(sem).slice(0,5))} a ${esc(fd(addDays(sem,6)).slice(0,5))}</b><button class="iconbtn" data-act="sem" data-n="7" aria-label="Próxima semana">${ic('right')}</button><button class="btn sm" data-act="sem" data-n="0">Esta semana</button></div>`}
  ${F('Turma',sel('tf',turmaOpts('Todas'),tf,'id="plT"'))}${lista?F('Buscar',`<input id="plQ" placeholder="tema, conteúdo, código BNCC" value="${esc(SUB.q||'')}">`):''}<span class="sp"></span>
  <div class="tabs" style="margin:0"><button class="${lista?'':'on'}" data-act="plv" data-v="">Semana</button><button class="${lista?'on':''}" data-act="plv" data-v="1">Lista</button></div><button class="btn pri" data-act="novoPlano">${ic('plus')}Novo plano</button></div>`;
 if(lista){const q=(SUB.q||'').toLowerCase();const ps=all('planos').filter(p=>(!tf||p.turma===tf)&&(!q||[p.titulo,p.conteudo,p.objetivo,p.comp,(p.bncc||[]).join(' ')].join(' ').toLowerCase().includes(q))).sort((a,b)=>(b.data||'').localeCompare(a.data||''));
  return head+(ps.length?`<div class="card tblcard"><table class="stack"><thead><tr><th>Data</th><th>Turma</th><th>Componente</th><th>Tema</th><th>BNCC</th><th>Status</th></tr></thead><tbody>${ps.map(p=>`<tr class="click" data-act="abrePlano" data-id="${p.id}" style="cursor:pointer"><td>${esc(fd(p.data))}</td><td>${esc(get('turmas',p.turma)?.nome||'')}</td><td>${matChip(p.comp)}</td><td><b>${esc(p.titulo||'')}</b></td><td>${(p.bncc||[]).map(c=>`<span class="code">${esc(c)}</span>`).join(' ')}</td><td><span class="chip ${PSTAT[p.status||'planejado'][1]}">${PSTAT[p.status||'planejado'][0]}</span></td></tr>`).join('')}</tbody></table></div>`:empty('Nenhum plano encontrado.'))}
 const dias=(g.dias&&g.dias.length?g.dias:[1,2,3,4,5]);
 const cols=dias.map(wd=>{const d=addDays(sem,wd===0?6:wd-1);const slots=g.per.map((pe,i)=>({pe,i,c:g.cel[wd+'_'+i]})).filter(x=>x.c&&(x.c.turma||x.c.comp)&&(!tf||x.c.turma===tf||(!x.c.turma&&matCor(x.c.comp).vaga)));
  const pls=all('planos').filter(p=>p.data===d&&(!tf||p.turma===tf));const used=new Set();
  const sl=slots.map(({pe,i,c})=>{const mc=matCor(c.comp,c.cor);if(mc.vaga)return`<div class="note" style="border-left:5px dashed ${mc.bg};cursor:default"><span class="small mut b">${esc(pe.ini)}–${esc(pe.fim)}${c.turma?' · '+esc(get('turmas',c.turma)?.nome||''):''}</span>${matChip(c.comp)}<span class="small">${esc(c.ativ||'Horário livre')}</span></div>`;const p=pls.find(x=>x.turma===c.turma&&String(x.slot)===String(i));if(p)used.add(p.id);
   return`<div class="note" style="border-left:6px solid ${mc.bg}" data-act="${p?'abrePlano':'planejar2'}" data-id="${p?.id||''}" data-d="${d}" data-slot="${i}" data-turma="${esc(c.turma)}" data-comp="${esc(c.comp||'')}"><span class="small mut b">${esc(pe.ini)}–${esc(pe.fim)} · ${esc(get('turmas',c.turma)?.nome||'')}</span>${matChip(c.comp)}${p?`<span>${esc(p.titulo||'Plano')}</span><span class="chip ${PSTAT[p.status||'planejado'][1]}" style="width:fit-content">${PSTAT[p.status||'planejado'][0]}</span>`:'<span class="mut small">+ planejar</span>'}</div>`}).join('');
  const extra=pls.filter(p=>!used.has(p.id)).map(p=>`<div class="note" data-act="abrePlano" data-id="${p.id}" style="border-left:6px solid ${matCor(p.comp).bg}"><span class="small mut b">${esc(get('turmas',p.turma)?.nome||'')}</span>${matChip(p.comp)}<span>${esc(p.titulo||'')}</span></div>`).join('');
  return`<div style="display:flex;flex-direction:column;gap:8px"><div class="row"><b class="ft" style="font-size:17px">${DIAS[wd]}</b><span class="mut small">${esc(fd(d).slice(0,5))}</span>${d===today()?'<span class="chip">hoje</span>':''}<span class="sp"></span><button class="iconbtn sm ghost" data-act="planejarDia" data-d="${d}" aria-label="Novo plano neste dia">${ic('plus')}</button></div>${sl}${extra}${!sl&&!extra?'<p class="mut small">—</p>':''}</div>`}).join('');
 return head+(g.per.length?'':`<div class="alert info" style="margin-bottom:14px">${ic('grid')}<span class="sp">Monte sua grade de horários para os planos aparecerem organizados por aula.</span><a class="btn sm" href="#grade">Montar grade</a></div>`)+`<div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(168px,1fr))">${cols}</div>`};
A.planos=()=>{$('#plT')&&($('#plT').onchange=e=>{SUB.tf=e.target.value;render()});const q=$('#plQ');if(q)q.oninput=()=>{SUB.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{render();const n=$('#plQ');n.focus();n.setSelectionRange(n.value.length,n.value.length)},350)}};
ACT.sem=b=>{const n=+b.dataset.n;SUB.sem=n?addDays(SUB.sem||mondayOf(today()),n):mondayOf(today());render()};ACT.plv=b=>{SUB.lista=!!b.dataset.v;render()};
ACT.planejar2=b=>editPlano(null,{data:b.dataset.d,turma:b.dataset.turma,slot:b.dataset.slot,comp:b.dataset.comp});
function slotOpts(date,tid){const g=grade(),wd=date?weekday(date):-1;return[['','Sem horário fixo'],...g.per.map((pe,i)=>{const c=g.cel[wd+'_'+i];return c&&(!tid||c.turma===tid)?[String(i),`${pe.ini}–${pe.fim} · ${c.comp||''}`]:null}).filter(Boolean)]}
function planoMeta(p){const t=get('turmas',p.turma);const g=grade(),pe=g.per[p.slot];const m=[['Data',fdl(p.data||today())+(pe?` · ${pe.ini}–${pe.fim}`:'')],['Turma',t?.nome],['Componente / campo de experiência',p.comp],['Tema da aula',p.titulo],
 ['Código(s) BNCC',(p.bncc||[]).join(', ')],['Habilidade(s)',p.habilidades],['Objetivo de aprendizagem',p.objetivo],['Conteúdo / experiência',p.conteudo],['Estratégia metodológica',p.estrategia],['Recursos',p.recursos],
 ['Avaliação',p.avaliacao],['Adaptações / inclusão',p.adaptacoes],['Tarefa / para casa',p.tarefa],['Status',PSTAT[p.status||'planejado'][0]],['Reflexão pós-aula',p.reflexao],['Observações',p.obs]];m._escola=escolaDe(t)?.nome||'';return m}
function editPlano(id,pre={}){const p=id?clone(get('planos',id)):Object.assign({data:today(),turma:pre.turma||curTurma(),status:'planejado',bncc:[]},pre);if(!p)return;
 const t=get('turmas',p.turma);
 modal({title:id?'Plano de aula':'Novo plano de aula',wide:true,del:id?()=>{del('planos',id);render()}:null,
  extra:id?`<button class="btn" data-dup>Duplicar / repetir</button><button class="btn" data-exp>${ic('down')}Exportar</button>`:'',
  body:`<div class="fg">${F('Data',inp('data',p.data,'date','id="pD"'))}${F('Turma',sel('turma',turmaOpts('—'),p.turma,'id="pT"'))}${F('Horário da grade',sel('slot',slotOpts(p.data,p.turma),p.slot??'','id="pS"'))}
   ${F('Disciplina / campo de experiência',`<input name="comp" list="pcl" value="${esc(p.comp||'')}"><datalist id="pcl">${matOpts(t).map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`)}
   ${F('Tema da aula',inp('titulo',p.titulo,'text','placeholder="Ex.: Formas geométricas no dia a dia"'),'full')}
   <div class="full"><span class="b small mut">Código(s) BNCC</span><div class="row" style="margin-top:4px"><div class="codechips" id="pB">${(p.bncc||[]).map(c=>codeChip(c)).join('')}</div><button class="btn sm soft" data-bn>${ic('plus')}Escolher na BNCC</button></div></div>
   ${F('Habilidade(s) — o que a criança/aluno deverá desenvolver',ta('habilidades',p.habilidades,'id="pH"'),'full')}
   ${F('Objetivo de aprendizagem — o que se espera alcançar nesta aula',ta('objetivo',p.objetivo),'full')}
   ${F('Conteúdo / experiência — o que será trabalhado',ta('conteudo',p.conteudo))}${F('Estratégia metodológica — como a aula será desenvolvida',ta('estrategia',p.estrategia))}
   ${F('Recursos — livros, jogos, materiais',ta('recursos',p.recursos))}${F('Avaliação — como vou perceber a aprendizagem',ta('avaliacao',p.avaliacao))}
   ${F('Adaptações / inclusão',ta('adaptacoes',p.adaptacoes,'placeholder="Ajustes para alunos com necessidades específicas"'))}${F('Tarefa / para casa',ta('tarefa',p.tarefa))}
   ${F('Status',sel('status',Object.entries(PSTAT).map(([k,v])=>[k,v[0]]),p.status))}<span></span>
   ${F('Reflexão pós-aula — o que funcionou, o que ajustar',ta('reflexao',p.reflexao),'full')}${F('Observações',ta('obs',p.obs),'full')}</div>`,
  onOpen:md=>{const upd=()=>{const tid=$('#pT',md).value;$('#pS',md).innerHTML=slotOpts($('#pD',md).value,tid).map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');$('#pcl',md).innerHTML=matOpts(get('turmas',tid)).map(c=>`<option value="${esc(c)}">`).join('')};
   $('#pD',md).onchange=upd;$('#pT',md).onchange=upd;
   $('#pS',md).addEventListener('change',()=>{const g=grade(),c=g.cel[weekday($('#pD',md).value)+'_'+$('#pS',md).value];if(c&&c.comp&&!$('[name=comp]',md).value)$('[name=comp]',md).value=c.comp});
   md.addEventListener('click',ev=>{const x=ev.target.closest('[data-rmc]');if(x)x.closest('.code').remove()});
   $('[data-bn]',md).onclick=()=>{const tt=get('turmas',$('#pT',md).value);const cur=$$('#pB [data-c]',md).map(x=>x.dataset.c);
    bnccPicker(codes=>{const h=$('#pH',md);codes.filter(c=>!cur.includes(c)).forEach(c=>{$('#pB',md).insertAdjacentHTML('beforeend',codeChip(c));h.value=(h.value?h.value+'\n':'')+'('+c+') '+BN.txt(c)})},{codes:[],etapa:tt?.etapa||'',ano:tt?(tt.etapa==='EI'?'':(tt.serie&&!isNaN(+tt.serie)?tt.serie+'º':'')):''})};
   $('[data-dup]',md)?.addEventListener('click',()=>dupPlano(id));$('[data-exp]',md)?.addEventListener('click',()=>{const cur=get('planos',id);exportMenu('Plano de aula — '+(cur.titulo||fd(cur.data)),planoMeta(cur),()=>'')})},
  save:md=>{const f=form(md);if(!f.data){toast('Informe a data');return false}f.bncc=$$('#pB [data-c]',md).map(x=>x.dataset.c);ensureMat(f.comp,get('turmas',f.turma)?.escola);Object.assign(p,f);if(!id)delete p.id;put('planos',Object.assign(id?get('planos',id):{},p));toast('Plano salvo');render()}})}
const codeChip=c=>`<span class="code" data-c="${esc(c)}">${esc(c)} <button type="button" data-rmc style="border:0;background:none;color:inherit;cursor:pointer;padding:0 0 0 4px" aria-label="Remover">×</button></span>`;
function dupPlano(id){const p=get('planos',id);modal({title:'Duplicar plano',body:`<div class="fg">${F('Copiar para a data',inp('data',addDays(p.data,7),'date'))}${F('Repetir por quantas semanas?',inp('n',1,'number','min="1" max="40"'))}${F('Turma',sel('turma',turmaOpts(),p.turma))}</div><p class="mut small">Útil para rotinas que se repetem toda semana. Cada cópia pode ser editada depois.</p>`,saveTxt:'Duplicar',
 save:md=>{const f=form(md);const n=Math.max(1,Math.min(40,+f.n||1));for(let i=0;i<n;i++){const c=clone(p);delete c.id;c.data=addDays(f.data,7*i);c.turma=f.turma;c.status='planejado';c.reflexao='';put('planos',c)}toast(n+' cópia(s) criada(s)');$('#layer').innerHTML='';render()}})}

/* ---------------- GRADE ---------------- */
const CORES=['#1f6f6b','#1b6aa0','#6a4fb8','#bb3f74','#c62f2f','#a8670a','#2d5c4c','#4a6b8a','#1f8a6b','#9b4a2c'];
V.grade=()=>{const tab=SUB.tab||'minha';const g=grade();
 const tabs=`<div class="tabs"><button class="${tab==='minha'?'on':''}" data-act="gtab" data-v="minha">Minha grade de aulas</button><button class="${tab==='materias'?'on':''}" data-act="gtab" data-v="materias">Matérias e cores</button><button class="${tab==='escola'?'on':''}" data-act="gtab" data-v="escola">Horário da escola</button></div>`;
 if(tab==='materias')return tabs+materiasHtml();
 if(tab==='escola'){const es=escolas();if(!es.length)return tabs+empty('Cadastre sua escola para registrar o horário dela (entrada, recreio, lanche, saída).','<button class="btn pri" data-act="novaEscola">Cadastrar escola</button>');
  const eid=es.find(x=>x.id===SUB.esc)?.id||es[0].id,e=get('escolas',eid);const rows=e.horario||[];
  return tabs+`<div class="toolbar">${es.length>1?`<div class="tabs" style="margin:0">${es.map(x=>`<button class="${x.id===eid?'on':''}" data-act="escTab" data-id="${x.id}">${esc(x.nome)}</button>`).join('')}</div>`:`<h3>${esc(e.nome)}</h3>`}<span class="sp"></span><button class="btn" data-act="edEscola" data-id="${eid}">${ic('cog')}Dados da escola</button><button class="btn soft" data-act="novaEscola">${ic('plus')}Outra escola</button></div>
  <div class="card"><p class="mut" style="margin-top:0">Entrada, sinais, recreio, lanche, saída… tudo que organiza o dia nesta escola.</p><div class="scroll"><table><thead><tr><th>Momento</th><th>Início</th><th>Fim</th><th>Observação</th><th></th></tr></thead><tbody id="esc" data-e="${eid}">${rows.map((r,i)=>`<tr data-i="${i}"><td><input data-f="nome" value="${esc(r.nome)}"></td><td><input type="time" data-f="ini" value="${esc(r.ini)}"></td><td><input type="time" data-f="fim" value="${esc(r.fim)}"></td><td><input data-f="obs" value="${esc(r.obs)}"></td><td><button class="iconbtn sm ghost" data-act="escDel" data-i="${i}" aria-label="Remover">${ic('x')}</button></td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="margin-top:12px"><button class="btn soft" data-act="escAdd">${ic('plus')}Adicionar linha</button>${rows.length?'':'<button class="btn" data-act="escSug">Usar sugestão de horário</button>'}</div></div>`}
 const dias=g.dias.length?g.dias:[1,2,3,4,5];
 return tabs+`<div class="toolbar"><div class="row"><span class="b small mut">Dias:</span>${[1,2,3,4,5,6].map(d=>`<label class="chk small"><input type="checkbox" data-act="gdia" data-d="${d}" ${dias.includes(d)?'checked':''}>${DIAS3[d]}</label>`).join('')}</div><span class="sp"></span><button class="btn soft" data-act="perAdd">${ic('plus')}Adicionar horário</button></div>
 ${g.per.length?`<div class="card tblcard"><div class="scroll"><table class="gr"><thead><tr><th class="t">Horário</th>${dias.map(d=>`<th>${DIAS[d]}</th>`).join('')}</tr></thead><tbody>${g.per.map((pe,i)=>`<tr><th class="t"><button class="btn sm" data-act="perEd" data-i="${i}">${esc(pe.ini)}–${esc(pe.fim)}</button>${pe.rot?`<br><span class="small mut">${esc(pe.rot)}</span>`:''}</th>${dias.map(d=>{const c=g.cel[d+'_'+i];return`<td class="cell" data-act="celEd" data-k="${d}_${i}">${c&&(c.turma||c.comp)?(()=>{const mc=matCor(c.comp,c.cor);return`<div class="slot ${mc.vaga?'vaga':''}" style="background:${mc.bg};color:${mc.fg}">${esc(c.comp||'')}<small>${esc(turmaNome(get('turmas',c.turma),true))}${mc.vaga&&c.ativ?' · '+esc(c.ativ):''}${c.sala?' · '+esc(c.sala):''}</small></div>`})():'<span class="mut small">+</span>'}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></div>
 <p class="mut small">Toque numa célula para definir turma e disciplina. Toque no horário para mudar o tempo ou remover.</p>`
 :empty('Comece adicionando os horários das suas aulas (ex.: 07:00–07:50).','<button class="btn pri" data-act="perAdd">Adicionar horário</button> <button class="btn" data-act="perSug">Criar 5 aulas de 50 min</button>')}`};
A.grade=()=>{const t=$('#esc');if(t)t.onchange=e=>{const tr=e.target.closest('tr'),i=+tr.dataset.i;const es=clone(get('escolas',t.dataset.e));es.horario=es.horario||[];es.horario[i][e.target.dataset.f]=e.target.value;put('escolas',es)}};
ACT.escTab=b=>{SUB.esc=b.dataset.id;render()};const escCur=()=>clone(get('escolas',$('#esc').dataset.e));
ACT.gtab=b=>{SUB.tab=b.dataset.v;render()};
const saveG=g=>{g.id='grade-'+viewAno();put('cfg',g,{now:1});render()};
ACT.gdia=b=>{const g=clone(grade());const d=+b.dataset.d;g.dias=(g.dias.length?g.dias:[1,2,3,4,5]).filter(x=>x!==d);if(b.checked)g.dias.push(d);g.dias.sort();saveG(g)};
ACT.perSug=()=>{const g=clone(grade());let h=7*60;for(let i=0;i<5;i++){if(i===3)h+=20;const f=m=>pad(Math.floor(m/60))+':'+pad(m%60);g.per.push({ini:f(h),fim:f(h+50)});h+=50}saveG(g)};
ACT.perAdd=()=>{const g=grade();const last=g.per[g.per.length-1];perForm(null,{ini:last?.fim||'07:00',fim:''})};ACT.perEd=b=>perForm(+b.dataset.i,grade().per[+b.dataset.i]);
function perForm(i,pe){modal({title:i==null?'Novo horário':'Editar horário',del:i!=null?()=>{const g=clone(grade());g.per.splice(i,1);const cel={};Object.entries(g.cel).forEach(([k,v])=>{const[d,p]=k.split('_').map(Number);if(p<i)cel[k]=v;else if(p>i)cel[d+'_'+(p-1)]=v});g.cel=cel;saveG(g)}:null,
 body:`<div class="fg">${F('Início',inp('ini',pe.ini,'time'))}${F('Fim',inp('fim',pe.fim,'time'))}${F('Rótulo (opcional)',inp('rot',pe.rot,'text','placeholder="Ex.: 1ª aula"'),'full')}</div>`,
 save:md=>{const f=form(md);if(!f.ini){toast('Informe o início');return false}const g=clone(grade());if(i==null)g.per.push(f);else g.per[i]=f;
  const order=g.per.map((p,k)=>[p,k]).sort((a,b)=>a[0].ini.localeCompare(b[0].ini));const map={};order.forEach(([p,k],n)=>map[k]=n);const cel={};Object.entries(g.cel).forEach(([k,v])=>{const[d,p]=k.split('_');cel[d+'_'+map[p]]=v});g.per=order.map(x=>x[0]);g.cel=cel;saveG(g)}})}
ACT.celEd=b=>{const k=b.dataset.k,g=grade(),c=g.cel[k]||{};const[d,i]=k.split('_');
 const opts=tid=>{const esc_=get('turmas',tid)?.escola||'';const ms=materias().filter(m=>!m.escola||!esc_||m.escola===esc_);const extra=c.comp&&!mat(c.comp)?[{nome:c.comp,tipo:'aula'}]:[];
  const grp=(t,l)=>{const a=[...ms,...extra].filter(m=>(m.tipo||'aula')===t);return a.length?`<optgroup label="${l}">${a.map(m=>`<option value="${esc(m.nome)}" ${nk(m.nome)===nk(c.comp)?'selected':''}>${esc(m.nome)}</option>`).join('')}</optgroup>`:''};
  return`<option value="">— escolha —</option>${grp('aula','Minhas aulas')}${grp('vaga','Vagas: especialista / horário livre')}<option value="__nova">+ Criar nova matéria ou vaga…</option>`};
 modal({title:`${DIAS[d]} · ${g.per[i]?.ini||''}–${g.per[i]?.fim||''}`,del:g.cel[k]?()=>{const gg=clone(grade());delete gg.cel[k];saveG(gg)}:null,
  body:`<div class="fg">${F('Turma',sel('turma',turmaOpts('— nenhuma —'),c.turma,'id="cT"'))}${F('Matéria ou vaga',`<select name="comp" id="cM">${opts(c.turma)}</select>`)}${F('Sala',inp('sala',c.sala))}</div>
  <div id="cPrev" style="margin:12px 0"></div>
  <div class="fg" id="cVaga" hidden>${F('O que eu faço neste horário',inp('ativ',c.ativ,'text','placeholder="Ex.: HTPC, correção, planejamento, administrativo"'))}${F('Professor(a) especialista (opcional)',inp('esp',c.esp))}</div>
  <p class="small mut">As cores vêm do cadastro de <a href="#" data-gomat>Matérias e cores</a> — mude lá e a grade inteira acompanha.</p>`,
  onOpen:(md,close)=>{const upd=()=>{const v=$('#cM',md).value;$('#cPrev',md).innerHTML=v&&v!=='__nova'?matChip(v):'';$('#cVaga',md).hidden=!matCor(v).vaga};upd();
   $('#cM',md).onchange=()=>{if($('#cM',md).value==='__nova'){$('#cM',md).value='';editMateria(null,m=>{c.comp=m.nome;$('#cM',md).innerHTML=opts($('#cT',md).value);upd()})}upd()};
   $('#cT',md).onchange=()=>{c.comp=$('#cM',md).value;$('#cM',md).innerHTML=opts($('#cT',md).value);upd()};
   $('[data-gomat]',md).onclick=e=>{e.preventDefault();close();SUB.tab='materias';render()}},
  save:md=>{const f=form(md);if(f.comp==='__nova')f.comp='';if(!f.turma&&!f.comp){toast('Escolha a turma ou a matéria');return false}const gg=clone(grade());gg.cel[k]={turma:f.turma,comp:f.comp,sala:f.sala,ativ:f.ativ||'',esp:f.esp||''};saveG(gg)}})};
function matOpts(t){const e=t?.escola||'';return[...new Set([...compsDe(t),...materias().filter(m=>m.tipo!=='vaga'&&(!m.escola||!e||m.escola===e)).map(m=>m.nome)])]}
function materiasHtml(){const ms=materias(),salvo=!!get('cfg','materias');const card=m=>{const{bg,fg}=matCor(m.nome);const usos=all('turmas').filter(t=>compsDe(t).some(c=>nk(c)===nk(m.nome))).length;
  return`<div class="matcard" data-act="edMat" data-id="${esc(m.id)}"><span class="big ${m.tipo==='vaga'?'mchip vaga':''}" style="background:${bg};color:${fg};border-radius:14px">${esc(m.sigla||ini(m.nome))}</span><span class="sp"><b>${esc(m.nome)}</b><br><span class="small mut">${m.tipo==='vaga'?'Vaga — especialista / horário livre':'Aula'}${m.escola?' · só em '+esc(get('escolas',m.escola)?.nome||'uma escola'):' · todas as escolas'}${usos?' · '+usos+' turma(s)':''}</span></span></div>`};
 return`<div class="toolbar"><p class="mut sp" style="margin:0">Configure uma vez: nome, sigla e cores. Onde a matéria aparecer — grade, planos, notas, início — ela vem com a mesma cor.${salvo?'':' Estas são as matérias tradicionais; ajuste como quiser.'}</p><button class="btn soft" data-act="novaVaga">${ic('plus')}Vaga / especialista</button><button class="btn pri" data-act="novaMat">${ic('plus')}Nova matéria</button></div>
 <h3 style="margin:6px 0 10px">Minhas aulas</h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:10px">${ms.filter(m=>m.tipo!=='vaga').map(card).join('')}</div>
 <h3 style="margin:20px 0 10px">Vagas: aula de especialista ou horário livre <span class="small mut" style="font-family:var(--font)">— quando outro professor assume a turma e você fica livre para outra atividade</span></h3><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:10px">${ms.filter(m=>m.tipo==='vaga').map(card).join('')||'<p class="mut">Nenhuma ainda.</p>'}</div>`}
ACT.novaMat=()=>editMateria(null,()=>render());ACT.novaVaga=()=>editMateria(null,()=>render(),'vaga');ACT.edMat=b=>editMateria(b.dataset.id,()=>render());
const PAL_MAT=['#e11d48','#f43f5e','#fb7185','#db2777','#f472b6','#c026d3','#9333ea','#7c3aed','#a78bfa','#4f46e5','#1d4ed8','#3b82f6','#60a5fa','#0284c7','#0891b2','#0f766e','#14b8a6','#15803d','#22c55e','#86efac','#4d7c0f','#a3e635','#ca8a04','#facc15','#fde68a','#ea580c','#fb923c','#a16207','#92400e','#334155','#64748b','#cbd5e1'];
function editMateria(id,after,tipo0){const ms=clone(materias());const m=id?ms.find(x=>x.id===id):{id:uid(),nome:'',sigla:'',bg:AUTO_COR[ms.length%AUTO_COR.length],fg:'',tipo:tipo0||'aula',escola:''};if(!m)return;const old=m.nome;
 modal({title:id?'Matéria':'Nova '+(m.tipo==='vaga'?'vaga':'matéria'),wide:true,del:id?()=>{saveMaterias(ms.filter(x=>x.id!==id));after&&after()}:null,
  body:`<div class="fg">${F('Nome',inp('nome',m.nome,'text','placeholder="Ex.: Língua Portuguesa, Robótica, Projeto de Vida"'),'full')}${F('Sigla (opcional)',inp('sigla',m.sigla,'text','maxlength="5" placeholder="LP"'))}${F('Existe em',sel('escola',escolaOpts('Todas as escolas'),m.escola))}</div>
  <p class="b small mut" style="margin:14px 0 6px">Tipo</p><div class="chips"><label class="mchk chips"><input type="radio" name="tipo" value="aula" ${m.tipo!=='vaga'?'checked':''}> Aula que eu dou</label><label class="mchk"><input type="radio" name="tipo" value="vaga" ${m.tipo==='vaga'?'checked':''}> Vaga — aula de especialista ou horário livre</label></div>
  <p class="b small mut" style="margin:16px 0 6px">Cor de fundo</p><div class="sw" id="mBg">${PAL_MAT.map(c=>`<button type="button" data-c="${c}" style="background:${c}" class="${c===m.bg?'on':''}" aria-label="${c}"></button>`).join('')}<label class="pick">+<input type="color" id="mBgP" value="${esc(m.bg)}"></label></div>
  <p class="b small mut" style="margin:16px 0 6px">Cor da letra</p><div class="chips" id="mFg">${[['','Automática'],['#ffffff','Branca'],['#1d2327','Preta']].map(([c,l])=>`<button type="button" data-c="${c}" class="${(m.fg||'')===c?'on':''}">${l}</button>`).join('')}<label class="pick" style="width:auto;padding:0 12px;border-radius:12px">Outra<input type="color" id="mFgP" value="${esc(m.fg||'#000000')}"></label></div>
  <p class="b small mut" style="margin:16px 0 6px">Como vai aparecer</p><div id="mPv" class="row"></div>`,
  onOpen:md=>{let bg=m.bg,fg=m.fg||'';const pv=()=>{const n=$('[name=nome]',md).value||'Nome da matéria',s=$('[name=sigla]',md).value||ini(n);const f=fg||(lum(bg)>.45?'#1d2327':'#ffffff');const vg=$('[name=tipo]:checked',md)?.value==='vaga';
    $('#mPv',md).innerHTML=`<span class="mchip ${vg?'vaga':''}" style="background:${bg};color:${f};font-size:15px;padding:6px 14px">${esc(n)}</span><span class="slot ${vg?'vaga':''}" style="display:inline-flex;flex-direction:column;background:${bg};color:${f};padding:8px 12px;border-radius:9px;font-weight:800;font-size:13px">${esc(s)}<small style="font-weight:600;opacity:.9">grade</small></span>`};
   $('#mBg',md).onclick=e=>{const x=e.target.closest('[data-c]');if(!x)return;bg=x.dataset.c;$$('#mBg [data-c]',md).forEach(y=>y.classList.toggle('on',y===x));pv()};$('#mBgP',md).oninput=e=>{bg=e.target.value;pv()};
   $('#mFg',md).onclick=e=>{const x=e.target.closest('[data-c]');if(!x)return;fg=x.dataset.c;$$('#mFg [data-c]',md).forEach(y=>y.classList.toggle('on',y===x));pv()};$('#mFgP',md).oninput=e=>{fg=e.target.value;$$('#mFg [data-c]',md).forEach(y=>y.classList.remove('on'));pv()};
   md.addEventListener('input',pv);md.addEventListener('change',pv);md._c=()=>({bg,fg});pv()},
  save:md=>{const f=form(md);if(!f.nome){toast('Dê um nome');return false}if(ms.some(x=>x.id!==m.id&&nk(x.nome)===nk(f.nome))){toast('Já existe uma matéria com esse nome');return false}
   Object.assign(m,{nome:f.nome,sigla:f.sigla,escola:f.escola,tipo:f.tipo||'aula'},md._c());if(!id)ms.push(m);saveMaterias(ms);
   if(id&&old&&nk(old)!==nk(f.nome))renameMat(old,f.nome);toast('Matéria salva');after&&after(m)}})}
function renameMat(a,b){const same=x=>nk(x)===nk(a);const g=clone(grade());let gc=false;Object.values(g.cel).forEach(c=>{if(same(c.comp)){c.comp=b;gc=true}});if(gc)saveG(g);
 all('turmas').forEach(t=>{if((t.comps||[]).some(same)){const n=clone(t);n.comps=n.comps.map(c=>same(c)?b:c);put('turmas',n)}const nd=get('notas',t.id+'_'+slug(a));if(nd){const c=clone(nd);c.id=t.id+'_'+slug(b);c.comp=b;put('notas',c);del('notas',nd.id)}});
 all('planos').forEach(p=>{if(same(p.comp)){const n=clone(p);n.comp=b;put('planos',n)}})}
ACT.escAdd=()=>{const e=escCur();e.horario=[...(e.horario||[]),{nome:'',ini:'',fim:'',obs:''}];put('escolas',e,{now:1});SUB.esc=e.id;render()};
ACT.escDel=b=>{const e=escCur();(e.horario||[]).splice(+b.dataset.i,1);put('escolas',e,{now:1});SUB.esc=e.id;render()};
ACT.escSug=()=>{const e=escCur();SUB.esc=e.id;e.horario=[{nome:'Entrada / acolhida',ini:'07:00',fim:'07:15',obs:''},{nome:'Aulas',ini:'07:15',fim:'09:30',obs:''},{nome:'Lanche',ini:'09:30',fim:'09:45',obs:''},{nome:'Recreio',ini:'09:45',fim:'10:05',obs:''},{nome:'Aulas',ini:'10:05',fim:'11:45',obs:''},{nome:'Saída',ini:'11:45',fim:'12:00',obs:'Conferir quem busca'}];put('escolas',e,{now:1});render()};

/* ---------------- NOTAS ---------------- */
const CONCEITOS=['Atingiu plenamente','Atingiu','Atingiu parcialmente','Em desenvolvimento','Não atingiu'];
V.notas=()=>{const ts=turmas();if(!ts.length)return empty('Crie uma turma para lançar notas.','<button class="btn pri" data-act="novaTurma">Criar turma</button>');
 const tid=SUB.turma||curTurma(),t=get('turmas',tid),comps=compsDe(t);const comp=comps.includes(SUB.comp)?SUB.comp:comps[0];const per=REGIMES[t.regime||'bimestral'];
 const doc=get('notas',tid+'_'+slug(comp))||{v:{}};const als=alunosDe(tid);const conc=t.tipoNota==='conceito';const min=+(t.media||prefs().media||6);
 const rows=als.map(a=>{const v=doc.v?.[a.id]||{};let media='',sit='';
  if(!conc){const ns=per.map((_,i)=>v[i]?.n).filter(x=>x!==''&&x!=null&&!isNaN(+x)).map(Number);if(ns.length){let m=ns.reduce((s,x)=>s+x,0)/ns.length;const r=v.rec?.n;if(r!==''&&r!=null&&!isNaN(+r))m=Math.max(m,+r);media=m.toFixed(1);
   sit=ns.length<per.length?['Em andamento','gray']:m>=min?['Aprovado(a)','grn']:['Abaixo da média','red']}}
  const cell=(k,label)=>{const c=v[k]||{};return`<td class="num"><div class="cellw">${conc?`<select data-a="${a.id}" data-k="${k}"><option value=""></option>${CONCEITOS.map(o=>`<option ${c.n===o?'selected':''}>${o}</option>`).join('')}</select>`:`<input inputmode="decimal" data-a="${a.id}" data-k="${k}" value="${esc(c.n??'')}" class="${c.n!==''&&c.n!=null&&+c.n<min?'low':''}" aria-label="${esc(a.nome)} ${label}">`}<button class="obsb ${c.o?'has':''}" data-act="notaObs" data-a="${a.id}" data-k="${k}" title="${esc(c.o||'Observação')}">${c.o?'!':'+'}</button></div></td>`};
  return`<tr><td><span class="row" style="gap:8px;flex-wrap:nowrap">${avatar(a)}<b>${esc(a.nome)}</b></span></td>${per.map((l,i)=>cell(i,l)).join('')}${conc?'':cell('rec','Recuperação')+`<td class="num b">${media}</td><td>${sit?`<span class="chip ${sit[1]}">${sit[0]}</span>`:''}</td>`}</tr>`}).join('');
 return`<div class="toolbar">${F('Turma',sel('t',turmaOpts(),tid,'id="nT"'))}${F('Disciplina / campo',sel('c',comps,comp,'id="nC"'))}<span class="sp"></span><button class="btn" data-act="notaCsv">${ic('down')}Planilha (CSV)</button><button class="btn" data-act="edTurma" data-id="${tid}">${ic('cog')}Regime e disciplinas</button></div>
 <p class="mut small" style="margin-top:-6px">${matChip(comp)} ${esc(t.nome)} · regime ${esc(t.regime||'bimestral')} · ${conc?'avaliação por conceito':'média mínima '+min+' · a recuperação substitui a média quando for maior'} · o botão + ao lado de cada nota guarda uma observação.</p>
 ${als.length?`<div class="card tblcard"><div class="scroll"><table class="nt"><thead><tr><th>Aluno</th>${per.map(l=>`<th class="num">${l}</th>`).join('')}${conc?'':'<th class="num">Rec.</th><th class="num">Média</th><th>Situação</th>'}</tr></thead><tbody>${rows}</tbody></table></div></div>`:empty('Esta turma ainda não tem alunos.')}`};
A.notas=()=>{const tT=$('#nT');if(!tT)return;tT.onchange=e=>{SUB.turma=e.target.value;setTurma(SUB.turma);SUB.comp='';render()};$('#nC').onchange=e=>{SUB.comp=e.target.value;SUB.turma=tT.value;render()};
 $('#main').onchange=e=>{const el=e.target;if(!el.dataset.a)return;const tid=tT.value,comp=$('#nC').value,k=tid+'_'+slug(comp);const doc=clone(get('notas',k)||{id:k,turma:tid,comp,v:{}});
  let v=el.value.replace(',','.').trim();const t=get('turmas',tid);if(el.tagName==='INPUT'&&v!==''){if(isNaN(+v)){toast('Digite um número (ex.: 7,5)');el.value='';return}const mx=+(t.max||10);if(+v>mx){toast('A nota máxima é '+mx);v=String(mx)}el.value=v}
  doc.v[el.dataset.a]=doc.v[el.dataset.a]||{};doc.v[el.dataset.a][el.dataset.k]=Object.assign({},doc.v[el.dataset.a][el.dataset.k],{n:v});put('notas',doc);SUB.turma=tid;SUB.comp=comp;
  if(t.tipoNota!=='conceito')setTimeout(()=>{if(!typing())render();else pendR=true},60)}};
ACT.notaObs=b=>{const tid=$('#nT').value,comp=$('#nC').value,k=tid+'_'+slug(comp);const doc=clone(get('notas',k)||{id:k,turma:tid,comp,v:{}});const a=get('alunos',b.dataset.a);const cur=doc.v[b.dataset.a]?.[b.dataset.k]||{};
 const t=get('turmas',tid),lab=b.dataset.k==='rec'?'Recuperação':REGIMES[t.regime||'bimestral'][+b.dataset.k];
 modal({title:`Observação · ${a?.nome||''} · ${lab}`,body:ta('o',cur.o,'placeholder="Ex.: entregou trabalho atrasado; avançou muito em leitura…"'),save:md=>{doc.v[b.dataset.a]=doc.v[b.dataset.a]||{};doc.v[b.dataset.a][b.dataset.k]=Object.assign({},cur,{o:form(md).o});put('notas',doc,{now:1});SUB.turma=tid;SUB.comp=comp;render()}})};
ACT.notaCsv=()=>{const tid=$('#nT').value,t=get('turmas',tid),per=REGIMES[t.regime||'bimestral'];const rows=[['Aluno','Disciplina',...per,'Recuperação','Observações']];
 compsDe(t).forEach(c=>{const d=get('notas',tid+'_'+slug(c));alunosDe(tid).forEach(a=>{const v=d?.v?.[a.id]||{};rows.push([a.nome,c,...per.map((_,i)=>v[i]?.n||''),v.rec?.n||'',[...per.map((l,i)=>v[i]?.o?l+': '+v[i].o:''),v.rec?.o?'Rec.: '+v.rec.o:''].filter(Boolean).join(' | ')])})});
 saveFile(safeName('Notas '+t.nome)+'.csv',csv(rows))};
ACT.edTurma=b=>editTurma(b.dataset.id);
