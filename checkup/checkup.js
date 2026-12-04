/* Check-up do JOTTA's house: abre o site como visitante (celular, tablet, computador) e como dono (modo de edição),
   com banco e Cloudinary imitados, e FALHA com qualquer erro na página.
   Uso: na pasta do site, rode "python3 -m http.server 8765" e depois "node checkup/checkup.js".
   O efeito de folha (page-flip) vem de PAGEFLIP=/caminho/page-flip.browser.js (npm pack page-flip@2.0.7). */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),PF=fs.readFileSync('/tmp/claude-0/pfx/package/dist/js/page-flip.browser.js');
const img=fs.readFileSync(ROOT+'/arquivos/temporei/foto06-p.jpg');const SAIDA=process.env.SAIDA||'/tmp/checkup-jottas-house/';fs.mkdirSync(SAIDA,{recursive:true});
const SITE0={config:{destaques:['revista','temporei','cenarios'],textos:{rodape:"Novo Nome\nTIC II · Design de Moda · Univali · 2026/2"}},
 materias:{mabc123x:{titulo:'Projeto novo de teste',grupo:'Editoriais',resumo:'Frase curta de apresentação.',paginas:[{s:'https://res.cloudinary.com/wzjgmszm/image/upload/f_auto,q_auto/v1/materias/x/p001.jpg',w:600,h:900},{s:'https://res.cloudinary.com/wzjgmszm/image/upload/f_auto,q_auto/v1/materias/x/p002.jpg',w:600,h:900}],t:1795000000000,creditos:'Foto: Fulano'},
  mpriv999:{titulo:'Projeto privado',grupo:'Processo',privado:true,paginas:[{s:'https://res.cloudinary.com/wzjgmszm/image/upload/v1/x.jpg',w:600,h:900}],t:1795000000001}}};
const C='https://res.cloudinary.com/wzjgmszm/image/upload/f_auto,q_auto/v1/materias/';const pg=(n,w,h)=>Array.from({length:n},(_,i)=>({s:C+'x/p'+i+'.jpg',w,h}));
const SITE={config:{destaques:['revista'],grupos:['Revistas','Editoriais','Processos','Ilustrações'],limpou1123:true,ordenar:'novos',textos:{destaques:'Em destaque',lista:'Matérias e Processos',rodape:"JOTTA's house\nTIC II · Design de Moda · Univali · 2026/2\n\nhttps://jottap1605.github.io/JOTTASALINE/"}},
 edicoes:{memorial:{grupo:'Processos',processo:'',sobre:''},revista:{capa:1,paginas:pg(40,1241,1755),textos:Array(40).fill('Esta edição nasceu de uma pergunta simples e incômoda: de quem é o seu tempo?'),titulo:'Cartola #13 — Tempo Rei',resumo:'Folheie a Cartola #13 de ponta a ponta: 40 páginas.',apoio:[{b:0,l:1,n:'ANÁLISE TÉCNICA',u:'https://drive.google.com/file/d/1YtS3ejJdOIy-oKG7tgK0zACb2FgUlGWn/view'}]}},
 materias:{mmwp2p373d079:{titulo:'Memorial Descritivo — Revista Cartola #13',grupo:'Processos',paginas:pg(34,1600,900),t:1795000000000},mmx8zf1bpakri:{titulo:'Memorial — O piolho e a pulga',grupo:'Processos',paginas:pg(42,1600,900),t:1795100000000},mmx8zrgo8oos2:{titulo:'O piolho e a pulga',grupo:'Revistas',paginas:pg(23,1241,1755),t:1795200000000},broken1:{titulo:'Quebrado',paginas:[null,{s:C+'q.jpg',w:600,h:900}],t:1}}};
