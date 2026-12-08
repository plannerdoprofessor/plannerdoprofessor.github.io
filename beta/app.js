/* ===== Planner do Professor — núcleo: dados locais + Google Drive do professor, navegação, diálogos, editor, exportação ===== */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const pd=s=>{if(!s)return null;const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const fd=s=>{if(!s)return'';const[y,m,d]=s.split('-');return d+'/'+m+'/'+y};
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const DIAS3=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const fdl=s=>{const d=pd(s);return DIAS[d.getDay()]+', '+d.getDate()+' de '+MESES[d.getMonth()]};
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const ic=n=>`<svg><use href="#i-${n}"/></svg>`;
const clone=o=>JSON.parse(JSON.stringify(o));
const idade=n=>{if(!n)return'';const b=pd(n),t=new Date();let a=t.getFullYear()-b.getFullYear();if(t.getMonth()<b.getMonth()||(t.getMonth()==b.getMonth()&&t.getDate()<b.getDate()))a--;return a>=0?a:''};
const ini=n=>String(n||'?').trim().split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
const AVC=['#1f6f6b','#6a4fb8','#bb3f74','#1b6aa0','#a8670a','#2d5c4c','#9b4a2c','#4a6b8a'];
const avColor=s=>AVC[[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)%AVC.length];
function avatar(a,cls=''){return a?.foto?`<img class="av ${cls}" src="${esc(a.foto)}" alt="">`:`<span class="av ${cls}" style="background:${avColor(a?.nome||'')}">${esc(ini(a?.nome))}</span>`}
const EMO=[null,{e:'😢',t:'Muito difícil'},{e:'😟',t:'Difícil'},{e:'😐',t:'Regular'},{e:'🙂',t:'Bom'},{e:'😄',t:'Ótimo'}];
const STATUS={P:'Presente',F:'Falta',FJ:'Falta justificada',A:'Atraso'};
const APP_VERSION='1.6.1',DATA_VERSION=1;
const BETA=/\/beta\//.test(location.pathname);
const NOVIDADES=[['1.6.1','Chamada por dia ou por aula: cada escola escolhe (Configurações › Escolas), com barra das aulas do dia, copiar presença da aula anterior, faltas por matéria no boletim e chamada do mês por matéria.'],['1.6.0','Ano letivo sempre visível no topo, preparar o próximo ano copiando de qualquer ano, vitrine de planos para reaproveitar e compartilhar, trocas de aula por data, chamada do mês, lista de alunos inteligente, pincel na grade, notas por conceito (PS/S/I e outras), turmas em uso, botão Sair e Ajuda e glossário.'],['1.5.0','Boletim por aluno (matérias × períodos), faltas em números com o limite do ano, exportar e imprimir a evolução e o dossiê completo do aluno de uma vez.'],['1.4.0','Proteção dos seus dados: cópias de segurança automáticas no seu Drive (Configurações › Cópias de segurança) e aviso de novidades.'],['1.3.0','Modo especialista: cor por turma, criar várias turmas de uma vez e duplicar o plano para outras turmas.'],['1.2.0','Cadastro de matérias com cores, vagas de especialista e matérias por escola.']];
/* Gavetas por conta: cada conta Google tem a sua própria gaveta neste aparelho (banco e preferências separados).
   Ao sair, a gaveta fecha; só abre de novo quando aquela conta entra com o Google. */
const ACCK=new Set(['pc-drive','pc-lic','pc-gemini','pc-turma','pc-tema','pc-visto','pc-lastbk','pc-email']);
let ACC='';
const LSP=k=>(BETA?'beta:':'')+(ACC&&(ACCK.has(k)||k.startsWith('pp:'))?'@'+ACC+':':'')+k;
const nsHash=em=>{let h=2166136261;for(const c of String(em).toLowerCase())h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)};
const LS={get(k,d){k=LSP(k);try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){k=LSP(k);try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){k=LSP(k);try{localStorage.removeItem(k)}catch(e){}}};

/* ---------- dados (ficam no aparelho e, se conectado, no Google Drive do próprio professor) ---------- */
const TYPES=['cfg','escolas','turmas','alunos','planos','chamadas','notas','relatorios','reunioes','eventos','tarefas','anot'];
const YEAR_T=new Set(['turmas','alunos','planos','chamadas','notas','relatorios','reunioes','eventos']);
const S={};TYPES.forEach(t=>S[t]=new Map());
let READY=false,DEMO=false,REAL=null,VIEWANO=null;
const anoAtivo=()=>String((S.cfg.get('prefs')||{}).anoAtual||new Date().getFullYear());
const viewAno=()=>VIEWANO||anoAtivo();
const arquivado=()=>+viewAno()<+anoAtivo();
const futuro=()=>+viewAno()>+anoAtivo();
const anoEditavel=y=>+y>=+anoAtivo();
const live=o=>o&&!o._del;
/* formas de avaliação: numérica ou escalas de conceito (prontas ou criadas pelo professor) */
const ESCALAS_PAD=[{id:'ps',nome:'PS / S / I',itens:[['PS','Plenamente satisfatório',1],['S','Satisfatório',1],['I','Insatisfatório',0]]},
 {id:'abc',nome:'A / B / C / D / E',itens:[['A','Excelente',1],['B','Bom',1],['C','Regular',1],['D','Insuficiente',0],['E','Muito insuficiente',0]]},
 {id:'mb',nome:'MB / B / R / I',itens:[['MB','Muito bom',1],['B','Bom',1],['R','Regular',1],['I','Insuficiente',0]]},
 {id:'cons',nome:'C / EC / NC (em construção)',itens:[['C','Construído',1],['EC','Em construção',1],['NC','Não construído',0]]},
 {id:'ating',nome:'Atingiu / Em desenvolvimento',itens:[['AP','Atingiu plenamente',1],['A','Atingiu',1],['AT','Atingiu parcialmente',1],['ED','Em desenvolvimento',0],['NA','Não atingiu',0]]}];
const escalas=()=>[...ESCALAS_PAD.map(e=>({...e,pad:1})),...(prefs().escalas||[])];
const ehConc=t=>!!t&&!!t.tipoNota&&t.tipoNota!=='num';
function escalaDe(t){if(!ehConc(t))return null;if(t.tipoNota==='conceito')return{id:'conceito',nome:'Conceito',itens:['Atingiu plenamente','Atingiu','Atingiu parcialmente','Em desenvolvimento','Não atingiu'].map((s,i)=>[s,'',i<3?1:0])};
 return escalas().find(e=>'esc:'+e.id===t.tipoNota)||null}
const conceitosDe=t=>(escalaDe(t)?.itens||[]).map(([v,d,ok])=>({v,l:d?v+' – '+d:v,ok:!!ok}));
const tipoNotaOpts=()=>[['num','Numérica (ex.: 0 a 10, com média)'],...escalas().map(e=>['esc:'+e.id,'Conceito: '+e.nome]),['conceito','Conceito: Atingiu plenamente… (antigo)']];
/* chamada: uma por dia ou por aula (cada matéria) — definido na escola, com ajuste por turma */
const chamadaModo=t=>(t&&(t.chamada&&t.chamada!=='escola'?t.chamada:escolaDe(t)?.chamada))||'dia';
function aulasDoDia(tid,d){const g=grade(),out=[];g.per.forEach((pe,i)=>{const c=celNa(g,d,i);if(c&&c.turma===tid&&c.comp&&!matCor(c.comp).vaga)out.push({slot:String(i),comp:c.comp,ini:pe.ini})});return out}
function chKey(tid,d,slot){return slot!=null&&slot!==''?tid+'_'+d+'_'+slot:tid+'_'+d}
function chSlotAtual(tid,d){const t=get('turmas',tid);if(chamadaModo(t)!=='aula')return null;const au=aulasDoDia(tid,d);
 if(SUB.aula&&(au.some(x=>x.slot===SUB.aula)||String(SUB.aula).startsWith('m-')))return SUB.aula;if(!au.length)return SUB.aula||null;
 if(d===today()){const h=new Date(),hm=pad(h.getHours())+':'+pad(h.getMinutes());const cur=[...au].reverse().find(x=>x.ini<=hm);if(cur)return cur.slot}return au[0].slot}
function celNa(g,d,i){const x=g.exc&&g.exc[d+'_'+i];if(x)return x.cancel?null:x;return g.cel[weekday(d)+'_'+i]}
const all=t=>[...S[t].values()].filter(o=>live(o)&&(!YEAR_T.has(t)||String(o.ano||anoAtivo())===viewAno()));
const get=(t,id)=>{const o=S[t].get(id);return live(o)?o:undefined};
const cfg=id=>get('cfg',id)||{id};
function put(t,o,{now}={}){if(!o.id)o.id=uid();
  if(YEAR_T.has(t)){if(!o.ano)o.ano=viewAno();if(!anoEditavel(o.ano)&&!DEMO){toast('Este ano letivo está arquivado — somente consulta.');return o}}
  if(t==='cfg'&&/-\d{4}$/.test(o.id)&&!anoEditavel(o.id.slice(-4))&&!DEMO&&!o._ok){toast('Este ano letivo está arquivado — somente consulta.');return o}
  delete o._ok;o.upd=Date.now();S[t].set(o.id,o);persist(t,o,now);return o}
function del(t,id){const o=S[t].get(id);if(!o)return;if(YEAR_T.has(t)&&!anoEditavel(o.ano||anoAtivo())&&!DEMO){toast('Ano arquivado — somente consulta.');return}
  const tomb={id,_del:true,upd:Date.now()};if(o.ano)tomb.ano=o.ano;S[t].set(id,tomb);persist(t,tomb,true)}
const saveT={};
function persist(t,o,now){if(DEMO)return;clearTimeout(saveT[t]);saveT[t]=setTimeout(()=>STORE.save(t),now?0:350);DRV.mark(fileOf(t,o))}
function fileOf(t,o){if(YEAR_T.has(t))return'planner-'+(o.ano||anoAtivo())+'.json';if(t==='cfg'){const m=/-(\d{4})$/.exec(o.id||'');if(m)return'planner-'+m[1]+'.json'}return'planner-geral.json'}

