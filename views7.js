/* ===== views7.js — formas de avaliação, escolas/turmas em uso, apagar um ano, ajuda e glossário ===== */

/* ---------- Configurações: novos quadros ---------- */
const _Vconfig7=V.config;
function usoHtml(){const usoT=t=>all('turmas').filter(x=>x.escola===t.id);const es=all('escolas');
 return (es.length?es.map(e=>`<div style="margin-bottom:10px"><label class="chk li" style="font-weight:800"><input type="checkbox" data-act="usoEsc" data-id="${e.id}" ${e.inativa?'':'checked'}> ${esc(e.nome)} ${e.inativa?'<span class="chip gray">fora de uso</span>':''}</label>
   <div style="padding-left:28px">${usoT(e).map(t=>`<label class="chk li small"><input type="checkbox" data-act="usoTur" data-id="${t.id}" ${t.arquivada?'':'checked'} ${e.inativa?'disabled':''}> ${esc(t.nome)} ${t.arquivada?'<span class="chip gray">arquivada</span>':''}</label>`).join('')||'<span class="small mut">Nenhuma turma neste ano.</span>'}</div></div>`).join(''):'<p class="small mut">Nenhuma escola cadastrada.</p>')
  +all('turmas').filter(t=>!t.escola).map(t=>`<label class="chk li small"><input type="checkbox" data-act="usoTur" data-id="${t.id}" ${t.arquivada?'':'checked'}> ${esc(t.nome)} <span class="small mut">(sem escola)</span></label>`).join('')}
ACT.usoModal=()=>{closeModal();modal({title:'Escolas e turmas em uso — '+viewAno(),body:`<p class="mut small" style="margin-top:0">Desmarque a escola ou a turma que não quer mais ver. Ela some das telas, mas <b>nada é apagado</b> — marque de novo quando quiser.</p><div id="usoL">${usoHtml()}</div>`,saveTxt:'Pronto',save:()=>{render()},onOpen:md=>{md.addEventListener('change',()=>setTimeout(()=>{const l=md.querySelector('#usoL');if(l)l.innerHTML=usoHtml()},50))}})};
V.config=()=>{const base=_Vconfig7();const p=prefs();
 const esc_=escalas();const usoT=t=>all('turmas').filter(x=>x.escola===t.id);
 const cAval=`<div class="card" id="cAval"><h3>${ic('score')}Formas de avaliação (notas)</h3><p class="mut small" style="margin-top:0">Cada turma escolhe a sua em <b>Alunos › ⚙ Turma › Tipo de nota</b>. Além da numérica, já vêm prontas as escalas abaixo — e você pode criar a da sua escola.</p>
  <div class="list">${esc_.map(e=>`<div class="li"><span class="sp"><b>${esc(e.nome)}</b>${e.pad?' <span class="chip gray">pronta</span>':''}<br><span class="small mut">${e.itens.map(([s,d,ok])=>`${esc(s)}${d?' – '+esc(d):''}${ok?'':' (abaixo do esperado)'}`).join(' · ')}</span></span>${e.pad?'':`<button class="btn sm" data-act="escEd" data-id="${e.id}">Editar</button>`}</div>`).join('')}</div>
  <button class="btn" data-act="escEd" style="margin-top:10px">${ic('plus')}Criar uma forma de avaliação</button></div>`;
 const es=all('escolas');
 const cUso=`<div class="card" id="cUso"><h3>${ic('users')}Escolas e turmas em uso</h3><p class="mut small" style="margin-top:0">Saiu de uma escola ou não quer mais ver uma turma? <b>Desligue</b> aqui: ela some das telas, mas <b>nada é apagado</b> — dá para ligar de novo quando quiser. Vale para o ano letivo que você está vendo (${viewAno()}).</p>
  <div id="usoL">${usoHtml()}</div></div>`;
 const y=viewAno();
 const cZera=`<div class="card" id="cZera" style="border:1px solid #e3b1b1"><h3>${ic('alert')}Apagar o planner de ${y}</h3><p class="mut small" style="margin-top:0">Para recomeçar um ano do zero (ex.: preparou ${+y+1>+anoAtivo()?y:'o ano'} e vai mudar tudo). Apaga turmas, alunos, chamadas, planos, notas, relatórios, reuniões, eventos e a grade <b>só de ${y}</b>. Outros anos, suas escolas, matérias e configurações continuam. Antes de apagar, o planner faz uma <b>cópia de segurança</b> no seu Drive.</p>
  ${anoEditavel(y)?`<button class="btn dan" data-act="zerarAno">Apagar tudo de ${y}…</button>`:`<p class="small"><b>${y}</b> é um ano arquivado (só consulta) e não pode ser apagado.</p>`}</div>`;
 return `<div class="alert info" style="margin-bottom:14px">${ic('cog')}<span class="sp">Atalhos: <a href="#" data-act="cfgIr" data-k="cAval">Formas de avaliação</a> · <a href="#" data-act="cfgIr" data-k="cUso">Escolas e turmas em uso</a> · <a href="#" data-act="cfgIr" data-k="cZera">Apagar o planner de ${y}</a> · <a href="#" data-act="cfgIr" data-k="cBk">Cópias de segurança</a></span></div>`+base+`<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));margin-top:16px">${cAval}${cUso}${cZera}</div>`};
