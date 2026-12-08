const closeModal=()=>document.querySelectorAll('#layer .ov').forEach(o=>o.remove());
/* ===== views6.js — anos letivos claros (seletor sempre visível, copiar de qualquer ano) e vitrine de planos ===== */

/* ---------- seletor de ano sempre visível ---------- */
function anoChipUpd(){const b=document.getElementById('anoChip');if(!b)return;if(DEMO||document.body.classList.contains('gated')){b.hidden=true;return}
 const y=viewAno(),st=futuro()?'em preparação':arquivado()?'arquivo':'ativo';b.hidden=false;
 b.innerHTML=`${ic('cal')}<span>Ano letivo <b>${y}</b></span><span class="hide-s small" style="opacity:.8">· ${st}</span>`;
 b.style.borderColor=futuro()?'#d9a13b':arquivado()?'#999':'';}
ACT.anoMenu=()=>{const at=anoAtivo(),vy=viewAno(),anos=anosExistentes(),mx=Math.max(...anos.map(Number));
 const n=(t,y)=>rawAno(t,y).length;
 modal({title:'Em qual ano letivo você quer trabalhar?',body:`<div class="list">${anos.map(y=>{const st=y===at?'<span class="chip grn">ativo</span>':+y>+at?'<span class="chip amb">em preparação</span>':'<span class="chip gray">arquivo · só consulta</span>';
   return`<div class="li ${y===vy?'on':''}" style="${y===vy?'outline:2px solid var(--pb);border-radius:12px':''}"><span class="sp"><b style="font-size:18px">${y}</b> ${st}<br><span class="small mut">${n('turmas',y)} turma(s) · ${n('alunos',y)} aluno(s) · ${n('planos',y)} plano(s)</span></span>${y===vy?'<span class="small b">você está aqui</span>':`<button class="btn sm pri" data-act="anoIr" data-y="${y}">${+y<+at?'Consultar':'Trabalhar em '+y}</button>`}</div>`}).join('')}</div>
  <div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn" data-act="novoAno">${ic('plus')}Preparar ${mx+1}</button>${anoEditavel(vy)?`<button class="btn" data-act="copiarDeAno">${ic('doc')}Copiar de outro ano para ${vy}</button>`:''}<button class="btn ghost" data-act="anoArq">Ver todos os anos</button>${anoEditavel(vy)?`<button class="btn ghost" data-act="usoModal">Escolas e turmas em uso</button><button class="btn dan sm" data-act="zerarAno">Apagar tudo de ${vy}…</button>`:''}</div>
  <p class="small mut" style="margin-bottom:0">O <b>ano ativo</b> é o que está em andamento. Um ano <b>em preparação</b> pode ser planejado à vontade antes de começar. Anos <b>arquivados</b> ficam guardados só para consulta.</p>`,saveTxt:'Fechar',save:()=>{}})};
ACT.anoIr=b=>{document.querySelector('#layer .x,#layer [data-x]')?.click();VIEWANO=b.dataset.y===anoAtivo()?null:b.dataset.y;SUB={};closeModal&&closeModal();render()};
ACT.anoArq=()=>{closeModal&&closeModal();go('arquivo')};
ACT.voltaAno=ACT.voltaAno||(()=>{VIEWANO=null;SUB={};render()});