/* armazenamento no aparelho: IndexedDB (com reserva em localStorage) */
const STORE={db:null,mem:false,
 async open(){try{if(this.db){try{this.db.close()}catch(e){}this.db=null}this.db=await new Promise((ok,no)=>{const r=indexedDB.open((BETA?'planner-professor-beta':'planner-professor')+(ACC?'@'+ACC:''),1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}catch(e){this.db=null}},
 _get(k){if(!this.db)return Promise.resolve(LS.get('pp:'+k,null));return new Promise(ok=>{try{const q=this.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>ok(q.result??null);q.onerror=()=>ok(null)}catch(e){ok(null)}})},
 _set(k,v){if(!this.db){LS.set('pp:'+k,v);return Promise.resolve()}return new Promise(ok=>{try{const tx=this.db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>ok();tx.onerror=()=>{ok();toast('Não consegui salvar no aparelho (espaço cheio?)')}}catch(e){ok()}})},
 async load(){if(this.fechado)return;for(const t of TYPES){const a=await this._get('t:'+t);if(Array.isArray(a))a.forEach(o=>o&&o.id&&S[t].set(o.id,o))}},
 save(t){if(DEMO||this.fechado)return;return this._set('t:'+t,[...S[t].values()])},
 async saveAll(){for(const t of TYPES)await this.save(t)},
 async wipe(){TYPES.forEach(t=>S[t]=new Map());await this.saveAll()}};
/* nome da gaveta de uma conta: quem já usava o planner antes (dono antigo) fica na gaveta original */
function gavetaDe(em){em=(em||'').toLowerCase();if(!em)return'';const m=LS.get('pc-contas',{});if(m[em]!=null)return m[em];
 const legado=(LS.get('pc-owner','')||'').toLowerCase();const ns=(legado===em&&!Object.values(m).includes(''))?'':nsHash(em);m[em]=ns;LS.set('pc-contas',m);return ns}
async function abrirGaveta(em){STORE.fechado=false;ACC=gavetaDe(em);TYPES.forEach(t=>S[t]=new Map());await STORE.open();await STORE.load();
 DRV.meta=LS.get('pc-drive',{folder:null,known:{},dirty:[]});DRV.email=em||'';if(em){LS.set('pc-email',em);LS.set('pc-ativa',em)}try{await migrar()}catch(e){}}
async function fecharGaveta(){LS.set('pc-ativa','');ACC='';TYPES.forEach(t=>S[t]=new Map());DRV.meta={folder:null,known:{},dirty:[]};DRV.email='';try{STORE.db&&STORE.db.close()}catch(e){}STORE.db=null;STORE.fechado=true}

/* ---------- Google Drive do professor (escopo drive.file: o app só enxerga os arquivos que ele mesmo criou) ---------- */
const CONF=window.PLANNER_CONFIG||{};
const DRV={tok:null,exp:0,tc:null,state:'off',busy:false,again:false,timer:null,
 meta:LS.get('pc-drive',{folder:null,known:{},dirty:[]}),email:LS.get('pc-email',''),
 mark(name){if(DEMO)return;if(!this.meta.dirty.includes(name)){this.meta.dirty.push(name);this.saveMeta()}if(this.tok){clearTimeout(this.timer);this.timer=setTimeout(()=>this.sync(),2500)}this.ui()},
 saveMeta(){if(STORE.fechado)return;LS.set('pc-drive',this.meta)},
 init(){if(!CONF.googleClientId){this.state=window.claude?'preview':'nocfg';this.ui();return}
  const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;
  s.onload=()=>{try{this.tc=google.accounts.oauth2.initTokenClient({client_id:CONF.googleClientId,scope:'https://www.googleapis.com/auth/drive.file',callback:r=>this.onToken(r),error_callback:()=>{this.state='off';this.ui()}})}catch(e){this.state='err'}
   const t=(()=>{try{return JSON.parse(sessionStorage.getItem('pc-tok')||'null')}catch(e){return null}})();if(t&&t.exp>Date.now()){this.tok=t.tok;this.exp=t.exp;this.sync()}else{this.state=this.email?'expired':'off'}this.ui()};
  s.onerror=()=>{this.state='err';this.ui()};document.head.appendChild(s);
  setInterval(()=>{if(this.tok&&document.visibilityState==='visible')this.sync()},90000);
  document.addEventListener('visibilitychange',()=>{if(this.tok)this.sync()});addEventListener('online',()=>{if(this.tok)this.sync()})},
 connect(){if(DEMO){toast('Saia da turma modelo para conectar seu Drive.');return}if(!this.tc){toast(this.state==='preview'?'Na prévia dentro do Claude o Drive não funciona — use o endereço oficial do app.':'O login com Google ainda não foi configurado neste endereço.');return}
  /* sem conta aberta (primeira vez ou depois de sair): sempre mostra a lista de contas do Google; reconectar a mesma conta é silencioso */
  this.tc.requestAccessToken(this.email?{prompt:'',login_hint:this.email}:{prompt:'select_account'})},
 async onToken(r){if(r.error){this.state='off';this.ui();return}this.tok=r.access_token;this.exp=Date.now()+((+r.expires_in||3600)-90)*1000;
  try{sessionStorage.setItem('pc-tok',JSON.stringify({tok:this.tok,exp:this.exp}))}catch(e){}
  try{const me=await(await this.api('https://www.googleapis.com/drive/v3/about?fields=user')).json();const em=me.user?.emailAddress||'';const owner=LS.get('pc-owner','');
   if(em&&em.toLowerCase()!==(DRV.email||'').toLowerCase()){await abrirGaveta(em);render()}
   if(em){if(!LS.get('pc-owner',''))LS.set('pc-owner',em);this.email=em;LS.set('pc-email',em);LS.set('pc-ativa',em)}LS.set('pc-welcome',true);await LIC.verificar();render()}catch(e){}
  this.sync()},
 disconnect(keep){try{if(this.tok&&window.google)google.accounts.oauth2.revoke(this.tok,()=>{})}catch(e){}this.tok=null;this.exp=0;try{sessionStorage.removeItem('pc-tok')}catch(e){}if(!keep){this.email='';LS.del('pc-email')}this.state='off';this.ui()},
 async api(url,opt={}){if(!this.tok||Date.now()>this.exp){this.tok=null;throw{code:401}}const r=await fetch(url,{...opt,headers:{...(opt.headers||{}),Authorization:'Bearer '+this.tok}});
  if(r.status===401){this.tok=null;throw{code:401}}if(r.status===403){let t='';try{t=await r.text()}catch(e){}if(/storageQuotaExceeded|quotaExceeded/i.test(t))throw{code:'full'}}if(!r.ok)throw{code:r.status};return r},
 async folder(){if(this.meta.folder){try{const f=await(await this.api(`https://www.googleapis.com/drive/v3/files/${this.meta.folder}?fields=id,trashed`)).json();if(!f.trashed)return f.id}catch(e){if(e.code===401)throw e}}
  const q=encodeURIComponent("mimeType='application/vnd.google-apps.folder' and name='Planner do Professor' and trashed=false");
  const l=await(await this.api(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)&spaces=drive`)).json();
  let id=l.files?.[0]?.id;if(!id){const c=await(await this.api('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Planner do Professor',mimeType:'application/vnd.google-apps.folder'})})).json();id=c.id}
  this.meta.folder=id;this.meta.known={};this.saveMeta();return id},
 build(name){const recs={};TYPES.forEach(t=>{const a=[...S[t].values()].filter(o=>fileOf(t,o)===name);if(a.length)recs[t]=a});return{app:'planner-do-professor',versao:1,salvoEm:new Date().toISOString(),dados:recs}},
 localNames(){const n=new Set();TYPES.forEach(t=>S[t].forEach(o=>n.add(fileOf(t,o))));return[...n]},
 merge(j,name){let ch=false;const seen=new Set();Object.entries(j?.dados||{}).forEach(([t,a])=>{if(!S[t]||!Array.isArray(a))return;a.forEach(r=>{if(!r||!r.id)return;seen.add(t+'/'+r.id);const c=S[t].get(r.id);
   if(!c||(r.upd||0)>(c.upd||0)){S[t].set(r.id,r);ch=true}else if((c.upd||0)>(r.upd||0)&&!this.meta.dirty.includes(name))this.meta.dirty.push(name)})});
  TYPES.forEach(t=>S[t].forEach(o=>{if(fileOf(t,o)===name&&!seen.has(t+'/'+o.id)&&!this.meta.dirty.includes(name))this.meta.dirty.push(name)}));return ch},
 async upload(name,body){const k=this.meta.known[name];const data=JSON.stringify(body);
  if(k){const r=await(await this.api(`https://www.googleapis.com/upload/drive/v3/files/${k.id}?uploadType=media&fields=id,modifiedTime`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:data})).json();return r}
  const b='plannerb'+Math.random().toString(36).slice(2);const mp=`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name,parents:[this.meta.folder],mimeType:'application/json'})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${data}\r\n--${b}--`;
  return(await this.api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:mp})).json()},
 async sync(){if(DEMO||!this.tok)return;if(BETA){this.state='beta';this.ui();return}if(this.busy){this.again=true;return}this.busy=true;this.state='sync';this.ui();let changed=false;
  try{const fo=await this.folder();const q=encodeURIComponent(`'${fo}' in parents and trashed=false`);
   const l=await(await this.api(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&pageSize=200`)).json();const files=(l.files||[]).filter(f=>/^planner-[\w-]+\.json$/.test(f.name));
   for(const f of files){const k=this.meta.known[f.name];if(!k||k.mt!==f.modifiedTime||k.id!==f.id){const j=await(await this.api(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`)).json();if(this.merge(j,f.name))changed=true;this.meta.known[f.name]={id:f.id,mt:f.modifiedTime}}}
   this.localNames().forEach(n=>{if(!files.some(f=>f.name===n)){delete this.meta.known[n];if(!this.meta.dirty.includes(n))this.meta.dirty.push(n)}});
   if(changed){await STORE.saveAll();softRender()}
   while(this.meta.dirty.length){const n=this.meta.dirty[0];const r=await this.upload(n,this.build(n));this.meta.known[n]={id:r.id,mt:r.modifiedTime};this.meta.dirty.shift();this.saveMeta()}
   this.saveMeta();this.state='ok';this.last=Date.now();this.backup().catch(e=>console.warn('backup',e))}
  catch(e){console.warn('drive',e);this.state=e.code===401?'expired':e.code==='full'?'full':'err';if(e.code==='full')toast('Seu Google Drive está cheio: libere espaço para o planner salvar lá. Enquanto isso, tudo continua salvo neste aparelho.')}
  finally{this.busy=false;this.ui();if(this.again){this.again=false;setTimeout(()=>this.sync(),800)}}},
 async bkFolder(){const fo=await this.folder();const q=encodeURIComponent(`'${fo}' in parents and name='Cópias de segurança' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
  const l=await(await this.api(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`)).json();if(l.files?.[0])return l.files[0].id;
  return(await(await this.api('https://www.googleapis.com/drive/v3/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Cópias de segurança',mimeType:'application/vnd.google-apps.folder',parents:[fo]})})).json()).id},
 async listBackups(){const bf=await this.bkFolder();const q=encodeURIComponent(`'${bf}' in parents and trashed=false`);return((await(await this.api(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,createdTime,size)&orderBy=createdTime desc&pageSize=100`)).json()).files||[])},
 async backup(force){if(DEMO||BETA||!this.tok)return;const last=LS.get('pc-lastbk',{});const novaVer=last.v!==APP_VERSION;if(!force&&!novaVer&&Date.now()-(last.t||0)<7*864e5)return;
  if(!TYPES.some(t=>t!=='cfg'&&[...S[t].values()].some(live)))return;const name=`backup-${today()}-v${APP_VERSION}.json`;const ls=await this.listBackups();
  if(!force&&ls.some(f=>f.name===name)){LS.set('pc-lastbk',{t:Date.now(),v:APP_VERSION});return}
  const body={app:'planner-do-professor',tipo:'copia-de-seguranca',versao:APP_VERSION,dataVersion:DATA_VERSION,data:new Date().toISOString(),dados:{}};TYPES.forEach(t=>body.dados[t]=[...S[t].values()]);
  const bf=await this.bkFolder();const b='plannerbk'+Math.random().toString(36).slice(2);const mp=`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name,parents:[bf],mimeType:'application/json'})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(body)}\r\n--${b}--`;
  await this.api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:mp});LS.set('pc-lastbk',{t:Date.now(),v:APP_VERSION});
  const todas=await this.listBackups();for(const f of todas.slice(20)){try{await this.api(`https://www.googleapis.com/drive/v3/files/${f.id}`,{method:'DELETE'})}catch(e){}}return true},
 async restore(id){const j=await(await this.api(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`)).json();if(!j?.dados)throw{msg:'Arquivo inválido'};await this.backup(true);
  const now=Date.now();TYPES.forEach(t=>{const keep=new Set();(j.dados[t]||[]).forEach(o=>{if(o&&o.id){keep.add(o.id);S[t].set(o.id,Object.assign(clone(o),{upd:now}))}});
   S[t].forEach((o,id)=>{if(!keep.has(id)&&live(o)){const tb={id,_del:true,upd:now};if(o.ano)tb.ano=o.ano;S[t].set(id,tb)}});S[t].forEach(o=>{const n=fileOf(t,o);if(!this.meta.dirty.includes(n))this.meta.dirty.push(n)})});
  this.saveMeta();await STORE.saveAll();await this.sync()},
 ui(){const sb=document.getElementById('sairBtn');if(sb)sb.hidden=DEMO||!(this.tok||this.email);const pend=this.meta.dirty.length;const m={nocfg:['warn','Salvo só neste aparelho'],preview:['warn','Prévia — salva só neste navegador'],beta:['warn','Versão de teste — dados separados'],off:['warn','Conectar ao Google Drive'],expired:['warn','Reconectar o Google Drive'],sync:['','Sincronizando com o Drive…'],ok:['ok','Salvo no seu Google Drive'],err:['warn','Sem conexão — tentando de novo'],full:['warn','Google Drive cheio — libere espaço']};
  let[c,t]=m[this.state]||m.off;if(DEMO){c='warn';t='Turma modelo — nada é salvo'}else if(this.state==='ok'&&pend){c='';t='Enviando ao Drive…'}
  const el=$('#sync');if(el){el.className='sync '+c;$('#syncTxt').textContent=t}
  const b=$('#driveBtn');if(b){const need=!DEMO&&['off','expired','err','full'].includes(this.state)&&this.tc;b.hidden=!need;b.lastChild.textContent=this.state==='expired'?' Reconectar Drive':this.state==='err'?' Tentar sincronizar':' Conectar Drive'}}};
function setSync(){DRV.ui()}
function banner(msg,kind,btn){$('#banner').innerHTML=msg?`<div class="alert ${kind||''}">${ic('alert')}<span class="sp">${esc(msg)}</span>${btn||''}</div>`:''}
function topBanner(){if(BETA&&!DEMO){banner('VERSÃO DE TESTE: aqui conferimos as melhorias antes de liberar para todos. Os dados daqui são separados e não vão para o Drive — use a turma modelo.','amb','<a class="btn sm" href="../">Ir para a versão oficial</a>');return}const volta=arquivado()?`<button class="btn sm" data-act="voltaAno">Voltar para ${anoAtivo()}</button>`:'';
 if(DEMO)banner('Você está na TURMA MODELO: dados fictícios para testar à vontade: mude o que quiser e veja funcionando. Nada é salvo, o Drive e a IA ficam desligados e, ao sair ou recarregar, tudo volta ao original.'+(arquivado()?' Consultando '+viewAno()+' (arquivado).':''),'amb',volta+'<button class="btn sm" data-act="sairDemo">Sair da turma modelo</button>');
 else if(futuro())banner('Preparando o ano letivo de '+viewAno()+': planeje à vontade (turmas, grade, planos). Quando o ano começar, vá em Anos letivos e toque em Tornar ano ativo.','info',`<button class="btn sm" data-act="voltaAno">Voltar para ${anoAtivo()}</button>`);
 else if(arquivado())banner('Consultando o ano letivo de '+viewAno()+' (arquivado, somente consulta).','info',`<button class="btn sm" data-act="voltaAno">Voltar para ${anoAtivo()}</button>`);
 else if(DRV.state==='preview')banner('Prévia dentro do Claude: aqui os dados ficam só neste navegador. No endereço oficial do app, cada professor entra com o próprio Google e salva no próprio Drive.','info');
 else banner('')}

/* atualizações do formato dos dados: só acrescentam, nunca apagam; antes de qualquer mudança guarda uma cópia no aparelho */
const MIGRACOES=[/* {v:2,nome:'exemplo',run(){...}} */];
async function migrar(){const meta=cfg('meta'),atual=+meta.dataVersion||1;const pend=MIGRACOES.filter(m=>m.v>atual).sort((x,y)=>x.v-y.v);
 if(pend.length&&!DEMO){const snap={};TYPES.forEach(t=>snap[t]=[...S[t].values()]);await STORE._set('snap:v'+atual+':'+Date.now(),snap);
  for(const m of pend){try{m.run()}catch(e){console.error('migração',m.v,e);toast('Uma atualização dos dados falhou; seus dados antigos foram preservados.');return}}}
 if(atual<DATA_VERSION||!meta.dataVersion){const o=Object.assign({},clone(meta),{id:'meta',dataVersion:Math.max(atual,DATA_VERSION),appVersion:APP_VERSION});o._ok=true;put('cfg',o)}}
async function boot(){render();let at=LS.get('pc-ativa',null);if(at==null)at=LS.get('pc-owner','')||'';if(at===''&&CONF.licencaUrl)STORE.fechado=true;ACC=gavetaDe(at);DRV.meta=LS.get('pc-drive',{folder:null,known:{},dirty:[]});DRV.email=LS.get('pc-email','');await STORE.open();await STORE.load();await migrar();READY=true;render();DRV.init();setTimeout(()=>BN.load().catch(()=>{}),1500);
 if('serviceWorker'in navigator&&location.protocol==='https:'&&!window.claude&&!BETA)navigator.serviceWorker.register('sw.js').catch(()=>{})}
let pendR=false;
function typing(){const a=document.activeElement;return a&&$('#main').contains(a)&&(a.matches('input,textarea,select,[contenteditable]'))}
function softRender(){if(typing()||$('#layer').children.length){pendR=true;return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pendR&&!typing()&&!$('#layer').children.length){pendR=false;render()}},250));

/* ---------- ferramentas grátis: ditado, corretor, IA opcional do próprio professor ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const GEM={key:()=>DEMO?'':LS.get('pc-gemini',''),on:()=>!DEMO&&!!LS.get('pc-gemini','')};

/* ---------- preferências ---------- */
const MODS={agenda:'Agenda e eventos',chamada:'Chamada do dia',planos:'Planos de aula',grade:'Grade e horários',notas:'Notas',relatorios:'Relatórios',evolucao:'Evolução (gráficos)',reunioes:'Reuniões',bncc:'BNCC',anotacoes:'Anotações e tarefas'};
function prefs(){const p=Object.assign({nome:'',tema:'coruja',modo:'auto',media:6,mods:{}},cfg('prefs'));const y=cfg('ano-'+viewAno());p.anoIni=y.ini||'';p.anoFim=y.fim||'';p.periodos=y.periodos||[];return p}
const modOn=k=>prefs().mods?.[k]!==false;
function savePrefs(patch){const p=Object.assign({},clone(cfg('prefs')),{id:'prefs'},patch);put('cfg',p,{now:1})}
function saveAnoCfg(patch){const id='ano-'+viewAno();const y=Object.assign({},clone(cfg(id)),{id},patch);put('cfg',y,{now:1})}
const FUNDOS={neutro:['Neutro','#f6f5f1','#111316'],branco:['Branco','#ffffff','#0d0e10'],creme:['Creme','#fbf6ea','#16130d'],rosado:['Rosado','#fcf0f3','#180f12'],azulado:['Azulado','#eff4fb','#0d1219'],verdinho:['Verdinho','#eff7f1','#0d150f'],lilas:['Lilás','#f5f1fc','#120f19'],cor:['Da cor escolhida','','']};
const FONTES={Nunito:['Nunito','Fredoka'],Quicksand:['Quicksand','Quicksand'],Poppins:['Poppins','Poppins'],'Comic Neue':['Comic Neue','Comic Neue'],Lora:['Lora','Lora'],'Patrick Hand':['Patrick Hand','Patrick Hand']};
const TEMA_LEG={coruja:'#1f6f6b',lousa:'#2d5c4c',lavanda:'#6a4fb8',girassol:'#a8670a',oceano:'#1b6aa0',rosa:'#bb3f74',terra:'#9b4a2c'};
function lum(hex){const h=hex.replace('#','');const[r,g,b]=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}
const fontsLoaded=new Set(['Nunito','Fredoka']);
let TEMA_NEUTRO=false;
function applyTheme(neutro){TEMA_NEUTRO=!!neutro;const p=neutro?{}:prefs(),r=document.documentElement,st=r.style;const cor=/^#[0-9a-f]{6}$/i.test(p.cor||'')?p.cor:(TEMA_LEG[p.tema]||'#1f6f6b');
  st.setProperty('--pb',cor);st.setProperty('--acc',/^#[0-9a-f]{6}$/i.test(p.acc||'')?p.acc:'#f4b33e');st.setProperty('--pil',lum(cor)>.45?'#1d2327':'#ffffff');
  const f=FUNDOS[p.fundo]||FUNDOS.neutro;if(p.fundo==='cor'){st.setProperty('--bgL',`color-mix(in srgb,${cor} 7%,#fbfbfa)`);st.setProperty('--bgD',`color-mix(in srgb,${cor} 12%,#0f1113)`)}else{st.setProperty('--bgL',f[1]);st.setProperty('--bgD',f[2])}
  const fo=FONTES[p.fonte]||FONTES.Nunito;fo.forEach(n=>{if(!fontsLoaded.has(n)){fontsLoaded.add(n);const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+n.replace(/ /g,'+')+':wght@400;600;700&display=swap';document.head.appendChild(l)}});
  st.setProperty('--font',`'${fo[0]}'`);st.setProperty('--fontT',`'${fo[1]}'`);
  st.colorScheme=p.modo==='claro'?'light':p.modo==='escuro'?'dark':'';
  const br=$('.brand');if(br){br.querySelector('.owl,.me')?.remove();br.insertAdjacentHTML('afterbegin',p.foto?`<img class="me" src="${esc(p.foto)}" alt="">`:'<svg class="owl"><use href="#owl"/></svg>')}}
let TURMA=LS.get('pc-turma','');
function curTurma(){const ts=turmas();if(!ts.find(t=>t.id===TURMA))TURMA=ts[0]?.id||'';return TURMA}
function setTurma(id){TURMA=id;if(!DEMO)LS.set('pc-turma',id)}
const escolas=()=>all('escolas').sort((a,b)=>(a.nome||'').localeCompare(b.nome||'','pt'));
const escolaDe=t=>get('escolas',t?.escola);
const turmaNome=(t,comEscola)=>{if(!t)return'';const e=escolaDe(t);return t.nome+(comEscola&&e&&escolas().length>1?' · '+(e.sigla||e.nome):'')};
/* turmas em uso: as arquivadas (ou de escolas fora de uso) saem das telas, mas nada é apagado */
const turmaEmUso=t=>t&&!t.arquivada&&!escolaDe(t)?.inativa;
const turmas=()=>all('turmas').filter(turmaEmUso).sort((a,b)=>((escolaDe(a)?.nome||'')+'|'+(a.nome||'')).localeCompare((escolaDe(b)?.nome||'')+'|'+(b.nome||''),'pt',{numeric:true}));
const alunosDe=tid=>all('alunos').filter(a=>a.turma===tid&&!a.inativo).sort((a,b)=>(a.nome||'').localeCompare(b.nome||'','pt'));
const REGIMES={bimestral:['1º Bim','2º Bim','3º Bim','4º Bim'],trimestral:['1º Tri','2º Tri','3º Tri'],semestral:['1º Sem','2º Sem'],anual:['Anual']};
const CAMPOS=['O eu, o outro e o nós','Corpo, gestos e movimentos','Traços, sons, cores e formas','Escuta, fala, pensamento e imaginação','Espaços, tempos, quantidades, relações e transformações'];
const COMPS_EF1=['Língua Portuguesa','Matemática','Ciências','História','Geografia','Arte','Educação Física','Ensino Religioso'];
const COMPS_EF2=['Língua Portuguesa','Matemática','Ciências','História','Geografia','Arte','Educação Física','Língua Inglesa','Ensino Religioso'];
function compsDe(t){return (t?.comps&&t.comps.length)?t.comps:(t?.etapa==='EI'?CAMPOS:(+(t?.serie)>5?COMPS_EF2:COMPS_EF1))}
/* ---------- cadastro de matérias: cor e configuração únicas, usadas em todo o app ---------- */
const MAT_PAD=[['Língua Portuguesa','LP','#e11d48'],['Matemática','MAT','#1d4ed8'],['Ciências','CIE','#15803d'],['História','HIS','#a16207'],['Geografia','GEO','#0f766e'],['Arte','ART','#7c3aed'],['Educação Física','EDF','#ea580c'],['Língua Inglesa','ING','#1e3a8a'],['Ensino Religioso','ER','#b45309'],
 ['O eu, o outro e o nós','EO','#db2777'],['Corpo, gestos e movimentos','CG','#16a34a'],['Traços, sons, cores e formas','TS','#9333ea'],['Escuta, fala, pensamento e imaginação','EF','#0284c7'],['Espaços, tempos, quantidades, relações e transformações','ET','#ca8a04'],
 ['Aula de especialista','ESP','#cbd5e1','vaga','#1d2327'],['HTPC / estudo','HTPC','#e2e8f0','vaga','#1d2327']];
const nk=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
function materias(){const c=get('cfg','materias');return c?.lista||MAT_PAD.map(([nome,sigla,bg,tipo,fg])=>({id:nk(nome).replace(/[^a-z0-9]+/g,'-'),nome,sigla,bg,fg:fg||'',tipo:tipo||'aula',escola:''}))}
const mat=nome=>{const k=nk(nome);return k?materias().find(m=>nk(m.nome)===k):null};
function matCor(nome,leg){const m=mat(nome);const bg=m?.bg||leg||avColor(nome||'?');const fg=m?.fg||(lum(bg)>.45?'#1d2327':'#ffffff');return{bg,fg,m,vaga:m?.tipo==='vaga'}}
const TCORES=['#0ea5e9','#f97316','#8b5cf6','#10b981','#ef4444','#eab308','#ec4899','#14b8a6','#6366f1','#84cc16','#f43f5e','#06b6d4','#a855f7','#22c55e','#d97706','#3b82f6'];
const turmaCor=t=>t?.cor||TCORES[[...String(t?.nome||'')].reduce((s,c)=>s+c.charCodeAt(0),0)%TCORES.length];
const corGrade=()=>prefs().corGrade||(prefs().perfil==='especialista'?'turma':'materia');
function slotCor(c){const mc=matCor(c.comp,c.cor);if(corGrade()==='turma'&&c.turma&&!mc.vaga){const bg=turmaCor(get('turmas',c.turma));return{...mc,bg,fg:lum(bg)>.45?'#1d2327':'#ffffff',porTurma:true}}return mc}
const matChip=(nome,cls='')=>{if(!nome)return'';const{bg,fg,vaga}=matCor(nome);return`<span class="mchip ${vaga?'vaga':''} ${cls}" style="background:${bg};color:${fg}">${esc(nome)}</span>`};
function saveMaterias(lista){put('cfg',{id:'materias',lista},{now:1})}
const AUTO_COR=['#e11d48','#1d4ed8','#15803d','#7c3aed','#ea580c','#0f766e','#a16207','#db2777','#0284c7','#4d7c0f','#86198f','#334155'];
function ensureMat(nome,escola){nome=String(nome||'').trim();if(!nome||mat(nome))return;const l=clone(materias());l.push({id:uid(),nome,sigla:'',bg:AUTO_COR[l.length%AUTO_COR.length],fg:'',tipo:'aula',escola:escola||''});saveMaterias(l)}

/* ---------- navegação ---------- */
const NAV=[['inicio','Início','home'],['agenda','Agenda e eventos','cal'],['chamada','Chamada do dia','check'],['planos','Planos de aula','book'],['grade','Grade e horários','grid'],
 ['g','Alunos'],['alunos','Alunos e turmas','users'],['notas','Notas','score'],['relatorios','Relatórios','doc'],['evolucao','Evolução','chart'],
 ['g','Escola'],['reunioes','Reuniões','talk'],['bncc','BNCC','star'],['anotacoes','Anotações e tarefas','note'],['arquivo','Anos letivos','book'],['config','Configurações','cog']];
const navOn=n=>!(n in MODS)||modOn(n);
let VIEW='inicio',SUB={},NAVSUB=false;
function go(v,sub){SUB=sub||{};if(location.hash.slice(1)!==v){NAVSUB=true;location.hash=v}else render();window.scrollTo(0,0)}
addEventListener('hashchange',()=>{if(!NAVSUB)SUB={};NAVSUB=false;render()});
function navHtml(){let h='',grp='';for(const[n,l,i]of NAV){if(n==='g'){grp=`<div class="grp">${l}</div>`;continue}if(!navOn(n))continue;h+=grp+`<a href="#${n}" class="${VIEW===n?'on':''}">${ic(i)}<span>${l}</span></a>`;grp=''}return h}
function render(){applyTheme();VIEW=(location.hash.slice(1)||'inicio');if(!V[VIEW]||!navOn(VIEW))VIEW='inicio';
  $('#nav').innerHTML=navHtml();
  const bot=[['inicio','Início','home'],['chamada','Chamada','check'],['planos','Planos','book'],['alunos','Alunos','users'],['relatorios','Relatórios','doc'],['agenda','Agenda','cal']].filter(b=>navOn(b[0])).slice(0,4);
  $('#bottom').innerHTML=bot.map(([n,l,i])=>`<a href="#${n}" class="${VIEW===n?'on':''}">${ic(i)}${l}</a>`).join('')+`<button data-act="menu">${ic('more')}Mais</button>`;
  $('#bottom').style.gridTemplateColumns=`repeat(${bot.length+1},1fr)`;
  const item=NAV.find(n=>n[0]===VIEW);$('#ttl').textContent=item?item[1]:'';topBanner();DRV.ui();try{window.anoChipUpd&&anoChipUpd()}catch(e){}
  const mn=$('#main');mn.onclick=mn.oninput=mn.onchange=null;
  if(!READY){mn.innerHTML='<div class="loading"><svg class="owl big bob"><use href="#owl"/></svg><p>Abrindo seu planner…</p></div>';return}
  const gate=!DEMO&&LIC.ligada()&&!LIC.valida();document.body.classList.toggle('gated',gate);if(gate!==TEMA_NEUTRO)applyTheme(gate);if(gate){mn.innerHTML=LIC.tela();LIC.wire();return}
  if(!DEMO&&CONF.googleClientId&&!DRV.tok&&!LS.get('pc-welcome',false)&&!TYPES.some(t=>[...S[t].values()].some(o=>live(o)&&o.id!=='meta'))){mn.innerHTML=welcomeHtml();return}
  try{mn.innerHTML=V[VIEW]();(A[VIEW]||(()=>{}))()}catch(e){console.error(e);mn.innerHTML=`<div class="alert">Algo deu errado nesta tela: ${esc(e.message)}</div>`}
  $('#side').classList.remove('open')}

/* ---------- diálogos e avisos ---------- */
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}
function modal({title,body,wide,save,saveTxt='Salvar',extra='',onOpen,del,onCancel}){
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML=`<div class="md ${wide?'wide':''}" role="dialog" aria-modal="true"><header><h3>${esc(title)}</h3><button class="iconbtn ghost" data-x aria-label="Fechar">${ic('x')}</button></header><div class="bd">${body}</div>
  ${save||extra||del?`<footer>${del?`<button class="btn dan" data-del>Excluir</button><span class="sp"></span>`:''}${extra}<button class="btn" data-x>Cancelar</button>${save?`<button class="btn pri" data-ok>${saveTxt}</button>`:''}</footer>`:''}</div>`;
  $('#layer').appendChild(ov);const md=$('.md',ov);
  const close=()=>{ov.remove();if(pendR&&!$('#layer').children.length){pendR=false;render()}};
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-x]')){onCancel&&onCancel();close()}
    if(e.target.closest('[data-ok]')){if(save(md,close)!==false)close()}
    if(e.target.closest('[data-del]'))confirmBox('Excluir este registro? Isso não pode ser desfeito.',()=>{del(md);close()})});
  ov.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  onOpen&&onOpen(md,close);setTimeout(()=>{const f=$('input:not([type=checkbox]):not([type=file]),textarea,select',md);f&&!matchMedia('(max-width:600px)').matches&&f.focus()},30);return{md,close}}
