/* ===== views5.js — montar e ajustar sem sofrimento: lista de alunos inteligente, assistente e pincel da grade, planejar a semana ===== */

/* ---------- 1. Lista de alunos: cola qualquer lista (ou envia arquivo) e o planner identifica ---------- */
const HEAD_RX={nome:/^(nome|aluno|aluna|estudante|crian[cç]a|nome completo|nome do aluno)/i,nasc:/(nasc|anivers|data)/i,resp:/(respons|m[aã]e|pai|fam[ií]lia)/i,tel:/(tel|cel|whats|fone|contato)/i,mail:/(e-?mail|correio)/i,num:/^(n[ºo°.]?|num|n[uú]mero|ch|chamada|#)$/i};
const DATA_RX=/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})\b/;
const TEL_RX=/(\(?\d{2}\)?\s*9?\d{4}[-\s.]?\d{4})/;
const MAIL_RX=/[^\s@;,]+@[^\s@;,]+\.[^\s@;,]+/;
function titulo(n){const pequenas=new Set(['da','de','do','das','dos','e']);
 return n.toLowerCase().split(/\s+/).map((w,i)=>i&&pequenas.has(w)?w:w.charAt(0).toUpperCase()+w.slice(1)).join(' ')}
function dataISO(m){if(!m)return'';let[_,d,mo,y]=m;y=+y;if(y<100)y+=y>50?1900:2000;if(+mo>12||+d>31)return'';return y+'-'+pad(mo)+'-'+pad(d)}
/* rótulos que costumam vir nas listas: "mat: 2026008", "resp: Paulo", "tel: 9999-0000", "dnas: 28/09/2014" */
const ROT=[['nome',/^(nome|aluno|aluna|estudante)$/i],['nasc',/^(d\.?\s*nasc|dnas|nasc|nascimento|data de nascimento|dn|anivers[aá]rio|data)$/i],['resp',/^(resp|resp\.|respons[aá]vel|m[aã]e|pai|fam[ií]lia|av[oó])$/i],['tel',/^(tel|tel\.|telefone|cel|celular|whats|whatsapp|fone|contato)$/i],['mail',/^(e-?mail|email)$/i],['mat',/^(mat|mat\.|matr[ií]cula|ra|rm|c[oó]d|c[oó]digo|n[ºo°]?\s*matr[ií]cula)$/i]];
const TEL2_RX=/((?:\(?\d{2}\)?\s*)?9?\d{4}[-\s.]?\d{4})/;
function lerLista(linhas){
 let rows=linhas.map(l=>Array.isArray(l)?l.map(c=>String(c??'').trim()):String(l).split(/\t|;|\||\s{2,}|\s[-–—]\s/).map(c=>c.trim())).filter(r=>r.some(c=>c));
 if(!rows.length)return[];
 let map=null;const h=rows[0];
 if(h.some(c=>HEAD_RX.nome.test(c))&&!h.some(c=>DATA_RX.test(c))){map={};h.forEach((c,i)=>{const cc=c.replace(/[:\s]+$/,'');for(const[k,rx]of ROT)if(map[k]==null&&(rx.test(cc)||(k!=='nasc'&&HEAD_RX[k]&&HEAD_RX[k].test(cc)))){map[k]=i;break}if(map.nasc==null&&HEAD_RX.nasc.test(cc)&&!Object.values(map).includes(i))map.nasc=i});rows=rows.slice(1)}
 if(!map&&rows.every(r=>r.length===1)&&rows.filter(r=>r[0].split(',').length>1).length>rows.length*.7)rows=rows.map(r=>r[0].split(',').map(c=>c.trim()));
 /* linha solta separada por vírgulas (ex.: "mat:2026006, gabriela costa, 04/12/2014, resp: marcos") */
 if(!map)rows=rows.map(r=>r.length===1&&r[0].includes(',')&&r[0].split(',').some(c=>DATA_RX.test(c)||/\d{4,}/.test(c)||/^\s*[a-zà-ú.º°]{1,22}\s*[:=]/i.test(c))?r[0].split(',').map(c=>c.trim()).filter(Boolean):r);
 const out=[],vistos=new Set();
 rows.forEach(r=>{const o={nome:'',nasc:'',resp:'',tel:'',mail:'',mat:''};
  const poe=(k,v)=>{v=(v||'').trim();if(!v||o[k])return;
   if(k==='nasc'){const d=dataISO(v.match(DATA_RX));if(d)o.nasc=d;return}
   if(k==='tel'){const t=v.match(TEL2_RX);o.tel=t?t[1]:v;return}
   if(k==='mail'){const m=v.match(MAIL_RX);if(m)o.mail=m[0];return}
   if(k==='resp'||k==='nome'){const t=v.match(TEL2_RX);if(t&&t[1].replace(/\D/g,'').length>=8){if(!o.tel)o.tel=t[1];v=v.replace(t[1],'').replace(/[\s,-]+$/,'').trim()}const ml=v.match(MAIL_RX);if(ml){if(!o.mail)o.mail=ml[0];v=v.replace(ml[0],'').trim()}if(!v)return}
   o[k]=v};
  if(map&&map.nome!=null){Object.entries(map).forEach(([k,i])=>{if(k!=='num')poe(k,r[i])})}
  else r.forEach((c,idx)=>{
   const m=c.match(/^([a-zà-ú.\sº°]{1,22}?)\s*[:=]\s*(.+)$/i)||c.match(/^([a-zà-ú.º°]{1,14})\s+(\(?\d.*)$/i);
   if(m){const rot=m[1].trim();const it=ROT.find(([,rx])=>rx.test(rot));if(it){poe(it[0],m[2]);return}}
   // telefone/e-mail/data embutidos no texto
   let resto=c;const d=c.match(DATA_RX);if(d){poe('nasc',d[0]);resto=resto.replace(DATA_RX,'')}
   const ml=resto.match(MAIL_RX);if(ml){poe('mail',ml[0]);resto=resto.replace(MAIL_RX,'')}
   const so=resto.replace(/[\s()]/g,'');
   if(/^\d+$/.test(so)){if(so.length>=8&&TEL2_RX.test(resto))poe('tel',resto);else if(so.length>=4)poe('mat',so);return} // nº de chamada (curto) é ignorado
   const t=resto.match(TEL2_RX);if(t&&t[1].replace(/\D/g,'').length>=8){poe('tel',t[1]);resto=resto.replace(t[1],'')}
   resto=resto.replace(/^\s*(\d{1,3}\s*[-.)º°:]?\s*|[-•*·–—]\s*)/,'').replace(/\s*[-–—,:]\s*$/,'').trim();
   if(!/[a-zà-ú]{2}/i.test(resto))return;
   if(!o.nome)o.nome=resto;else if(!o.resp)o.resp=resto});
  let nome=(o.nome||'').replace(/^\s*(\d{1,3}\s*[-.)º°:]?\s*|[-•*·–—]\s*)/,'').replace(/\s+/g,' ').trim();
  if(!/[a-zà-ú]{2}/i.test(nome)||nome.length>80||/\d/.test(nome)||/^(lista|rela[cç][aã]o|turma|alunos?|escola|professor|ano letivo|total|s[eé]rie|nome)\b/i.test(nome))return;
  const k=nome.toLowerCase();if(vistos.has(k))return;vistos.add(k);
  const resp=(o.resp||'').replace(/^(m[aã]e|pai|resp\.?|respons[aá]vel)\s*[:\-]\s*/i,'').trim();
  out.push({nome:titulo(nome),nasc:o.nasc,resp:resp?titulo(resp):'',tel:o.tel,mail:o.mail,mat:o.mat})});
 return out}