ACT.cfgIr=b=>{const k=b.dataset.k;let el=document.getElementById(k);if(!el&&k==='cBk')el=[...document.querySelectorAll('#main .card h3')].find(h=>/C[oó]pias de seguran/.test(h.textContent))?.closest('.card');if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.style.outline='3px solid var(--acc,#f4b33e)';setTimeout(()=>el.style.outline='',1800)}};
ACT.usoEsc=b=>{const e=clone(get('escolas',b.dataset.id));if(!e)return;e.inativa=!b.checked;put('escolas',e);toast(e.inativa?`${e.nome} saiu das telas (nada foi apagado)`:`${e.nome} voltou`);if(!document.querySelector('#layer .ov'))render();else pendR=true};
ACT.usoTur=b=>{const t=clone(get('turmas',b.dataset.id));if(!t)return;t.arquivada=!b.checked;put('turmas',t);toast(t.arquivada?`${t.nome} arquivada (nada foi apagado)`:`${t.nome} voltou`);if(!document.querySelector('#layer .ov'))render();else pendR=true};
ACT.escEd=b=>{const id=b?.dataset?.id;const lst=clone(prefs().escalas||[]);const e=id?lst.find(x=>x.id===id):{id:uid(),nome:'',itens:[]};if(!e)return;
 modal({title:id?'Editar forma de avaliação':'Nova forma de avaliação',body:`${F('Nome',inp('nome',e.nome,'text','placeholder="Ex.: Conceitos da EMEF Batista"'))}
  ${F('Conceitos — um por linha: SIGLA = descrição. Coloque um * no fim de quem fica abaixo do esperado.',ta('it',e.itens.map(([s,d,ok])=>s+(d?' = '+d:'')+(ok?'':' *')).join('\n'),'style="min-height:150px" placeholder="PS = Plenamente satisfatório\nS = Satisfatório\nPS = Parcialmente satisfatório\nI = Insatisfatório *"'),'full')}
  <p class="small mut">Nas notas aparece uma lista com esses conceitos. No boletim, a situação considera o último conceito do ano.</p>`,
  del:id?()=>{savePrefs({escalas:lst.filter(x=>x.id!==id)});render()}:null,
  save:md=>{const f=form(md);const itens=f.it.split(/\n/).map(l=>l.trim()).filter(Boolean).map(l=>{const ok=!/\*\s*$/.test(l);l=l.replace(/\*\s*$/,'').trim();const[s,...d]=l.split(/\s*[=–-]\s*/);return[s.trim(),d.join(' – ').trim(),ok?1:0]}).filter(x=>x[0]);
   if(!f.nome||!itens.length){toast('Dê um nome e pelo menos um conceito.');return false}
   const n={id:e.id,nome:f.nome,itens};const out=id?lst.map(x=>x.id===id?n:x):[...lst,n];savePrefs({escalas:out});toast('Forma de avaliação salva — escolha-a na turma.');render()}})};