/* ---------- copiar de qualquer ano para qualquer ano editável ---------- */
const avancaSerie=t=>{const n=clone(t);if(/^\d+$/.test(String(n.serie||'')))n.serie=String(+n.serie+1);n.nome=(n.nome||'').replace(/(\d{1,2})(\s*[ºª°])/,(m,a,b)=>(+a+1)+b);return n};
function copiarAno(src,dst,o){const map={},res={turmas:0,alunos:0,grade:false,periodos:false,planos:0};
 const jaDst=t=>rawAno(t,dst);
 if(o.turmas)rawAno('turmas',src).filter(turmaEmUso).forEach(t=>{const ex=jaDst('turmas').find(x=>x.origem===t.id);if(ex){map[t.id]=ex.id;return}
  let n=clone(t);delete n.id;n.ano=dst;n.origem=t.id;if(o.avancar&&+dst>+src)n=avancaSerie(n);map[t.id]=put('turmas',n).id;res.turmas++});
 if(o.turmas&&o.alunos)rawAno('alunos',src).filter(a=>!a.inativo&&map[a.turma]).forEach(a=>{if(jaDst('alunos').some(x=>x.origem===a.id))return;const n=clone(a);delete n.id;n.ano=dst;n.turma=map[a.turma];n.origem=a.id;put('alunos',n);res.alunos++});
 if(o.grade){const g=get('cfg','grade-'+src)||(src===anoAtivo()?get('cfg','grade'):null);const gd=get('cfg','grade-'+dst);
  if(g&&!(gd&&gd.per&&gd.per.length&&Object.keys(gd.cel||{}).length)){const n=clone(g);n.id='grade-'+dst;delete n.exc;const cel={};Object.entries(n.cel||{}).forEach(([k,c])=>{if(!c.turma)cel[k]=c;else if(map[c.turma])cel[k]={...c,turma:map[c.turma]}});n.cel=cel;delete n.upd;put('cfg',n);res.grade=true}}
 if(o.periodos){const a=get('cfg','ano-'+src);if(a&&!get('cfg','ano-'+dst)){const d=+dst-+src;const sh=s=>s?(+s.slice(0,4)+d)+s.slice(4):'';put('cfg',{id:'ano-'+dst,ini:sh(a.ini),fim:sh(a.fim),dias:a.dias,freqMin:a.freqMin,periodos:(a.periodos||[]).map(p=>({nome:p.nome,ini:sh(p.ini),fim:sh(p.fim)}))});res.periodos=true}}
 if(o.planos){const sem=Math.round((+dst-+src)*52.18)*7;const jaP=new Set(jaDst('planos').map(p=>p.origem).filter(Boolean));
  rawAno('planos',src).filter(p=>!p.modelo&&(map[p.turma]||!p.turma)).forEach(p=>{if(jaP.has(p.id))return;const n=clone(p);delete n.id;n.ano=dst;n.turma=map[p.turma]||'';n.origem=p.id;if(n.data)n.data=addDays(n.data,sem);n.status='planejado';delete n.reflexao;put('planos',n);res.planos++})}
 return res}
const optsCopia=(sug)=>`<div class="list" style="margin-top:8px">
 <div class="li" style="flex-wrap:wrap;gap:8px"><span class="small b mut" style="width:100%">Como fica a sua turma no novo ano?</span>
  <label class="chk"><input type="radio" name="perfilT" value="mesma" checked onchange="this.closest('.list').querySelector('[name=alunos]').checked=false;this.closest('.list').querySelector('[name=avancar]').checked=false"> <span><b>Continuo com o mesmo ano/série</b> (ex.: sempre 4º ano) — turma igual, <b>alunos novos</b></span></label>
  <label class="chk"><input type="radio" name="perfilT" value="sobe" onchange="this.closest('.list').querySelector('[name=alunos]').checked=true;this.closest('.list').querySelector('[name=avancar]').checked=true"> <span><b>Acompanho a turma</b> — os alunos vêm comigo e a série avança (3º → 4º ano)</span></label></div>
 <label class="chk li"><input type="checkbox" name="turmas" checked> <span><b>Turmas</b> — com o nome, as matérias e as cores</span></label>
 <label class="chk li"><input type="checkbox" name="alunos"> <span><b>Alunos</b> junto com as turmas (rematrícula) — o histórico do outro ano continua acessível</span></label>
 <label class="chk li"><input type="checkbox" name="avancar"> <span><b>Avançar a série</b> das turmas (ex.: 3º ano A → 4º ano A). Você pode renomear depois.</span></label>
 <label class="chk li"><input type="checkbox" name="grade" ${sug.grade?'checked':''}> <span><b>Grade de horários</b> (só se o ano de destino ainda não tiver grade)</span></label>
 <label class="chk li"><input type="checkbox" name="periodos" ${sug.periodos?'checked':''}> <span><b>Bimestres/períodos</b> com as datas ajustadas para o novo ano</span></label>
 <label class="chk li"><input type="checkbox" name="planos"> <span><b>Planos de aula</b> — vão para as mesmas semanas do ano de destino, como "planejado", para você ajustar</span></label></div>
 <p class="small mut">Pode copiar de novo depois: o que já foi copiado não é duplicado.</p>`;