function confirmBox(msg,yes,yesTxt='Sim, excluir'){modal({title:'Confirmar',body:`<p>${esc(msg)}</p>`,save:()=>{yes()},saveTxt:yesTxt})}
function form(md){const o={};$$('[name]',md).forEach(el=>{const n=el.name;if(el.type==='checkbox')o[n]=el.checked;else if(el.type==='radio'){if(el.checked)o[n]=el.value}else if(el.type!=='file')o[n]=el.value.trim?el.value.trim():el.value});return o}
const F=(label,inner,cls='')=>`<label class="f ${cls}"><span>${label}</span>${inner}</label>`;
const inp=(n,v,t='text',extra='')=>`<input name="${n}" type="${t}" value="${esc(v??'')}" ${extra}>`;
const ta=(n,v,extra='')=>`<textarea name="${n}" ${extra}>${esc(v??'')}</textarea>`;
const sel=(n,opts,v,extra='')=>`<select name="${n}" ${extra}>${opts.map(o=>{const[val,l]=Array.isArray(o)?o:[o,o];return`<option value="${esc(val)}" ${String(val)===String(v??'')?'selected':''}>${esc(l)}</option>`}).join('')}</select>`;
const turmaOpts=(vazio)=>[...(vazio?[['',vazio]]:[]),...turmas().map(t=>[t.id,turmaNome(t,true)])];
const alunoOpts=(tid,vazio)=>[...(vazio?[['',vazio]]:[]),...(tid?alunosDe(tid):all('alunos').sort((a,b)=>a.nome.localeCompare(b.nome))).map(a=>[a.id,a.nome])];
const escolaOpts=(vazio)=>[...(vazio?[['',vazio]]:[]),...escolas().map(e=>[e.id,e.nome])];
function empty(msg,btn){return`<div class="empty"><svg class="owl"><use href="#owl"/></svg><p>${msg}</p>${btn||''}</div>`}