ACT.zerarAno=()=>{closeModal();const y=viewAno();if(!anoEditavel(y))return;const tipos=['turmas','alunos','chamadas','planos','notas','relatorios','reunioes','eventos'];
 const cont=tipos.map(t=>[t,rawAno(t,y).length]).filter(x=>x[1]);
 modal({title:`Apagar tudo de ${y}?`,body:`<div class="alert">Isto apaga do planner <b>todo o ano letivo de ${y}</b>: ${cont.map(([t,n])=>n+' '+({turmas:'turma(s)',alunos:'aluno(s)',chamadas:'dia(s) de chamada',planos:'plano(s)',notas:'lançamento(s) de notas',relatorios:'relatório(s)',reunioes:'reunião(ões)',eventos:'evento(s)'})[t]).join(', ')||'nada registrado ainda'}, além da grade e dos períodos de ${y}.</div>
  <p>Outros anos, escolas, matérias, tema e configurações <b>não</b> são apagados. ${DRV.tok?'Antes, o planner guarda uma cópia de segurança no seu Google Drive (Configurações › Cópias de segurança).':'<b>Atenção:</b> você não está conectado ao Drive, então não haverá cópia de segurança.'}</p>
  ${F(`Para confirmar, digite APAGAR ${y}`,inp('conf','','text','autocomplete="off"'))}`,saveTxt:'Apagar '+y,
  save:async md=>{const f=form(md);if(f.conf.toUpperCase().replace(/\s+/g,' ')!=='APAGAR '+y){toast('Digite exatamente: APAGAR '+y);return false}
   if(DRV.tok&&!BETA){try{await DRV.backup(true)}catch(e){}}
   let n=0;tipos.forEach(t=>rawAno(t,y).forEach(o=>{del(t,o.id);n++}));['grade-'+y,'ano-'+y].forEach(k=>{if(get('cfg',k))del('cfg',k)});
   if(y===anoAtivo()&&get('cfg','grade'))del('cfg','grade');
   if(y!==anoAtivo())VIEWANO=null;toast(`${y} apagado (${n} registro(s)).`);SUB={};go('inicio')}})};