const resumoCopia=r=>[r.turmas&&r.turmas+' turma(s)',r.alunos&&r.alunos+' aluno(s)',r.grade&&'a grade',r.periodos&&'os períodos',r.planos&&r.planos+' plano(s)'].filter(Boolean).join(', ')||'nada novo (já estava copiado)';
ACT.novoAno=()=>{closeModal&&closeModal();const anos=anosExistentes(),mx=Math.max(...anos.map(Number)),ny=String(mx+1),vy=viewAno();
 modal({title:`Preparar o ano letivo de ${ny}`,saveTxt:'Criar '+ny,body:`<div class="fg">${F('Novo ano letivo',inp('ano',ny,'number','min="2000" max="2100"'))}${F('Copiar de qual ano',sel('src',[['','— começar vazio —'],...anos.map(y=>[y,y+(y===anoAtivo()?' (ativo)':'')])],vy))}</div>
  <div class="list" style="margin-top:10px"><label class="chk li"><input type="radio" name="modo" value="prep" checked> <span><b>Só preparar</b> — ${anoAtivo()} continua ativo; você vai planejando o novo ano e começa quando quiser</span></label>
  <label class="chk li"><input type="radio" name="modo" value="ja"> <span><b>Começar agora</b> — o novo ano vira o ano ativo e ${anoAtivo()} fica guardado para consulta</span></label></div>
  <h3 style="margin:14px 0 0">O que levar para o novo ano</h3>${optsCopia({grade:true,periodos:true})}`,
  save:md=>{const f=form(md);const y=String(+f.ano||ny);if(anos.includes(y)){toast(y+' já existe — abra pelo seletor de ano.');return false}if(+y<+anoAtivo()){toast('Escolha um ano depois de '+anoAtivo());return false}
   if(f.modo==='ja'){savePrefs({anoAtual:y});VIEWANO=null}else VIEWANO=y;
   const r=f.src?copiarAno(f.src,y,f):{};toast(`${y} criado${f.src?' — copiado de '+f.src+': '+resumoCopia(r):''}`);SUB={};go('inicio')}})};
ACT.copiarDeAno=()=>{closeModal&&closeModal();const dst=viewAno();if(!anoEditavel(dst)){toast('Este ano é arquivo (só consulta). Escolha um ano ativo ou em preparação.');return}
 const outros=anosExistentes().filter(y=>y!==dst);if(!outros.length){toast('Ainda não existe outro ano para copiar.');return}
 modal({title:`Copiar para ${dst}`,saveTxt:'Copiar',body:`${F('Copiar de qual ano',sel('src',outros.map(y=>[y,y]),outros.find(y=>+y<+dst)||outros[0]))}${optsCopia({})}`,
  save:md=>{const f=form(md);const r=copiarAno(f.src,dst,f);toast('Copiado de '+f.src+': '+resumoCopia(r));render()}})};