let XLSX_P=null;
function carregaXLSX(){return XLSX_P||(XLSX_P=new Promise((ok,no)=>{if(window.XLSX)return ok(window.XLSX);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=()=>ok(window.XLSX);s.onerror=()=>{XLSX_P=null;no()};document.head.appendChild(s)}))}
async function lerArquivo(f){const nome=f.name.toLowerCase();
 if(/\.(xlsx|xls|ods)$/.test(nome)){const X=await carregaXLSX();const wb=X.read(await f.arrayBuffer(),{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];return X.utils.sheet_to_json(ws,{header:1,raw:false,defval:''})}
 let txt=await f.text();if(/�/.test(txt)){try{txt=new TextDecoder('windows-1252').decode(await f.arrayBuffer())}catch(e){}}
 return txt.split(/\r?\n/)}
ACT.colaLista=()=>{if(!turmas().length){toast('Crie uma turma primeiro');editTurma();return}
 const tid=SUB.turma||curTurma();let achados=[];
 modal({title:'Adicionar alunos',wide:true,
  body:`<p class="mut" style="margin-top:0">Cole a lista <b>do jeito que ela estiver</b> — da secretaria, de uma planilha, do Word ou do WhatsApp — ou envie o arquivo. O planner separa sozinho o <b>nome</b> e, se houver, a <b>data de nascimento</b>, o <b>responsável</b> e o <b>telefone</b>. Números de chamada e marcadores são ignorados.</p>
  <div class="fg">${F('Turma',sel('turma',turmaOpts(),tid))}<label class="field"><span>Ou envie um arquivo</span><input type="file" id="laF" accept=".xlsx,.xls,.ods,.csv,.txt"></label></div>
  ${ta('l','','id="laT" style="min-height:170px;margin-top:10px" placeholder="Exemplos que funcionam:\n1. ANA CLARA SOUZA   12/03/2018\n02 - Bruno Lima - mãe: Carla (11) 98888-7777\nCecília Rocha; 05/08/2018\nDavi Martins"')}
  <div id="laP" style="margin-top:12px"></div>`,
  saveTxt:'Adicionar alunos',
  onOpen:md=>{const T=md.querySelector('#laT'),P=md.querySelector('#laP');
   const exist=new Set(all('alunos').map(a=>a.turma+'|'+nk(a.nome||'')));
   const mostra=()=>{const tur=md.querySelector('[name=turma]').value;
    if(!achados.length){P.innerHTML='';return}
    P.innerHTML=`<div class="row"><b>${achados.length} aluno(s) encontrado(s)</b><span class="mut small">— confira e corrija antes de adicionar. Desmarque o que não for aluno.</span></div>
     <div class="scroll" style="max-height:300px;margin-top:6px"><table><thead><tr><th></th><th>Nome</th><th>Nascimento</th><th>Matrícula</th><th>Responsável</th><th>Telefone</th></tr></thead><tbody>${achados.map((a,i)=>{const dup=exist.has(tur+'|'+nk(a.nome));return`<tr data-i="${i}"><td><input type="checkbox" data-f="ok" ${dup?'':'checked'} style="width:auto"></td><td><input data-f="nome" value="${esc(a.nome)}">${dup?'<span class="small mut">já está na turma</span>':''}</td><td><input type="date" data-f="nasc" value="${esc(a.nasc)}"></td><td><input data-f="mat" value="${esc(a.mat||'')}" style="max-width:110px"></td><td><input data-f="resp" value="${esc(a.resp)}"></td><td><input data-f="tel" value="${esc(a.tel)}"></td></tr>`}).join('')}</tbody></table></div>`};
   let tm;T.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{achados=lerLista(T.value.split(/\r?\n/));mostra()},250)};
   md.querySelector('[name=turma]').onchange=mostra;
   md.querySelector('#laF').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const linhas=await lerArquivo(f);achados=lerLista(linhas);T.value='';mostra();if(!achados.length)toast('Não encontrei nomes nesse arquivo.')}catch(err){toast('Não consegui ler esse arquivo. Tente colar a lista.')}};
   P.onchange=P.oninput=e=>{const tr=e.target.closest('tr');if(!tr)return;const a=achados[+tr.dataset.i];const f=e.target.dataset.f;if(f==='ok')a._fora=!e.target.checked;else a[f]=e.target.value}},
  save:md=>{const tur=md.querySelector('[name=turma]').value;const lista=achados.filter(a=>!a._fora&&a.nome.trim());
   if(!lista.length){toast('Cole a lista ou envie um arquivo primeiro.');return false}
   const exist=new Set(all('alunos').map(a=>a.turma+'|'+nk(a.nome||'')));let n=0,pul=0;
   lista.forEach(a=>{if(exist.has(tur+'|'+nk(a.nome))){pul++;return}const o={nome:a.nome.trim(),nasc:a.nasc||'',turma:tur};if(a.mat)o.matricula=a.mat;if(a.resp||a.tel)o.resp=[{nome:a.resp||'',tel:a.tel||'',mail:a.mail||''}];put('alunos',o);n++});
   SUB.turma=tur;toast(n+' aluno(s) adicionado(s)'+(pul?` · ${pul} já estava(m) na turma`:''));render()}})};