/* ---------- Ajuda e glossário ---------- */
const AJUDA=[
 ['Começar','Primeiros passos','No Início, o quadro "Primeiros passos" guia: 1) escola, 2) turma, 3) alunos, 4) matérias, 5) grade. Nada é obrigatório — use só o que fizer sentido.'],
 ['Começar','Turma modelo','Início ou tela de entrada › "Conhecer pela turma modelo". Dados fictícios para testar tudo. Mude o que quiser: nada é salvo, o Drive e a IA ficam desligados e, ao sair ou recarregar, tudo volta ao original.'],
 ['Conta e segurança','Entrar com Google','Cada professor entra com a sua conta Google. Os dados ficam na pasta "Planner do Professor" do seu Google Drive e neste aparelho. Ninguém mais vê — nem quem vendeu o planner.'],
 ['Conta e segurança','Chave de liberação','Na primeira vez, digite a chave recebida na compra. Ela fica ligada à sua conta Google; depois é só entrar. Cada chave vale para uma conta.'],
 ['Conta e segurança','Sair da conta','Menu lateral › "Sair da conta" (ou Configurações › Google Drive). Seus dados ficam trancados na sua "gaveta" deste aparelho. Em computador que não é seu, marque "Este computador não é meu" para apagar a gaveta (só se tudo já subiu para o Drive).'],
 ['Conta e segurança','Vários professores no mesmo computador','Cada conta Google tem a sua gaveta separada. Um não vê os dados do outro pelo planner.'],
 ['Conta e segurança','Cópias de segurança','Configurações › Cópias de segurança: o planner guarda cópias automáticas no seu Drive (toda semana e a cada atualização). Dá para restaurar uma cópia antiga.'],
 ['Conta e segurança','LGPD','Os dados dos alunos ficam só no Drive do professor. O planner não tem servidor com os seus dados. A licença guarda apenas o e-mail e a data de ativação.'],
 ['Personalizar','Cores, tema, foto e capa','Configurações › "Personalize o seu planner": paleta, qualquer cor, cor de destaque, fundo, fonte, claro/escuro, sua foto e imagem de capa.'],
 ['Personalizar','Recursos que eu uso','Configurações › "Recursos que eu uso": ligue ou desligue Agenda, Chamada, Planos, Grade, Notas, Relatórios, Evolução, Reuniões, BNCC e Anotações. O que estiver desligado some do menu.'],
 ['Personalizar','Como eu trabalho (perfil)','Configurações › perfil: polivalente (uma turma, várias matérias), especialista (uma ou mais matérias em várias turmas) ou os dois. Também define como a grade é colorida (por matéria ou por turma).'],
 ['Anos letivos','Seletor de ano','Botão "Ano letivo 2026" no topo. Mostra em que ano você está e permite trocar. Ativo = em andamento · Em preparação = ano futuro que você já pode planejar · Arquivo = só consulta.'],
 ['Anos letivos','Preparar o próximo ano','Seletor de ano › "Preparar 2027" (ou Anos letivos). Escolha copiar de qualquer ano: turmas, alunos, grade, bimestres e planos. "Continuo com o mesmo ano/série" traz a turma sem alunos; "Acompanho a turma" traz os alunos e avança a série.'],
 ['Anos letivos','Copiar de outro ano','Seletor de ano › "Copiar de outro ano para…". Pode ser de um ano antigo. O que já foi copiado não duplica.'],
 ['Anos letivos','Começar o novo ano','Seletor de ano ou Anos letivos › "Começar 2027 agora". O ano anterior fica guardado para consulta.'],
 ['Anos letivos','Apagar um ano inteiro','Seletor de ano no topo › "Apagar tudo de 2027…" (ou Configurações › "Apagar o planner de 2027"; há um atalho no topo das Configurações). Só para anos ativos ou em preparação. Pede para digitar APAGAR e o ano e faz cópia de segurança antes.'],
 ['Anos letivos','Datas, dias letivos e frequência mínima','Configurações › Ano letivo: início, fim, bimestres/trimestres, dias letivos (padrão 200) e frequência mínima (padrão 75%), usados no cálculo de faltas.'],
 ['Escolas e turmas','Criar e editar escola','Configurações › Escolas (ou Alunos › ⚙ Turma › escola). Cada escola pode ter sua própria grade e matérias próprias.'],
 ['Escolas e turmas','Criar turma / várias turmas','Alunos › "+ Turma" ou "Várias turmas" (uma por linha). Na turma: nome, escola, etapa, série, turno, regime (bimestral, trimestral…), tipo de nota, cor e matérias.'],
 ['Escolas e turmas','Renomear turma','Alunos › escolha a turma › "⚙ Turma" › Nome. Ex.: "4º G" vira "Quarto Azul". Relatórios, boletins e dossiês passam a usar o nome novo.'],
 ['Escolas e turmas','Excluir turma','Alunos › "⚙ Turma" › botão Excluir (rodapé). Para não apagar, prefira arquivar.'],
 ['Escolas e turmas','Arquivar turma ou escola','Alunos › "Turmas em uso", seletor de ano no topo › "Escolas e turmas em uso" ou Configurações › "Escolas e turmas em uso": desligue a escola ou a turma. Some das telas sem apagar nada; ligue de novo quando quiser.'],
 ['Alunos','Adicionar um aluno','Alunos › "+ Aluno". Ficha com nascimento, matrícula, responsáveis, alergias e particularidades, necessidades específicas e observações.'],
 ['Alunos','Adicionar vários (colar ou arquivo)','Alunos › "Adicionar vários". Cole a lista do jeito que vier (secretaria, Excel, Word, WhatsApp) ou envie .xlsx/.csv/.txt. O planner separa nome, nascimento, matrícula, responsável e telefone e mostra uma prévia para conferir. Não duplica quem já está na turma. Funciona sem IA.'],
 ['Alunos','Excluir aluno','Um: abra o aluno › "Editar ficha" › Excluir. Vários: Alunos › "Excluir vários".'],
 ['Alunos','Necessidades específicas (PEI/NEE)','Na ficha do aluno: necessidades específicas/laudo, o que ajuda e marcação de PEI. Com PEI, o aviso de frequência lembra de verificar as flexibilizações com a coordenação.'],
 ['Alunos','Dossiê do aluno','Abra o aluno › "Dossiê completo": junte ficha, frequência, notas, evolução, relatórios e reuniões num só documento (PDF ou Word).'],
 ['Grade','Montar a grade','Grade › "Montar minha grade": hora de início, duração, quantidade de aulas, recreio e dias. Depois use o pincel.'],
 ['Grade','Pincel','Grade › escolha uma aula no quadro Pincel e toque nas células para pintar. Toque de novo para apagar; Borracha limpa. Sem pincel, tocar numa célula abre a edição manual.'],
 ['Grade','Vagas (especialista, HTPC)','Grade › Matérias e cores › crie uma matéria do tipo "vaga" para horários em que outro professor dá aula ou você faz outra atividade.'],
 ['Grade','Matérias e cores','Grade › "Matérias e cores": crie matérias próprias (inclusive só de uma escola), com cor de fundo e de letra. Renomear uma matéria atualiza grade, turmas e planos.'],
 ['Grade','Troca ou cancelamento numa data','Planos › Semana › botão ⇄ na aula: troque só naquela data (ex.: dobradinha de Matemática), repita por algumas semanas ou cancele (feriado, passeio). A lista fica em Grade › "Trocas programadas".'],
 ['Grade','A escola mudou o horário','Grade › "Refazer horários". As aulas pintadas ficam nas mesmas posições; planos já feitos não são apagados.'],
 ['Chamada','Uma por dia ou por aula','Cada escola decide: em Configurações › Escolas › "Chamada nesta escola" escolha "Uma chamada por dia" ou "Por aula (cada matéria)". Dá para ajustar uma turma específica em Alunos › ⚙ Turma › Chamada. Por aula: escolha a aula no topo da chamada, use "Copiar presença da aula anterior" e veja as faltas por matéria no boletim.'],
 ['Chamada','Chamada do dia','Chamada › escolha turma e data. P, F, FJ (falta justificada), A (atraso), carinha de como foi o dia (1 a 5) e observação. Salva sozinha.'],
 ['Chamada','Chamada do mês (lançamento rápido)','Chamada › "Mês inteiro": tabela alunos × dias. Toque para alternar P/F/FJ/A; toque no dia para marcar todos presentes. Ótimo para passar o caderno de papel.'],
 ['Chamada','Faltas e risco de reprovação','Aluno › Diário/Frequência e Evolução: faltas em número, % de presença, limite do ano e aviso de risco (não vale para PCD).'],
 ['Planos','Novo plano','Planos › "Novo plano" ou "+ planejar" numa aula. Campos essenciais à vista; "Mais detalhes" guarda habilidades, avaliação, inclusão, tarefa e reflexão.'],
 ['Planos','Planejar a semana','Planos › "Planejar a semana": escreva só o tema de cada aula da semana, de uma vez. Funciona para semanas passadas e futuras.'],
 ['Planos','Aproveitar um plano já feito','No plano novo, "Aproveitar um plano já feito". Ou Planos › Vitrine › "Usar numa aula".'],
 ['Planos','Repetir / duplicar plano','Abra o plano › Duplicar: para outras turmas (cai na próxima aula de cada uma) ou repetir por várias semanas.'],
 ['Planos','Vitrine de planos','Planos › Vitrine: todos os seus planos de qualquer turma e ano, com busca. Compartilhe com colegas (arquivo ou texto) e receba planos deles em "Receber planos".'],
 ['Planos','BNCC','Menu BNCC: competências gerais, direitos de aprendizagem, campos de experiência e habilidades com código. No plano, "+ BNCC" escolhe os códigos.'],
 ['Notas','Lançar notas','Notas › turma e matéria. Períodos do regime da turma, recuperação, média e situação. O + ao lado da nota guarda observação.'],
 ['Notas','Tipo de nota','Alunos › ⚙ Turma › Tipo de nota: numérica ou conceito (PS/S/I, A–E, MB/B/R/I, C/EC/NC, Atingiu…). Crie a da sua escola em Configurações › Formas de avaliação.'],
 ['Notas','Boletim','Aluno › Notas › Exportar, ou Notas › "Boletins (PDF/Word)" para a turma toda.'],
 ['Relatórios','Relatórios do aluno','Relatórios › novo: escolha o tipo (rotina, fato específico, parecer descritivo, bimestral, semestral, conclusão do ano…). Editor com formatação, corretor, ditado por voz, modelos e "Montar rascunho" com os dados do período. Sem limite de tamanho.'],
 ['Relatórios','Exportar e imprimir','Em todas as telas com o botão Exportar: imprimir, PDF, Word ou copiar.'],
 ['Planos','Exportar planos para a coordenação','Planos › "Exportar planos": escolha a semana aberta, a próxima, o mês ou datas, a turma e a matéria, e o formato (detalhado ou resumo em tabela). Sai em PDF, Word, impresso ou texto. Um plano só: abra o plano › Exportar.'],
 ['Relatórios','IA (Gemini) — opcional','Configurações › Ferramentas de escrita: cole a sua chave gratuita do Gemini para revisar e melhorar textos. A chave fica só no seu aparelho. Tudo funciona sem IA.'],
 ['Outros','Agenda e eventos','Agenda: eventos da escola (festa junina, dia da família), com checklist.'],
 ['Outros','Reuniões','Reuniões: pedagógicas e de pais (individual ou da turma), com presença e ata para exportar.'],
 ['Outros','Anotações e tarefas','Anotações: lembretes e tarefas com prazo.'],
 ['Outros','Evolução (gráficos)','Evolução: visão da turma e de cada aluno no período escolhido, com faltas, carinhas e notas. Exporta para PDF/Word.'],
 ['Outros','Buscar','Lupa no topo (ou Ctrl+K): encontra alunos, planos, relatórios e mais.'],
];
NAV.push(['ajuda','Ajuda e glossário','note']);
V.ajuda=()=>{const q=nk(SUB.aq||'');const ls=AJUDA.filter(([g,t,d])=>!q||nk(g+' '+t+' '+d).includes(q));const grupos=[...new Set(ls.map(x=>x[0]))];
 return`<div class="toolbar">${F('Procurar',`<input id="ajQ" placeholder="Ex.: renomear turma, sair, conceito, chave" value="${esc(SUB.aq||'')}">`)}<span class="sp"></span></div>
 <p class="mut small">Tudo o que dá para configurar, ligar ou desligar — e onde fica.</p>
 ${grupos.length?grupos.map(g=>`<div class="card" style="margin-bottom:14px"><h3 style="margin-top:0">${esc(g)}</h3><div class="list">${ls.filter(x=>x[0]===g).map(([,t,d])=>`<div class="li" style="display:block"><b>${esc(t)}</b><br><span class="small">${esc(d)}</span></div>`).join('')}</div></div>`).join(''):empty('Nada encontrado. Tente outra palavra.','')}`};
