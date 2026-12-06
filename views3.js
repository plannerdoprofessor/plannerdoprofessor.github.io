/* ===== Escolas, Anos letivos, Configurações, Turma modelo ===== */
'use strict';

/* ---------------- ESCOLAS ---------------- */
function editEscola(id,after){const e=id?get('escolas',id):{horario:[]};if(!e)return;
 modal({title:id?'Escola':'Nova escola',del:id?()=>{if(all('turmas').some(t=>t.escola===id)){toast('Há turmas nesta escola. Mude-as de escola antes.');return}del('escolas',id);render()}:null,
  body:`<div class="fg">${F('Nome da escola',inp('nome',e.nome,'text','placeholder="Ex.: EMEF Monteiro Lobato"'),'full')}${F('Nome curto (aparece nas turmas)',inp('sigla',e.sigla,'text','placeholder="Ex.: Monteiro Lobato"'))}${F('Rede',sel('rede',['','Municipal','Estadual','Particular','Federal'],e.rede))}
  ${F('Coordenação / contato',inp('contato',e.contato))}${F('Telefone',inp('tel',e.tel,'tel'))}${F('Endereço',inp('end',e.end),'full')}${F('Observações',ta('obs',e.obs),'full')}</div>`,
  save:md=>{const f=form(md);if(!f.nome){toast('Informe o nome da escola');return false}const o=put('escolas',Object.assign(e,f));toast('Escola salva');after?after(o):render()}})}
ACT.novaEscola=()=>editEscola();ACT.edEscola=b=>editEscola(b.dataset.id);
ACT.anoAnt=b=>{const a=S.alunos.get(b.dataset.id);if(!a)return;VIEWANO=String(a.ano);go('alunos',{aluno:a.id})};

/* ---------------- ANOS LETIVOS (arquivo) ---------------- */
function anosExistentes(){const s=new Set([anoAtivo()]);YEAR_T.forEach(t=>S[t].forEach(o=>{if(live(o)&&o.ano)s.add(String(o.ano))}));S.cfg.forEach(o=>{const m=/-(\d{4})$/.exec(o.id||'');if(m&&live(o))s.add(m[1])});return[...s].sort().reverse()}
const rawAno=(t,y)=>[...S[t].values()].filter(o=>live(o)&&String(o.ano)===String(y));
V.arquivo=()=>{const at=anoAtivo();
 return`<div class="card" style="margin-bottom:16px"><h3>${ic('book')}Seu planner guarda todos os anos</h3><p class="mut" style="margin:0">No fim do ano, toque em <b>Encerrar e começar o próximo ano</b>. Tudo do ano que termina fica guardado para consulta (turmas, chamadas, notas, relatórios, reuniões), e o novo ano já começa com suas escolas, a grade e as turmas — se quiser, com os mesmos alunos.</p></div>
 <div class="grid">${anosExistentes().map(y=>{const n=t=>rawAno(t,y).length;const ativo=y===at;return`<div class="card"><div class="row"><h2 class="sp">${y}</h2>${ativo?'<span class="chip grn">Ano ativo</span>':'<span class="chip gray">Arquivado</span>'}${viewAno()===y&&!ativo?'<span class="chip">consultando</span>':''}</div>
  <div class="list small" style="margin:10px 0">${[['Turmas','turmas'],['Alunos','alunos'],['Planos de aula','planos'],['Dias de chamada','chamadas'],['Relatórios','relatorios'],['Reuniões','reunioes']].map(([l,t])=>`<div class="li" style="padding:6px 0"><span class="sp">${l}</span><b>${n(t)}</b></div>`).join('')}</div>
  <div class="row">${ativo?`<button class="btn pri" data-act="novoAno">Encerrar e começar ${+y+1}</button>${viewAno()!==y?`<button class="btn" data-act="verAno" data-y="${y}">Voltar a este ano</button>`:''}`:`<button class="btn pri" data-act="verAno" data-y="${y}">Consultar ${y}</button><button class="btn" data-act="ativarAno" data-y="${y}">Tornar ano ativo</button>`}</div></div>`}).join('')}</div>`};
ACT.verAno=b=>{VIEWANO=b.dataset.y===anoAtivo()?null:b.dataset.y;SUB={};go('inicio')};
ACT.ativarAno=b=>confirmBox(`Tornar ${b.dataset.y} o ano ativo? O ano atual (${anoAtivo()}) fica arquivado, sem perder nada. Use isso só se encerrou o ano por engano.`,()=>{savePrefs({anoAtual:b.dataset.y});VIEWANO=null;render()},'Tornar ativo');
ACT.novoAno=()=>{const old=anoAtivo(),ny=String(+old+1);const nt=rawAno('turmas',old).length;
 modal({title:`Encerrar ${old} e começar ${ny}`,saveTxt:`Começar ${ny}`,body:`<p>Nada será apagado: o ano de ${old} fica guardado e pode ser consultado a qualquer momento em <b>Anos letivos</b>.</p>
 <div class="fg">${F('Novo ano letivo',inp('ano',ny,'number','min="2000" max="2100"'))}</div>
 <div class="list" style="margin-top:10px"><label class="chk li"><input type="checkbox" name="turmas" checked> Copiar as ${nt} turma(s) — você renomeia depois (ex.: 3º ano → 4º ano)</label>
 <label class="chk li"><input type="checkbox" name="alunos" checked> Levar os alunos junto (rematrícula) — a ficha vai junto e o histórico de ${old} fica acessível</label>
 <label class="chk li"><input type="checkbox" name="grade" checked> Copiar a grade de horários</label>
 <label class="chk li"><input type="checkbox" name="periodos" checked> Copiar os períodos (bimestres…) com as datas do novo ano</label></div>`,
 save:md=>{const f=form(md);const y=String(+f.ano||ny);if(y===old){toast('Escolha um ano diferente');return false}
  TYPES.forEach(t=>{if(YEAR_T.has(t))S[t].forEach(o=>{if(live(o)&&!o.ano){o.ano=old;persist(t,o,true)}})});
  savePrefs({anoAtual:y});VIEWANO=null;const map={};
  if(f.turmas)rawAno('turmas',old).forEach(t=>{const n=clone(t);delete n.id;n.ano=y;n.origem=t.id;map[t.id]=put('turmas',n).id});
  if(f.turmas&&f.alunos)rawAno('alunos',old).filter(a=>!a.inativo&&map[a.turma]).forEach(a=>{const n=clone(a);delete n.id;n.ano=y;n.turma=map[a.turma];n.origem=a.id;put('alunos',n)});
  if(f.grade){const g=get('cfg','grade-'+old)||get('cfg','grade');if(g){const n=clone(g);n.id='grade-'+y;const cel={};Object.entries(n.cel||{}).forEach(([k,c])=>{if(map[c.turma])cel[k]={...c,turma:map[c.turma]}});n.cel=cel;put('cfg',n)}}
  if(f.periodos){const a=get('cfg','ano-'+old);if(a){const sh=s=>s?(+s.slice(0,4)+(+y-+old))+s.slice(4):'';put('cfg',{id:'ano-'+y,ini:sh(a.ini),fim:sh(a.fim),periodos:(a.periodos||[]).map(p=>({nome:p.nome,ini:sh(p.ini),fim:sh(p.fim)}))})}}
  toast(`Bem-vindo(a) a ${y}! O ano de ${old} está guardado.`);go('inicio')}})};