/* excluir vários alunos de uma vez (ex.: lista colada errado) */
ACT.excluirVarios=()=>{const tid=SUB.turma||curTurma();const al=all('alunos').filter(a=>a.turma===tid).sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));if(!al.length){toast('Nenhum aluno nesta turma.');return}
 modal({title:'Excluir alunos',wide:true,body:`<p class="mut" style="margin-top:0">Marque quem deve sair desta turma. <a href="#" id="exT">Marcar todos</a> · <a href="#" id="exN">Desmarcar todos</a></p><div class="list" style="max-height:55vh;overflow:auto">${al.map(a=>`<label class="chk li"><input type="checkbox" data-id="${a.id}"> ${esc(a.nome)}</label>`).join('')}</div>`,
  saveTxt:'Excluir marcados',onOpen:md=>{md.querySelector('#exT').onclick=e=>{e.preventDefault();md.querySelectorAll('[data-id]').forEach(c=>c.checked=true)};md.querySelector('#exN').onclick=e=>{e.preventDefault();md.querySelectorAll('[data-id]').forEach(c=>c.checked=false)}},
  save:md=>{const ids=[...md.querySelectorAll('[data-id]:checked')].map(c=>c.dataset.id);if(!ids.length){toast('Marque pelo menos um aluno.');return false}
   if(!confirm(`Excluir ${ids.length} aluno(s)? Chamadas e notas deles nesta turma deixam de aparecer.`))return false;ids.forEach(id=>del('alunos',id));toast(ids.length+' aluno(s) excluído(s)');render()}})};

