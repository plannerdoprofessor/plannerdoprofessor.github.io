/* ===== Frequência legal, boletim, documentos do aluno (evolução, boletim, dossiê completo) ===== */
'use strict';

/* frequência: números absolutos + limite legal (LDB: mínimo de 75% da carga letiva, salvo situações previstas) */
function freqAluno(a,de,ate){const r=regsAluno(a.id,de,ate).filter(x=>x.s);const c={P:0,F:0,FJ:0,A:0};r.forEach(x=>c[x.s]++);const dias=r.length,faltas=c.F+c.FJ,pres=c.P+c.A;
 const y=cfg('ano-'+viewAno());const letivos=+y.diasLetivos||200,min=+y.freqMin||75;const limite=Math.floor(letivos*(100-min)/100);
 const ano=de||ate?regsAluno(a.id).filter(x=>x.s):r;const fAno=ano.filter(x=>x.s==='F'||x.s==='FJ').length;
 const st=fAno>limite?'reprov':fAno>=Math.ceil(limite*.75)?'risco':'ok';
 return{...c,dias,faltas,pres,pct:dias?Math.round(1000*pres/dias)/10:null,letivos,min,limite,fAno,restam:Math.max(0,limite-fAno),st,pcd:!!a.pei}}
function freqAviso(f){if(f.st==='ok')return'';const txt=f.st==='reprov'?`Ultrapassou o limite de faltas do ano (${f.fAno} de no máximo ${f.limite}).`:`Atenção: ${f.fAno} faltas no ano — restam ${f.restam} até o limite de ${f.limite}.`;
 return txt+(f.pcd?' Aluno com PEI/NEE: verifique com a coordenação as flexibilizações previstas.':' Frequência mínima exigida: '+f.min+'% (reprova por faltas, salvo casos previstos em lei).')}