/* ---------- ações globais (delegação) ---------- */
const ACT={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const f=ACT[b.dataset.act];if(f){if(!b.matches('input'))e.preventDefault();f(b,e)}});
ACT.drive=()=>DRV.connect();
/* Sair da conta: no computador de outra pessoa, apaga tudo deste navegador (os dados continuam no Drive). */
ACT.sair=async()=>{if(DEMO){toast('Saia da turma modelo primeiro.');return}
 if(DRV.tok&&DRV.meta.dirty.length){toast('Enviando suas últimas alterações ao Drive…');try{await DRV.sync()}catch(e){}}
 const pend=BETA?0:DRV.meta.dirty.length,em=DRV.email||'';
 modal({title:'Sair da conta',body:`<p>${em?'Você está usando o planner como <b>'+esc(em)+'</b>.':''} ${BETA?'Versão de teste: aqui os dados ficam só neste aparelho e não vão para o Drive.':'Seus dados continuam guardados no seu Google Drive.'}</p>
  ${pend?`<div class="alert">Há <b>${pend}</b> alteração(ões) que ainda não foram para o Drive (sem internet ou sessão expirada). Se apagar os dados deste aparelho agora, elas se perdem. Reconecte o Drive antes, se puder.</div>`:''}
  <p class="small mut">Ao sair, seus dados ficam trancados na <b>sua gaveta</b> deste aparelho: outra pessoa que usar o planner aqui não vê nada seu, e eles só abrem de novo quando você entrar com o seu Google. O que ainda não foi para o Drive fica guardado e sobe quando você voltar.</p>
  <label class="row" style="gap:10px;align-items:flex-start;margin-top:10px"><input type="checkbox" id="sairApaga" ${pend?'disabled':''} style="width:auto;margin-top:4px"><span><b>Este computador não é meu</b> — apagar minha gaveta deste aparelho (para PC da escola ou de outra pessoa).${pend?' <i>Indisponível: há alterações que ainda não foram para o Drive.</i>':''}</span></label>`,
  saveTxt:'Sair',save:async md=>{const apaga=md.querySelector('#sairApaga').checked;
   try{google.accounts.id&&google.accounts.id.disableAutoSelect()}catch(e){}
   DRV.disconnect();LS.del('pc-welcome');
   if(apaga){await STORE.wipe();const pre=LSP('pc-drive').replace('pc-drive','');try{if(ACC)Object.keys(localStorage).filter(k=>k.startsWith(pre)).forEach(k=>localStorage.removeItem(k));else ACCK.forEach(k=>LS.del(k))}catch(e){}
    try{if(ACC)indexedDB.deleteDatabase((BETA?'planner-professor-beta':'planner-professor')+'@'+ACC)}catch(e){}
    const m=LS.get('pc-contas',{});const em2=(em||'').toLowerCase();if(m[em2]==='')LS.del('pc-owner');delete m[em2];LS.set('pc-contas',m)}
   await fecharGaveta();
   toast(apaga?'Você saiu e sua gaveta foi apagada deste aparelho.':'Você saiu. Seus dados ficaram trancados na sua gaveta.');setTimeout(()=>location.reload(),600)}})};ACT.voltaAno=()=>{VIEWANO=null;SUB={};render()};