const sizes=[['celular',390,844],['tablet',820,1180],['computador',1440,900]];
(async()=>{const b=await chromium.launch();const out={};
for(const [nm,w,h] of sizes){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:nm!=='computador',isMobile:nm==='celular'});const p=await ctx.newPage();const errs=[],r404=[];
 p.on('pageerror',e=>errs.push('JS: '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,150));});
 p.on('response',r=>{if(r.status()===404)r404.push(r.url());});
 await p.route('**/*',async route=>{const u=route.request().url();
  if(u.startsWith('http://localhost'))return route.continue();
  if(u.includes('page-flip'))return route.fulfill({body:PF,contentType:'application/javascript'});
  if(u.includes('firebaseio.com/site.json'))return route.fulfill({body:JSON.stringify(SITE),contentType:'application/json'});
  if(u.includes('firebaseio.com/visitas.json'))return route.fulfill({status:401,body:'{"error":"Permission denied"}'});
  if(u.includes('firebaseio.com/visitas/'))return route.fulfill({body:'1'});
  if(u.includes('firebaseio.com'))return route.fulfill({body:'{}',contentType:'application/json',headers:{'content-type':'application/json'}});
  if(u.includes('res.cloudinary.com'))return route.fulfill({body:img,contentType:'image/jpeg'});
  return route.fulfill({body:'',status:200});});
 const cl=[];p.on('request',r=>{if(r.url().includes('cloudinary'))cl.push(r.url())});const base='http://localhost:8765/index.html';const res={};
 async function chk(tag){await p.waitForTimeout(900);const m=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const sw=document.documentElement.scrollWidth;
   const small=[];document.querySelectorAll('button,a,[role=button],summary').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&r.height>0&&(r.height<40||r.width<40)&&getComputedStyle(e).visibility!=='hidden')small.push((e.getAttribute('aria-label')||e.textContent||e.className).trim().slice(0,30)+' '+Math.round(r.width)+'x'+Math.round(r.height));});
   const inp=[];document.querySelectorAll('input,textarea,select').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&parseFloat(getComputedStyle(e).fontSize)<16)inp.push(e.id||e.name||e.placeholder);});
   return{lado:sw>W?sw-W:0,small:[...new Set(small)].slice(0,14),inp};});
  res[tag]=m;await p.screenshot({path:SAIDA+`${nm}-${tag}.png`});}
 await p.goto(base);await p.waitForTimeout(1500);await chk('inicio');
 await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await chk('rodape');
 await p.evaluate(()=>{location.hash='#revista'});await p.waitForTimeout(1500);await chk('revista');
 await p.evaluate(()=>{location.hash='#temporei'});await chk('temporei');
 await p.evaluate(()=>{location.hash='#memorial'});await chk('memorial');
 await p.evaluate(()=>{location.hash='#mabc123x'});await chk('novo');
 await p.evaluate(()=>{location.hash='#perfil'});await chk('perfil');
 await p.evaluate(()=>{location.hash='#sobre'});await chk('sobre');
 await p.evaluate(()=>{location.hash='#mpriv999'});await p.waitForTimeout(2500);await chk('privado');
 await p.evaluate(()=>{location.hash=''});await p.fill('#q','tempo rei');await p.waitForTimeout(600);await chk('busca');
 await p.fill('#q','');await p.click('#abre');await chk('menu');
 out[nm]={cl:cl.filter(u=>!u.includes('w_')).slice(0,3),errs:[...new Set(errs)],r404:[...new Set(r404)],res};await ctx.close();}
await b.close();let falhas=0;for(const k in out){const o=out[k];const ruim=o.errs.filter(x=>!/EventSource/.test(x));if(ruim.length||o.r404.length){falhas++;console.log('ERRO '+k,ruim,o.r404);}for(const t in o.res)if(o.res[t].lado){falhas++;console.log('ROLAGEM PARA O LADO',k,t,o.res[t].lado);}}
 falhas+=await dono();console.log(falhas?'CHECK-UP FALHOU':'CHECK-UP OK');process.exit(falhas?1:0);})();