A.ajuda=()=>{const q=$('#ajQ');if(!q)return;let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{SUB.aq=q.value;render();const n=$('#ajQ');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)}};

/* ---------- Chamada por aula (escolas que fazem uma chamada para cada matéria) ---------- */
function chCompDe(tid,d,slot){if(slot==null)return'';if(String(slot).startsWith('m-'))return(compsDe(get('turmas',tid))||[]).find(c=>'m-'+slug(c)===slot)||'';const g=grade(),c=celNa(g,d,+slot);return c?.comp||''}
function chAulasBar(tid,d,sl){const t=get('turmas',tid);if(chamadaModo(t)!=='aula')return'';const au=aulasDoDia(tid,d);
 const feito=s=>{const dc=get('chamadas',chKey(tid,d,s));return dc&&Object.values(dc.regs||{}).some(r=>r.s)};
 const extra=(compsDe(t)||[]).filter(c=>!au.some(x=>nk(x.comp)===nk(c)));
 return`<div class="card" style="margin:0 0 12px;padding:10px 14px"><div class="row" style="flex-wrap:wrap;gap:6px"><span class="small b mut">Chamada por aula:</span>
  ${au.map(x=>{const mc=slotCor({turma:tid,comp:x.comp});const on=String(sl)===x.slot;return`<button class="btn sm" data-act="chAula" data-s="${x.slot}" style="background:${mc.bg};color:${mc.fg};border:3px solid ${on?'var(--ink,#1d2327)':'transparent'}">${esc(x.ini)} · ${esc(x.comp)}${feito(x.slot)?' ✓':''}</button>`}).join('')||'<span class="small mut">Sem aulas desta turma na grade neste dia.</span>'}
  ${extra.length?`<select data-act-sel="chAulaM" class="sm" style="max-width:220px"><option value="">+ outra matéria…</option>${extra.map(c=>`<option value="m-${slug(c)}" ${sl==='m-'+slug(c)?'selected':''}>${esc(c)}</option>`).join('')}</select>`:''}
  <span class="sp"></span>${au.length>1&&sl!=null&&au.findIndex(x=>x.slot===String(sl))>0?'<button class="btn sm soft" data-act="chCopiaAnt">Copiar presença da aula anterior</button>':''}</div>
  <p class="small mut" style="margin:6px 0 0">Cada aula tem a sua chamada — as faltas contam por aula e aparecem por matéria no boletim. ${sl!=null?'Você está na aula de <b>'+esc(chCompDe(tid,d,sl))+'</b>.':''}</p></div>`}