/* ---------- 2. Grade: assistente para montar os horários + pincel para preencher clicando ---------- */
const hm=s=>{const[h,m]=(s||'0:0').split(':').map(Number);return h*60+(m||0)},mh=m=>pad(Math.floor(m/60))+':'+pad(m%60);
ACT.montarGrade=()=>{const g=grade();const tem=g.per.length;
 modal({title:tem?'Refazer os horários da grade':'Montar minha grade',body:`
  <p class="mut" style="margin-top:0">Diga como é o seu dia na escola e o planner cria os horários. Depois é só "pintar" as aulas.</p>
  <div class="fg">${F('Primeira aula começa às',inp('ini','07:00','time'))}${F('Cada aula dura (minutos)',inp('dur','50','number','min="10" max="180"'))}
  ${F('Quantas aulas por dia',inp('n','5','number','min="1" max="14"'))}${F('Intervalo (recreio) depois da aula nº',inp('rec','3','number','min="0" max="13"'))}
  ${F('Duração do intervalo (minutos)',inp('recd','20','number','min="0" max="120"'))}
  <div class="field"><span>Dias com aula</span><div class="row">${[1,2,3,4,5,6].map(d=>`<label class="chk small"><input type="checkbox" name="d${d}" ${(g.dias.length?g.dias:[1,2,3,4,5]).includes(d)?'checked':''}>${DIAS3[d]}</label>`).join('')}</div></div></div>
  <div id="mgP" class="small mut" style="margin-top:10px"></div>
  ${tem?'<div class="alert" style="margin-top:10px">Os horários atuais serão substituídos. As aulas já pintadas ficam nas mesmas posições (1ª aula, 2ª aula…). Planos já feitos não são apagados.</div>':''}`,
  saveTxt:tem?'Refazer horários':'Criar horários',
  onOpen:md=>{const P=md.querySelector('#mgP');const calc=()=>{const f=form(md);const per=[];let t=hm(f.ini);const n=Math.min(14,Math.max(1,+f.n||0));for(let i=0;i<n;i++){per.push(mh(t)+'–'+mh(t+(+f.dur||50)));t+=(+f.dur||50);if(+f.rec===i+1)t+=(+f.recd||0)}P.textContent='Vai ficar assim: '+per.join(' · ')};md.oninput=calc;calc()},
  save:md=>{const f=form(md);const gg=clone(grade());const n=Math.min(14,Math.max(1,+f.n||0)),dur=+f.dur||50;let t=hm(f.ini);const per=[];
   for(let i=0;i<n;i++){per.push({ini:mh(t),fim:mh(t+dur),rot:(i+1)+'ª aula'});t+=dur;if(+f.rec===i+1)t+=(+f.recd||0)}
   gg.per=per;gg.dias=[1,2,3,4,5,6].filter(d=>md.querySelector(`[name=d${d}]`).checked);if(!gg.dias.length)gg.dias=[1,2,3,4,5];
   Object.keys(gg.cel).forEach(k=>{if(+k.split('_')[1]>=n)delete gg.cel[k]});gg.id='grade-'+viewAno();put('cfg',gg,{now:1});
   toast('Horários criados! Agora escolha uma aula no pincel e toque nas células.');SUB.tab='minha';render()}})};
/* pincel: escolhe "turma + matéria" uma vez e vai tocando nas células */
function pincelOpcoes(){const op=[];turmas().forEach(t=>{(typeof compsDe==='function'?compsDe(t):matOpts(t)).forEach(c=>{const m=mat(c);if(m&&(m.tipo||'aula')==='vaga')return;op.push({turma:t.id,comp:c})})});
 materias().filter(m=>m.tipo==='vaga').forEach(m=>op.push({turma:'',comp:m.nome}));return op}