/* ---------- vitrine de planos: reaproveitar o que já deu (qualquer turma, qualquer ano) e trocar com colegas ---------- */
const CAMPOS_PL=['titulo','comp','objetivo','estrategia','recursos','habilidades','conteudo','avaliacao','adaptacoes','tarefa','bncc'];
function vitPlanos(){const vis=new Map();[...S.planos.values()].filter(p=>live(p)&&(p.titulo||'').trim()).sort((a,b)=>(b.data||'9').localeCompare(a.data||'9')).forEach(p=>{const k=nk(p.titulo)+'|'+nk(p.comp||'');const v=vis.get(k);if(v)v.vezes++;else vis.set(k,{p,vezes:1})});return[...vis.values()]}
const _Vplanos6=V.planos;
V.planos=()=>{let h=_Vplanos6();
 if(!SUB.vit)return h.replace(/(data-act="plv" data-v="1">Lista<\/button>)/,'$1<button data-act="plVit">Vitrine</button>');
 const q=nk(SUB.vq||''),fc=SUB.vc||'';let ls=vitPlanos();
 if(q)ls=ls.filter(({p})=>nk([p.titulo,p.conteudo,p.objetivo,p.estrategia,p.comp,(p.bncc||[]).join(' ')].join(' ')).includes(q));
 if(fc)ls=ls.filter(({p})=>nk(p.comp||'')===nk(fc));
 const comps=[...new Set(vitPlanos().map(({p})=>p.comp).filter(Boolean))].sort();
 const card=({p,vezes})=>{const t=S.turmas.get(p.turma);return`<div class="card" style="display:flex;flex-direction:column;gap:6px"><div class="row">${matChip(p.comp)}${p.modelo?'<span class="chip amb">recebido</span>':''}<span class="sp"></span><span class="small mut">${p.modelo?esc(p.autor||''):esc((t?turmaNome(t,true):'')+(p.data?' · '+fd(p.data):''))}</span></div>
  <b style="font-size:17px">${esc(p.titulo)}</b>${p.objetivo?`<span class="small mut">${esc(String(p.objetivo).slice(0,140))}${String(p.objetivo).length>140?'…':''}</span>`:''}
  ${(p.bncc||[]).length?`<div class="row" style="gap:4px;flex-wrap:wrap">${p.bncc.slice(0,4).map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div>`:''}
  <div class="row" style="margin-top:auto"><span class="small mut">${vezes>1?'usado '+vezes+'×':''}</span><span class="sp"></span><button class="btn sm" data-act="abrePlano" data-id="${p.id}">Ver</button><button class="btn sm" data-act="vitShare" data-id="${p.id}">${ic('down')}Compartilhar</button><button class="btn sm pri" data-act="vitUsar" data-id="${p.id}">Usar numa aula</button></div></div>`};
 const top=h.slice(0,h.indexOf('<div class="toolbar">'))+`<div class="toolbar"><div class="tabs" style="margin:0"><button data-act="plv" data-v="">Semana</button><button data-act="plv" data-v="1">Lista</button><button class="on" data-act="plVit">Vitrine</button></div>
  ${F('Buscar',`<input id="vtQ" placeholder="tema, conteúdo, código BNCC" value="${esc(SUB.vq||'')}">`)}${F('Matéria',sel('vc',[['','Todas'],...comps.map(c=>[c,c])],fc,'id="vtC"'))}<span class="sp"></span>
  <button class="btn" data-act="vitImp">${ic('plus')}Receber planos</button><button class="btn" data-act="vitExp">${ic('down')}Compartilhar estes (${ls.length})</button></div>
  <p class="small mut">Todos os planos que você já fez, de qualquer turma e de qualquer ano, ficam aqui. Toque em <b>Usar numa aula</b> para criar um plano novo a partir dele, ou <b>Compartilhar</b> para enviar a um colega (arquivo ou texto para WhatsApp).</p>`;
 return top+(ls.length?`<div class="grid">${ls.map(card).join('')}</div>`:empty(q||fc?'Nenhum plano encontrado com esse filtro.':'Seus planos com tema aparecem aqui para você reaproveitar.',''))};
const _Aplanos6=A.planos;
A.planos=()=>{if(!SUB.vit)return _Aplanos6&&_Aplanos6();const q=$('#vtQ');if(q){let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{SUB.vq=q.value;render();const n=$('#vtQ');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},300)}}const c=$('#vtC');if(c)c.onchange=()=>{SUB.vc=c.value;render()}};
const _plv6=ACT.plv;ACT.plv=b=>{SUB.vit=false;_plv6(b)};
ACT.plVit=()=>{SUB.vit=true;render()};
ACT.vitUsar=b=>{const p=S.planos.get(b.dataset.id);if(!p)return;const pre={};CAMPOS_PL.forEach(k=>{if(p[k]!=null)pre[k]=clone(p[k])});pre.data=today();pre.turma=curTurma();pre.status='planejado';editPlano(null,pre);toast('Escolha a turma, a data e o horário — o resto já veio do plano.')};
const planoTexto=p=>[`📘 ${p.titulo}`,p.comp&&'Matéria: '+p.comp,(p.bncc||[]).length&&'BNCC: '+p.bncc.join(', '),p.objetivo&&'Objetivo: '+p.objetivo,p.estrategia&&'Como vai ser a aula: '+p.estrategia,p.recursos&&'Recursos: '+p.recursos,p.habilidades&&'Habilidades: '+p.habilidades,p.conteudo&&'Conteúdo: '+p.conteudo,p.avaliacao&&'Avaliação: '+p.avaliacao,p.adaptacoes&&'Adaptações: '+p.adaptacoes,p.tarefa&&'Tarefa: '+p.tarefa,'— enviado pelo Planner do Professor'].filter(Boolean).join('\n');
function pacote(ps){const quem=DRV.email||'';return JSON.stringify({tipo:'planner-planos',versao:1,autor:quem,data:today(),planos:ps.map(p=>{const o={};CAMPOS_PL.forEach(k=>{if(p[k]!=null&&p[k]!=='')o[k]=p[k]});return o})},null,1)}
const nomeArq=s=>(s||'planos').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,50)||'planos';
ACT.vitShare=b=>{const p=S.planos.get(b.dataset.id);if(!p)return;
 modal({title:'Compartilhar plano',body:`<p class="mut" style="margin-top:0"><b>${esc(p.titulo)}</b> — vai só o plano (tema, objetivos, atividades, BNCC). Nada de alunos, turma ou datas.</p>
  <div class="list"><button class="li click" data-x="arq" style="text-align:left;border:0;background:none;width:100%">${ic('down')}<span class="sp"><b>Arquivo do planner</b><br><span class="small mut">O colega abre em Planos › Vitrine › Receber planos e o plano entra pronto na vitrine dele.</span></span></button>
  <button class="li click" data-x="txt" style="text-align:left;border:0;background:none;width:100%">${ic('doc')}<span class="sp"><b>Copiar como texto</b><br><span class="small mut">Para colar no WhatsApp, e-mail ou documento.</span></span></button></div>`,saveTxt:'Fechar',save:()=>{},
  onOpen:md=>{md.onclick=async e=>{const x=e.target.closest('[data-x]');if(!x)return;e.preventDefault();
   if(x.dataset.x==='arq'){await saveFile(nomeArq('Plano - '+p.titulo)+'.json',pacote([p]));toast('Arquivo salvo — envie para o colega.')}
   else{try{await navigator.clipboard.writeText(planoTexto(p));toast('Texto copiado — é só colar.')}catch(err){toast('Não consegui copiar. Tente o arquivo.')}}}}})};