ACT.chAula=b=>{SUB.aula=b.dataset.s;SUB.turma=$('#chT')?.value||SUB.turma;SUB.data=$('#chD')?.value||SUB.data;render()};
document.addEventListener('change',e=>{const s=e.target.closest('[data-act-sel=chAulaM]');if(s&&s.value){SUB.aula=s.value;SUB.turma=$('#chT')?.value||SUB.turma;SUB.data=$('#chD')?.value||SUB.data;render()}});
ACT.chCopiaAnt=()=>{const tid=$('#chT').value,d=$('#chD').value,sl=chSlotAtual(tid,d);const au=aulasDoDia(tid,d);const i=au.findIndex(x=>x.slot===String(sl));if(i<1)return;
 const ant=get('chamadas',chKey(tid,d,au[i-1].slot));if(!ant){toast('A aula anterior ainda não tem chamada.');return}
 const k=chKey(tid,d,sl);const doc=clone(get('chamadas',k)||{id:k,turma:tid,data:d,regs:{},obs:'',slot:sl,comp:chCompDe(tid,d,sl)});let n=0;
 Object.entries(ant.regs||{}).forEach(([aid,r])=>{if(r.s&&!doc.regs[aid]?.s){doc.regs[aid]={...(doc.regs[aid]||{}),s:r.s};n++}});put('chamadas',doc,{now:1});SUB.turma=tid;SUB.data=d;render();toast(n+' presença(s) copiada(s) da aula de '+au[i-1].comp)};