const _Vgrade=V.grade;
V.grade=()=>{let h=_Vgrade();const tab=SUB.tab||'minha';const g=grade();
 if(tab==='minha'){
  h=h.replace('<button class="btn" data-act="perSug">Criar 5 aulas de 50 min</button>','<button class="btn" data-act="montarGrade">Montar com o assistente</button>').replace('<button class="btn pri" data-act="perAdd">Adicionar horário</button>','<button class="btn pri" data-act="montarGrade">Montar minha grade</button> <button class="btn" data-act="perAdd">Adicionar um horário</button>');
  if(g.per.length){
   h=h.replace(`<button class="btn soft" data-act="perAdd">`,`<button class="btn" data-act="montarGrade">${ic('grid')}Refazer horários</button><button class="btn soft" data-act="perAdd">`);
   const op=pincelOpcoes(),p=SUB.pincel;
   const chip=(o,i)=>{const mc=slotCor({turma:o.turma,comp:o.comp});const on=p&&p.turma===o.turma&&nk(p.comp)===nk(o.comp);const tn=o.turma?turmaNome(get('turmas',o.turma),true):'Vaga';
    return`<button class="btn sm" data-act="pincel" data-i="${i}" style="background:${mc.bg};color:${mc.fg};border:3px solid ${on?'var(--ink,#1d2327)':'transparent'};${on?'transform:scale(1.06)':''}">${esc(tn)} · ${esc(o.comp)}</button>`};
   const pal=`<div class="card" style="margin-bottom:12px"><div class="row"><b>${ic('spark')} Pincel</b><span class="small mut">${p?'Toque nas células para pintar com <b>'+esc((p.turma?turmaNome(get('turmas',p.turma),true)+' · ':'')+p.comp)+'</b>. Toque de novo para apagar.':'Escolha uma aula e toque nas células da grade para preenchê-las rapidinho.'}</span><span class="sp"></span>${p?'<button class="btn sm" data-act="pincel" data-i="-1">Parar de pintar</button>':''}<button class="btn sm soft" data-act="pincelBorracha">${ic('x')}Borracha</button></div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">${op.length?op.map(chip).join(''):'<span class="small mut">Cadastre suas turmas (com as matérias) para aparecerem aqui.</span>'}<button class="btn sm ghost" data-act="pincelNovo">${ic('plus')}Outra matéria/vaga</button></div></div>`;
   h=h.replace('<div class="card tblcard">',pal+'<div class="card tblcard">')}}
 return h};
ACT.pincel=b=>{const i=+b.dataset.i;SUB.pincel=i<0?null:pincelOpcoes()[i];render()};
ACT.pincelBorracha=()=>{SUB.pincel={apagar:true,turma:'',comp:''};toast('Borracha: toque nas células para limpar.');render()};
ACT.pincelNovo=()=>{SUB.pincel=null;editMateria&&editMateria()};
const _celEd=ACT.celEd;
ACT.celEd=b=>{const p=SUB.pincel;if(!p)return _celEd(b);const k=b.dataset.k;const g=clone(grade());const c=g.cel[k];
 if(p.apagar||(c&&c.turma===p.turma&&nk(c.comp)===nk(p.comp)))delete g.cel[k];else g.cel[k]={...(c||{}),turma:p.turma,comp:p.comp};
 g.id='grade-'+viewAno();put('cfg',g,{now:1});render()};

/* ---------- 3. Planos: planejar a semana de uma vez e copiar de um plano anterior ---------- */
ACT.semanaRapida=()=>{const g=grade();if(!g.per.length){toast('Monte sua grade primeiro.');go('grade');return}
 const sem=SUB.sem||mondayOf(today());const dias=g.dias.length?g.dias:[1,2,3,4,5];const tf=SUB.tf||'';const linhas=[];
 dias.forEach(wd=>{const d=addDays(sem,wd===0?6:wd-1);g.per.forEach((pe,i)=>{const c=celNa(g,d,i);if(!c||!c.turma||matCor(c.comp).vaga||(tf&&c.turma!==tf))return;
  const p=all('planos').find(x=>x.data===d&&x.turma===c.turma&&String(x.slot)===String(i));linhas.push({d,wd,i,pe,c,p})})});
 if(!linhas.length){toast('Não há aulas na grade desta semana'+(tf?' para essa turma':'')+'.');return}
 modal({title:`Planejar a semana — ${fd(sem).slice(0,5)} a ${fd(addDays(sem,6)).slice(0,5)}`,wide:true,
  body:`<p class="mut" style="margin-top:0">Escreva só o <b>tema</b> de cada aula. Depois, se quiser, abra o plano para detalhar (BNCC, objetivos, recursos…). Use a setinha ↓ para repetir o tema da linha de cima.</p>
  <div class="scroll" style="max-height:60vh"><table><thead><tr><th>Dia</th><th>Horário</th><th>Turma · matéria</th><th style="min-width:280px">Tema da aula</th><th></th></tr></thead><tbody>${linhas.map((l,n)=>`<tr data-n="${n}"><td class="nowrap"><b>${DIAS3[l.wd]}</b> <span class="small mut">${esc(fd(l.d).slice(0,5))}</span></td><td class="nowrap small">${esc(l.pe.ini)}</td><td>${esc(turmaNome(get('turmas',l.c.turma),true))} ${matChip(l.c.comp)}</td><td><input data-sr="${n}" value="${esc(l.p?.titulo||'')}" placeholder="${l.p?'':'tema da aula'}"></td><td>${n?`<button class="iconbtn sm ghost" data-rep="${n}" aria-label="Repetir o de cima" title="Repetir o tema de cima">↓</button>`:''}</td></tr>`).join('')}</tbody></table></div>`,
  saveTxt:'Salvar planos',
  onOpen:md=>{md.onclick=e=>{const b=e.target.closest('[data-rep]');if(!b)return;e.preventDefault();const n=+b.dataset.rep;md.querySelector(`[data-sr="${n}"]`).value=md.querySelector(`[data-sr="${n-1}"]`).value};
   md.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.sr!=null){e.preventDefault();const nx=md.querySelector(`[data-sr="${+e.target.dataset.sr+1}"]`);if(nx)nx.focus()}}},
  save:md=>{let n=0;linhas.forEach((l,k)=>{const v=md.querySelector(`[data-sr="${k}"]`).value.trim();
   if(l.p){if(v!==(l.p.titulo||'')){const o=clone(l.p);o.titulo=v;put('planos',o);n++}}
   else if(v){put('planos',{data:l.d,turma:l.c.turma,slot:String(l.i),comp:l.c.comp||'',titulo:v,status:'planejado',bncc:[]});n++}});
   toast(n?n+' plano(s) salvo(s)':'Nada mudou');render()}})};