/* ---------------- CONFIGURAÇÕES ---------------- */
const PERFIS=[['polivalente','Polivalente','Uma turma (ou poucas), várias matérias — comum na Educação Infantil e anos iniciais'],['especialista','Especialista','Uma ou mais matérias em várias turmas — Arte, Ed. Física, Inglês, anos finais, Ensino Médio'],['misto','Os dois','Tenho turma própria e também dou aula de especialista']];
const PALETA=['#1f6f6b','#2d5c4c','#15803d','#4d7c0f','#0f766e','#0369a1','#1b6aa0','#1e3a8a','#6a4fb8','#7c3aed','#86198f','#bb3f74','#e11d48','#be123c','#c2410c','#a8670a','#9b4a2c','#334155'];
const DESTAQ=['#f4b33e','#ffd166','#ff8a5b','#fb7185','#f472b6','#60a5fa','#2fa294','#a3e635','#c084fc','#94a3b8'];
V.config=()=>{const p=prefs();const es=escolas();const cor=(p.cor||TEMA_LEG[p.tema]||'#1f6f6b').toLowerCase(),acc=(p.acc||'#f4b33e').toLowerCase();
 const drive=DRV.state==='preview'?`<p class="mut" style="margin-top:0">Esta é a prévia dentro do Claude. No endereço oficial do app, cada professor entra com a <b>própria</b> conta Google e os dados ficam numa pasta <b>“Planner do Professor”</b> no Drive dele.</p>`
  :!DRV.tc&&DRV.state==='nocfg'?`<p class="mut" style="margin-top:0">O login com Google ainda não foi configurado neste endereço. Por enquanto, os dados ficam só neste aparelho — use o backup abaixo.</p>`
  :DRV.tok?`<p style="margin-top:0">Conectado como <b>${esc(DRV.email||'sua conta')}</b>. Seus dados ficam na pasta <b>“Planner do Professor”</b> do seu Google Drive — o app só enxerga os arquivos que ele mesmo criou.</p><div class="row"><button class="btn soft" data-act="syncNow">Sincronizar agora</button><button class="btn" data-act="driveOff">Desconectar</button></div>${DRV.last?`<p class="small mut">Última sincronização: ${new Date(DRV.last).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</p>`:''}`
  :`<p style="margin-top:0">Entre com a <b>sua</b> conta Google para guardar tudo no <b>seu</b> Drive e usar o planner no PC e no celular. Sem conectar, os dados ficam só neste aparelho.</p><button class="btn pri" data-act="drive">${ic('down')} ${DRV.email?'Reconectar '+esc(DRV.email):'Conectar meu Google Drive'}</button>`;
 return`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">
 <div class="card"><h3>${ic('down')}Google Drive</h3>${drive}</div>
 <div class="card"><h3>${ic('users')}Seu perfil</h3><div class="fg">${F('Seu nome',inp('nome',p.nome,'text','data-pf'))}${F('Média mínima padrão',inp('media',p.media,'number','data-pf step="0.5"'))}</div>
  <p class="b small mut" style="margin:12px 0 6px">Como eu trabalho</p><div class="chips">${PERFIS.map(([k,l,d])=>`<button data-act="perfil" data-v="${k}" class="${(p.perfil||'polivalente')===k?'on':''}" title="${esc(d)}">${l}</button>`).join('')}</div>
  <p class="small mut" style="margin:6px 0 0">${esc((PERFIS.find(x=>x[0]===(p.perfil||'polivalente'))||PERFIS[0])[2])}</p>
  <p class="b small mut" style="margin:12px 0 6px">Colorir a grade por</p><div class="chips"><button data-act="corGrade" data-v="materia" class="${corGrade()==='materia'?'on':''}">Matéria</button><button data-act="corGrade" data-v="turma" class="${corGrade()==='turma'?'on':''}">Turma</button></div><p class="small mut">Seu nome e a escola da turma aparecem no topo dos relatórios e atas exportados.</p></div>
 <div class="card"><h3>${ic('home')}Minhas escolas<span class="sp"></span><button class="btn sm pri" data-act="novaEscola">${ic('plus')}Escola</button></h3>${es.length?`<div class="list">${es.map(e=>`<div class="li click" data-act="edEscola" data-id="${e.id}"><span class="sp"><b>${esc(e.nome)}</b><br><span class="small mut">${all('turmas').filter(t=>t.escola===e.id).length} turma(s) em ${viewAno()}${e.rede?' · '+esc(e.rede):''}</span></span></div>`).join('')}</div>`:'<p class="mut">Cadastre as escolas onde você trabalha — pode ser mais de uma.</p>'}</div>
 <div class="card"><h3>${ic('check')}Recursos que eu uso</h3><p class="small mut" style="margin-top:0">Nada é obrigatório. Desligue o que você não usa e ele some do menu (os dados não são apagados).</p>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px">${Object.entries(MODS).map(([k,l])=>`<label class="chk"><input type="checkbox" data-mod="${k}" ${modOn(k)?'checked':''}>${l}</label>`).join('')}</div></div>
 <div class="card" style="grid-column:1/-1"><h3>${ic('star')}Personalize o seu planner<span class="sp"></span><button class="btn sm" data-act="temaReset">Voltar ao padrão</button></h3>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">
  <div><p class="b small mut">Cor principal</p><div class="sw">${PALETA.map(c=>`<button data-act="cor" data-v="${c}" class="${cor===c?'on':''}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}<label class="pick" title="Escolher qualquer cor" style="background:${PALETA.includes(cor)?'none':cor}">+<input type="color" id="corLivre" value="${cor}"></label></div>
   <p class="b small mut" style="margin-top:14px">Cor de destaque</p><div class="sw">${DESTAQ.map(c=>`<button data-act="acc" data-v="${c}" class="${acc===c?'on':''}" style="background:${c}" aria-label="Destaque ${c}"></button>`).join('')}<label class="pick" style="background:${DESTAQ.includes(acc)?'none':acc}">+<input type="color" id="accLivre" value="${acc}"></label></div>
   <p class="b small mut" style="margin-top:14px">Fundo</p><div class="chips">${Object.entries(FUNDOS).map(([k,[l,c]])=>`<button data-act="fundo" data-v="${k}" class="${(p.fundo||'neutro')===k?'on':''}"><span style="display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:6px;border:1px solid var(--line);background:${c||cor}"></span>${l}</button>`).join('')}</div></div>
  <div><p class="b small mut">Letra</p><div class="chips">${Object.keys(FONTES).map(k=>`<button data-act="fonte" data-v="${k}" class="${(p.fonte||'Nunito')===k?'on':''}" style="font-family:'${k}'">${k==='Nunito'?'Padrão':k}</button>`).join('')}</div>
   <p class="b small mut" style="margin-top:14px">Claro ou escuro</p><div class="chips">${[['auto','Automático'],['claro','Claro'],['escuro','Escuro']].map(([k,l])=>`<button class="${(p.modo||'auto')===k?'on':''}" data-act="modo" data-v="${k}">${l}</button>`).join('')}</div>
   <p class="b small mut" style="margin-top:14px">Prévia</p><div class="pv"><div class="s"></div><div class="m"><i style="width:70%"></i><i></i><b></b><em></em></div></div></div>
  <div><p class="b small mut">Sua foto (aparece no menu e na tela inicial)</p><div class="row">${p.foto?`<img class="av lg" src="${esc(p.foto)}" alt="">`:'<svg class="owl" style="width:84px;height:84px"><use href="#owl"/></svg>'}<label class="btn sm">Escolher foto<input type="file" accept="image/*" id="fotoP" hidden></label>${p.foto?'<button class="btn sm dan" data-act="fotoDel">Remover</button>':''}</div>
   <p class="b small mut" style="margin-top:14px">Imagem de capa da tela inicial</p><div class="row">${p.capa?`<img src="${esc(p.capa)}" alt="" style="width:150px;height:54px;object-fit:cover;border-radius:10px">`:''}<label class="btn sm">Escolher imagem<input type="file" accept="image/*" id="capaP" hidden></label>${p.capa?'<button class="btn sm dan" data-act="capaDel">Remover</button>':''}</div>
   <label class="chk" style="margin-top:14px"><input type="checkbox" id="mascote" ${p.mascote===false?'':'checked'}>Mostrar a coruja quando não houver foto</label></div></div></div>
 <div class="card"><h3>${ic('cal')}Ano letivo de ${viewAno()}</h3><div class="fg">${F('Início',inp('anoIni',p.anoIni,'date','data-ay="ini"'))}${F('Fim',inp('anoFim',p.anoFim,'date','data-ay="fim"'))}</div>
  <p class="small mut">Os períodos (bimestres, trimestres…) servem para os filtros de relatórios e gráficos.</p>
  <div id="pers">${(p.periodos||[]).map((x,i)=>`<div class="row" style="margin-bottom:6px;flex-wrap:nowrap" data-i="${i}"><input data-pp="nome" value="${esc(x.nome)}" style="flex:1.2"><input type="date" data-pp="ini" value="${esc(x.ini)}"><input type="date" data-pp="fim" value="${esc(x.fim)}"><button class="iconbtn sm ghost" data-act="perDel" data-i="${i}" aria-label="Remover">${ic('x')}</button></div>`).join('')}</div>
  <div class="row"><button class="btn sm soft" data-act="perNovo">${ic('plus')}Período</button><button class="btn sm" data-act="perGerar" data-n="4">4 bimestres</button><button class="btn sm" data-act="perGerar" data-n="3">3 trimestres</button><button class="btn sm" data-act="perGerar" data-n="2">2 semestres</button></div>
  <p class="small" style="margin-bottom:0"><a href="#arquivo">Anos letivos anteriores e começar novo ano →</a></p></div>
 <div class="card"><h3>${ic('spark')}Ferramentas de escrita</h3><p class="small" style="margin-top:0"><b>Grátis para todos:</b> corretor ortográfico e gramatical (LanguageTool), ditado por voz${SR?'':' (indisponível neste navegador — no celular use o microfone do teclado)'} e “Montar rascunho com os registros”.</p>
  <p class="small mut"><b>Opcional — IA (Gemini):</b> se quiser, cole aqui a sua chave gratuita do Google AI Studio. Ela fica guardada só neste aparelho e o uso é da sua conta Google.</p>
  <div class="row" style="flex-wrap:nowrap">${`<input id="gemK" type="password" placeholder="Chave do Gemini (opcional)" value="${esc(GEM.key())}" autocomplete="off">`}<button class="btn" data-act="gemSave">Salvar</button></div>
  <p class="small" style="margin-bottom:0"><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Como conseguir uma chave grátis</a>${GEM.on()?' · <a href="#" data-act="gemDel">remover chave</a>':''}</p></div>
 <div class="card"><h3>${ic('down')}Dados e turma modelo</h3>
  <div class="row"><button class="btn soft" data-act="demo">${ic('spark')}Ver turma modelo</button></div>
  <div class="row" style="margin-top:10px"><button class="btn" data-act="backup">${ic('down')}Baixar backup (.json)</button><label class="btn">Restaurar backup<input type="file" accept=".json,application/json" id="impF" hidden></label><button class="btn" data-act="freqCsv">${ic('down')}Frequência (CSV)</button></div>
  <div class="row" style="margin-top:10px"><button class="btn dan" data-act="limparAparelho">Apagar dados deste aparelho</button></div>
  <p class="small mut" style="margin-bottom:0">${DRV.tok?'Apagar deste aparelho não apaga o seu Drive: ao reconectar, tudo volta.':'Sem o Drive conectado, faça backup de vez em quando.'}</p></div></div>`};
A.config=()=>{const liveC=(id,k)=>{const el=$(id);if(!el)return;el.oninput=()=>document.documentElement.style.setProperty(k==='cor'?'--pb':'--acc',el.value);el.onchange=()=>{savePrefs({[k]:el.value});render()}};liveC('#corLivre','cor');liveC('#accLivre','acc');
 $('#mascote').onchange=e=>{savePrefs({mascote:e.target.checked})};
 $('#fotoP').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{savePrefs({foto:await readImg(f,240,240,.82)});render()}catch(x){toast('Não consegui ler essa imagem')}};
 $('#capaP').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{savePrefs({capa:await readImg(f,1400,480,.72)});render()}catch(x){toast('Não consegui ler essa imagem')}};
 $$('[data-pf]').forEach(el=>el.addEventListener('change',()=>savePrefs({[el.name]:el.type==='number'?+el.value:el.value})));
 $$('[data-ay]').forEach(el=>el.addEventListener('change',()=>saveAnoCfg({[el.dataset.ay]:el.value})));
 $$('[data-mod]').forEach(el=>el.addEventListener('change',()=>{const m=Object.assign({},prefs().mods,{[el.dataset.mod]:el.checked});savePrefs({mods:m});render()}));
 $('#pers')?.addEventListener('change',e=>{const r=e.target.closest('[data-i]');if(!r)return;const ps=clone(prefs().periodos||[]);ps[+r.dataset.i][e.target.dataset.pp]=e.target.value;saveAnoCfg({periodos:ps})});
 $('#impF').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const o=JSON.parse(await f.text());if(!o||!o.dados)throw 0;
  confirmBox('Restaurar este backup? Registros iguais ficam com a versão mais recente; os demais são mantidos.',()=>{let n=0;TYPES.forEach(t=>(o.dados[t]||[]).forEach(x=>{if(x&&x.id){const c=S[t].get(x.id);if(!c||(x.upd||0)>=(c.upd||0)){S[t].set(x.id,x);DRV.mark(fileOf(t,x));n++}}}));STORE.saveAll();toast(n+' registros restaurados');render()},'Restaurar')}catch(x){toast('Arquivo de backup inválido')}}};
ACT.perfil=b=>{savePrefs({perfil:b.dataset.v});render()};
ACT.modo=b=>{savePrefs({modo:b.dataset.v});render()};ACT.cor=b=>{savePrefs({cor:b.dataset.v});render()};ACT.acc=b=>{savePrefs({acc:b.dataset.v});render()};
ACT.fundo=b=>{savePrefs({fundo:b.dataset.v});render()};ACT.fonte=b=>{savePrefs({fonte:b.dataset.v});render()};ACT.fotoDel=()=>{savePrefs({foto:''});render()};ACT.capaDel=()=>{savePrefs({capa:''});render()};
ACT.temaReset=()=>{savePrefs({cor:'',acc:'',fundo:'',fonte:'',modo:'auto',tema:'',mascote:true});render()};
ACT.syncNow=()=>DRV.sync().then(()=>render());ACT.driveOff=()=>confirmBox('Desconectar o Google Drive neste aparelho? Seus dados continuam no Drive e neste aparelho.',()=>{DRV.disconnect();render()},'Desconectar');
ACT.gemSave=()=>{const k=$('#gemK').value.trim();LS.set('pc-gemini',k);toast(k?'Chave salva neste aparelho':'Chave removida');render()};ACT.gemDel=()=>{LS.del('pc-gemini');render()};
ACT.perNovo=()=>saveAnoCfg({periodos:[...(prefs().periodos||[]),{nome:'Novo período',ini:'',fim:''}]})||render();
ACT.perDel=b=>{saveAnoCfg({periodos:(prefs().periodos||[]).filter((_,i)=>i!==+b.dataset.i)});render()};
ACT.perGerar=b=>{const p=prefs(),y=+viewAno();const a=pd(p.anoIni||y+'-02-01'),z=pd(p.anoFim||y+'-12-15');const n=+b.dataset.n;const span=(z-a)/n;
 const nm={4:'º bimestre',3:'º trimestre',2:'º semestre'}[n];saveAnoCfg({ini:iso(a),fim:iso(z),periodos:[...Array(n)].map((_,i)=>({nome:(i+1)+nm,ini:iso(new Date(a.getTime()+span*i+(i?86400000:0))),fim:iso(new Date(a.getTime()+span*(i+1)))}))});render();toast('Períodos criados — ajuste as datas se precisar')};
ACT.backup=()=>{const o={app:'planner-do-professor',versao:1,data:new Date().toISOString(),dados:{}};TYPES.forEach(t=>o.dados[t]=[...S[t].values()]);saveFile('Backup planner '+today()+'.json',JSON.stringify(o))};
ACT.freqCsv=()=>{const rows=[['Turma','Data','Aluno','Presença','Como foi o dia','Observação']];all('chamadas').sort((a,b)=>a.data.localeCompare(b.data)).forEach(c=>{Object.entries(c.regs||{}).forEach(([aid,r])=>{rows.push([get('turmas',c.turma)?.nome||'',fd(c.data),get('alunos',aid)?.nome||'',STATUS[r.s]||'',r.h?EMO[r.h].t:'',r.o||''])})});saveFile('Frequencia '+viewAno()+'.csv',csv(rows))};
ACT.limparAparelho=()=>modal({title:'Apagar dados deste aparelho',body:`<p>Isso apaga do <b>aparelho</b> todas as turmas, alunos, planos, chamadas, notas, relatórios e reuniões.</p><p>${DRV.tok?'O seu Google Drive <b>não</b> é apagado — ao reconectar, tudo volta.':'<b>Sem o Drive conectado, os dados serão perdidos.</b> Baixe um backup antes.'}</p><p>Para confirmar, digite <b>APAGAR</b>:</p>${inp('c','')}`,saveTxt:'Apagar',
 save:md=>{if(form(md).c!=='APAGAR'){toast('Digite APAGAR para confirmar');return false}DRV.disconnect();STORE.wipe().then(()=>{DRV.meta={folder:null,known:{},dirty:[]};DRV.saveMeta();LS.del('pc-owner');toast('Dados apagados deste aparelho');render()})}});

/* ---------------- TURMA MODELO (dados fictícios, nunca salvos) ---------------- */
ACT.demo=async()=>{if(DEMO)return;toast('Abrindo a turma modelo…');try{await BN.load()}catch(e){}REAL={maps:{},VIEWANO,TURMA};TYPES.forEach(t=>{REAL.maps[t]=S[t];S[t]=new Map()});DEMO=true;VIEWANO=null;buildDemo();SUB={};go('inicio')};
ACT.sairDemo=()=>{if(!DEMO)return;TYPES.forEach(t=>S[t]=REAL.maps[t]);VIEWANO=REAL.VIEWANO;TURMA=REAL.TURMA;DEMO=false;REAL=null;SUB={};toast('Você saiu da turma modelo');go('inicio')};
function buildDemo(){const hj=today(),Y=hj.slice(0,4),P=String(+Y-1);const rnd=(()=>{let s=7;return()=>(s=(s*9301+49297)%233280)/233280})();
 const mk=(t,o)=>{o.id=o.id||uid();o.upd=Date.now();S[t].set(o.id,o);return o};
 mk('cfg',{id:'prefs',nome:'Professora Modelo',tema:'coruja',modo:'auto',media:6,anoAtual:Y,mods:{},perfil:'misto'});
 mk('cfg',{id:'ano-'+Y,ini:Y+'-02-03',fim:Y+'-12-12',periodos:[{nome:'1º bimestre',ini:Y+'-02-03',fim:Y+'-04-17'},{nome:'2º bimestre',ini:Y+'-04-22',fim:Y+'-07-03'},{nome:'3º bimestre',ini:Y+'-07-21',fim:Y+'-09-30'},{nome:'4º bimestre',ini:Y+'-10-01',fim:Y+'-12-12'}]});
 const E1=mk('escolas',{nome:'EMEF Monteiro Lobato (modelo)',sigla:'Monteiro Lobato',rede:'Municipal',contato:'Coord. Márcia',horario:[{nome:'Entrada / acolhida',ini:'07:00',fim:'07:15'},{nome:'Lanche',ini:'09:30',fim:'09:50'},{nome:'Recreio',ini:'09:50',fim:'10:10'},{nome:'Saída manhã',ini:'11:30',fim:'11:45',obs:'Conferir quem busca'},{nome:'Entrada tarde',ini:'13:00',fim:'13:10'},{nome:'Saída tarde',ini:'17:00',fim:'17:15'}]});
 const E2=mk('escolas',{nome:'Colégio Primavera (modelo)',sigla:'Primavera',rede:'Particular',horario:[{nome:'Entrada',ini:'13:00',fim:'13:10'},{nome:'Intervalo',ini:'15:00',fim:'15:20'},{nome:'Saída',ini:'17:00',fim:'17:10'}]});
 mk('cfg',{id:'materias',lista:[...materias().filter(m=>m.tipo!=='vaga').map(m=>m.nome==='Matemática'?{...m,bg:'#2563eb'}:m.nome==='Arte'?{...m,bg:'#fde68a',fg:'#7c2d12'}:m),
  {id:'mrob',nome:'Robótica',sigla:'ROB',bg:'#111827',fg:'#a3e635',tipo:'aula',escola:E2.id},
  {id:'mesp1',nome:'Ed. Física (especialista)',sigla:'EDF',bg:'#fed7aa',fg:'#7c2d12',tipo:'vaga',escola:E1.id},
  {id:'mesp2',nome:'Inglês (especialista)',sigla:'ING',bg:'#bfdbfe',fg:'#1e3a8a',tipo:'vaga',escola:E1.id},
  {id:'mhtpc',nome:'HTPC / estudo',sigla:'HTPC',bg:'#e2e8f0',fg:'#1d2327',tipo:'vaga',escola:''}]});
 const T1=mk('turmas',{ano:Y,nome:'3º ano A',escola:E1.id,etapa:'EF',serie:'3',turno:'Manhã',regime:'bimestral',tipoNota:'num',media:6,max:10,comps:COMPS_EF1});
 const T2=mk('turmas',{ano:Y,nome:'Infantil 5',escola:E1.id,etapa:'EI',serie:'p',turno:'Tarde',regime:'semestral',tipoNota:'conceito',comps:CAMPOS});
 const T3=mk('turmas',{ano:Y,nome:'7º ano B',escola:E2.id,etapa:'EF',serie:'7',turno:'Tarde',regime:'trimestral',tipoNota:'num',media:7,max:10,comps:['Matemática','Robótica']});
 // ano anterior (arquivado)
 const TP=mk('turmas',{ano:P,nome:'2º ano A',escola:E1.id,etapa:'EF',serie:'2',turno:'Manhã',regime:'bimestral',tipoNota:'num',media:6,max:10,comps:COMPS_EF1});
 const n1=['Ana Clara Souza','Bernardo Lima','Cecília Rocha','Davi Martins','Elisa Fernandes','Gabriel Costa','Helena Alves','Isaac Pereira'];
 const A1=n1.map((n,i)=>{const prev=mk('alunos',{ano:P,nome:n,turma:TP.id,nasc:(+Y-9)+'-'+pad((i*3)%12+1)+'-'+pad(5+i*3)});
  return mk('alunos',{ano:Y,nome:n,turma:T1.id,origem:prev.id,nasc:prev.nasc,resp:[{nome:(i%2?'Paulo ':'Marina ')+n.split(' ').pop(),par:i%2?'pai':'mãe',tel:'(11) 9'+(8000+i*111)+'-'+(1000+i*37)}],busca:i%2?'Pai e avó materna':'Mãe e tio',
   ...(i===1?{alergias:'Amendoim',ajuda:'Gosta de ajudar a distribuir material'}:{}),...(i===4?{pei:true,nee:'Acompanhamento com equipe multiprofissional informado pela família; usa rotina visual.',ajuda:'Antecipar mudanças, cartões de rotina, lugar perto da professora'}:{}),...(i===6?{restricoes:'Sem lactose'}:{}),...(i===2?{medicacao:'Bombinha para asma na mochila — uso conforme orientação da família'}:{})})});
 const A2=['Lara Nogueira','Miguel Santos','Sofia Ribeiro','Theo Barbosa','Valentina Dias'].map((n,i)=>mk('alunos',{ano:Y,nome:n,turma:T2.id,nasc:(+Y-5)+'-'+pad(i*2+2)+'-1'+i,resp:[{nome:'Família '+n.split(' ')[1],par:'mãe'}],...(i===3?{alergias:'Corante amarelo'}:{})}));
 const A3=['Arthur Mendes','Beatriz Lopes','Caio Freitas','Duda Carvalho','Enzo Ramos','Giovana Prado'].map((n,i)=>mk('alunos',{ano:Y,nome:n,turma:T3.id,nasc:(+Y-12)+'-'+pad(i+3)+'-2'+i}));
 // grade
 const per=[{ini:'07:00',fim:'07:50'},{ini:'07:50',fim:'08:40'},{ini:'08:40',fim:'09:30'},{ini:'10:10',fim:'11:00'},{ini:'11:00',fim:'11:30'},{ini:'13:10',fim:'14:10'},{ini:'14:10',fim:'15:00'},{ini:'15:20',fim:'16:10'},{ini:'16:10',fim:'17:00'}];
 const pl=[['Língua Portuguesa','Matemática','Ciências','Língua Portuguesa','Arte'],['Matemática','Língua Portuguesa','História','Educação Física','Matemática'],['Língua Portuguesa','Geografia','Matemática','Ciências','Língua Portuguesa'],['Matemática','Língua Portuguesa','Arte','História','Educação Física'],['Língua Portuguesa','Matemática','Geografia','Matemática','Ensino Religioso']];
 const cel={};for(let d=1;d<=5;d++){pl[d-1].forEach((c,i)=>cel[d+'_'+i]=c==='Educação Física'?{turma:T1.id,comp:'Ed. Física (especialista)',ativ:'Correção de cadernos',esp:'Prof. Marcos'}:{turma:T1.id,comp:c});
  if(d%2)[5,6,7,8].forEach((i,k)=>cel[d+'_'+i]={turma:T2.id,comp:CAMPOS[(d+k)%5],cor:'#bb3f74'});else[5,6,7,8].forEach(i=>cel[d+'_'+i]=i===8&&d===4?{turma:T3.id,comp:'Robótica',sala:'Laboratório'}:{turma:T3.id,comp:'Matemática',sala:'Sala 12'})}
 cel['3_4']={turma:T1.id,comp:'Inglês (especialista)',ativ:'Planejamento semanal',esp:'Teacher Ana'};cel['5_4']={comp:'HTPC / estudo',ativ:'Reunião com a coordenação'};
 mk('cfg',{id:'grade-'+Y,dias:[1,2,3,4,5],per,cel});
 // chamadas
 const obs=['Participou bastante da roda de conversa','Ajudou um colega com a atividade','Chegou cansado(a), melhorou depois do recreio','Ficou agitado(a) na troca de atividade','Leu o texto em voz alta com fluência','Conflito no recreio — conversamos e resolveram','Concentrado(a) na atividade de matemática','Trouxe uma novidade para a roda'];
 const cham=(T,als,dias,ano,qtd,ini)=>{let d=ini||hj,n=0;while(n<qtd){d=addDays(d,-1);const w=weekday(d);if(!dias.includes(w))continue;n++;const regs={};als.forEach((a,i)=>{const r=rnd();regs[a.id]={s:r<.07?'F':r<.1?'FJ':r<.14?'A':'P'};
   if(regs[a.id].s!=='F'&&regs[a.id].s!=='FJ'){regs[a.id].h=Math.max(1,Math.min(5,Math.round(3.5+rnd()*1.8-(i===3?1.3:0)+(qtd-n)/(qtd*1.5))));if(rnd()<.22)regs[a.id].o=obs[Math.floor(rnd()*obs.length)]}});
   mk('chamadas',{id:T.id+'_'+d,ano,turma:T.id,data:d,regs,obs:n%5===1?'Dia de atividade no pátio; turma participativa.':''})}};
 cham(T1,A1,[1,2,3,4,5],Y,45);cham(T2,A2,[1,3,5],Y,20);cham(T3,A3,[2,4],Y,14);cham(TP,n1.map((_,i)=>[...S.alunos.values()].find(a=>a.ano===P&&a.nome===n1[i])),[1,2,3,4,5],P,25,P+'-11-28');
 // planos
 const mon=mondayOf(hj);const tx=c=>'('+c+') '+(BN.txt(c)||'');
 mk('planos',{ano:Y,data:mon,turma:T1.id,slot:'0',comp:'Língua Portuguesa',titulo:'Leitura de fábulas e moral da história',bncc:['EF03LP01'],habilidades:tx('EF03LP01'),objetivo:'Ler fábulas com fluência e identificar a moral.',conteudo:'Fábulas de Esopo; leitura compartilhada',estrategia:'Roda de leitura, leitura em duplas e reconto oral',recursos:'Livro de fábulas, fantoches',avaliacao:'Observação do reconto e registro escrito da moral',adaptacoes:'Elisa: fábula com imagens e roteiro visual do reconto',status:'realizado',reflexao:'A turma adorou os fantoches. Repetir com outra fábula.'});
 mk('planos',{ano:Y,data:addDays(mon,1),turma:T1.id,slot:'0',comp:'Matemática',titulo:'Sistema de numeração: centenas',bncc:['EF03MA01'],habilidades:tx('EF03MA01'),objetivo:'Compor e decompor números até 999.',conteudo:'Valor posicional',estrategia:'Material dourado em grupos',recursos:'Material dourado, quadro de valor de lugar',avaliacao:'Desafio individual no caderno',status:'planejado'});
 mk('planos',{ano:Y,data:addDays(mon,2),turma:T1.id,slot:'2',comp:'Ciências',titulo:'Os sentidos e o corpo humano',objetivo:'Reconhecer os cinco sentidos no dia a dia.',estrategia:'Caixa misteriosa e experiências sensoriais',recursos:'Caixa, objetos com texturas e cheiros',status:'replanejar',reflexao:'Faltou tempo — retomar na próxima aula.'});
 mk('planos',{ano:Y,data:addDays(mon,2),turma:T2.id,slot:'5',comp:CAMPOS[2],titulo:'Pintura com elementos da natureza',bncc:['EI03TS02'],habilidades:tx('EI03TS02'),objetivo:'Explorar cores e texturas com folhas e flores.',recursos:'Folhas, flores, tinta guache, papel kraft',status:'planejado'});
 mk('planos',{ano:Y,data:addDays(mon,1),turma:T3.id,slot:'5',comp:'Matemática',titulo:'Números inteiros na reta numérica',bncc:['EF07MA03'],habilidades:tx('EF07MA03'),objetivo:'Comparar e ordenar números inteiros.',estrategia:'Termômetro gigante no chão da sala',status:'planejado'});
 // notas
 COMPS_EF1.forEach((c,ci)=>mk('notas',{id:T1.id+'_'+slug(c),ano:Y,turma:T1.id,comp:c,v:Object.fromEntries(A1.map((a,i)=>[a.id,Object.fromEntries([0,1,2,3].map(b=>[b,{n:Math.min(10,Math.max(3,5+((i*7+ci*3+b*5)%50)/10)).toFixed(1),...(i===3&&b===1&&ci===0?{o:'Entregou a produção de texto atrasada'}:{})}]))]))}));
 CAMPOS.forEach((c,ci)=>mk('notas',{id:T2.id+'_'+slug(c),ano:Y,turma:T2.id,comp:c,v:Object.fromEntries(A2.map((a,i)=>[a.id,{0:{n:CONCEITOS[(i+ci)%4]},1:{n:CONCEITOS[Math.max(0,(i+ci)%4-1)]}}]))}));
 mk('notas',{id:T3.id+'_'+slug('Matemática'),ano:Y,turma:T3.id,comp:'Matemática',v:Object.fromEntries(A3.map((a,i)=>[a.id,{0:{n:(6+i*.6).toFixed(1)},1:{n:(5.5+i*.7).toFixed(1)},2:{n:(6.5+i*.5).toFixed(1)},...(i===0?{rec:{n:'7.5',o:'Recuperação com trabalho de frações'}}:{})}]))});
 // relatórios
 mk('relatorios',{ano:Y,aluno:A1[0].id,turma:T1.id,tipo:'bimestral',data:Y+'-07-03',de:Y+'-04-22',ate:Y+'-07-03',assunto:'Parecer do 2º bimestre',status:'final',html:'<h2>Apresentação</h2><p>Ana Clara chegou ao 2º bimestre mais segura e participativa. Esteve presente em quase todos os dias e mostrou-se alegre e disposta.</p><h2>Linguagem oral e escrita</h2><p>Lê pequenos textos com fluência e começou a produzir textos curtos com começo, meio e fim.</p><h2>Raciocínio lógico-matemático</h2><p>Compõe e decompõe números até 500 com apoio do material dourado.</p><h2>Considerações e próximos passos</h2><p>Seguir incentivando a leitura em casa e a revisão dos próprios textos.</p>'});
 mk('relatorios',{ano:Y,aluno:A1[3].id,turma:T1.id,tipo:'fato',data:addDays(hj,-9),assunto:'Conflito no recreio',status:'final',html:'<h2>O que aconteceu</h2><p>Durante o recreio, Davi e um colega discutiram pela bola. Houve empurrão, sem machucados.</p><h2>Providências tomadas</h2><p>Conversa com os dois, combinados de revezamento.</p><h2>Família comunicada?</h2><p>Sim, por bilhete na agenda.</p>'});
 mk('relatorios',{ano:Y,aluno:A1[4].id,turma:T1.id,tipo:'aee',data:addDays(hj,-20),de:Y+'-08-01',ate:Y+'-10-31',assunto:'Acompanhamento PEI — 3º bimestre',status:'rascunho',html:'<h2>Perfil e potencialidades</h2><p>Elisa é curiosa, gosta de desenhar e de músicas.</p><h2>Estratégias, adaptações e recursos</h2><p>Rotina visual na mesa, atividades em etapas curtas, antecipação das mudanças.</p><h2>Avanços observados</h2><p>[completar]</p>'});
 mk('relatorios',{ano:Y,aluno:A2[0].id,turma:T2.id,tipo:'rotina',data:addDays(hj,-2),assunto:'Adaptação ao parque novo',status:'final',html:'<p>Lara explorou o parque novo com entusiasmo e convidou os colegas para brincar de casinha.</p>'});
 mk('relatorios',{ano:P,aluno:[...S.alunos.values()].find(a=>a.ano===P&&a.nome===n1[0]).id,turma:TP.id,tipo:'anual',data:P+'-12-10',assunto:'Conclusão do ano letivo '+P,status:'final',html:'<h2>Conclusão do ano letivo</h2><p>Ana Clara terminou o 2º ano lendo com autonomia e muito querida pelos colegas.</p>'});
 // reuniões
 mk('reunioes',{ano:Y,tipo:'pais_geral',titulo:'Reunião de pais do 4º bimestre',data:addDays(hj,4),hora:'18:30',local:'Sala 3',turma:T1.id,pauta:'Rotina da turma\nProjeto de leitura\nFesta de encerramento',presenca:{}});
 mk('reunioes',{ano:Y,tipo:'pais_geral',titulo:'Reunião de pais do 3º bimestre',data:Y+'-09-25',hora:'18:30',local:'Sala 3',turma:T1.id,pauta:'Resultados do bimestre\nPasseio ao museu',presenca:Object.fromEntries(A1.slice(0,6).map(a=>[a.id,true])),html:'<p>Apresentamos os resultados do bimestre e o roteiro do passeio. As famílias aprovaram a data.</p>',encaminhamentos:'Enviar autorização do passeio até 05/10 (professora).'});
 mk('reunioes',{ano:Y,tipo:'pais_ind',titulo:'Conversa com a família do Davi',data:addDays(hj,-7),hora:'17:30',turma:T1.id,aluno:A1[3].id,participantes:'Mãe, professora e coordenação',pauta:'Comportamento no recreio\nCombinados em casa e na escola',html:'<p>A família relatou mudanças na rotina em casa. Combinamos acompanhar juntos por 30 dias.</p>',encaminhamentos:'Agenda diária com recado positivo (professora); retorno em 30 dias.',proxima:addDays(hj,23)});
 mk('reunioes',{ano:Y,tipo:'ped',titulo:'Reunião pedagógica semanal',data:addDays(hj,-3),participantes:'Coordenação e professores do 3º ano',pauta:'Projeto de leitura\nConselho de classe',html:'<p>Definimos o cronograma do projeto de leitura e os critérios de avaliação.</p>',encaminhamentos:'Cada professor envia a lista de livros até sexta.'});
 // eventos
 mk('eventos',{ano:Y,titulo:'Dia da família na escola',tipo:'festa',data:addDays(hj,12),hi:'08:00',hf:'11:00',local:'Pátio',desc:'Apresentação das turmas e piquenique.',check:[{t:'Enviar convite às famílias',ok:true},{t:'Ensaiar apresentação',ok:false},{t:'Lista de comidas',ok:false}]});
 mk('eventos',{ano:Y,titulo:'Festa junina',tipo:'festa',data:Y+'-06-14',hi:'14:00',hf:'18:00',local:'Quadra',check:[{t:'Ensaiar quadrilha',ok:true},{t:'Bilhete das roupas',ok:true}]});
 mk('eventos',{ano:Y,titulo:'Avaliação de Matemática',tipo:'avaliacao',data:addDays(hj,6),turma:T1.id});
 mk('eventos',{ano:Y,titulo:'Conselho de classe',tipo:'conselho',data:addDays(hj,9),hi:'14:00',local:'Sala dos professores'});
 mk('eventos',{ano:Y,titulo:'Passeio ao museu',tipo:'passeio',data:addDays(hj,-15),turma:T1.id});
 // tarefas e anotações (globais)
 mk('tarefas',{titulo:'Corrigir produções de texto',prazo:addDays(hj,2),prio:'alta',turma:T1.id});mk('tarefas',{titulo:'Comprar papel crepom para o Dia da família',prazo:addDays(hj,8)});mk('tarefas',{titulo:'Lançar notas do 3º trimestre — Primavera',prazo:addDays(hj,5),turma:T3.id});
 mk('anot',{tag:'ideia',titulo:'Caixa surpresa de palavras',texto:'Sortear objetos da caixa e criar frases. Bom para aquecimento antes da produção de texto.',fixo:true});
 mk('anot',{tag:'familia',titulo:'Bilhete — passeio',texto:'Senhores pais, no dia do passeio ao museu os alunos devem vir de uniforme e trazer lanche.'});
 mk('anot',{tag:'material',titulo:'Comprar',texto:'Cola colorida, papel kraft, tinta guache.'});
 TURMA=T1.id}

boot();