/* ---------- Exportar vários planos de aula (para a coordenação) ---------- */
ACT.expPlanos=()=>{const sem=SUB.sem||mondayOf(today());const ts=turmas();const comps=[...new Set(all('planos').map(p=>p.comp).filter(Boolean))].sort();
 modal({title:'Exportar planos de aula',body:`<p class="mut" style="margin-top:0">Monte um documento com os planos para entregar à coordenação — em PDF, Word, impresso ou texto.</p>
 <div class="fg">${F('Período',sel('per',[['sem','Semana que está aberta ('+fd(sem).slice(0,5)+' a '+fd(addDays(sem,6)).slice(0,5)+')'],['prox','Próxima semana'],['mes','Mês desta semana'],['int','Escolher as datas']],'sem'))}
 ${F('Turma',sel('tur',[['','Todas as turmas'],...ts.map(t=>[t.id,turmaNome(t,true)])],SUB.tf||''))}
 <span id="epInt" hidden style="display:contents">${F('De',inp('de',sem,'date'))}${F('Até',inp('ate',addDays(sem,6),'date'))}</span>
 ${F('Matéria',sel('comp',[['','Todas'],...comps.map(c=>[c,c])],''))}
 ${F('Formato',sel('fmt',[['grade','Semana em grade (folha deitada, igual à tela)'],['det','Detalhado — um plano completo por aula'],['res','Resumo — lista em tabela (tema, BNCC, objetivo)']],'grade'))}</div>
 <label class="chk" style="margin-top:8px"><input type="checkbox" name="refl"> Incluir status e reflexão pós-aula</label>
 <label class="chk"><input type="checkbox" name="quebra" checked> Cada dia começa numa página nova (formato detalhado)</label>
 <p class="small mut" id="epN"></p>`,saveTxt:'Continuar',
 onOpen:md=>{const up=()=>{const f=form(md);md.querySelector('#epInt').hidden=f.per!=='int';md.querySelector('#epInt').style.display=f.per==='int'?'contents':'none';const ps=selPlanos(f,sem);md.querySelector('#epN').textContent=ps.length?ps.length+' plano(s) neste filtro.':'Nenhum plano neste filtro.'};md.oninput=md.onchange=up;up()},
 save:md=>{const f=form(md);const ps=selPlanos(f,sem);if(!ps.length){toast('Nenhum plano neste período/filtro.');return false}
  const[de,ate]=perPlanos(f,sem);const t=f.tur?get('turmas',f.tur):null;const meta=[['Período',fd(de)+' a '+fd(ate)],['Turma',t?turmaNome(t,true):'Todas'],['Matéria',f.comp||'Todas'],['Professor(a)',prefs().nome||DRV.email||'']];meta._escola=t?escolaDe(t)?.nome||'':'';meta._paisagem=f.fmt==='grade';
  setTimeout(()=>exportMenu('Planos de aula — '+fd(de).slice(0,5)+' a '+fd(ate).slice(0,5),meta,()=>planosDoc(ps,f)),50)}})};