const _Vplanos=V.planos;
V.planos=()=>_Vplanos().replace('<button class="btn pri" data-act="novoPlano">',`<button class="btn" data-act="semanaRapida">${ic('cal')}Planejar a semana</button><button class="btn pri" data-act="novoPlano">`);

/* ---------- 4. Trocas e cancelamentos só em uma data (inversão de aulas, dobradinha, feriado, passeio) ---------- */
const salvaGrade=g=>{g.id='grade-'+viewAno();put('cfg',g,{now:1});render()};
ACT.trocaAula=b=>{const d=b.dataset.d,i=+b.dataset.slot,g=grade();const k=d+'_'+i;const x=g.exc&&g.exc[k];const normal=g.cel[weekday(d)+'_'+i]||{};const c=x&&!x.cancel?x:normal;
 const optsM=()=>{const ms=materias();return`<option value="">— escolha —</option>${ms.map(m=>`<option value="${esc(m.nome)}" ${nk(m.nome)===nk(c.comp)?'selected':''}>${esc(m.nome)}${m.tipo==='vaga'?' (vaga)':''}</option>`).join('')}`};
 modal({title:`Só em ${DIAS[weekday(d)]}, ${fd(d)} · ${g.per[i]?.ini||''}`,
  body:`<p class="mut" style="margin-top:0">Normalmente: <b>${normal.comp?esc((normal.turma?turmaNome(get('turmas',normal.turma),true)+' · ':'')+normal.comp):'horário vago'}</b>. A grade de sempre não muda — isto vale só para a data escolhida.</p>
  <label class="chk"><input type="checkbox" name="cancel" ${x&&x.cancel?'checked':''}> Não haverá aula neste horário (feriado, passeio, reunião…)</label>
  <div class="fg" id="trF" style="margin-top:10px">${F('Turma',sel('turma',turmaOpts('— nenhuma —'),c.turma||''))}${F('Matéria ou vaga',`<select name="comp">${optsM()}</select>`)}${F('Motivo (opcional)',inp('motivo',x?.motivo||'','text','placeholder="Ex.: troca com a prof. Ana, dobradinha"'),'full')}</div>
  ${F('Repetir a troca nas próximas semanas',inp('rep','0','number','min="0" max="20"'))}<p class="small mut">0 = só nesta data. Ex.: 1 = esta semana e a próxima.</p>`,
  saveTxt:'Salvar troca',del:x?()=>{const gg=clone(grade());delete gg.exc[k];salvaGrade(gg)}:null,
  onOpen:md=>{const cb=md.querySelector('[name=cancel]'),fx=()=>md.querySelector('#trF').querySelectorAll('select').forEach(s=>s.disabled=cb.checked);cb.onchange=fx;fx()},
  save:md=>{const f=form(md);const gg=clone(grade());gg.exc=gg.exc||{};const reps=Math.max(0,Math.min(20,+f.rep||0));
   const val=f.cancel?{cancel:true,motivo:f.motivo||''}:{turma:f.turma||'',comp:f.comp||'',motivo:f.motivo||''};
   if(!f.cancel&&!f.comp){toast('Escolha a matéria (ou marque que não haverá aula)');return false}
   for(let w=0;w<=reps;w++)gg.exc[addDays(d,7*w)+'_'+i]={...val};salvaGrade(gg);toast(reps?`Troca aplicada em ${reps+1} semanas`:'Troca salva só para '+fd(d))}})};