ACT.vitExp=async()=>{const q=nk(SUB.vq||''),fc=SUB.vc||'';let ls=vitPlanos().map(x=>x.p);if(q)ls=ls.filter(p=>nk([p.titulo,p.conteudo,p.objetivo,p.estrategia,p.comp,(p.bncc||[]).join(' ')].join(' ')).includes(q));if(fc)ls=ls.filter(p=>nk(p.comp||'')===nk(fc));
 if(!ls.length){toast('Nada para compartilhar.');return}await saveFile(nomeArq('Planos'+(fc?' - '+fc:''))+'.json',pacote(ls));toast(ls.length+' plano(s) no arquivo — envie para o colega.')};
ACT.vitImp=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;
 try{const d=JSON.parse(await f.text());if(d.tipo!=='planner-planos'||!Array.isArray(d.planos))throw 0;
  const ja=new Set(vitPlanos().map(({p})=>nk(p.titulo)+'|'+nk(p.comp||'')));let n=0,pul=0;
  d.planos.forEach(p=>{if(!p.titulo)return;const k=nk(p.titulo)+'|'+nk(p.comp||'');if(ja.has(k)){pul++;return}const o={};CAMPOS_PL.forEach(c=>{if(p[c]!=null)o[c]=p[c]});o.bncc=Array.isArray(o.bncc)?o.bncc:[];o.data='';o.turma='';o.modelo=true;o.autor=d.autor||'colega';o.status='planejado';put('planos',o);ja.add(k);n++});
  toast(`${n} plano(s) recebido(s)${pul?' · '+pul+' já estava(m) na sua vitrine':''}`);SUB.vit=true;render()}catch(e){toast('Este arquivo não é um pacote de planos do Planner.')}};i.click()};