function perPlanos(f,sem){if(f.per==='prox')return[addDays(sem,7),addDays(sem,13)];if(f.per==='mes'){const m=sem.slice(0,7),[Y,M]=m.split('-').map(Number);return[m+'-01',m+'-'+pad(new Date(Y,M,0).getDate())]}if(f.per==='int')return[f.de||sem,f.ate||addDays(sem,6)];return[sem,addDays(sem,6)]}
function selPlanos(f,sem){const[de,ate]=perPlanos(f,sem);return all('planos').filter(p=>!p.modelo&&p.data&&p.data>=de&&p.data<=ate&&(!f.tur||p.turma===f.tur)&&(!f.comp||nk(p.comp||'')===nk(f.comp))).sort((a,b)=>(a.data+String(a.slot).padStart(2,'0')).localeCompare(b.data+String(b.slot).padStart(2,'0')))}
function planosDoc(ps,f){const g=grade();const hr=p=>{const pe=g.per[p.slot];return pe?pe.ini+'–'+pe.fim:''};const tn=p=>{const t=get('turmas',p.turma);return t?turmaNome(t,true):''};
 if(f.fmt==='grade'){const dl=g.dias&&g.dias.length?g.dias:[1,2,3,4,5];const semanas=[...new Set(ps.map(p=>mondayOf(p.data)))].sort();
  return semanas.map((sm,wi)=>{const dias=dl.map(wd=>addDays(sm,wd===0?6:wd-1));
   const cel=(d,i)=>{const pl=ps.filter(p=>p.data===d&&String(p.slot)===String(i));if(pl.length)return pl.map(p=>`<b>${esc(tn(p))}</b><br>${esc(p.comp||'')}<br><span style="font-size:11px">${esc(p.titulo||'')}</span>${(p.bncc||[]).length?`<br><span style="font-size:10px;color:#555">${esc(p.bncc.join(', '))}</span>`:''}`).join('<hr style="margin:3px 0">');
    const c=celNa(g,d,i);if(c&&c.turma&&(!f.tur||c.turma===f.tur)&&(!f.comp||nk(c.comp||'')===nk(f.comp))&&!matCor(c.comp).vaga)return`<span style="color:#888">${esc(turmaNome(get('turmas',c.turma),true))}<br>${esc(c.comp||'')}<br><i style="font-size:10px">sem plano</i></span>`;return''};
   const linhas=g.per.map((pe,i)=>({pe,i})).filter(({i})=>dias.some(d=>cel(d,i)));
   return`${wi?'<div class="quebra"></div>':''}<h2>Semana de ${esc(fd(sm))} a ${esc(fd(addDays(sm,6)))}</h2><table style="table-layout:fixed;width:100%;font-size:12px"><thead><tr><th style="width:70px">Horário</th>${dias.map(d=>`<th>${esc(DIAS3[weekday(d)])} ${esc(fd(d).slice(0,5))}</th>`).join('')}</tr></thead><tbody>${linhas.map(({pe,i})=>`<tr><td><b>${esc(pe.ini)}</b><br>${esc(pe.fim)}</td>${dias.map(d=>`<td style="vertical-align:top">${cel(d,i)}</td>`).join('')}</tr>`).join('')}</tbody></table>`}).join('')}
 if(f.fmt==='res')return`<table><thead><tr><th>Data</th><th>Horário</th><th>Turma</th><th>Matéria</th><th>Tema da aula</th><th>BNCC</th><th>Objetivo</th>${f.refl?'<th>Status</th>':''}</tr></thead><tbody>${ps.map(p=>`<tr><td>${esc(fd(p.data))}<br>${esc(DIAS3[weekday(p.data)])}</td><td>${esc(hr(p))}</td><td>${esc(tn(p))}</td><td>${esc(p.comp||'')}</td><td><b>${esc(p.titulo||'')}</b></td><td>${esc((p.bncc||[]).join(', '))}</td><td>${esc(p.objetivo||'')}</td>${f.refl?`<td>${esc(PSTAT[p.status||'planejado'][0])}</td>`:''}</tr>`).join('')}</tbody></table>`;
 const campos=[['Componente / campo de experiência','comp'],['Código(s) BNCC','bncc'],['Habilidade(s)','habilidades'],['Objetivo de aprendizagem','objetivo'],['Conteúdo / experiência','conteudo'],['Estratégia metodológica','estrategia'],['Recursos','recursos'],['Avaliação','avaliacao'],['Adaptações / inclusão','adaptacoes'],['Tarefa / para casa','tarefa'],['Observações','obs']];
 if(f.refl)campos.push(['Status','status'],['Reflexão pós-aula','reflexao']);
 const val=(p,k)=>k==='bncc'?(p.bncc||[]).join(', '):k==='status'?PSTAT[p.status||'planejado'][0]:(p[k]||'');
 const dias=[...new Set(ps.map(p=>p.data))];
 return dias.map((d,i)=>`${i&&f.quebra?'<div class="quebra"></div>':''}<h2>${esc(fdl(d))}</h2>${ps.filter(p=>p.data===d).map(p=>`<h3>${esc(hr(p)?hr(p)+' · ':'')}${esc(tn(p))} — ${esc(p.titulo||'(sem tema)')}</h3><table>${campos.filter(([,k])=>String(val(p,k)).trim()).map(([l,k])=>`<tr><th style="width:30%;text-align:left">${esc(l)}</th><td>${esc(String(val(p,k))).replace(/\n/g,'<br>')}</td></tr>`).join('')}</table>`).join('')}`).join('')}
const _Vplanos7=V.planos;
V.planos=()=>{const h=_Vplanos7();if(SUB.vit)return h;return h.replace('<button class="btn" data-act="semanaRapida">',`<button class="btn" data-act="expPlanos">${ic('down')}Exportar planos</button><button class="btn" data-act="semanaRapida">`)};