ACT.trocaDesfaz=b=>{const gg=clone(grade());if(gg.exc){delete gg.exc[b.dataset.k];salvaGrade(gg)}};
/* lista de trocas programadas na tela da grade */
const _Vgrade2=V.grade;
V.grade=()=>{let h=_Vgrade2();const g=grade();if((SUB.tab||'minha')!=='minha'||!g.exc)return h;
 const hoje=today();const ex=Object.entries(g.exc).filter(([k])=>k.slice(0,10)>=hoje).sort((a,b)=>a[0].localeCompare(b[0]));if(!ex.length)return h;
 return h+`<div class="card" style="margin-top:14px"><h3 style="margin-top:0">${ic('cal')}Trocas programadas (só nessas datas)</h3><div class="list">${ex.map(([k,x])=>{const d=k.slice(0,10),i=+k.slice(11);return`<div class="li"><span class="b nowrap" style="min-width:120px">${DIAS3[weekday(d)]} ${esc(fd(d).slice(0,5))} · ${esc(g.per[i]?.ini||'')}</span><span class="sp">${x.cancel?'<span class="chip gray">sem aula</span>':matChip(x.comp)+(x.turma?' <span class="small mut">'+esc(turmaNome(get('turmas',x.turma),true))+'</span>':'')} <span class="small mut">${esc(x.motivo||'')}</span></span><button class="btn sm" data-act="trocaAula" data-d="${d}" data-slot="${i}">Editar</button><button class="iconbtn sm ghost" data-act="trocaDesfaz" data-k="${k}" aria-label="Desfazer">${ic('x')}</button></div>`}).join('')}</div><p class="small mut" style="margin-bottom:0">Para trocar uma aula numa data, use o botão ⇄ na aula, em Planos de aula › Semana.</p></div>`};

/* ---------- 5. Chamada do mês: lançar várias datas de uma vez (ex.: passar o caderno de papel para o planner) ---------- */
const STC=['','P','F','FJ','A'],STCOR={P:'#2e7d32',F:'#c62828',FJ:'#ef6c00',A:'#6d4c41'};
const _Vchamada=V.chamada;
V.chamada=()=>{const ts=turmas();if(!ts.length)return _Vchamada();
 const tabs=`<div class="tabs"><button class="${SUB.cmes?'':'on'}" data-act="cModo" data-v="">Chamada do dia</button><button class="${SUB.cmes?'on':''}" data-act="cModo" data-v="1">Mês inteiro (lançamento rápido)</button></div>`;
 if(!SUB.cmes)return tabs+_Vchamada();
 const tid=ts.find(t=>t.id===(SUB.turma||curTurma()))?.id||ts[0].id;const mes=SUB.mes||today().slice(0,7);const g=grade();const dl=(g.dias&&g.dias.length?g.dias:[1,2,3,4,5]);
 const [Y,M]=mes.split('-').map(Number);const nd=new Date(Y,M,0).getDate();const dias=[];for(let k=1;k<=nd;k++){const d=mes+'-'+pad(k);if(dl.includes(weekday(d)))dias.push(d)}
 const al=all('alunos').filter(a=>a.turma===tid&&!a.inativo).sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));
 const tt=get('turmas',tid),porAula=chamadaModo(tt)==='aula';const cps=compsDe(tt)||[];const cm=porAula?(cps.find(c=>c===SUB.cmComp)||cps[0]||''):'';
 const slotsDe=d=>{if(!porAula)return[null];const s=aulasDoDia(tid,d).filter(x=>nk(x.comp)===nk(cm)).map(x=>x.slot);return s.length?s:(semGrade?['m-'+slug(cm)]:[])};
 const semGrade=porAula&&!dias.some(d=>aulasDoDia(tid,d).some(x=>nk(x.comp)===nk(cm)));
 const doc=d=>get('chamadas',chKey(tid,d,slotsDe(d)[0]));let nomeMes=new Date(Y,M-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});nomeMes=nomeMes.charAt(0).toUpperCase()+nomeMes.slice(1);
 return tabs+`<div class="toolbar">${F('Turma',sel('cmT',ts.map(t=>[t.id,turmaNome(t,true)]),tid,'id="cmT"'))}<div class="row"><button class="iconbtn" data-act="cMes" data-n="-1" aria-label="Mês anterior">${ic('left')}</button><b style="min-width:150px;text-align:center;">${esc(nomeMes)}</b><button class="iconbtn" data-act="cMes" data-n="1" aria-label="Próximo mês">${ic('right')}</button></div></div>
 ${porAula?`<div class="row" style="margin:6px 0 10px"><span class="small b">Chamada por aula — matéria:</span>${sel('cmC',cps.map(c=>[c,c]),cm,'id="cmC"')}<span class="small mut">${semGrade?'Esta matéria não está na grade: cada dia de aula conta como uma aula.':'Só os dias com aula desta matéria na grade aparecem; aula dupla conta como duas.'}</span></div>`:''}<p class="small mut">Toque na célula para trocar: vazio → <b style="color:${STCOR.P}">P</b> presente → <b style="color:${STCOR.F}">F</b> falta → <b style="color:${STCOR.FJ}">FJ</b> falta justificada → <b style="color:${STCOR.A}">A</b> atraso → vazio. Toque no <b>dia</b> do cabeçalho para marcar todos os vazios como presentes. Salva sozinho.</p>
 ${al.length?`<div class="card tblcard"><div class="scroll"><table class="cmes" style="font-size:13px"><thead><tr><th style="text-align:left;position:sticky;left:0;background:var(--card,#fff)">Aluno</th>${dias.map(d=>`<th><button class="btn sm ghost" data-act="cDiaP" data-d="${d}" title="Todos presentes" style="padding:2px 4px;min-width:30px">${+d.slice(8)}<br><span class="small mut">${DIAS3[weekday(d)].slice(0,1)}</span></button></th>`).join('')}<th>Faltas</th></tr></thead>
 <tbody>${al.map(a=>{let fx=0;return`<tr><td class="nowrap" style="position:sticky;left:0;background:var(--card,#fff)"><b>${esc(a.nome)}</b></td>${dias.map(d=>{const sls=slotsDe(d);if(!sls.length)return'<td style="padding:2px;text-align:center" class="mut">·</td>';const s=doc(d)?.regs?.[a.id]?.s||'';if(s==='F')fx+=sls.length;return`<td style="padding:2px"><button data-act="cCel" data-a="${a.id}" data-d="${d}" data-sl="${sls.join(',')}" style="width:30px;height:28px;border-radius:8px;border:1px solid var(--line);background:${s?STCOR[s]:'transparent'};color:${s?'#fff':'inherit'};font-weight:800;cursor:pointer">${s}</button></td>`}).join('')}<td class="b" style="text-align:center">${fx}</td></tr>`}).join('')}</tbody></table></div></div>`:empty('Nenhum aluno nesta turma ainda.','<button class="btn pri" data-act="colaLista">Adicionar alunos</button>')}`};