ACT.menu=()=>{modal({title:'Ir para',body:`<div class="menu">${NAV.filter(n=>n[0]!=='g'&&navOn(n[0])).map(([n,l,i])=>`<button data-go="${n}">${ic(i)}${l}</button>`).join('')}</div>`,onOpen:(md,close)=>md.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){close();go(g.dataset.go)}})})};
ACT.quick=()=>{const q=[['chamada','check','Chamada',()=>go('chamada')],['planos','book','Plano de aula',()=>editPlano()],['relatorios','doc','Relatório',()=>go('relatorios',{edit:'novo'})],['anotacoes','note','Anotação',()=>editAnot()],['anotacoes','check','Tarefa',()=>editTarefa()],['agenda','party','Evento',()=>editEvento()],['reunioes','talk','Reunião',()=>go('reunioes',{edit:'novo'})],['alunos','users','Aluno',()=>editAluno()]].filter(x=>navOn(x[0]));
 modal({title:'Criar novo',body:`<div class="menu">${q.map((x,i)=>`<button data-q="${i}">${ic(x[1])}${x[2]}</button>`).join('')}</div>`,onOpen:(md,close)=>md.addEventListener('click',e=>{const i=e.target.closest('[data-q]')?.dataset.q;if(i==null)return;close();q[i][3]()})})};
ACT.search=()=>{const m=modal({title:'Buscar em tudo',wide:true,body:`<input id="q" placeholder="Nome do aluno, tema da aula, assunto, código BNCC…" autocomplete="off"><div id="qr" class="list" style="margin-top:10px"></div>`,
 onOpen:md=>{const q=$('#q',md),r=$('#qr',md);const strip=h=>String(h||'').replace(/<[^>]+>/g,' ');
  q.oninput=()=>{const s=q.value.trim().toLowerCase();if(s.length<2){r.innerHTML='';return}const hits=[];const has=(...v)=>v.some(x=>strip(x).toLowerCase().includes(s));
   all('alunos').forEach(a=>has(a.nome,a.alergias,a.obs)&&hits.push(['Aluno',a.nome,()=>go('alunos',{aluno:a.id})]));
   all('planos').forEach(p=>has(p.titulo,p.conteudo,p.objetivo,(p.bncc||[]).join(' '))&&hits.push(['Plano · '+fd(p.data),p.titulo||'(sem título)',()=>editPlano(p.id)]));
   all('relatorios').forEach(p=>has(p.assunto,p.html,get('alunos',p.aluno)?.nome)&&hits.push(['Relatório · '+fd(p.data),(p.assunto||'')+' — '+(get('alunos',p.aluno)?.nome||'Turma'),()=>go('relatorios',{edit:p.id})]));
   all('reunioes').forEach(p=>has(p.titulo,p.pauta,p.html)&&hits.push(['Reunião · '+fd(p.data),p.titulo,()=>go('reunioes',{edit:p.id})]));
   all('eventos').forEach(p=>has(p.titulo,p.desc)&&hits.push(['Evento · '+fd(p.data),p.titulo,()=>editEvento(p.id)]));
   all('anot').forEach(p=>has(p.titulo,p.texto)&&hits.push(['Anotação',p.titulo||strip(p.texto).slice(0,60),()=>editAnot(p.id)]));
   r.innerHTML=hits.slice(0,40).map((h,i)=>`<div class="li click" data-i="${i}"><span class="chip">${esc(h[0])}</span><span>${esc(h[1])}</span></div>`).join('')||'<p class="mut">Nada encontrado neste ano letivo.</p>';
   r.onclick=e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i!=null){m.close();hits[i][2]()}}}}})};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!document.body.classList.contains('gated'))ACT.search()}});

/* ---------- BNCC ---------- */
const BN={data:null,p:null,load(){if(!this.p)this.p=fetch('bncc.json').then(r=>r.json()).then(d=>{this.data=d;this.map=new Map(d.hab.map(h=>[h[0],h]));return d});return this.p},
 txt(code){return this.map?.get(code)?.[4]||''}};
function bnccPicker(onPick,preset={}){BN.load().then(()=>{const chosen=new Set(preset.codes||[]);
 const comps=[...new Set(BN.data.hab.map(h=>h[1]+'|'+h[2]))];
 modal({title:'Escolher habilidades / objetivos BNCC',wide:true,saveTxt:'Inserir selecionadas',
  body:`<div class="toolbar">${F('Buscar',`<input id="bq" placeholder="código ou palavra (ex.: EF03MA, leitura, cores)">`)}${F('Etapa',sel('be',[['','Todas'],['EI','Educação Infantil'],['EF','Ensino Fundamental'],['EM','Ensino Médio']],preset.etapa||'','id="be"'))}${F('Componente / campo',`<select id="bc"><option value="">Todos</option></select>`)}${F('Ano / grupo',`<input id="ba" placeholder="ex.: 3º ou Crianças pequenas" value="${esc(preset.ano||'')}">`)}</div>
  <div class="mut small" id="bn"></div><div id="br" style="max-height:52vh;overflow:auto"></div>`,
  onOpen:md=>{const fill=()=>{const e=$('#be',md).value;$('#bc',md).innerHTML='<option value="">Todos</option>'+comps.filter(c=>!e||c.startsWith(e+'|')).map(c=>c.split('|')[1]).filter((v,i,a)=>a.indexOf(v)===i).map(c=>`<option>${esc(c)}</option>`).join('')};fill();
   const run=()=>{const q=$('#bq',md).value.trim().toLowerCase(),e=$('#be',md).value,c=$('#bc',md).value,a=$('#ba',md).value.trim().toLowerCase();
    const r=BN.data.hab.filter(h=>(!e||h[1]===e)&&(!c||h[2]===c)&&(!a||h[3].toLowerCase().includes(a))&&(!q||h[0].toLowerCase().includes(q)||h[4].toLowerCase().includes(q)));
    $('#bn',md).textContent=r.length+' encontradas · '+chosen.size+' selecionadas';
    $('#br',md).innerHTML=r.slice(0,150).map(h=>`<label class="hab" style="cursor:pointer"><input type="checkbox" data-c="${esc(h[0])}" ${chosen.has(h[0])?'checked':''}><span class="code">${esc(h[0])}</span><span><span class="small mut b">${esc(h[2])} · ${esc(h[3])}</span><br>${esc(h[4])}</span></label>`).join('')+(r.length>150?'<p class="mut small">Mostrando 150. Refine a busca para ver outras.</p>':'')};
   $('#be',md).onchange=()=>{fill();run()};['#bq','#bc','#ba'].forEach(s=>$(s,md).addEventListener('input',run));
   $('#br',md).addEventListener('change',ev=>{const c=ev.target.dataset.c;if(c){ev.target.checked?chosen.add(c):chosen.delete(c);$('#bn',md).textContent=$('#bn',md).textContent.replace(/\d+ selecionadas/,chosen.size+' selecionadas')}});run()},
  save:()=>{onPick([...chosen])}})})}