async function dono(){const C2='https://res.cloudinary.com/wzjgmszm/image/upload/f_auto,q_auto/v1/m/';
const SITE2={config:{grupos:['Revistas','Editoriais','Processos']},materias:{mabc123x:{titulo:'Projeto público',grupo:'Editoriais',resumo:'Frase.',paginas:[{s:C2+'a.jpg',w:600,h:900},{s:C2+'b.jpg',w:600,h:900}],t:1795000000000}}};
const PRIVD={mpriv999:{titulo:'Projeto privado',grupo:'Processos',privado:true,paginas:[{s:C2+'c.jpg',w:600,h:900}],t:1795000000001}};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript((PRIVD)=>{try{localStorage.setItem('cartolaEditor','1');sessionStorage.setItem('jhEditando','1');}catch(e){}window.W=[];
 const ok=v=>Promise.resolve(v);const ref=(path)=>({once:()=>ok({val:()=>path==='site_priv/materias'?PRIVD:({})}),update:v=>{W.push(['update',path,v]);return ok();},set:v=>{W.push(['set',path,v]);return ok();},remove:()=>{W.push(['remove',path]);return ok();}});
 const app={auth:()=>({onAuthStateChanged:cb=>setTimeout(()=>cb({email:'jottap1605@gmail.com'}),50),signOut:()=>ok(),currentUser:{email:'jottap1605@gmail.com'}}),database:()=>({ref:(p)=>ref(p||'')})};
 window.firebase={initializeApp:()=>app,auth:Object.assign(()=>app.auth(),{GoogleAuthProvider:function(){this.setCustomParameters=()=>{}}}),database:{ServerValue:{TIMESTAMP:0}}};},PRIVD);
await p.route('**/*',async route=>{const u=route.request().url();if(u.startsWith('http://localhost'))return route.continue();
 if(u.includes('page-flip'))return route.fulfill({body:PF,contentType:'application/javascript'});
 if(u.includes('site.json'))return route.fulfill({body:JSON.stringify(SITE2),contentType:'application/json'});
 if(u.includes('cloudinary'))return route.fulfill({body:img,contentType:'image/jpeg'});
 return route.fulfill({body:'{}',contentType:'application/json'});});
const o=SAIDA+'dono-';
await p.goto('http://localhost:8765/index.html#mpriv999');await p.waitForTimeout(2000);
const t1=await p.evaluate(()=>document.querySelector('.tela.on').id+' '+(document.querySelector('.tela.on h1')||{}).textContent);if(!/Projeto privado/.test(t1))errs.push('dono não vê o privado: '+t1);
await p.evaluate(()=>location.hash='#editar/mabc123x');await p.waitForTimeout(1200);await p.screenshot({path:o+'editar.png'});
console.log('link campos visíveis:',await p.evaluate(()=>getComputedStyle(document.querySelector('.apoiolk')).display));
await p.selectOption('#ed-vis','priv');await p.click('.f-topo button[type=submit]');await p.waitForTimeout(800);
console.log('gravações:',JSON.stringify(await p.evaluate(()=>W.map(w=>[w[0],w[1],w[2]&&w[2].privado]))));
console.log('agora em:',await p.evaluate(()=>location.hash));
await p.evaluate(()=>{W.length=0;location.hash='#nova'});await p.waitForTimeout(1000);await p.screenshot({path:o+'nova.png'});
await p.evaluate(()=>location.hash='#organizar');await p.waitForTimeout(800);
await p.click('.abas button:nth-child(4)');await p.waitForTimeout(300);await p.screenshot({path:o+'org-textos.png'});
await p.fill('#or-nome','Casa do Jotta');await p.click('form button[type=submit]');await p.waitForTimeout(800);
console.log('nome gravado:',JSON.stringify(await p.evaluate(()=>W.filter(w=>w[1]==='site').map(w=>w[2]['config/textos']))));

if(errs.length)console.log('ERRO dono',errs);await b.close();return errs.length;}