const _Achamada=A.chamada;
A.chamada=()=>{if(!SUB.cmes)return _Achamada&&_Achamada();const t=$('#cmT');if(t)t.onchange=e=>{SUB.turma=e.target.value;setTurma(SUB.turma);render()};const c=$('#cmC');if(c)c.onchange=e=>{SUB.cmComp=e.target.value;render()}};
ACT.cModo=b=>{SUB.cmes=!!b.dataset.v;render()};
ACT.cMes=b=>{const[Y,M]=(SUB.mes||today().slice(0,7)).split('-').map(Number);const dt=new Date(Y,M-1+ +b.dataset.n,1);SUB.mes=dt.getFullYear()+'-'+pad(dt.getMonth()+1);render()};
const cDoc=(tid,d,sl)=>{const k=chKey(tid,d,sl);return clone(get('chamadas',k)||Object.assign({id:k,turma:tid,data:d,regs:{},obs:''},sl!=null&&sl!==''?{slot:sl,comp:chCompDe(tid,d,sl)}:{}))};
const slsDe=b=>(b.dataset.sl||'').split(',').filter(Boolean);
const cTid=()=>{const ts=turmas();return ts.find(t=>t.id===(SUB.turma||curTurma()))?.id||ts[0].id};
ACT.cCel=b=>{const tid=cTid(),d=b.dataset.d,a=b.dataset.a;const sls=slsDe(b);const lst=sls.length?sls:[null];const cur=b.textContent.trim();const nx=STC[(STC.indexOf(cur)+1)%STC.length];
 lst.forEach(sl=>{const doc=cDoc(tid,d,sl);doc.regs=doc.regs||{};if(nx)doc.regs[a]={...(doc.regs[a]||{}),s:nx};else if(doc.regs[a]){delete doc.regs[a].s;if(!Object.keys(doc.regs[a]).length)delete doc.regs[a]}put('chamadas',doc)});b.textContent=nx;b.style.background=nx?STCOR[nx]:'transparent';b.style.color=nx?'#fff':'inherit';
 const tr=b.closest('tr');if(tr)tr.lastElementChild.textContent=[...tr.querySelectorAll('[data-act=cCel]')].filter(x=>x.textContent==='F').length};
ACT.cDiaP=b=>{const tid=cTid(),d=b.dataset.d;const cel=document.querySelector(`[data-act=cCel][data-d="${d}"]`);if(!cel){toast('Não há aula desta matéria neste dia.');return}const sls=slsDe(cel);const lst=sls.length?sls:[null];let n=0;
 lst.forEach(sl=>{const doc=cDoc(tid,d,sl);doc.regs=doc.regs||{};all('alunos').filter(a=>a.turma===tid&&!a.inativo).forEach(a=>{if(!doc.regs[a.id]?.s){doc.regs[a.id]={...(doc.regs[a.id]||{}),s:'P'};n++}});put('chamadas',doc)});render();if(n)toast(n+' presença(s) marcada(s) em '+fd(d).slice(0,5))};