function freqHtml(a,de,ate,doc){const f=freqAluno(a,de,ate);const av=freqAviso(f);
 const k=[[f.pres,'presenças'+(f.A?` (${f.A} com atraso)`:'')],[f.faltas,`faltas (${f.F} sem e ${f.FJ} com justificativa)`],[f.dias,'dias registrados'],[f.pct!=null?String(f.pct).replace('.',',')+'%':'—','frequência no período'],[`${f.fAno} / ${f.limite}`,`faltas no ano / máximo permitido`]];
 if(doc)return`<div class="kp">${k.map(x=>`<div><b>${esc(x[0])}</b>${esc(x[1])}</div>`).join('')}</div>${av?`<div class="alerta">${esc(av)}</div>`:''}<p class="mut">Limite calculado com ${f.letivos} dias letivos e frequência mínima de ${f.min}% (ajuste em Configurações › Ano letivo).</p>`;
 return`<div class="kpis">${k.map((x,i)=>`<div class="kpi"><b ${i===1||i===4&&f.st!=='ok'?'style="color:var(--red)"':''}>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('')}</div>${av?`<div class="alert ${f.st==='reprov'?'':'amb'}" style="margin-bottom:14px">${ic('alert')}<span>${esc(av)}</span></div>`:''}`}

/* boletim: matérias × períodos, lado a lado */
function boletimDados(a){const t=get('turmas',a.turma),per=REGIMES[t?.regime||'bimestral'],conc=ehConc(t),min=+(t?.media||prefs().media||6);
 const linhas=compsDe(t).map(c=>{const v=get('notas',a.turma+'_'+slug(c))?.v?.[a.id]||{};const ns=per.map((_,i)=>v[i]?.n??'');let media='',sit='';
  if(!conc){const nn=ns.filter(x=>x!==''&&!isNaN(+x)).map(Number);if(nn.length){let m=nn.reduce((s,x)=>s+x,0)/nn.length;const r=v.rec?.n;if(r!==''&&r!=null&&!isNaN(+r))m=Math.max(m,+r);media=m.toFixed(1);sit=nn.length<per.length?'Em andamento':m>=min?'Aprovado(a)':'Abaixo da média'}}else{const fe=ns.filter(z=>z!=='');if(fe.length){const it=conceitosDe(t).find(q=>q.v===fe[fe.length-1]);sit=fe.length<per.length?'Em andamento':it?(it.ok?'Aprovado(a)':'Abaixo da média'):''}}
  const obs=[...per.map((l,i)=>v[i]?.o?l+': '+v[i].o:''),v.rec?.o?'Recuperação: '+v.rec.o:''].filter(Boolean);return{c,ns,rec:v.rec?.n??'',media,sit,obs}});return{t,per,conc,min,linhas}}
function boletimHtml(a,doc){const{t,per,conc,min,linhas}=boletimDados(a);const f=freqAluno(a);
 const fmt=x=>x===''?'—':String(x).replace('.',',');const cls=x=>!doc&&!conc&&x!==''&&+x<min?' class="num low"':' class="num n"';
 const tb=`<table class="${doc?'':'nt'}"><thead><tr><th>Matéria</th>${per.map(p=>`<th class="num n">${esc(p)}</th>`).join('')}${conc?'':'<th class="num n">Rec.</th><th class="num n">Média</th><th>Situação</th>'}</tr></thead><tbody>
  ${linhas.map(l=>`<tr><td>${doc?esc(l.c):matChip(l.c)}</td>${l.ns.map(n=>`<td${conc?' class="n"':cls(n)}>${esc(fmt(n))}</td>`).join('')}${conc?'':`<td${cls(l.rec)}>${esc(fmt(l.rec))}</td><td class="num n"><b>${esc(fmt(l.media))}</b></td><td>${doc?esc(l.sit):l.sit?`<span class="chip ${l.sit==='Aprovado(a)'?'grn':l.sit==='Abaixo da média'?'red':'gray'}">${esc(l.sit)}</span>`:''}</td>`}</tr>`).join('')}
  <tr><td><b>Frequência</b></td><td colspan="${per.length+(conc?0:3)}">${f.faltas} falta(s) registradas · ${f.pct!=null?String(f.pct).replace('.',',')+'%':'—'} de frequência · ${f.fAno} de no máximo ${f.limite} faltas no ano</td></tr></tbody></table>`;
 const obs=linhas.filter(l=>l.obs.length);
 return(doc?tb:`<div class="card tblcard"><div class="scroll">${tb}</div></div>`)+(obs.length?`${doc?'<h3>Observações das notas</h3>':'<h3 style="margin:14px 0 6px">Observações das notas</h3>'}<ul>${obs.map(l=>`<li><b>${esc(l.c)}:</b> ${esc(l.obs.join(' · '))}</li>`).join('')}</ul>`:'')+
  `<p class="${doc?'mut':'small mut'}">${conc?'Avaliação por conceito.':`Média mínima ${String(min).replace('.',',')} · a recuperação substitui a média quando for maior.`}</p>`}

/* gráfico de humor como imagem (para PDF, impressão e Word) */
function humorSvg(pts,W=680,H=230){const L=40,R=12,T=12,B=26;if(!pts.length)return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="60"><text x="10" y="35" font-family="Arial" font-size="14" fill="#666">Sem registros de humor no período</text></svg>`;
 const t0=pd(pts[0].d).getTime(),t1=pd(pts[pts.length-1].d).getTime()||t0+1,sx=d=>L+(t1===t0?(W-L-R)/2:(pd(d).getTime()-t0)/(t1-t0)*(W-L-R)),sy=v=>T+(5-v)/4*(H-T-B);
 let g=`<rect width="${W}" height="${H}" fill="#fff"/>`;for(let v=1;v<=5;v++)g+=`<line x1="${L}" x2="${W-R}" y1="${sy(v)}" y2="${sy(v)}" stroke="#e3e3e3"/><text x="${L-8}" y="${sy(v)+5}" text-anchor="end" font-size="15">${EMO[v].e}</text>`;
 const mv=pts.map((p,i)=>{const w=pts.slice(Math.max(0,i-4),i+1);return{d:p.d,v:w.reduce((s,x)=>s+x.v,0)/w.length}});
 g+=`<path d="${mv.map((p,i)=>(i?'L':'M')+sx(p.d).toFixed(1)+' '+sy(p.v).toFixed(1)).join('')}" fill="none" stroke="#1f6f6b" stroke-width="3" stroke-linejoin="round"/>`;
 const cols=['','#c62f2f','#e07b39','#c9a227','#4a9a6a','#1f8a6b'];g+=pts.map(p=>`<circle cx="${sx(p.d).toFixed(1)}" cy="${sy(p.v).toFixed(1)}" r="4" fill="${cols[Math.round(p.v)]}" stroke="#fff" stroke-width="1.5"/>`).join('');
 const days=Math.round((t1-t0)/864e5),nt=Math.max(2,Math.min(6,days+1));for(let i=0;i<nt;i++){const d=new Date(t0+(t1-t0)*i/(nt-1));g+=`<text x="${L+(W-L-R)*i/(nt-1)}" y="${H-6}" text-anchor="${i===0?'start':i===nt-1?'end':'middle'}" font-size="12" font-family="Arial" fill="#666">${pad(d.getDate())}/${pad(d.getMonth()+1)}</text>`}
 return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`}
async function humorImg(a,de,ate){const pts=regsAluno(a.id,de,ate).filter(r=>r.h).map(r=>({d:r.data,v:r.h}));if(!pts.length)return'<p class="mut">Sem registros de humor no período.</p>';const png=await svgToPng(humorSvg(pts),680,230);return png?`<img src="${png}" width="680" height="230" alt="Gráfico de como foram os dias">`:''}

/* blocos de documento */
function evolDocCorpo(a,de,ate,img){const r=regsAluno(a.id,de,ate),hs=r.filter(x=>x.h);const meses={};r.filter(x=>x.s).forEach(x=>{const m=x.data.slice(0,7);meses[m]=meses[m]||{t:0,p:0,f:0};meses[m].t++;if(x.s==='P'||x.s==='A')meses[m].p++;else meses[m].f++});
 return`<h2>Frequência</h2>${freqHtml(a,de,ate,true)}
 ${Object.keys(meses).length?`<table><tr><th>Mês</th><th class="n">Dias</th><th class="n">Presenças</th><th class="n">Faltas</th><th class="n">Frequência</th></tr>${Object.keys(meses).sort().map(m=>{const x=meses[m];return`<tr><td>${MESES[+m.slice(5)-1]}/${m.slice(0,4)}</td><td class="n">${x.t}</td><td class="n">${x.p}</td><td class="n">${x.f}</td><td class="n">${Math.round(100*x.p/x.t)}%</td></tr>`}).join('')}</table>`:''}
 <h2>Evolução comportamental — como foram os dias</h2>${img}
 ${hs.length?`<table><tr>${[5,4,3,2,1].map(h=>`<th class="n">${EMO[h].e} ${EMO[h].t}</th>`).join('')}</tr><tr>${[5,4,3,2,1].map(h=>`<td class="n">${hs.filter(x=>x.h===h).length}</td>`).join('')}</tr></table><p class="mut">Média do período: ${(hs.reduce((s,x)=>s+x.h,0)/hs.length).toFixed(1).replace('.',',')} de 5, em ${hs.length} registros.</p>`:''}
 <h2>Evolução pedagógica — boletim</h2>${boletimHtml(a,true)}
 ${r.filter(x=>x.o).length?`<h2>Observações do dia a dia</h2><table><tr><th style="width:22mm">Data</th><th>Observação</th></tr>${r.filter(x=>x.o).map(x=>`<tr><td>${esc(fd(x.data))}</td><td>${x.h?EMO[x.h].e+' ':''}${esc(x.o)}</td></tr>`).join('')}</table>`:''}`}
const metaAluno=(a,extra=[])=>{const t=get('turmas',a.turma);const m=[['Aluno(a)',a.nome],['Turma',t?.nome],['Escola',escolaDe(t)?.nome],['Ano letivo',viewAno()],...extra];m._escola=escolaDe(t)?.nome||'';return m};
function exportEvolucao(a){const[de,ate]=periodoSel();exportMenu('Evolução do aluno — '+a.nome,metaAluno(a,[['Período',fd(de)+' a '+fd(ate)]]),async()=>evolDocCorpo(a,de,ate,await humorImg(a,de,ate)))}
function exportBoletim(a){exportMenu('Boletim — '+a.nome,metaAluno(a),()=>boletimHtml(a,true))}
function exportBoletinsTurma(tid){const t=get('turmas',tid),als=alunosDe(tid);if(!als.length){toast('Turma sem alunos');return}const m=[['Turma',t.nome],['Escola',escolaDe(t)?.nome],['Ano letivo',viewAno()],['Alunos',String(als.length)]];m._escola=escolaDe(t)?.nome||'';
 exportMenu('Boletins — '+t.nome,m,()=>als.map((a,i)=>`<h2 class="${i?'quebra':''}">${esc(a.nome)}</h2>${boletimHtml(a,true)}`).join(''))}
function exportEvolTurma(tid){const t=get('turmas',tid),[de,ate]=periodoSel();const als=alunosDe(tid);const m=[['Turma',t.nome],['Período',fd(de)+' a '+fd(ate)]];m._escola=escolaDe(t)?.nome||'';
 exportMenu('Frequência e evolução — '+t.nome,m,()=>`<table><tr><th>Aluno</th><th class="n">Presenças</th><th class="n">Faltas</th><th class="n">Justif.</th><th class="n">Frequência</th><th class="n">Faltas no ano / máx.</th><th class="n">Humor médio</th></tr>${als.map(a=>{const f=freqAluno(a,de,ate),hs=regsAluno(a.id,de,ate).filter(x=>x.h);return`<tr><td>${esc(a.nome)}${f.st!=='ok'?' ⚠':''}</td><td class="n">${f.pres}</td><td class="n">${f.faltas}</td><td class="n">${f.FJ}</td><td class="n">${f.pct!=null?String(f.pct).replace('.',',')+'%':'—'}</td><td class="n">${f.fAno} / ${f.limite}</td><td class="n">${hs.length?(hs.reduce((s,x)=>s+x.h,0)/hs.length).toFixed(1).replace('.',','):'—'}</td></tr>`}).join('')}</table><p class="mut">⚠ = em risco ou acima do limite de faltas do ano.</p>`)}

/* dossiê completo do aluno */
const DOSSIE=[['ficha','Dados e família'],['saude','Saúde, cuidados e inclusão'],['freq','Frequência (números e limite)'],['evol','Gráfico e resumo de como foram os dias'],['boletim','Boletim (todas as matérias)'],['rel','Relatórios'],['reu','Reuniões com a família'],['obs','Observações do dia a dia']];
function dossie(a){const[de0,ate0]=[cfg('ano-'+viewAno()).ini||viewAno()+'-01-01',today()];
 modal({title:'Dossiê completo — '+a.nome,wide:true,saveTxt:'Gerar documento',body:`<p class="mut" style="margin-top:0">Tudo do aluno em um só documento. Marque o que entra:</p>
 <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:6px">${DOSSIE.map(([k,l])=>`<label class="chk"><input type="checkbox" data-s="${k}" checked>${l}</label>`).join('')}</div>
 <div class="fg" style="margin-top:12px">${F('Período — de',inp('de',de0,'date'))}${F('até',inp('ate',ate0,'date'))}${F('Relatórios',sel('rels',[['final','Só os finalizados'],['todos','Todos, inclusive rascunhos']],'final'))}</div>`,
 save:md=>{const f=form(md);const s=new Set($$('[data-s]',md).filter(x=>x.checked).map(x=>x.dataset.s));if(!s.size){toast('Marque ao menos uma parte');return false}
  setTimeout(()=>exportMenu('Dossiê do aluno — '+a.nome,metaAluno(a,[['Período',fd(f.de)+' a '+fd(f.ate)]]),()=>dossieCorpo(a,s,f.de,f.ate,f.rels)),50)}})}
async function dossieCorpo(a,s,de,ate,rels){const t=get('turmas',a.turma);const row=(l,v)=>v?`<tr><th>${esc(l)}</th><td>${esc(v).replace(/\n/g,'<br>')}</td></tr>`:'';let h='';
 if(s.has('ficha'))h+=`<h2>Dados do aluno</h2><table class="meta">${row('Nome',a.nome)}${row('Nascimento',a.nasc?fd(a.nasc)+' ('+idade(a.nasc)+' anos)':'')}${row('Matrícula',a.matricula)}${row('Turma',t?.nome)}${row('Autorizados a buscar',a.busca)}${row('Contato de emergência',a.emerg)}${row('Observações gerais',a.obs)}</table>
  ${(a.resp||[]).length?`<h3>Família</h3><table><tr><th>Responsável</th><th>Parentesco</th><th>Telefone</th><th>E-mail</th></tr>${a.resp.map(r=>`<tr><td>${esc(r.nome||'')}</td><td>${esc(r.par||'')}</td><td>${esc(r.tel||'')}</td><td>${esc(r.mail||'')}</td></tr>`).join('')}</table>`:''}`;
 if(s.has('saude')&&(a.alergias||a.restricoes||a.medicacao||a.nee||a.ajuda||a.pei))h+=`<h2>Saúde, cuidados e inclusão</h2><table class="meta">${row('Alergias',a.alergias)}${row('Restrições alimentares',a.restricoes)}${row('Medicação / cuidados',a.medicacao)}${row('Necessidades específicas',a.nee)}${row('O que ajuda',a.ajuda)}${row('PEI / AEE',a.pei?'Sim':'')}</table>`;
 if(s.has('freq'))h+=`<h2>Frequência</h2>${freqHtml(a,de,ate,true)}`;
 if(s.has('evol')){const hs=regsAluno(a.id,de,ate).filter(x=>x.h);h+=`<h2>Como foram os dias</h2>${await humorImg(a,de,ate)}${hs.length?`<table><tr>${[5,4,3,2,1].map(v=>`<th class="n">${EMO[v].e} ${EMO[v].t}</th>`).join('')}</tr><tr>${[5,4,3,2,1].map(v=>`<td class="n">${hs.filter(x=>x.h===v).length}</td>`).join('')}</tr></table>`:''}`}
 if(s.has('boletim'))h+=`<h2>Boletim</h2>${boletimHtml(a,true)}`;
 if(s.has('rel')){const rs=all('relatorios').filter(r=>r.aluno===a.id&&(rels==='todos'||r.status==='final')&&(!de||r.data>=de)&&(!ate||r.data<=ate)).sort((x,y)=>(x.data||'').localeCompare(y.data||''));
  h+=rs.length?rs.map(r=>`<h2 class="quebra">Relatório — ${esc(REL[r.tipo]||'')}: ${esc(r.assunto||'')}</h2><p class="mut">${esc(fd(r.data))}${r.de?' · período '+esc(fd(r.de))+' a '+esc(fd(r.ate)):''}${r.status!=='final'?' · rascunho':''}</p>${sanitize(r.html)}`).join(''):`<h2>Relatórios</h2><p class="mut">Nenhum relatório no período.</p>`}
 if(s.has('reu')){const rs=all('reunioes').filter(r=>(r.aluno===a.id||(r.tipo==='pais_geral'&&r.turma===a.turma))&&(!de||r.data>=de)&&(!ate||r.data<=ate)).sort((x,y)=>(x.data||'').localeCompare(y.data||''));
  if(rs.length)h+=`<h2 class="quebra">Reuniões com a família</h2>`+rs.map(r=>`<h3>${esc(fd(r.data))} — ${esc(r.titulo||REU[r.tipo])}</h3>${r.tipo==='pais_geral'?`<p>Família ${r.presenca?.[a.id]?'<b>presente</b>':'<b>ausente</b>'} na reunião geral da turma.</p>`:`${r.participantes?`<p><b>Participantes:</b> ${esc(r.participantes)}</p>`:''}${sanitize(r.html)}${r.encaminhamentos?`<p><b>Encaminhamentos:</b> ${esc(r.encaminhamentos)}</p>`:''}`}`).join('')}
 if(s.has('obs')){const r=regsAluno(a.id,de,ate).filter(x=>x.o);if(r.length)h+=`<h2 class="quebra">Observações do dia a dia</h2><table><tr><th style="width:22mm">Data</th><th>Observação</th></tr>${r.map(x=>`<tr><td>${esc(fd(x.data))}</td><td>${x.h?EMO[x.h].e+' ':''}${esc(x.o)}</td></tr>`).join('')}</table>`}
 return h||'<p>Nada a mostrar no período escolhido.</p>'}
ACT.expEvol=b=>{const a=get('alunos',b.dataset.id);if(a)exportEvolucao(a)};ACT.expBol=b=>{const a=get('alunos',b.dataset.id);if(a)exportBoletim(a)};ACT.dossie=b=>{const a=get('alunos',b.dataset.id);if(a)dossie(a)};
ACT.expBolTurma=()=>exportBoletinsTurma($('#nT')?.value||curTurma());ACT.expEvolTurma=()=>exportEvolTurma(SUB.turma||curTurma());