/* ---------- editor de texto rico ---------- */
const ALLOW={B:1,STRONG:1,I:1,EM:1,U:1,P:1,BR:1,H2:1,H3:1,UL:1,OL:1,LI:1,SPAN:1,DIV:1,MARK:1,BLOCKQUOTE:1,FONT:1};
function sanitize(html){const doc=new DOMParser().parseFromString('<div>'+(html||'')+'</div>','text/html');const root=doc.body.firstChild;
 (function walk(n){[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1||!ALLOW[c.tagName]){if(c.nodeType===1&&!['SCRIPT','STYLE','IFRAME','OBJECT'].includes(c.tagName)){walk(c);c.replaceWith(...c.childNodes)}else c.remove();return}
  const st=c.getAttribute('style')||'',col=c.getAttribute('color');[...c.attributes].forEach(a=>c.removeAttribute(a.name));
  const keep=[];st.split(';').forEach(d=>{const[k,v]=d.split(':').map(x=>x&&x.trim());if(['text-align','color','background-color'].includes(k)&&/^[#\w(),.\s%-]+$/.test(v||''))keep.push(k+':'+v)});
  if(col&&/^#?\w+$/.test(col))keep.push('color:'+col);if(keep.length)c.setAttribute('style',keep.join(';'));walk(c)})})(root);return root.innerHTML}
const micBtn=(id,cls='')=>SR?`<button type="button" class="${cls}" data-dict="${id}" title="Ditar por voz">${ic('mic')} Ditar</button>`:'';
function editorHtml(id,html,ph='Escreva aqui…'){return`<div class="ed"><div class="edbar" data-ed="${id}">
 <button data-c="bold" title="Negrito"><b>N</b></button><button data-c="italic" title="Itálico"><i>I</i></button><button data-c="underline" title="Sublinhado"><u>S</u></button>
 <span class="sep"></span><button data-c="formatBlock" data-v="H2" title="Título">T1</button><button data-c="formatBlock" data-v="H3" title="Subtítulo">T2</button><button data-c="formatBlock" data-v="P" title="Parágrafo">¶</button>
 <span class="sep"></span><button data-c="insertUnorderedList" title="Lista">• Lista</button><button data-c="insertOrderedList" title="Lista numerada">1. Lista</button>
 <span class="sep"></span><button data-c="justifyLeft" title="Alinhar à esquerda">⇤</button><button data-c="justifyCenter" title="Centralizar">↔</button><button data-c="justifyFull" title="Justificar">☰</button>
 <span class="sep"></span><button data-c="foreColor" data-v="#c62f2f" title="Texto vermelho" style="color:#c62f2f">A</button><button data-c="foreColor" data-v="#1b6aa0" title="Texto azul" style="color:#1b6aa0">A</button><button data-c="hiliteColor" data-v="#fff3a3" title="Marca-texto" style="background:#fff3a3;color:#222">M</button>
 <button data-c="removeFormat" title="Limpar formatação">⌫</button><button data-c="undo" title="Desfazer">↶</button><button data-c="redo" title="Refazer">↷</button>
 <span class="sep"></span><button type="button" data-lt="${id}" title="Verificar ortografia e gramática">ABC ✓ Corrigir</button>${micBtn(id)}
 </div><div class="edbody" id="${id}" contenteditable="true" spellcheck="true" lang="pt-BR" data-ph="${esc(ph)}">${sanitize(html)}</div></div>`}
document.addEventListener('mousedown',e=>{if(e.target.closest('.edbar button'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('.edbar button[data-c]');if(!b)return;const bar=b.closest('.edbar');$('#'+bar.dataset.ed)?.focus();
 try{document.execCommand('styleWithCSS',false,true)}catch(x){}document.execCommand(b.dataset.c,false,b.dataset.v||null);$('#'+bar.dataset.ed)?.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lt]');if(b)ltCheck($('#'+b.dataset.lt))});

/* ditado por voz (grátis: reconhecimento de voz do próprio navegador/celular) */
let REC=null,RECEL=null;
document.addEventListener('click',e=>{const b=e.target.closest('[data-dict]');if(!b)return;const el=$('#'+b.dataset.dict);if(!el)return;
 if(REC){const same=RECEL===el;REC.stop();if(same)return}
 if(!SR){toast('Ditado indisponível neste navegador. No celular, use o microfone do teclado.');return}
 const rec=new SR();rec.lang='pt-BR';rec.continuous=true;rec.interimResults=false;REC=rec;RECEL=el;const mark=on=>$$(`[data-dict="${b.dataset.dict}"]`).forEach(x=>{x.classList.toggle('listen',on);x.innerHTML=ic('mic')+(on?' Parar':' Ditar')});
 rec.onresult=ev=>{for(let i=ev.resultIndex;i<ev.results.length;i++)if(ev.results[i].isFinal)insertText(el,ev.results[i][0].transcript.trim())};
 rec.onerror=ev=>{if(ev.error==='not-allowed')toast('Permita o uso do microfone para ditar.');else if(ev.error!=='no-speech'&&ev.error!=='aborted')toast('Ditado: '+ev.error)};
 rec.onend=()=>{mark(false);if(REC===rec){REC=null;RECEL=null}};try{rec.start();mark(true);toast('Pode falar… toque em Parar para terminar')}catch(x){REC=null}});
function insertText(el,t){if(!t)return;if(el.matches('textarea,input')){const s=el.selectionStart??el.value.length,v=el.value;const pre=v.slice(0,s),sp=pre&&!/\s$/.test(pre)?' ':'';el.value=pre+sp+t+v.slice(el.selectionEnd??s);const p=(pre+sp+t).length;el.setSelectionRange(p,p)}
 else{el.focus();const s=getSelection();if(!el.contains(s.anchorNode)){const r=document.createRange();r.selectNodeContents(el);r.collapse(false);s.removeAllRanges();s.addRange(r)}document.execCommand('insertText',false,(el.textContent.trim()?' ':'')+t)}
 el.dispatchEvent(new Event('input',{bubbles:true}))}

/* corretor ortográfico e gramatical (LanguageTool, serviço público gratuito) */
function textMap(el){const segs=[];let text='',lastBlock=null;const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const blk=n.parentElement.closest('p,div,li,h2,h3,blockquote')||el;if(lastBlock&&blk!==lastBlock&&!text.endsWith('\n'))text+='\n';lastBlock=blk;segs.push({node:n,start:text.length});text+=n.data}return{text,segs}}
async function ltCheck(el){if(!el)return;const{text,segs}=textMap(el);if(!text.trim()){toast('Escreva algo primeiro.');return}if(text.length>19000){toast('Texto muito longo para verificar de uma vez.');return}
 const m=modal({title:'Ortografia e gramática',wide:true,body:`<div id="ltOut"><p class="mut">Verificando…</p></div><p class="small mut" style="margin-top:12px">Correção por <a href="https://languagetool.org" target="_blank">LanguageTool</a> (serviço gratuito). O texto é enviado ao LanguageTool só para a verificação.</p>`});
 const out=$('#ltOut',m.md);let j;
 try{const r=await fetch('https://api.languagetool.org/v2/check',{method:'POST',body:new URLSearchParams({text,language:'pt-BR'})});if(r.status===429)throw{msg:'Muitas verificações seguidas — espere um minuto.'};if(!r.ok)throw{};j=await r.json()}
 catch(e){out.innerHTML=`<p class="low">${esc(e.msg||'Não consegui verificar agora (sem internet ou serviço indisponível). O corretor do navegador continua sublinhando os erros em vermelho.')}</p>`;return}
 const ms=(j.matches||[]).map(x=>{const sg=segs.filter(s=>s.start<=x.offset).pop();if(!sg)return null;const lo=x.offset-sg.start;if(lo+x.length>sg.node.data.length)return null;return{...x,node:sg.node,lo,err:sg.node.data.substr(lo,x.length)}}).filter(Boolean);
 if(!ms.length){out.innerHTML='<div class="alert info">'+ic('check')+'<span>Nenhum problema encontrado. Texto revisado!</span></div>';return}
 out.innerHTML=`<p class="b">${ms.length} sugestão(ões):</p>`+ms.map((x,i)=>{const c=x.context;return`<div class="li" data-i="${i}" style="align-items:flex-start;flex-direction:column;gap:6px"><div>${esc(c.text.slice(0,c.offset))}<mark style="background:var(--redbg);color:var(--red);font-weight:800">${esc(c.text.substr(c.offset,c.length))}</mark>${esc(c.text.slice(c.offset+c.length))}</div><div class="small mut">${esc(x.message)}</div><div class="row" style="gap:6px">${(x.replacements||[]).slice(0,4).map((r,k)=>`<button class="btn sm soft" data-ap="${i}" data-k="${k}">${esc(r.value||'(apagar)')}</button>`).join('')}<button class="btn sm" data-ig="${i}">Ignorar</button></div></div>`}).join('');
 out.addEventListener('click',e=>{const a=e.target.closest('[data-ap]'),g=e.target.closest('[data-ig]');if(g){g.closest('.li').remove();return}if(!a)return;const x=ms[+a.dataset.ap],rep=x.replacements[+a.dataset.k].value;
  if(x.node.data.substr(x.lo,x.length)!==x.err){toast('Esse trecho mudou — verifique de novo.');return}const d=rep.length-x.length;x.node.data=x.node.data.slice(0,x.lo)+rep+x.node.data.slice(x.lo+x.length);
  ms.forEach(y=>{if(y!==x&&y.node===x.node&&y.lo>x.lo)y.lo+=d});a.closest('.li').remove();el.dispatchEvent(new Event('input',{bubbles:true}));if(!$('.li',out))out.innerHTML='<div class="alert info">'+ic('check')+'<span>Tudo corrigido!</span></div>'})}

/* IA opcional: Gemini com a chave gratuita do PRÓPRIO professor (fica só no aparelho dele) */
async function gemini(prompt){if(DEMO)throw{msg:'Na turma modelo a IA fica desligada. Use no seu planner, com a sua chave.'};const key=GEM.key();if(!key)throw{msg:'Sem chave'};let last;
 for(const model of [LS.get('pc-gemini-model','')||'gemini-2.5-flash','gemini-flash-latest']){const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}]})});
  if(r.status===404){last={msg:'Modelo indisponível'};continue}if(r.status===400||r.status===403)throw{msg:'Chave inválida ou sem permissão. Confira em Configurações.'};if(r.status===429)throw{msg:'Limite gratuito da sua chave atingido. Tente mais tarde.'};if(!r.ok)throw{msg:'Erro '+r.status};
  const j=await r.json();return(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('')}throw last}
async function aiRun(prompt,title,onApply){const m=modal({title,wide:true,body:`<div class="small mut" style="margin-bottom:8px">Usa a sua própria chave do Gemini. Confira o resultado antes de aplicar.</div><div id="aiout" class="edbody" style="border:1px solid var(--line);border-radius:12px;min-height:200px">Pensando…</div>`,
  save:()=>{if(!m.result)return false;onApply(sanitize(m.result))},saveTxt:'Aplicar no texto'});const out=$('#aiout',m.md);
 try{const t=(await gemini(prompt)).replace(/^```(html)?\s*/i,'').replace(/```\s*$/,'');m.result=t;out.innerHTML=sanitize(t)}catch(e){out.innerHTML=`<p class="low">${esc(e.msg||'Não foi possível agora.')}</p>`}}
function aiReview(el){const html=sanitize(el.innerHTML);if(!html.replace(/<[^>]+>/g,'').trim()){toast('Escreva algo primeiro.');return}
 aiRun(`Você é revisor(a) de textos pedagógicos em português do Brasil. Revise o texto abaixo: corrija ortografia, acentuação, concordância, regência e pontuação; deixe as frases claras, com tom profissional, respeitoso e acolhedor. NÃO invente fatos. Preserve a estrutura usando apenas as tags HTML p, b, i, u, ul, ol, li, h2, h3, br. Responda somente com o HTML revisado.\n\nTEXTO:\n${html}`,'Revisão com IA',r=>{el.innerHTML=r;el.dispatchEvent(new Event('input',{bubbles:true}))})}

/* ---------- exportação ---------- */
const libs={};function lib(url,glob){if(window[glob])return Promise.resolve(window[glob]);if(!libs[url])libs[url]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=url;s.onload=()=>ok(window[glob]);s.onerror=no;document.head.appendChild(s)});return libs[url]}
async function saveFile(name,data){try{const blob=data instanceof Blob?data:new Blob([data],{type:/\.json$/.test(name)?'application/json':/\.csv$/.test(name)?'text/csv;charset=utf-8':'application/octet-stream'});
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Arquivo baixado: '+name);return true}catch(e){toast('Não foi possível baixar o arquivo.');return false}}
const safeName=s=>String(s||'documento').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim().slice(0,80)||'documento';
const DOC_CSS=`.pdfdoc{font:11.5pt/1.5 Nunito,Arial,sans-serif;color:#111;background:#fff;width:180mm}
.pdfdoc h1{font:600 18pt Fredoka,Arial,sans-serif;margin:0 0 4px}.pdfdoc h2{font:700 13.5pt Nunito,Arial;margin:14px 0 6px;color:#1f6f6b;break-after:avoid}.pdfdoc h3{font-size:12pt;margin:10px 0 4px;break-after:avoid}
.pdfdoc p{margin:0 0 8px}.pdfdoc .hd{display:flex;gap:12px;align-items:center;border-bottom:2px solid #1f6f6b;padding-bottom:8px;margin-bottom:12px}
.pdfdoc table{border-collapse:collapse;width:100%;margin:6px 0 10px;break-inside:auto}.pdfdoc tr{break-inside:avoid}.pdfdoc td,.pdfdoc th{border:1px solid #bbb;padding:4px 7px;font-size:10pt;vertical-align:top;text-align:left}
.pdfdoc th{background:#eef4f3;color:#222}.pdfdoc table.meta th{width:32%}.pdfdoc td.n,.pdfdoc th.n{text-align:right;font-variant-numeric:tabular-nums}
.pdfdoc .kp{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}.pdfdoc .kp div{border:1px solid #ccc;border-radius:8px;padding:6px 10px;min-width:30mm}.pdfdoc .kp b{display:block;font-size:15pt;color:#1f6f6b}
.pdfdoc .alerta{border:2px solid #c62f2f;color:#c62f2f;border-radius:8px;padding:6px 10px;margin:6px 0;font-weight:700}.pdfdoc .quebra{break-before:page}.pdfdoc img{max-width:100%}
.pdfdoc .bar{height:9px;background:#e5e5e5;border-radius:5px;overflow:hidden}.pdfdoc .bar i{display:block;height:100%;background:#1f6f6b}.pdfdoc .mut{color:#666;font-size:9.5pt}`;
function docShell(title,meta,bodyHtml){const p=prefs();return`<div class="pdfdoc"><style>${DOC_CSS}</style><div class="hd"><svg width="46" height="46" viewBox="0 0 64 64">${$('#owl').innerHTML.replace(/var\(--pri\)/g,'#1f6f6b').replace(/var\(--soft\)/g,'#e3f1ef').replace(/var\(--acc\)/g,'#f4b33e')}</svg><div><h1>${esc(title)}</h1><div style="font-size:10pt;color:#555">${esc([meta._escola,p.nome&&('Prof.(ª) '+p.nome),'emitido em '+fd(today())].filter(Boolean).join(' · '))}</div></div></div>
 ${meta.length?`<table class="meta">${meta.filter(m=>m[1]).map(m=>`<tr><th>${esc(m[0])}</th><td>${m[2]?m[1]:esc(m[1]).replace(/\n/g,'<br>')}</td></tr>`).join('')}</table>`:''}<div>${bodyHtml||''}</div></div>`}
async function exportPDF(title,meta,bodyHtml){toast('Gerando PDF…');try{const h2p=await lib('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js','html2pdf');
 const box=document.createElement('div');box.style.cssText='position:fixed;left:-9999px;top:0;background:#fff';box.innerHTML=docShell(title,meta,bodyHtml);document.body.appendChild(box);
 const pais=!!meta._paisagem;if(pais)box.firstChild.style.width='267mm';const longo=box.firstChild.scrollHeight>9000;
 const blob=await h2p().set({margin:[14,14,14,14],image:{type:'jpeg',quality:.92},html2canvas:{scale:longo?1.3:2,backgroundColor:'#fff'},jsPDF:{unit:'mm',format:'a4',orientation:pais?'landscape':'portrait'},pagebreak:{mode:['css','legacy'],avoid:['tr','.kp','img','h2','h3']}}).from(box.firstChild).outputPdf('blob');
 box.remove();await saveFile(safeName(title)+'.pdf',blob)}catch(e){console.error(e);toast('Não consegui gerar o PDF — use "Imprimir ou salvar PDF".')}}
function printDoc(title,meta,bodyHtml){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';document.body.appendChild(f);
 const d=f.contentWindow.document;d.open();d.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&family=Nunito:wght@400;700&display=swap"><style>@page{size:A4${meta._paisagem?' landscape':''};margin:14mm}body{margin:0}.pdfdoc{width:auto!important}</style></head><body>${docShell(title,meta,bodyHtml)}</body></html>`);d.close();
 const go=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){toast('Não consegui abrir a impressão neste navegador.')}setTimeout(()=>f.remove(),60000)};
 f.contentWindow.addEventListener('load',()=>setTimeout(go,400));setTimeout(()=>{if(document.body.contains(f)&&!f._done){f._done=1}},3000)}
async function exportDOCX(title,meta,bodyHtml){toast('Gerando Word…');try{const D=await lib('https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js','docx');
 const p=prefs(),kids=[];kids.push(new D.Paragraph({heading:D.HeadingLevel.TITLE,children:[new D.TextRun({text:title,bold:true,size:36,color:'1F6F6B'})]}));
 const sub=[meta._escola,p.nome&&('Prof.(ª) '+p.nome),'emitido em '+fd(today())].filter(Boolean).join(' · ');if(sub)kids.push(new D.Paragraph({children:[new D.TextRun({text:sub,color:'555555',size:20})]}));
 const m=meta.filter(x=>x[1]);if(m.length)kids.push(new D.Table({width:{size:100,type:D.WidthType.PERCENTAGE},rows:m.map(r=>new D.TableRow({children:[
  new D.TableCell({width:{size:30,type:D.WidthType.PERCENTAGE},shading:{fill:'EEF4F3'},children:[new D.Paragraph({children:[new D.TextRun({text:r[0],bold:true,size:20})]})]}),
  new D.TableCell({children:String(r[2]?r[1].replace(/<[^>]+>/g,' '):r[1]).split('\n').map(l=>new D.Paragraph({children:[new D.TextRun({text:l,size:20})]}))})]}))}));
 kids.push(new D.Paragraph({text:''}));kids.push(...htmlToDocx(D,bodyHtml));
 const doc=new D.Document({styles:{default:{document:{run:{font:'Calibri',size:22}}}},numbering:{config:[{reference:'num',levels:[{level:0,format:D.LevelFormat.DECIMAL,text:'%1.',alignment:D.AlignmentType.START,style:{paragraph:{indent:{left:720,hanging:360}}}}]}]},sections:[{properties:{page:Object.assign({margin:{top:1000,bottom:1000,left:1100,right:1100}},meta._paisagem?{size:{orientation:D.PageOrientation.LANDSCAPE,width:11906,height:16838}}:{})},children:kids}]});
 const blob=await D.Packer.toBlob(doc);await saveFile(safeName(title)+'.docx',blob)}catch(e){console.error(e);toast('Não consegui gerar o Word agora (precisa de internet na primeira vez).')}}
/* converte o HTML do documento (já seguro: gerado pelo app ou sanitizado) em Word, com tabelas e imagens */
function htmlToDocx(D,html){const root=new DOMParser().parseFromString('<div>'+(html||'')+'</div>','text/html').body.firstChild,out=[];
 const AL={center:D.AlignmentType.CENTER,right:D.AlignmentType.RIGHT,justify:D.AlignmentType.JUSTIFIED};const BLK=['P','DIV','UL','OL','H2','H3','BLOCKQUOTE','TABLE','IMG','SECTION'];
 const hex=c=>{if(!c)return;if(/^#[0-9a-f]{6}$/i.test(c))return c.slice(1);const m=c.match(/rgb\((\d+),\s*(\d+),\s*(\d+)/);return m?[m[1],m[2],m[3]].map(x=>(+x).toString(16).padStart(2,'0')).join(''):undefined};
 function runs(n,f={}){const r=[];n.childNodes.forEach(c=>{if(c.nodeType===3){if(c.textContent)r.push(new D.TextRun({text:c.textContent.replace(/\s+/g,' '),bold:f.b,italics:f.i,underline:f.u?{}:undefined,color:f.c,shading:f.h?{fill:f.h}:undefined,size:f.s}));return}
  if(c.nodeType!==1||c.tagName==='STYLE')return;if(c.tagName==='BR'){r.push(new D.TextRun({text:'',break:1}));return}if(c.tagName==='IMG'){const im=img(c);if(im)r.push(im);return}const g={...f};const t=c.tagName;if(t==='B'||t==='STRONG')g.b=true;if(t==='I'||t==='EM')g.i=true;if(t==='U')g.u=true;
  const st=c.style;if(st.color)g.c=hex(st.color);if(st.backgroundColor)g.h=hex(st.backgroundColor);if(st.fontWeight==='bold'||+st.fontWeight>=600)g.b=true;if(st.fontStyle==='italic')g.i=true;if((st.textDecoration||'').includes('underline'))g.u=true;
  r.push(...runs(c,g))});return r}
 function img(n){const s=n.getAttribute('src')||'';const m=s.match(/^data:image\/png;base64,(.+)$/);if(!m)return null;const bin=atob(m[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const w=+n.getAttribute('width')||600,h=+n.getAttribute('height')||300;const k=Math.min(1,600/w);return new D.ImageRun({data:u,transformation:{width:Math.round(w*k),height:Math.round(h*k)}})}
 function table(n){const rows=[...n.querySelectorAll('tr')];if(!rows.length)return;const isMeta=n.classList.contains('meta');
  out.push(new D.Table({width:{size:100,type:D.WidthType.PERCENTAGE},rows:rows.map(tr=>new D.TableRow({children:[...tr.children].map(td=>new D.TableCell({shading:td.tagName==='TH'?{fill:'EEF4F3'}:undefined,width:isMeta&&td.tagName==='TH'?{size:30,type:D.WidthType.PERCENTAGE}:undefined,
   children:[new D.Paragraph({alignment:td.classList.contains('n')?D.AlignmentType.RIGHT:undefined,children:runs(td,{b:td.tagName==='TH',s:19})})]}))}))}));out.push(new D.Paragraph({text:''}))}
 function block(n){const t=n.tagName,al=AL[n.style?.textAlign];if(t==='STYLE')return;
  if(t==='TABLE'){table(n);return}if(t==='IMG'){const im=img(n);if(im)out.push(new D.Paragraph({children:[im]}));return}
  if(t==='UL'||t==='OL'){[...n.children].forEach(li=>out.push(new D.Paragraph({children:runs(li),alignment:al,...(t==='UL'?{bullet:{level:0}}:{numbering:{reference:'num',level:0}})})));return}
  if(t==='H2'||t==='H3'){out.push(new D.Paragraph({heading:t==='H2'?D.HeadingLevel.HEADING_2:D.HeadingLevel.HEADING_3,alignment:al,pageBreakBefore:n.classList.contains('quebra'),children:runs(n,{b:true})}));return}
  if([...n.children].some(c=>BLK.includes(c.tagName))){walk(n);return}
  out.push(new D.Paragraph({alignment:al,spacing:{after:120},children:runs(n)}))}
 function walk(n){let inline=document.createElement('p');const flush=()=>{if(inline.textContent.trim()||inline.querySelector('img'))out.push(new D.Paragraph({spacing:{after:120},children:runs(inline)}));inline=document.createElement('p')};
  [...n.childNodes].forEach(c=>{if(c.nodeType===1&&BLK.includes(c.tagName)){flush();block(c)}else inline.appendChild(c.cloneNode(true))});flush()}
 walk(root);return out}
function svgToPng(svg,w,h){return new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.scale(2,2);x.drawImage(im,0,0,w,h);ok(c.toDataURL('image/png'))};im.onerror=()=>ok('');im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
function exportMenu(title,meta,bodyFn){modal({title:'Exportar ou imprimir',body:`<p class="mut" style="margin-top:0">Escolha como quer o documento:</p><div class="menu"><button data-f="print">${ic('doc')}Imprimir ou salvar PDF</button><button data-f="pdf">${ic('down')}Baixar PDF</button><button data-f="docx">${ic('doc')}Word (.docx)</button><button data-f="copy">${ic('note')}Copiar texto</button></div><p class="small mut">Documentos longos: prefira <b>Imprimir ou salvar PDF</b> (escolha "Salvar como PDF" na impressora). Não há limite de tamanho.</p>`,
 onOpen:(md,close)=>md.addEventListener('click',async e=>{const f=e.target.closest('[data-f]')?.dataset.f;if(!f)return;close();let body;try{body=await bodyFn()}catch(x){console.error(x);toast('Não consegui montar o documento');return}
  if(f==='print')printDoc(title,meta,body);else if(f==='pdf')exportPDF(title,meta,body);else if(f==='docx')exportDOCX(title,meta,body);else{const tmp=document.createElement('div');tmp.innerHTML=body;tmp.querySelectorAll('style').forEach(x=>x.remove());
   const txt=[title,...meta.filter(m=>m[1]).map(m=>m[0]+': '+String(m[1]).replace(/<[^>]+>/g,' ')),'',tmp.innerText].join('\n');try{await navigator.clipboard.writeText(txt);toast('Texto copiado')}catch(x){toast('Não foi possível copiar')}}})})}
function csv(rows){return '﻿'+rows.map(r=>r.map(c=>{c=String(c??'');return /[;"\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(';')).join('\n')}

/* ---------- foto ---------- */
function readImg(file,W=180,H=180,q=.8){return new Promise((ok,no)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const k=Math.max(W/img.width,H/img.height),w=img.width*k,h=img.height*k;
 c.getContext('2d').drawImage(img,(W-w)/2,(H-h)/2,w,h);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',q))};img.onerror=no;img.src=u})}
const readPhoto=f=>readImg(f);

function welcomeHtml(){return`<div class="welcome"><div class="box"><svg class="owl bob"><use href="#owl"/></svg><h2>Planner do Professor</h2>
 <p class="mut">Chamada, planos de aula com BNCC, notas, relatórios e reuniões — no PC e no celular. Entre com a <b>sua</b> conta Google: seu planner fica guardado no <b>seu</b> Google Drive e aparece igual em qualquer aparelho.</p>
 <button class="btn gbtn" data-act="drive"><svg viewBox="0 0 48 48" width="20" height="20"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.2 7-17.6z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg> Entrar com Google</button>
 <button class="btn soft" data-act="demo">${ic('spark')} Conhecer pela turma modelo</button>
 ${LIC.ligada()?'':'<button class="btn" data-act="semConta">Usar sem conta (só neste aparelho)</button>'}
 <p class="small mut" style="margin-top:16px">O app só enxerga os arquivos que ele mesmo cria no seu Drive. Ninguém mais tem acesso aos seus dados.</p></div></div>`}
ACT.semConta=()=>{if(LIC.ligada())return;LS.set('pc-welcome',true);render()};
/* ---------- licença: chave única por venda ----------
   Sem licença válida só a turma modelo abre. A chave é usada uma vez e fica presa à conta Google;
   depois disso basta entrar com o Google. A verificação é refeita a cada 3 dias e vale 30 dias sem internet. */
const LIC={
 ligada:()=>!!CONF.licencaUrl,
 get:()=>LS.get('pc-lic',null),
 valida(){const l=this.get();if(!l||!l.ok)return false;const em=(DRV.email||'').toLowerCase();if(em&&l.email&&l.email!==em)return false;return Date.now()-(l.t||0)<30*864e5},
 async chamar(p){if(!DRV.tok)throw{motivo:'login'};const r=await fetch(CONF.licencaUrl,{method:'POST',body:JSON.stringify({...p,tok:DRV.tok})});return r.json()},
 msg:null,
 async verificar(force){if(!this.ligada()||!DRV.tok)return;const l=this.get();if(!force&&l&&l.ok&&this.valida()&&Date.now()-(l.t||0)<3*864e5)return;
  try{const r=await this.chamar({acao:'verificar'});if(r.ok){LS.set('pc-lic',{ok:true,email:r.email,tipo:r.tipo,t:Date.now()});this.msg=null}
   else if(r.motivo==='sem'||r.motivo==='bloqueada'){LS.set('pc-lic',{ok:false,email:r.email,motivo:r.motivo,t:Date.now()});this.msg=r.motivo==='bloqueada'?'bloqueada':null}}
  catch(e){/* sem internet: segue valendo o que já estava guardado */}},
 tela(){const l=this.get(),logado=!!DRV.tok,em=DRV.email||'';
  let corpo;
  if(!logado)corpo=`<p class="mut">Para usar o planner com os seus dados, entre com a <b>sua</b> conta Google. Na primeira vez, você digita a chave de liberação que recebeu na compra — depois disso, é só entrar.</p>
   ${(welcomeHtml().match(/<button class="btn gbtn"[\s\S]*?<\/button>/)||[''])[0]}`;
  else if(l&&l.motivo==='bloqueada')corpo=`<div class="alert">A licença da conta <b>${esc(em)}</b> está bloqueada. Fale com quem vendeu o planner. Seus dados continuam guardados no seu Google Drive.</div>`;
  else corpo=`<p class="mut">Olá${em?', <b>'+esc(em)+'</b>':''}! Digite a <b>chave de liberação</b> que você recebeu na compra. Ela é usada uma única vez e fica ligada a esta conta Google.</p>
   <input id="licK" placeholder="PLAN-XXXX-XXXX" autocomplete="off" autocapitalize="characters" style="text-align:center;font-size:20px;letter-spacing:2px;margin-top:6px">
   <div id="licE" class="small" style="color:var(--bad,#c33);min-height:20px;margin-top:6px"></div>
   <button class="btn pri" data-lic="ativar">${ic('check')} Ativar meu planner</button>
   <p class="small mut" style="margin-top:8px">Entrou com a conta errada? <a href="#" data-lic="trocar">Trocar de conta</a></p>`;
  return`<div class="welcome"><div class="box"><svg class="owl bob"><use href="#owl"/></svg><h2>Planner do Professor</h2>${corpo}
   <button class="btn soft" data-act="demo">${ic('spark')} Conhecer pela turma modelo</button>
   <p class="small mut" style="margin-top:16px">A turma modelo é livre para testar. Seus dados ficam só no seu Google Drive.</p></div></div>`},
 wire(){const mn=$('#main');mn.onclick=async e=>{const b=e.target.closest('[data-lic]');if(!b)return;e.preventDefault();
   if(b.dataset.lic==='trocar'){ACT.sair();return}
   const k=($('#licK').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');const er=$('#licE');
   if(k.length<8){er.textContent='Digite a chave completa.';return}
   b.disabled=true;er.textContent='Conferindo…';
   try{const r=await this.chamar({acao:'ativar',chave:k});
    if(r.ok){LS.set('pc-lic',{ok:true,email:r.email,tipo:r.tipo,t:Date.now()});toast('Planner liberado! Bom trabalho 🦉');render();return}
    er.textContent={invalida:'Chave não encontrada. Confira se digitou certo.',usada:'Esta chave já foi usada por outra conta Google.',bloqueada:'Esta chave está bloqueada.',limite:'Muitas tentativas. Espere um pouco e tente de novo.',login:'Sua sessão expirou — entre com o Google de novo.'}[r.motivo]||'Não consegui ativar agora. Tente de novo.'}
   catch(err){er.textContent=err&&err.motivo==='login'?'Sua sessão expirou — entre com o Google de novo.':'Sem conexão com a internet. Tente de novo.'}
   b.disabled=false};
  const i=$('#licK');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter')$('[data-lic=ativar]').click()}}}
};
/* Turma modelo: área de testes. Nada é gravado; ações que mexem no Drive, na IA ou no aparelho ficam bloqueadas. */
const DEMO_BLOQ={driveOff:'o Drive',syncNow:'o Drive',drive:'o Drive',gemSave:'a IA',gemDel:'a IA',limparAparelho:'apagar dados',bkAgora:'as cópias de segurança',bkRest:'as cópias de segurança',importar:'restaurar backup'};
function demoGuard(){for(const k in DEMO_BLOQ){const f=ACT[k];if(!f||f._g)continue;const g=function(...x){if(DEMO){toast('Na turma modelo, '+DEMO_BLOQ[k]+' não funciona — saia dela para usar.');return}return f.apply(this,x)};g._g=1;ACT[k]=g}}
const V={},A={};
