/* Ronda 4. Presentation adapted verbatim from docs/maqueta/lienzo.html. */
(function(){
'use strict';
const root=document.createElement('section');root.id='gaLienzo';root.hidden=true;root.innerHTML='\n<div class="top">\n  <img src="img/logo-garba.png" alt="GarBa">\n  <div class="who"><b id="tName">Tu plan de retiro</b><span>Asesoría con Christian García · Distribuidor autorizado Allianz</span></div>\n  <div class="acts" id="acts"></div>\n  <button class="duda" id="limpiar" title="Empezar una asesoría nueva">Limpiar</button>\n  <button class="duda" id="respaldo">Respaldo Allianz</button>\n  <button class="duda" id="duda">¿Tienes una duda?</button>\n  <details id="lMenu"><summary aria-label="Menú del asesor">⋯</summary><div class="menu" id="lMenuItems"></div></details>\n</div>\n<main class="stage">\n  <aside class="side" id="side"></aside>\n  <section class="canvas">\n    <div class="headrow">\n      <div class="why" id="why"></div>\n      <div class="hero" id="hero"></div>\n    </div>\n    <div class="chart"><div class="legend" id="legend"></div><div class="detail" id="detail" hidden></div><svg id="svg" aria-label="Tu retiro"></svg>\n      <div class="disc">Gráfica ilustrativa, sin escala de rendimiento ni garantía de crecimiento. Las inversiones pueden apreciarse o depreciarse.</div></div>\n    <div class="steps" id="steps"></div>\n  </section>\n</main>\n';document.body.append(root);

// ===================== estado =====================
const money=v=>'$'+Math.round(v).toLocaleString('es-MX');
const mill=v=>money(v); // sin redondeo: pantalla y propuesta muestran la misma cifra (Christian, 2026-12-14)
// Los montos a 65 y 60 salen del motor; cualquier otro saldo usa el mismo factor (es proporcional).
const calcMensual=f=>f===D?.fondo65?reportState.ingreso65:f===D?.fondo60?reportState.ingreso60:f*reportState.ingreso65/reportState.fondo65;
const MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const START=new Date();
const dateAt=m=>{const d=new Date(START);d.setMonth(d.getMonth()+m);return MESES[d.getMonth()]+' '+d.getFullYear()};
const minPmt=y=>y<=14?3000:2000;

// Responses always live in the original inputs. Only navigation belongs to this layer.
const fields={nombre:'gaName',edad:'gaAge',meta:'gaWhy',porque:'gaMeaning',condicion:'gaConcern',freno:'gaBarrier',metaHoy:'gaGoal',pmt:'gaPmt',years:'years',reg:'gaTax',ing:'gaIngresoMensual',reinv:'gaReinvertISR'};
const numeric=new Set(['edad','metaHoy','pmt','years','ing']);
const nav={pdp:false,act:1,q:'hola',step:0,chip:null,dec:null,drawnOnce:false};
function original(id){return document.getElementById(id)}
function emit(id,v){const e=original(id);if(!e)return;if(id==='gaTax'&&v==='ninguno'&&![...e.options].some(o=>o.value===v)){e.add(new Option('Sin beneficio fiscal',v))}if(e.type==='checkbox')e.checked=!!v;else e.value=v??'';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));}
function optionNodes(k){if(k==='dolor')return [...document.querySelectorAll('#gaPriorityOptions [data-value]')];return [...document.querySelectorAll('.ga-preset-row[data-target="'+fields[k]+'"] [data-fill]')]}
function read(k){
 if(k==='dolor')return window.GaShell?.priorities[0]||'';
 const e=original(fields[k]);if(!e)return '';const v=e.type==='checkbox'?e.checked:e.value;return numeric.has(k)?(v===''?null:Number(v)):v;
}
function displayAnswer(k){const v=read(k);const b=optionNodes(k).find(b=>(b.dataset.fill||b.dataset.value)===v);return b?(b.querySelector('strong')?.textContent||b.textContent).trim():v;}
const S=new Proxy(nav,{get:(o,k)=>k in fields||k==='dolor'?read(k):o[k],set:(o,k,v)=>{
 if(k==='dolor'||['meta','porque','condicion','freno'].includes(k)){
 const b=optionNodes(k).find(b=>(b.querySelector('strong')?.textContent||b.textContent).trim()===v||b.dataset.fill===v||b.dataset.value===v);
 if(b)b.click();else if(k==='dolor'){original('gaPriorityOtherBtn')?.click();emit('gaPriorityOther',v)}else emit(fields[k],v);
 }else if(k in fields){emit(fields[k],v);const mirror={edad:'edad',metaHoy:'metaHoy',pmt:'pmt',reg:'regimenFiscal',ing:'ingresoMensualCliente',reinv:'reinvertISR'}[k];if(mirror)emit(mirror,v)}else o[k]=v;
 window.GaShell?.schedulePersist?.();return true;
}});
// ===================== preguntas del acto 1 (mismas opciones que hoy) =====================
const Q=[
 {k:'edad',label:'Edad',t:'Para empezar, <em>¿cuántos años tienes?</em>',num:true,unit:'años',ph:'36'},
 {k:'dolor',label:'Te preocupa',t:'¿Qué te gustaría <em>resolver</em>?',opts:[['Mi AFORE podría no alcanzar','Quiero una fuente adicional de ingreso.'],['No tengo una ruta formal de retiro','Trabajo por mi cuenta o he cotizado irregular.'],['No quiero trabajar por obligación','Que trabajar sea una elección.'],['Proteger a mi familia','Contemplar a quienes dependen de mí.']]},
 {k:'meta',label:'Quieres',t:'¿Qué te gustaría <em>conseguir</em>?',opts:[['Tener ingresos adicionales'],['Mantener mi nivel de vida'],['Trabajar por elección'],['Proteger a mi familia']]},
 {k:'porque',label:'Por qué ahora',t:'¿Por qué es importante <em>empezar ahora</em>?',opts:[['No depender de mis hijos'],['Aprovechar el tiempo'],['Hoy tengo capacidad'],['Dejar de improvisar']]},
 {k:'condicion',label:'No puede faltar',t:'¿Qué tiene que respetar tu plan para que <em>sí te funcione</em>?',opts:[['Flexibilidad y acceso'],['Seguridad y respaldo'],['Beneficio fiscal'],['Rendimiento y riesgo']]},
 {k:'freno',label:'Te había frenado',t:'¿Qué te había <em>frenado</em> hasta hoy?',opts:[['Temor a comprometerme'],['Prioricé otros gastos'],['No encontraba una propuesta adecuada'],['Estuve a punto de contratar uno']]},
 {k:'metaHoy',label:'Te gustaría recibir',t:'¿Cuánto te gustaría <em>recibir al mes</em> en tu retiro?',num:true,unit:'al mes, en pesos de hoy',ph:'',money:true},
 {k:'pmt',label:'Puedes apartar',t:'¿Cuánto puedes <em>apartar cada mes</em> sin apretarte?',num:true,unit:'al mes',ph:'',money:true,fine:'Sin forzar tu presupuesto: primero un escenario que sí puedas sostener.'},
 {k:'ing',label:'Ganas al mes',t:'¿Cuánto <em>ganas al mes</em> antes de impuestos, aproximadamente?',num:true,unit:'al mes',ph:'',money:true,optional:true,fine:'Con esto calculamos cuánto te devuelven de impuestos si eliges el Art. 151. Un aproximado basta.'},
];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtAns=(q,v)=>v==null||v===''?'':q.k==='edad'?v+' años':q.money?money(v):esc(v);

// Read the existing calculation engine, never a second simulation.
let D=null,busy=false;
const PLAZOS=[10,15,20,25]; // accesos rápidos; con «Otro» se captura cualquier año entre 10 y 25
function yearOptions(){const y=Number(S.years);return [...new Set([...PLAZOS,...(y>=10&&y<=25?[y]:[])])].sort((a,b)=>a-b)} // el motor deja de sumar aportaciones a los 65
const yearsLabel=y=>y+' años'+(S.edad&&S.edad+y>65&&!(S.reg==='151'&&S.sigue)?' · aportas hasta los 65':'');
// Casilla (Christian, 2026-12-14): Art. 151, cliente que seguirá productivo después de los 65 → aporta el plazo completo.
const sigue=()=>S.reg==='151'&&!!S.sigue&&S.edad+Number(S.years)>65;
function recalc(){
 if(busy)return;busy=true;
 try{
 if(S.edad&&S.pmt){
  if((S.reg!=='151'||!(S.ing>0))&&S.reinv)S.reinv=false;
  emit('edad',S.edad);const y=Number(S.years);if(!(Number.isInteger(y)&&y>=10&&y<=25))emit('years',25);
  emit('pmt',S.pmt);if(S.metaHoy)emit('metaHoy',S.metaHoy);
  window.calcAccum();window.updateSuggestion?.();
  D={...reportState,dev1:reportState.devolucionFiscalPrimerAnoVista,impacto65:reportState.impactoISR65,sug:reportState.pmtSugerido,infl:reportState.infl};
 }else D=null;
 }finally{busy=false}render();
}
// ===================== render =====================
const $=id=>root.querySelector('#'+id);
function render(){renderTop();renderSide();renderCanvas();document.dispatchEvent(new Event('ga:lienzo-state'))}

// Asesoría nueva: la actual queda en «Sesiones guardadas» (las últimas 7); solo se borra lo que se restaura al abrir.
function limpiar(){
  if(!confirm('¿Limpiar y empezar una asesoría nueva?\n\nLa actual queda en «¿Retomas una sesión guardada?».'))return;
  window.gaLimpiando=true;
  try{localStorage.removeItem('gaAdvisorSession');sessionStorage.clear()}catch(e){}
  location.replace(location.pathname);
}
function renderTop(){
  $('tName').textContent=S.nombre?'El plan de retiro de '+S.nombre:'Tu plan de retiro';
  const A=[['Tu porqué'],['Tu número'],['Tu decisión']];
  $('acts').innerHTML=A.map((a,i)=>'<button class="act'+(S.act===i+1?' on':S.act>i+1?' done':'')+'" data-a="'+(i+1)+'"><i>'+(S.act>i+1?'✓':i+1)+'</i>'+a[0]+'</button>').join('');
  $('acts').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>goAct(+b.dataset.a));
  $('limpiar').onclick=limpiar;
  $('respaldo').onclick=mostrarAllianz;
}
function goAct(a){
  if(a>1&&!(S.edad&&S.pmt)){ // atajo: sin datos todavía, se piden ahí mismo
    S.pendingAct=a;S.act=1;S.q=!S.edad?0:7;render();return}
  S.act=a;S.step=0;S.chip=null;if(a>1&&!original('resultsView').classList.contains('active'))window.GaShell.openProposal();render();
}

// ---------- columna izquierda ----------
function hist(){
  const items=Q.filter(q=>S[q.k]!=null&&S[q.k]!=='');
  if(!items.length)return'';
  return '<div class="hist">'+items.map(q=>'<button data-edit="'+Q.indexOf(q)+'"><span>'+q.label+'</span><b>'+fmtAns(q,displayAnswer(q.k)??S[q.k])+'</b></button>').join('')+'</div>';
}
function renderSide(){
  const sd=$('side');let h='';
  if(S.act===1){
    if(S.q==='hola'){
      h='<div class="kicker">Bienvenida</div><h2>Hoy vamos a <em>dibujar tu retiro</em>, juntos.</h2>'+
        '<div class="path3"><div><i>1</i>Entendemos qué quieres resolver</div><div><i>2</i>Vemos tu número</div><div><i>3</i>Decides el siguiente paso</div></div>'+
        '<p class="lead">Primero quiero conocerte y entender qué necesitas. Después revisaremos quién respalda tu plan y construiremos tu estrategia.</p>'+
        (original('gaImportSession')?'<button class="link" id="resumeLink">¿Retomas una sesión guardada?</button>':'')+'<div class="grow"></div><button class="go" id="start">Empecemos →</button>';
    }else if(S.q==='resumen'){
      h='<div class="kicker">'+(S.pdp?'Punto de partida':'Esto es lo que entendí')+'</div><h2>'+(S.pdp?(S.nombre?esc(S.nombre)+', esto ':'Esto ')+'es lo que <em>ya me contaste</em>.':'Esto es lo que <em>entendí de ti</em>.')+'</h2>'+
        '<p class="lead" style="margin-bottom:14px">'+(S.pdp?'Con eso ya dibujamos tu retiro. ¿Sigue siendo así?':'¿Te representa?')+'</p>'+hist()+
        '<div class="grow"></div><div class="foot"><button class="go" id="toNum">Sí, así es · ver mi número →</button><button class="link" id="fix">Quiero ajustar algo</button></div>';
    }else{
      const q=Q[S.q],n=Q.length;
      h='<div class="kicker">Tu porqué · '+(S.q+1)+' de '+n+'</div>'+hist()+'<h2>'+q.t+'</h2>';
      if(q.opts)h+='<div class="opts">'+q.opts.map(o=>'<button class="opt'+(S[q.k]===o[0]?' on':'')+'" data-o="'+o[0]+'">'+o[0]+(o[1]?'<small>'+o[1]+'</small>':'')+'</button>').join('')+'</div>';
      if(q.opts)h+='<button class="link" id="other">'+(q.k==='dolor'?'Otro':'Otra respuesta')+'</button><div id="otherField" hidden><input id="otherText" type="text" aria-label="Otra respuesta"><button class="go" id="otherOk">Listo →</button></div>'+(q.k==='dolor'?'<label class="fine">¿Por qué te preocupa esto? (opcional)<input id="priorityWhy" type="text" value="'+esc(original('gaPriorityWhy').value)+'"></label>':'');
      if(q.num)h+='<label class="big">'+(q.money?'$':'')+'<input id="qn" type="number" inputmode="numeric" placeholder="'+q.ph+'" value="'+(S[q.k]??'')+'"><span>'+q.unit+'</span></label>'+(q.fine?'<p class="fine">'+q.fine+'</p>':'')+'<button class="go" id="qok">Listo →</button>';
      if(q.optional)h+='<button class="link" id="qskip">Prefiero no decirlo →</button>';
      h+='<div class="grow"></div><button class="link" id="skip">Ir directo a tu número →</button>';
    }
  }else if(S.act===2){h=numSide()}
  else h=decSide();
  restoreNodes();sd.innerHTML=h;sd.classList.toggle('dk',S.act===2);wireSide();mountOriginals();
}
function wireSide(){
  const sd=$('side');
  sd.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{S.act=1;S.q=+b.dataset.edit;render()});
  if($('other'))$('other').onclick=()=>{$('otherField').hidden=false;$('otherText').focus()};
  if($('otherOk'))$('otherOk').onclick=()=>{if(!$('otherText').value.trim())return;S[Q[S.q].k]=$('otherText').value.trim();nextQ()};
  if($('priorityWhy'))$('priorityWhy').oninput=e=>emit('gaPriorityWhy',e.target.value);
  if($('resumeLink'))$('resumeLink').onclick=()=>{original('gaImportSession')?.click()};
  if($('start'))$('start').onclick=()=>{S.q=-1;nextQ()}; // salta lo ya contestado (Punto de Partida o sesión retomada)
  if($('toNum'))$('toNum').onclick=()=>{window.GaShell.setConfirmed(true);window.GaShell.diagnosisChecks.ready='No';document.querySelector('[data-diagnosis-check="ready"][data-value="No"]')?.click();window.GaShell.openProposal();goAct(2)};
  if($('fix'))$('fix').onclick=()=>{S.q=0;render()};
  if($('qskip'))$('qskip').onclick=()=>{S['skip_'+Q[S.q].k]=true;nextQ()};
  if($('skip'))$('skip').onclick=()=>goAct(2);
  sd.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const q=Q[S.q];S[q.k]=b.dataset.o;render();setTimeout(nextQ,280)});
  const qn=$('qn');if(qn){qn.focus();const ok=()=>{const v=+qn.value;if(!v)return;const q=Q[S.q];if(q.k==='edad'&&(v<18||v>=65)){qn.setCustomValidity('Captura una edad entre 18 y 64 años.');qn.reportValidity();return}S[q.k]=v;nextQ(true)};
    $('qok').onclick=ok;qn.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok()}}
  // acto 2
  sd.querySelectorAll('[data-chip]').forEach(b=>b.onclick=()=>{const i=+b.dataset.chip;S.chip=S.chip===i?null:i;render()});
  const bind=(id,k,num)=>{const e=$(id);if(!e)return;e.onkeydown=ev=>ev.stopPropagation();e.onchange=()=>{S[k]=num?(k==='ing'&&!(+e.value>0)?'':+e.value):e.value;recalc()}};
  bind('cPmt','pmt',1);
  const plazo=(v,custom)=>{original('years').dataset.custom=custom?'1':'';S.years=v;recalc()};
  if($('cYrs')){$('cYrs').onkeydown=e=>e.stopPropagation();$('cYrs').onchange=e=>{if(e.target.value==='otro'){S.otro=true;adjOpen=true;render();$('cYrsOtro').select()}else{S.otro=false;plazo(+e.target.value,false)}}}
  if($('cYrsOtro')){const o=$('cYrsOtro');o.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')o.blur()};o.onchange=()=>{const v=Math.round(+o.value);if(!(v>=10&&v<=25)){o.setCustomValidity('El plan va de 10 a 25 años.');o.reportValidity();return}plazo(v,true)};o.oninput=()=>o.setCustomValidity('')}bind('cReg','reg');bind('iIng','ing',1);bind('cIng','ing',1);bind('cMeta','metaHoy',1);
  if($('cReinv'))$('cReinv').onchange=e=>{S.reinv=e.target.checked;recalc()};
  if($('cSigue'))$('cSigue').onchange=e=>{S.sigue=e.target.checked;render()};
  if($('verMeta'))$('verMeta').onclick=mostrarMeta;
  if($('toDec'))$('toDec').onclick=()=>goAct(3);
  if($('adj')){const sm=$('adj').querySelector('summary');sm.onclick=()=>{adjOpen=!$('adj').open;if(adjOpen&&$('isr')){isrOpen=false;$('isr').open=false}}}
  if($('verFiscal'))$('verFiscal').onclick=()=>abrirRecurso(8,S.reg);
  if($('verApertura'))$('verApertura').onclick=()=>abrirRecurso(10);
  if($('isr')){const sm=$('isr').querySelector('summary');sm.onclick=()=>{isrOpen=!$('isr').open;if(isrOpen&&$('adj')){adjOpen=false;$('adj').open=false}}}
  bind('cBruto','ing',1);
  // acto 3
  sd.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{if(b.dataset.dec==='ajustar'){
    document.querySelector('[data-postcalc="decision"][data-value="adjust"]')?.click();
    S.dec=null;adjOpen=true;isrOpen=false;
    goAct(2);
    goStep(stepsFor().findIndex(s=>s.end)+1);
    $('cPmt')?.focus();
    return;
  }
  S.dec=S.dec===b.dataset.dec?null:b.dataset.dec;if(S.dec)document.querySelector('[data-postcalc="decision"][data-value="'+({hoy:'today',agendar:'schedule',pensar:'think'}[S.dec])+'"]')?.click();render()});
}
function nextQ(){
  if(S.pendingAct){if(!S.edad||!S.pmt){S.q=!S.edad?0:7;recalc();return}const a=S.pendingAct;S.pendingAct=null;recalc();goAct(a);return}
  const i=typeof S.q==='number'?S.q:0;
  const nx=Q.findIndex((q,j)=>j>i&&(S[q.k]==null||S[q.k]==='')&&!(q.optional&&S['skip_'+q.k]));
  S.q=nx<0?'resumen':nx;recalc();
}

// ---------- acto 2: tu número ----------
const CHIPS=[
 ['Ⅱ','Pausar','Después de tus primeras 18 aportaciones puedes dejar de aportar y tu póliza sigue vigente, pero pierdes el Bono de Fidelidad. Para conservarlo, puedes tomar un periodo de descanso de hasta 12 meses, una sola vez.','CG 3.7 y 3.8'],
 ['+','Aportar más','Puedes hacer aportaciones adicionales en cualquier momento, desde la aportación mínima. Primero cubren las aportaciones iniciales que falten.','CG 3.5'],
 ['⇅','Ajustar tu aportación','Después de tus primeras 18 aportaciones puedes subir o bajar el monto de las aportaciones pendientes, respetando el mínimo. Si la bajas, el bono se ajusta; si la subes, el bono no cambia.','CG 3.3 y 3.6'],
 ['↓','Retirar una parte','Después de tus primeras 18 aportaciones puedes retirar una parte del fondo disponible; las primeras 18 aportaciones no se retiran. Antes de terminar tu plazo el retiro tiene un cargo de 1 % y paga los impuestos que correspondan.','CG 3.10 y 3.14.1'],
 ['⌂','Pedir prestado','Allianz puede otorgarte un préstamo con tu fondo como garantía, hasta 50 % del fondo disponible para retiro, a la tasa que Allianz establezca y sujeto a sus políticas.','CG 3.16']];
const bonoInfo=()=>window.GaBono&&D?window.GaBono.calc({pmt:S.pmt,years:S.years,edad:S.edad,rAcc:reportState.rAcc,infl:reportState.infl,hasta:sigue()?S.edad+Number(S.years):65}):null;
// Momentos del plan (Christian, 2026-12-14): Art. 93 → 60, 65 y fin del plan; Art. 151 → fin del plan y 65. Aportaciones solo hasta los 65.
function hitos(){
  const fin=S.edad+Number(S.years),stop=sigue()?fin:Math.min(fin,65),i=(parseFloat(original('rate')?.value)||0)/100/12;
  const ages=[...new Set([S.reg!=='151'&&S.edad<60?60:65,65,fin])].sort((a,b)=>a-b);
  return ages.map(a=>({a,fin:a===fin,year:START.getFullYear()+a-S.edad,
    v:a===65?D.fondo65:a===60?D.fondo60:a===fin&&sigue()?D.fondoFin:fin<65?D.fondoPlan:D.fondo65*Math.pow(1+i,12*(fin-65)), // tras los 65 crece sin aportaciones, como calcAccum
    estado:a<stop?'Sigues aportando':a===stop?'Dejas de aportar':'Solo rendimientos'}));
}
function stepsFor(){
  if(!D)return[];
  const B=bonoInfo();
  const TOTAL=(65-S.edad)*12,END=Math.min(S.years*12,TOTAL),M60=(60-S.edad)*12;
  const fin=S.edad+Number(S.years),stop=sigue()?fin:Math.min(fin,65),infl=parseFloat(original('inflation')?.value??reportState.infl)||0;
  const s=[
   {k:'Tu plan',sm:'Cuánto juntas',range:[0,TOTAL],hitos:true,t:'Tu plan termina a los <em>'+fin+' años</em>, en '+(START.getFullYear()+Number(S.years))+'.',
    p:'Aportas '+(stop-S.edad)+' años, hasta los '+stop+'. Empiezas con <b>'+money(S.pmt)+'</b> al mes'+(infl?' y sube '+infl+' % cada año por inflación':'')+'.'+(fin<65?' Después ya no pones más: tu dinero solo genera rendimientos.':fin>65&&!sigue()?' De los 65 a los '+fin+' tu dinero solo genera rendimientos.':''),fine:'Estimación con un rendimiento de referencia, no garantizado. No incluye el Bono de Fidelidad.'},
   {k:'Empiezas',sm:dateAt(0)+' · '+S.edad+' años',range:[0,6],t:'Hoy empiezas con <em>'+money(S.pmt)+'</em> al mes.',p:'Elige una aportación que puedas mantener en el tiempo.'},
   {k:'Tu base',sm:'Mes 1 al 18',range:[0,18],t:'Tus primeras <em>18 aportaciones</em> construyen la base de tu plan.',p:'En '+dateAt(18)+' ya se abren tus opciones.'},
   {k:'Tú decides',sm:'Desde el mes 19',range:[18,END],chips:true,t:'A partir de tu aportación 19, <em>tú decides</em>.',p:'Tu vida puede cambiar y tu plan tiene opciones para adaptarse.'},
  ];
  s.push({k:'Volatilidad y disciplina',sm:'Toda la inversión',range:[0,TOTAL],wave:true,t:'La volatilidad es parte del camino. <em>La disciplina es parte de la estrategia.</em>',p:'Cuando baja el precio de una participación, tu misma aportación puede comprar más participaciones. Las inversiones pueden perder valor; no hay rendimiento garantizado.'});
  if(S.reg==='151'&&!(S.ing>0)){
    s.push({k:'Beneficio fiscal',sm:'Opcional',range:[0,END],pendingTax:true,ing:true,
      t:'¿Quieres estimar tu <em>beneficio fiscal</em>?',
      p:'Puedes continuar sin compartir tu sueldo. La proyección actual excluye cualquier devolución.',
      fine:'Para ver una estimación, captura tu ingreso mensual bruto.'});
  }else if(S.reg==='151')s.push({k:'Te devuelven',sm:'Cada año, al declarar',range:[0,END],refund:true,t:'Tu ahorro puede ayudarte a <em class="g">recuperar impuestos</em>.',
    p:S.reinv?'Unos <b>'+money(D.dev1)+'</b> el primer año. Como los vuelves a meter al plan, <b>'+mill(D.impacto65)+'</b> de lo que juntas a los 65 vienen de ahí.':'Unos <b>'+money(D.dev1)+'</b> el primer año, para ti. Si los metes al plan, tu retiro crece todavía más.',
    ing:true,fine:'Deducción sujeta a límites y requisitos fiscales; depende de tu situación como contribuyente.'});
  else if(S.reg==='93')s.push({k:'Desde los 60',sm:dateAt(M60)+' · 60 años',range:[M60-4,M60+4],at60:true,t:'Desde los 60 ya puedes <em>empezar a recibir</em>.',
    p:'Unos <b>'+money(calcMensual(D.fondo60))+'</b> al mes. Puede salir libre de impuestos si llevas 5 años en el plan.',fine:'El beneficio depende de la modalidad, los requisitos aplicables y la legislación vigente.'});
  s.push({k:'Tu retiro',sm:dateAt(TOTAL)+' · 65 años',range:[END,TOTAL],end:true,t:'A los 65 podrías recibir <em>'+money(calcMensual(D.fondo65))+'</em> al mes.',
    p:sigue()?'A los 65 llevas <b>'+mill(D.fondo65)+'</b>. Como sigues aportando hasta los '+fin+', juntarías <b>'+mill(D.fondoFin)+'</b>: unos <b>'+money(calcMensual(D.fondoFin))+'</b> al mes desde entonces.'+(B?' Si cumples las condiciones del bono, a eso se suma <b>+'+money(calcMensual(B.a65))+'</b> al mes.':''):(S.edad+S.years<65?'Dejas de aportar a los '+(S.edad+S.years)+' y tu dinero sigue creciendo hasta los 65: juntas <b>':'Aportas hasta los 65 y juntas <b>')+mill(D.fondo65)+'</b>.'+(B?' Si cumples las condiciones del bono, a eso se suma <b>+'+money(calcMensual(D.fondo65)*B.a65/D.fondo65)+'</b> al mes.':''),fine:(sigue()?'La deducción después de los 65 depende de tu situación fiscal. ':'')+'El monto proyectado no está garantizado. El dinero de '+(START.getFullYear()+65-S.edad)+' no vale lo mismo que el de hoy.'});
  if(B)s.push({k:'Tu bono',sm:Math.round(B.pct*100)+'% del primer año',range:[0,B.creditMonth],bono:true,t:'Tu constancia puede ser reconocida con el <em>Bono de Fidelidad</em>.',
    p:'Se forma con el '+Math.round(B.pct*100)+'% de lo que aportas el primer año ('+money(B.annual)+'): <b>'+money(B.inicial)+'</b>. Crece aparte y, al terminar tu plazo en '+dateAt(B.creditMonth)+', llegarían a tu fondo unos <b>'+money(B.acreditado)+'</b>. Para conservarlo: cumple tus aportaciones y evita retiros fuertes; si necesitas pausar, el periodo de descanso de hasta 12 meses lo respeta.',
    fine:'Sujeto a las condiciones del plan: esquema de aportaciones cumplido y saldo promedio de al menos 50% de lo comprometido. Estimación, no garantizada.'});
  return s;
}
let adjOpen=false,isrOpen=false;
// ISR aproximado con la tarifa anual del motor sobre 12 meses de sueldo bruto; la devolución usa la misma fórmula que calcAccum.
function isrInfo(){
  const m=Number(S.ing);if(!(m>0))return null;
  const base=m*12,t=window.tramoISR(base),anual=t.cuota+(base-t.li)*t.tasa;
  return {anual,mensual:anual/12,dev:Math.min((Number(S.pmt)||0)*12,window.topeDeducible151(base))*t.tasa};
}
function isrBox(){
  const r=isrInfo();
  return '<details class="adj isr" id="isr"'+(isrOpen?' open':'')+'><summary><span><b>¿Cuánto ISR te quitan?</b><small>'+(r?'Aprox. '+money(r.mensual)+' al mes':'Calcúlalo con tu sueldo bruto')+'</small></span><i aria-hidden="true"></i></summary><div class="ctls">'+
    '<label class="ctl full">Sueldo bruto al mes<input id="cBruto" type="number" step="1000" placeholder="Ej. 45000" value="'+(S.ing||'')+'"></label>'+
    (r?'<div class="isr-res"><span>ISR que te retienen (aprox.)</span><b>'+money(r.mensual)+' al mes</b><small>'+money(r.anual)+' al año</small></div>'+
      '<div class="isr-res dev"><span>Devolución con Art. 151 (aprox.)</span><b>'+money(r.dev)+' al año</b><small>Aportando '+money(S.pmt)+' al mes, primer año</small></div>':'')+
    '<p class="fine full">Estimación para sueldo asalariado: no considera aguinaldo, ingresos exentos, subsidio al empleo ni IMSS. El dato exacto está en tu recibo de nómina.</p></div></details>';
}
function mostrarMeta(){
  const edad=sigue()?S.edad+Number(S.years):65;
  const tasa=Number(original('inflation').value);
  const futuro=calcMensual(sigue()?D.fondoFin:D.fondo65);
  const hoy=futuro/Math.pow(1+tasa/100,edad-S.edad);
  const meta=Number(S.metaHoy);
  const dialog=document.createElement('dialog');
  dialog.className='gaMetaHoy';
  dialog.setAttribute('aria-labelledby','gaMetaTitle');
  const fila=(nombre,v)=>'<div><span>'+nombre+'</span><b>'+money(v)+'</b></div>';
  dialog.innerHTML='<form method="dialog"><small>RETIRO A LOS '+edad+' AÑOS · PESOS DE HOY</small>'+
    '<h2 id="gaMetaTitle">¿Cuánto de tu retiro estás construyendo?</h2>'+
    '<p>Ingreso mensual estimado al comenzar tu retiro</p>'+
    (meta>0?fila('Tu objetivo mensual',meta):'')+
    fila('Ingreso estimado del plan',hoy)+
    (meta>0?(meta>hoy?fila('Por complementar con otras fuentes',meta-hoy):
      '<p>El escenario cubre tu meta inicial estimada.</p>'):
      '<p>Puedes agregar tu meta en Ajustar escenario.</p>')+
    '<p>Los '+money(futuro)+' al mes proyectados equivalen a '+money(hoy)+' de hoy, con una inflación anual supuesta de '+tasa+'% durante '+(edad-S.edad)+' años.</p>'+
    '<p>Estimación sin garantía. No incluye bono, AFORE, pensión ni otros ingresos.</p>'+
    '<button>Volver a tu retiro</button></form>';
  dialog.onclose=()=>dialog.remove();
  dialog.onkeydown=e=>e.stopPropagation();
  root.append(dialog);dialog.showModal();
}
function numSide(){
  const St=stepsFor(),cur=S.step?St[S.step-1]:null;let h;
  if(!cur)h='<div class="kicker">Tu número</div><h2>Así se construye <em>tu retiro</em>, paso a paso.</h2><p class="lead">Toca el primer paso abajo o usa las flechas.</p>';
  else{let p=cur.p;
    if(cur.chips&&S.chip!=null){p='Tu vida puede cambiar y tu plan tiene opciones para adaptarse. El detalle de cada una está en el lienzo.'}
    h='<div class="kicker">Paso '+S.step+' de '+St.length+'</div><h2>'+cur.t+'</h2><p class="lead">'+p+'</p>'+
      (cur.chips?'<div class="chips">'+CHIPS.map((c,i)=>'<button class="chip'+(S.chip===i?' on':'')+'" data-chip="'+i+'">'+c[0]+' '+c[1]+'</button>').join('')+'</div>':'')+
      (cur.ing?'<label class="ingl">Con un ingreso de $<input id="iIng" type="number" step="1000" value="'+(S.ing||'')+'"> al mes</label>':'')+
      (cur.ing||cur.at60?'<button type="button" class="chip" id="verFiscal">Ver artículo '+S.reg+'</button>':'')+
      (cur.end?'<button type="button" class="chip" id="verMeta">¿Cuánto de tu retiro estás construyendo?</button>':'')+
      (cur.fine?'<p class="fine">'+cur.fine+'</p>':'');}
  const bad=S.pmt<minPmt(S.years);
  const regTxt={'151':'Art. 151','93':'Art. 93','ninguno':'Sin beneficio fiscal'}[S.reg]||'Falta elegir régimen';
  h+='<div class="grow"></div><details class="adj" id="adj"'+((adjOpen||bad||!S.reg)?' open':'')+'><summary><span><b>Ajustar escenario</b><small>'+money(S.pmt)+'/mes · '+yearsLabel(S.years)+' · '+regTxt+'</small></span><i aria-hidden="true"></i></summary><div class="ctls">'+
    '<label class="ctl'+(bad?' bad':'')+'">Aportas al mes<input id="cPmt" type="number" step="500" value="'+S.pmt+'"><span class="w">Mínimo '+money(minPmt(S.years))+' con '+(S.years<=14?'10 a 14':'15 a 25')+' años</span></label>'+
    '<label class="ctl">Durante<select id="cYrs">'+yearOptions().map(y=>'<option value="'+y+'"'+(y==S.years&&!S.otro?' selected':'')+'>'+yearsLabel(y)+'</option>').join('')+'<option value="otro"'+(S.otro?' selected':'')+'>Otro…</option></select></label>'+
    (S.otro?'<label class="ctl">¿Cuántos años? (10 a 25)<input id="cYrsOtro" type="number" min="10" max="25" step="1" placeholder="Ej. 12" value="'+S.years+'"></label>':'')+
    '<label class="ctl">Régimen<select id="cReg"><option value=""'+(!S.reg?' selected':'')+'>Selecciona tu régimen</option><option value="151"'+(S.reg==='151'?' selected':'')+'>Art. 151</option><option value="93"'+(S.reg==='93'?' selected':'')+'>Art. 93</option><option value="ninguno"'+(S.reg==='ninguno'?' selected':'')+'>Sin beneficio fiscal</option></select></label>'+
    '<label class="ctl">Meta al mes (hoy)<input id="cMeta" type="number" step="1000" value="'+(S.metaHoy||'')+'"></label>'+
    (S.reg==='151'&&S.edad+Number(S.years)>65?'<label class="chk"><input id="cSigue" type="checkbox"'+(S.sigue?' checked':'')+'>Sigue aportando después de los 65</label>':'')+
    (S.reg==='151'?'<label class="ctl">Sueldo bruto al mes<input id="cIng" type="number" step="1000" placeholder="Ej. 45000" value="'+(S.ing||'')+'"></label>':'')+
    (S.reg==='151'&&S.ing>0?'<label class="chk"><input id="cReinv" type="checkbox"'+(S.reinv?' checked':'')+'>Reinvertir la devolución</label>':'')+
    '</div></details>'+isrBox()+'<div class="foot"><button class="go" id="toDec">Siguiente: tu decisión →</button></div>';
  return h;
}

// ---------- acto 3: tu decisión ----------
function decSide(){
 const O=[['hoy','Iniciar hoy','Abrimos tu plan juntos, ahora.'],['agendar','Agendar la apertura','Elegimos el día para abrirlo.'],['ajustar','Quiero ajustar mi propuesta','Revisamos el monto o el plazo.'],['pensar','Necesito pensarlo','Acordamos cuándo te busco.']];
 return '<div class="kicker">Tu decisión</div><h2>¿Cómo quieres <em>seguir</em>?</h2>'+(S.meta?'<p class="lead">Querías: '+esc(displayAnswer('meta'))+'.</p>':'')+(S.condicion?'<p class="fine">Para ti es importante: '+esc(displayAnswer('condicion'))+'. ¿La propuesta lo respeta?</p>':'')+'<p class="lead">Con '+money(S.pmt)+' al mes, a los '+(sigue()?S.edad+Number(S.years):65)+' podrías recibir '+(D?money(calcMensual(sigue()?D.fondoFin:D.fondo65)):'—')+' al mes.</p><button class="link" id="verApertura">¿Cómo se abre?</button><div class="dec">'+O.filter(o=>!S.dec||S.dec===o[0]).map(o=>'<button class="opt'+(S.dec===o[0]?' on':'')+'" data-dec="'+o[0]+'">'+o[1]+'<small>'+o[2]+'</small></button>').join('')+'</div><div id="decisionFields"></div>'+(S.dec?'<button class="link" data-dec="'+S.dec+'">← Ver las otras opciones</button>':'');
}

// ---------- dudas (biblioteca) ----------
// Dudas opcionales. Abrirlas no reconstruye el formulario ni cambia el paso.
function mostrarAllianz(){
 let panel=$('respaldoPanel');
 if(!panel){
  panel=document.createElement('dialog');
  panel.id='respaldoPanel';
  panel.className='azMarca';
  panel.setAttribute('aria-labelledby','azTitulo');
  panel.innerHTML=`
  <div class="azGrid">
    <figure><img src="img/arena-munich.jpg" alt="Vista aérea del Allianz Arena en Múnich"><figcaption>Allianz Arena <span>Múnich, Alemania</span></figcaption></figure>
    <section>
      <img class="azLogo" src="img/logo-allianz.png" alt="Distribuidor autorizado Allianz">
      <h2 id="azTitulo">¿Quién respalda tu plan?</h2>
      <p>Tu contrato es con <b>Allianz México</b>. El grupo está presente en nuestro país desde 1987.</p>
      <div class="azCifras"><div><strong>97 millones</strong>de clientes en el mundo</div><div><strong>Casi 70</strong>países con presencia del grupo</div></div>
      <div class="azNota"><strong>A+</strong><div><b>¿Qué significa para ti?</b><p>AM Best es una agencia independiente que evalúa a las aseguradoras. Considera que Allianz México tiene una capacidad superior para cumplir sus compromisos con los asegurados.</p></div></div>
      <div class="azDeporte"><svg viewBox="0 0 40 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 3h9l8 15M34 3h-9l-8 15M6 3l9 16M34 3l-9 16"/><circle cx="20" cy="29" r="12"/><path d="m20 22 2 5 5 .3-4 3.4 1.3 5-4.3-2.8-4.3 2.8 1.3-5-4-3.4 5-.3Z" fill="currentColor" stroke="none"/></svg><div><b>Allianz en el deporte mundial</b><p>Es la aseguradora oficial de los Juegos Olímpicos y Paralímpicos, con una alianza que se extiende hasta 2032.</p></div></div>
      <footer><details><summary>Fuentes y fechas</summary><div>
        <a href="https://www.allianz.com.mx/quienes-somos/allianz-en-mexico.html">Allianz en México</a> · <a href="https://www.allianz.com/en/about-us/company/products-services.html">Cifras aproximadas del grupo, cierre de 2025</a> · <a href="https://news.ambest.com/PR/PressContent.aspx?altsrc=2&amp;refnum=37166">AM Best, 27 de marzo de 2026</a> (la calificación puede cambiar) · <a href="https://www.ambest.com/ratings/guide.pdf">Escala de calificaciones</a> · <a href="https://www.allianz.com/en/mediacenter/news/media-releases/250312-allianz-extends-worldwide-olympic-and-paralympic-partnership.html">Acuerdo olímpico y paralímpico</a> · <a href="https://commons.wikimedia.org/wiki/File:Allianz_Arena,_aerial_view.jpg">Fotografía de zoesch</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>, encuadre adaptado.
      </div></details><button id="closeRespaldo" type="button" autofocus>Volver a la asesoría</button></footer>
    </section>
  </div>`;
  panel.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
  panel.onkeydown=e=>e.stopPropagation();
  root.append(panel);
  $('closeRespaldo').onclick=()=>panel.close();
 }
 panel.querySelector('details').open=false;
 panel.showModal();
 panel.scrollTop=0;
}

const DUDAS=[
 {tema:'Retiros',q:'¿Qué pasa si necesito mi dinero antes?',
 a:'Desde el mes 19 podrías retirar parte del saldo disponible si tu plan lo permite. Cancelar antes del plazo puede costarte más. Revisemos cuánto recibirías después de cargos e impuestos.',
 datos:[['Retiro parcial','Solo la parte disponible'],['Cancelación','Pide el cálculo antes de decidir']],extra:'Ver las etapas',slide:8},
 {tema:'Aportaciones',q:'¿Qué pasa si ya no puedo seguir aportando?',
 a:'Si no completas las primeras 18 mensualidades, tu plan puede cancelarse. Después, si cumples los requisitos, puedes solicitar una pausa de hasta 12 meses seguidos sin perder el bono.',
 datos:[['Primeros 18 meses','Revisa las aportaciones pendientes'],['Después','Solicita la pausa antes de dejar de pagar']],extra:'Ver opciones del plan',slide:8},
 {tema:'Inversión',q:'¿Qué pasa si el mercado baja?',
 a:'Tu inversión puede valer menos. Si vendes en ese momento, recibes el valor de entonces, incluso al terminar el plan. El mercado puede recuperarse, pero nadie puede asegurarlo.',
 datos:[['Precio de $100','$1,000 compran 10 unidades'],['Precio de $80','$1,000 compran 12.5 unidades']],nota:'Ejemplo ilustrativo sin cargos. Las 10 unidades anteriores ahora valen $800.',extra:'Ver dónde se invierte',slide:11},
 {tema:'Costos',q:'¿Qué costos y comisiones tiene mi plan?',
 a:'Hay cargos por administrar el plan y manejar tu inversión. Desde el mes 19 también hay un cargo fijo. Estos cobros y los cambios del mercado pueden hacer que tu saldo sea menor a lo aportado.',
 datos:[['Mientras ahorras','Administración y gestión'],['Si retiras antes','Puede haber cargos adicionales']],extra:'Ver cargos y frecuencia',slide:13},
 {tema:'Respaldo',q:'¿Qué tan protegido está mi dinero?',
 a:'Tu contrato es con Allianz México. La Comisión Nacional de Seguros y Fianzas supervisa a las aseguradoras en México. En tu póliza puedes consultar qué compromisos asume Allianz contigo.',
 datos:[['Tu aseguradora','Allianz México'],['Presencia en México','Desde 1987']],extra:'Ver respaldo Allianz',slide:5},
 {tema:'Beneficiarios',q:'¿Qué pasa con mi dinero si fallezco?',
 a:'Tus beneficiarios reciben el saldo sin el bono de fidelidad, menos las retenciones que correspondan. La póliza indica si hay un pago adicional y en qué casos aplica.',
 datos:[['¿Quién recibe?','Las personas que designaste'],['¿Cómo se reparte?','Según los porcentajes que elegiste']],nota:'Ejemplo de reparto entre dos personas',reparto:true},
 {tema:'Retiro',q:'¿Cómo voy a recibir mi dinero cuando me retire?',
 a:'Al terminar la vigencia puedes revisar si te conviene mantener el dinero invertido, recibirlo en un solo pago o cobrarlo periódicamente. Las opciones dependen de tu póliza y de lo que esté disponible entonces.',
 datos:[['Extender','Seguir invirtiendo'],['Pago único','Recibir el saldo'],['Pagos periódicos','Cobrar por etapas']],nota:'La mensualidad proyectada es un ejemplo, no una renta garantizada.'},
 {tema:'Seguimiento',q:'¿Cómo puedo consultar y administrar mi dinero?',
 a:'En el portal de Allianz puedes revisar tu saldo y tus estados de cuenta. Si quieres hacer un cambio, te acompaño a revisar qué puedes solicitar y cómo hacerlo.',
 datos:[['Aportaciones','$24,000'],['Cambio neto','−$300'],['Saldo','$23,700']],nota:'Ejemplo ficticio de un estado de cuenta. El cambio neto incluye movimientos del mercado y cargos.',portal:true}
];
function abrirDudas(){
 const panel=document.createElement('dialog');
 panel.className='gbDudas';
 panel.setAttribute('aria-labelledby','gbTitulo');
 root.append(panel);
 const condicion=String(displayAnswer('condicion')||'').toLowerCase();
 const prioridad=/seguridad|respaldo/.test(condicion)?4:/rendimiento|riesgo/.test(condicion)?2:0;
 const orden=DUDAS.map((_,i)=>i).sort((a,b)=>Number(b===prioridad)-Number(a===prioridad));
 function vista(i){
  const d=DUDAS[i];
  panel.innerHTML='<header><span>'+ (d?d.tema:'¿Tienes una duda?')+'</span><button type="button" data-cerrar>Volver a la asesoría ×</button></header>'+
   '<h2 tabindex="-1" id="gbTitulo">'+(d?d.q:'Resolvámosla aquí mismo.')+'</h2>'+
   (d?'<p>'+d.a+'</p>'+
    (d.portal?'<small>Ejemplo ficticio · Mi cuenta</small>':'')+
    '<div class="gbDatos">'+d.datos.map(([k,v])=>'<div><span>'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div>'+
    (d.nota?'<small>'+d.nota+'</small>':'')+
    (d.reparto?'<div class="gbPartes"><b>60 %</b><b>40 %</b></div>':'')+
    '<footer><button type="button" data-lista>← Otras dudas</button>'+
    (d.extra?'<button type="button" data-recurso>'+d.extra+' →</button>':'')+'</footer>':
    '<div class="gbLista">'+orden.map(n=>'<button type="button" data-dq="'+n+'"><span>'+DUDAS[n].tema+'</span>'+DUDAS[n].q+'</button>').join('')+'</div>');
  panel.scrollTop=0;
  panel.querySelector('h2').focus({preventScroll:true});
  panel.querySelectorAll('[data-dq]').forEach(b=>b.onclick=()=>vista(Number(b.dataset.dq)));
  panel.querySelector('[data-cerrar]').onclick=()=>panel.close();
  if(d){
   panel.querySelector('[data-lista]').onclick=()=>{vista();panel.querySelector('[data-dq="'+i+'"]').focus()};
   if(d.extra)panel.querySelector('[data-recurso]').onclick=()=>{panel.close();if(d.slide===5)$('respaldo').click();else abrirRecurso(d.slide)};
  }
 }
 panel.addEventListener('keydown',e=>e.stopPropagation());
 panel.onclose=()=>panel.remove();
 vista();panel.showModal();
}
function abrirRecurso(id,fiscal){
 const host=original('gaSupportContent');
 if(host)delete host.dataset.fiscalFilter;
 window.GaOpenResponse(id);
 if(fiscal)requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!original('gaResourcesPanel')?.classList.contains('show'))return;
   window.GaSupport?.show('fiscal');
   if(host)host.dataset.fiscalFilter=fiscal;
 }));
}

// ---------- lienzo derecho ----------
const WHY={'No depender de mis hijos':'para no depender de mis hijos','Aprovechar el tiempo':'aprovechando el tiempo','Hoy tengo capacidad':'porque hoy tengo capacidad','Dejar de improvisar':'para dejar de improvisar'};
function renderCanvas(){
  // Bienvenida: las credenciales son lo primero que ve el cliente (Christian, 2026-12-08)
  const cv=root.querySelector('.canvas'),hello=S.act===1&&S.q==='hola';
  let cr=cv.querySelector('.cred');
  if(!cr){cr=document.createElement('div');cr.className='cred';cr.innerHTML=
    '<figure><img src="img/christian-reconocimientos.jpg" alt="Christian García con sus reconocimientos Allianz"><figcaption>Reconocido por Allianz por ayudar a más personas a preparar su retiro.</figcaption></figure>'+
    '<div class="doc"><button id="credentials" type="button" aria-label="Ver mi perfil"><img src="img/cedula-cnsf-publica.jpg" alt="Cédula CNSF G384982"></button>'+
    '<div class="ver"><img src="img/qr-verificacion-cnsf.png" alt="QR de verificación CNSF"><div><span>Cédula CNSF</span><span>Agente Allianz</span><b>19225</b></div></div></div>';
    cv.appendChild(cr);cr.querySelector('#credentials').onclick=()=>original('gaOpenCredentials')?.click()}
  cr.hidden=!hello;cv.classList.toggle('hello',hello);
  // tu porqué
  const w=$('why');
  if(S.meta||S.porque){const a=esc(displayAnswer('meta')||''),why=displayAnswer('porque'),b=why?esc(WHY[why]||why.toLowerCase()):'';
    w.innerHTML='<div class="kicker">Tu porqué</div><q>'+(a&&b?a+', '+b:a||b.charAt(0).toUpperCase()+b.slice(1))+'.</q>'}
  else if(S.dolor)w.innerHTML='<div class="kicker">Lo que quieres resolver</div><q>'+esc(displayAnswer('dolor'))+'.</q>';
  else w.innerHTML='<div class="kicker">Tu porqué</div><div class="ghost">Aquí va lo que te mueve a hacer esto.</div>';
  // cifra
  const he=$('hero');
  if(D&&(S.act>=3||(S.act===2&&S.step))){he.className='hero';
    // Momentos del plan, en orden (la meta y su brecha viven en «Tu meta y la brecha»)
    const cells=hitos().map(h=>[h.a,h.fin?'Termina tu plan':'A los '+h.a,h.v,h.year]);
    he.innerHTML='<small>Ingreso estimado a los '+(sigue()?S.edad+Number(S.years):65)+'</small><b>'+money(calcMensual(sigue()?D.fondoFin:D.fondo65))+'</b><span>al mes · estimado</span><div class="moments">'+cells.map(([a,l,v,y])=>'<div><em>'+l+'</em><strong>'+mill(v)+'</strong><i>'+a+' años · '+y+'</i></div>').join('')+'</div>'+(bonoInfo()?'<div class="bonus"><em>Bono de Fidelidad</em><strong>'+money(bonoInfo().acreditado)+'</strong><i>al terminar tu plazo · si cumples las condiciones del plan</i></div>':'')}
  else{he.className='hero empty';he.innerHTML='<small>Ingreso estimado a los 65</small><b>'+(S.metaHoy?'Tu meta: '+money(S.metaHoy)+' al mes':'Tu cifra aparece aquí')+'</b><span>'+(D?'al ver tu número':S.edad?'en cuanto sepamos cuánto puedes apartar':'')+'</span>'}
  const active=S.act===2?stepsFor()[S.step-1]:null;
  if(D&&S.act===2&&active&&!active.end&&!active.bono){he.innerHTML='<small>Aportación mensual</small><b>'+money(S.pmt)+'</b><span>Tu estrategia · '+S.years+' años</span>';}else if(!active?.bono){he.querySelector('.bonus')?.remove()}
  root.classList.toggle('conceptual',!!(active&&(active.hitos||active.chips||active.refund||active.wave||active.range[1]===18)));
  // pasos (solo en el acto 2)
  const sp=$('steps'),St=S.act===2?stepsFor():[];
  sp.style.display=St.length?'':'none';sp.style.setProperty('--n',St.length);
  if(St.length){sp.innerHTML='<button class="nav" id="prev">‹</button>'+St.map((s,i)=>'<button class="step'+(S.step===i+1?' on':S.step>i+1?' done':'')+'" data-s="'+(i+1)+'"><span class="n">'+(i+1)+'</span><span><b>'+s.k+'</b><small>'+s.sm+'</small></span></button>').join('')+'<button class="nav" id="next">›</button>';
    sp.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>goStep(S.step===+b.dataset.s?0:+b.dataset.s));
    $('prev').disabled=S.step===0;$('next').disabled=S.step===St.length;$('prev').onclick=()=>goStep(S.step-1);$('next').onclick=()=>goStep(S.step+1)}
  requestAnimationFrame(drawChart);
}
function goStep(n){const L=stepsFor().length;S.step=Math.max(0,Math.min(L,n));S.chip=null;render()}
document.addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)||S.act!==2)return;if(e.key==='ArrowRight')goStep(S.step+1);if(e.key==='ArrowLeft')goStep(S.step-1)});

// ===================== gráfica =====================
let W,H,PL=74,PR=36,PT=44,PB=64,TOTAL,END,X,Y;
function curve(){
 const source=[Number(original('lumpSum').value)||0,...chart.data.datasets[0].data.map(Number)];
 const pts=Array.from({length:TOTAL+1},(_,m)=>{const pos=m/12,k=Math.min(source.length-2,Math.floor(pos));return source[k]+(source[k+1]-source[k])*(pos-k)});
 pts[END]=D.fondoPlan;pts[TOTAL]=D.fondo65;return pts;
}
function wave(pts){return pts.map((v,m)=>{const t=m/TOTAL,env=Math.sin(Math.PI*t)**.7,n=.62*Math.sin(m/9.5+.4)+.42*Math.sin(m/16+1.9)+.2*Math.sin(m/5.5+.8);
  const c=Math.round(END*.62),dd=m>c-16&&m<c+20?-.2*Math.sin(Math.PI*(m-(c-16))/36):0;return m===TOTAL?v:Math.max(0,v*(1+dd)+.32*env*n*(v+.16*pts[TOTAL]*Math.sin(Math.PI*t)))})} // ciclos amplios y lentos, valle claro a media vida
function callout(x,y,t,s,side,color){const w=Math.max(t.length*8.6,s.length*6.9)+26,h=50;let rx=side==='left'?x-w:side==='right'?x:x-w/2,ry=y-h;rx=Math.max(PL,Math.min(W-PR-w,rx));ry=Math.max(4,ry);const c=color||'#142e49';
  return '<g class="callout"><rect x="'+rx+'" y="'+ry+'" width="'+w+'" height="'+h+'" rx="10" style="stroke:'+c+'"/><text x="'+(rx+13)+'" y="'+(ry+21)+'" style="fill:'+c+'">'+t+'</text><text class="s" x="'+(rx+13)+'" y="'+(ry+39)+'">'+s+'</text></g>'}
function showDetail(cls,html){const d=$('detail'),sv=$('svg');d.hidden=false;d.className='detail '+cls;d.innerHTML=html;H=Math.max(160,Math.round(sv.getBoundingClientRect().height));sv.setAttribute('viewBox','0 0 '+W+' '+H)}
function drawChart(){
  {const d=$('detail');d.hidden=true;d.innerHTML='';d.className='detail'}
  const sv=$('svg'),box=sv.getBoundingClientRect();W=Math.max(300,Math.round(box.width));H=Math.max(200,Math.round(box.height));sv.setAttribute('viewBox','0 0 '+W+' '+H);
  const age=S.edad||null;TOTAL=age?(65-age)*12:360;END=Math.min(S.years*12,TOTAL);X=m=>PL+(W-PL-PR)*m/TOTAL;
  const base=H-PB;let g='';$('legend').innerHTML='';
  if(!D||S.act<2||(S.act===2&&!S.step)){ // lienzo en blanco: la cifra y la curva se revelan al entrar a «Tu número»
    Y=v=>base;g+='<g class="axis"><line x1="'+PL+'" x2="'+(W-PR)+'" y1="'+base+'" y2="'+base+'" style="stroke:#6d8aa3"/>';
    if(age){g+='<text x="'+X(0)+'" y="'+(base+22)+'">Hoy · '+age+' años</text><text x="'+X(TOTAL)+'" y="'+(base+22)+'" text-anchor="end">65 años</text>';
      g+='<text x="'+((PL+W-PR)/2)+'" y="'+(base+(W<520?46:22))+'" text-anchor="middle" style="font-weight:800;fill:#f1d59c">'+(65-age)+' años para construir tu retiro</text>';
      if(age<60){const x60=X((60-age)*12);g+='<line x1="'+x60+'" x2="'+x60+'" y1="'+(base-46)+'" y2="'+base+'" style="stroke:#6d8aa3;stroke-dasharray:3 5"/><text x="'+x60+'" y="'+(base-54)+'" text-anchor="middle" style="fill:#8fa8bd;font-size:13px">60 años</text>'}
      g+='<line x1="'+X(TOTAL)+'" x2="'+X(TOTAL)+'" y1="'+(base-46)+'" y2="'+base+'" style="stroke:#d9b875;stroke-dasharray:3 5;opacity:.7"/>';
      g+='<circle cx="'+X(0)+'" cy="'+base+'" r="8" fill="#d9b875" stroke="#fff" stroke-width="3"/><circle cx="'+X(TOTAL)+'" cy="'+base+'" r="8" fill="#0d2136" stroke="#d9b875" stroke-width="3"/>'}
    g+='</g><text x="'+((PL+W-PR)/2)+'" y="'+(PT+(base-PT)*(W<520?.15:.5))+'" text-anchor="middle" style="font-size:'+(W<520?16:22)+'px;font-weight:700;fill:#8fa8bd">'+(age?'Aquí vamos a dibujar tu retiro':'Empecemos por tu edad')+'</text>';
    sv.innerHTML=g;return}
  const St=S.act===2?stepsFor():[],cur=S.step?St[S.step-1]:null;
  // Lienzo educativo: geometría sin escala financiera.
  if(cur&&(cur.range[1]===18||cur.chips)){
    if(cur.chips)showDetail('flex',S.chip==null?'<b>Toca una opción</b><span>para ver cómo funciona en tu póliza.</span>':'<b>'+esc(CHIPS[S.chip][1])+'</b><span>'+esc(CHIPS[S.chip][2])+(S.chip===3?' '+(S.reg==='151'?'Para que salga libre de impuestos, retira desde los 65 (hasta 15 UMAs al año).':'Para que salga libre de impuestos, retira desde los 60 y con 5 años en el plan.'):'')+'</span><i>'+esc(CHIPS[S.chip][3])+' · Condiciones Generales OptiMaxx plus</i>');
    const cx=W/2, cy=H*.46, scale=Math.min(W/620,H/330), tx=(W-620*scale)/2,ty=(H-330*scale)/2;
    const label=(x,y,t,size=16,color='#e5edf5')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="600" fill="'+color+'">'+t+'</text>';
    g='<g transform="translate('+tx+' '+ty+') scale('+scale+')">';
    if(cur.chips){
      const options=[[110,72],[510,72],[90,216],[530,216],[310,258]];
      const ICO=[
        '<rect x="-7" y="-9" width="4.5" height="18" rx="1.5"/><rect x="2.5" y="-9" width="4.5" height="18" rx="1.5"/>',
        '<path d="M0-9V9M-9 0H9"/>',
        '<path d="M-5 8V-8M-9-4L-5-8L-1-4M5-8V8M1 4L5 8L9 4"/>',
        '<path d="M0-9V3M-5-2L0 3L5-2M-9 8H9"/>',
        '<path d="M-10 0L0-9L10 0M-7-2V8H7V-2M-2.5 8V2H2.5V8"/>'];
      g+='<defs><radialGradient id="fxC" cx="50%" cy="35%"><stop offset="0" stop-color="#2a5273"/><stop offset="1" stop-color="#143049"/></radialGradient><linearGradient id="fxG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d59c"/><stop offset="1" stop-color="#b68b36"/></linearGradient></defs>';
      options.forEach(([x,y],i)=>{const on=S.chip===i;g+='<path d="M310 140 L'+x+' '+y+'" stroke="'+(on?'#d9b875':'#4f7089')+'" stroke-width="'+(on?2.5:1.5)+'" fill="none"/>'});
      g+='<circle cx="310" cy="140" r="74" fill="none" stroke="#d9b875" stroke-opacity=".25"/><circle cx="310" cy="140" r="66" fill="url(#fxC)" stroke="#d9b875" stroke-width="2"/>'
        +'<text x="310" y="124" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="1.4" fill="#a9c0d3">TU ESTRATEGIA</text>'
        +'<text x="310" y="153" text-anchor="middle" font-size="27" font-weight="800" fill="#f1d59c">'+money(S.pmt)+'</text>'
        +'<text x="310" y="172" text-anchor="middle" font-size="13" font-weight="600" fill="#a9c0d3">al mes</text>';
      options.forEach(([x,y],i)=>{const on=S.chip===i;g+='<g data-flex="'+i+'" tabindex="0" role="button" aria-label="'+esc(CHIPS[i][1])+'" style="cursor:pointer">'
        +(on?'<circle cx="'+x+'" cy="'+y+'" r="37" fill="#d9b875" fill-opacity=".18"/>':'')
        +'<circle cx="'+x+'" cy="'+y+'" r="30" fill="'+(on?'url(#fxG)':'#1b3a54')+'" stroke="'+(on?'#f6e2b4':'#d9b875')+'" stroke-width="'+(on?2:1.5)+'"/>'
        +'<g transform="translate('+x+' '+y+') scale(1.15)" fill="none" stroke="'+(on?'#10263d':'#e6c98a')+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none">'+ICO[i].replace(/<rect /g,'<rect fill="'+(on?'#10263d':'#e6c98a')+'" stroke="none" ')+'</g>'
        +label(x,y+54,i===2?'Ajustar aportación':CHIPS[i][1],14,on?'#f1d59c':'#e5edf5')+'</g>'});
      $('legend').textContent='19 en adelante · opciones sujetas a condiciones contractuales';
    }else{
      g+=label(310,40,'Compromiso inicial',24,'#efd39b');
      for(let i=0;i<18;i++){const x=34+i*28,last=i===17;g+='<g data-seal="'+i+'" class="seal" style="animation-delay:'+(i*70)+'ms"><circle cx="'+x+'" cy="140" r="12.5" fill="'+(last?'url(#sealG)':'url(#sealB)')+'" stroke="'+(last?'#f6e2b4':'#7fa1bb')+'" stroke-width="1.5"/>'+label(x,145,String(i+1),10.5,last?'#10263d':'#e5edf5')+'</g>'}
      g='<defs><radialGradient id="sealB" cx="35%" cy="30%"><stop offset="0" stop-color="#4d7da0"/><stop offset="1" stop-color="#1c4160"/></radialGradient><radialGradient id="sealG" cx="35%" cy="30%"><stop offset="0" stop-color="#f6e2b4"/><stop offset="1" stop-color="#b68b36"/></radialGradient></defs>'+g;
      g+='<rect x="19" y="176" width="'+(18*28-4)+'" height="8" rx="4" fill="#d9b875"/><rect x="'+(19+18*28)+'" y="176" width="'+(600-19-18*28)+'" height="8" rx="4" fill="#35546d"/>';
      g+=label(19+9*28-2,212,'Compromiso: aportaciones 1 a 18',17)+label(19+18*28+(600-19-18*28)/2,212,'19 en adelante',15,'#efd39b');
      g+=label(310,258,'Las letras chiquitas de este plan son solo estos 18 meses',19,'#efd39b')+label(310,290,'Desde la aportación 19, tú decides. Estas 18 se mantienen invertidas.',14,'#b7c8d8');
      $('legend').textContent='Representación de la estructura del plan, no del saldo ni del rendimiento.';
    }
    sv.innerHTML=g+'</g>';
    sv.querySelectorAll('[data-flex]').forEach(el=>{const select=()=>{S.chip=Number(el.dataset.flex);render()};el.onclick=select;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}}});
    return;
  }
  if(cur&&cur.hitos){
    const scale=Math.min(W/660,H/300),tx=(W-660*scale)/2,ty=(H-300*scale)/2,H3=hitos(),xs={1:[330],2:[205,455],3:[110,330,550]}[H3.length];
    const label=(x,y,t,size=16,c='#e5edf5',w=600)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="'+w+'" fill="'+c+'">'+t+'</text>';
    g='<defs><linearGradient id="htK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27506f"/><stop offset="1" stop-color="#1a3b55"/></linearGradient></defs><g transform="translate('+tx+' '+ty+') scale('+scale+')">'+label(330,34,'Lo que juntarías en cada momento',21,'#efd39b');
    xs.slice(0,-1).forEach((x,i)=>{const x1=x+102,x2=xs[i+1]-102;g+='<path d="M'+x1+' 150H'+(x2-7)+'M'+(x2-13)+' 143L'+(x2-5)+' 150L'+(x2-13)+' 157" fill="none" stroke="#d9b875" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'});
    H3.forEach((h,i)=>{const x=xs[i],solo=h.estado==='Solo rendimientos';
      g+='<g data-hito="'+h.a+'"><rect x="'+(x-98)+'" y="62" width="196" height="178" rx="16" fill="'+(h.fin?'#2b5675':'url(#htK)')+'" stroke="'+(h.fin?'#f1d59c':'#5f819a')+'" stroke-width="'+(h.fin?2.5:1.2)+'"/>'
       +label(x,94,h.fin?'TERMINA TU PLAN':'A LOS '+h.a+' AÑOS',13,h.fin?'#f6e2b4':'#c4d4e2',800)+label(x,116,(h.fin?h.a+' años · ':'en ')+h.year,12.5,'#a9c0d3')
       +label(x,162,mill(h.v),29,h.fin?'#f6e2b4':'#efd39b',800)+label(x,182,'pesos',12.5,'#a9c0d3')
       +'<rect x="'+(x-80)+'" y="196" width="160" height="28" rx="14" fill="'+(solo?'#0f8a5f':h.estado==='Dejas de aportar'?'#b68b36':'#35546d')+'"/>'+label(x,215,h.estado,12.5,'#fff',700)+'</g>'});
    g+=label(330,274,'Estimación · no garantizada',13,'#a9c0d3');
    $('legend').textContent='Capital acumulado estimado, en pesos de cada año.';
    sv.innerHTML=g+'</g>';return;
  }
  if(cur?.pendingTax){
    sv.innerHTML='<svg width="100%" height="100%" viewBox="0 0 620 260"><g text-anchor="middle" x="310" fill="#f2f7fc"><text x="310" y="78" font-size="17">Artículo 151 · Escenario base</text><text x="310" y="129" font-size="28" font-weight="700" fill="#ffda86">Solo tus aportaciones y su crecimiento</text><text x="310" y="174" font-size="18">Sin devolución fiscal incluida</text></g></svg>';
    $('legend').textContent='El ingreso es opcional.';
    return;
  }
  if(cur&&cur.refund){
    const scale=Math.min(W/660,H/300),tx=(W-660*scale)/2,ty=(H-300*scale)/2;
    const label=(x,y,t,size=16,c='#e5edf5')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="600" fill="'+c+'">'+t+'</text>';
    g='<g transform="translate('+tx+' '+ty+') scale('+scale+')">';
    const IC=[
      '<ellipse cx="0" cy="-5" rx="9" ry="4"/><path d="M-9-5V5C-9 7.5 9 7.5 9 5V-5M-9 0C-9 2.5 9 2.5 9 0"/>',
      '<path d="M-7-10H3L8-5V10H-7ZM3-10V-5H8M-3 5L3-1"/><circle cx="-3" cy="-1" r="1" /><circle cx="3" cy="5" r="1"/>',
      S.reinv?'<path d="M9-3A9 9 0 1 0 10 3M9-10V-3H2"/>':'<rect x="-10" y="-7" width="20" height="15" rx="3"/><path d="M-10-2H10M4 3h3"/>'];
    g='<defs><linearGradient id="fxG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d59c"/><stop offset="1" stop-color="#b68b36"/></linearGradient><linearGradient id="fxK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27506f"/><stop offset="1" stop-color="#1a3b55"/></linearGradient></defs>'+g;
    g+=label(330,30,'Tu ahorro y tu declaración anual',21,'#efd39b');
    const cards=[[110,'Aportas cada mes',money(S.pmt),26,0],[330,'Recuperación fiscal estimada',money(D.dev1),30,1],[550,S.reinv?'Reinvertir en tu plan':'Disponible para ti',S.reinv?'Vuelve a tu plan':'Liquidez',S.reinv?19:24,0]];
    [0,1].forEach(i=>{const x1=cards[i][0]+102,x2=cards[i+1][0]-102;g+='<path d="M'+x1+' 138H'+(x2-7)+'" stroke="#d9b875" stroke-width="2" stroke-linecap="round"/><path d="M'+(x2-13)+' 131L'+(x2-5)+' 138L'+(x2-13)+' 145" fill="none" stroke="#d9b875" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'});
    cards.forEach(([x,t,v,fs,hi],i)=>{
      g+='<rect x="'+(x-98)+'" y="56" width="196" height="164" rx="16" fill="'+(hi?'#2b5675':'url(#fxK)')+'" stroke="'+(hi?'#d9b875':'#5f819a')+'" stroke-width="'+(hi?2:1.2)+'"/>'
       +'<circle cx="'+x+'" cy="96" r="25" fill="'+(hi?'url(#fxG2)':'#143049')+'" stroke="'+(hi?'#f6e2b4':'#d9b875')+'" stroke-width="1.5"/>'
       +'<g transform="translate('+x+' 96) scale(1.05)" fill="none" stroke="'+(hi?'#10263d':'#e6c98a')+'" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+IC[i]+'</g>'
       +label(x,148,t,11.5,'#c4d4e2')+label(x,192,v,fs,hi?'#f6e2b4':'#efd39b')});
    g+=label(330,252,'Estimación del primer año · Art. 151',15,'#a9c0d3')+'</g>';
    $('legend').textContent='Sujeto a límites, requisitos y situación fiscal individual.';
    sv.innerHTML=g;return;
  }
  const pts=curve(),wv=wave(pts),max=Math.max(...wv,...pts)*1.15,reveal=cur&&!cur.end?Math.min(TOTAL,cur.range[1]):TOTAL,ptsR=pts.slice(0,reveal+1),showY=!cur||cur.end;Y=v=>PT+(base-PT)*(1-v/max);
  const path=a=>a.map((v,m)=>(m?'L':'M')+X(m).toFixed(1)+' '+Y(v).toFixed(1)).join('');
  g+='<defs><linearGradient id="lzAr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d59c" stop-opacity=".32"/><stop offset="1" stop-color="#f1d59c" stop-opacity=".02"/></linearGradient>'+
     '<clipPath id="lzHl"><rect x="'+(cur?X(cur.range[0]):0)+'" y="0" width="'+(cur?X(cur.range[1])-X(cur.range[0]):W)+'" height="'+H+'"/></clipPath></defs><g class="axis">';
  const stepT=max>8e6?2.5e6:max>4e6?1e6:max>1.5e6?5e5:2.5e5;for(let v=stepT;showY&&v<max*.97;v+=stepT)g+='<line x1="'+PL+'" x2="'+(W-PR)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(PL-10)+'" y="'+(Y(v)+4)+'" text-anchor="end">$'+(v/1e6).toLocaleString('es-MX')+' M</text>';
  g+='<line x1="'+PL+'" x2="'+(W-PR)+'" y1="'+base+'" y2="'+base+'" style="stroke:#6d8aa3"/>';
  const ages=[age,Math.min(65,age+S.years),60,65].filter((a,i,arr)=>arr.indexOf(a)===i&&a<=65&&(i<2||Math.abs(a-(age+S.years))>2));
  ages.filter((a,i,arr)=>!arr.some((b,k)=>k>i&&Math.abs(X((a-age)*12)-X((b-age)*12))<92&&a!==65&&a!==age)).forEach(a=>g+='<text x="'+X((a-age)*12)+'" y="'+(base+20)+'" text-anchor="'+(a===age?'start':a===65?'end':'middle')+'">'+(a===age?'Hoy · ':'')+a+' años</text>');
  g+='</g>';
  // franja de fases bajo el eje
  [[0,18,'Tu base'],[18,END,'Tú decides · sigues aportando'],[END,TOTAL,'Sigue creciendo']].forEach(([a,b,l],i)=>{if(b<=a)return;const on=cur&&cur.range[0]<b&&cur.range[1]>a&&!cur.wave;const x1=X(a)+1,x2=X(b)-1;
    g+='<rect x="'+x1+'" y="'+(base+32)+'" width="'+(x2-x1)+'" height="6" rx="3" fill="'+(on?'#d9b875':'#35546d')+'"/>'+(W<520?'':'<text x="'+(i?(x1+x2)/2:x1)+'" y="'+(base+54)+'" text-anchor="'+(i?'middle':'start')+'" style="font-size:12.5px;font-weight:700;fill:'+(on?'#f1d59c':'#a9bccd')+'">'+l+'</text>')});
  const area=a=>path(a)+'L'+X(a.length-1)+' '+base+'L'+X(0)+' '+base+'Z';
  const anim=!S.drawnOnce;S.drawnOnce=true;
  if(cur&&cur.range[1]===18)g+='<rect x="'+X(0)+'" y="'+PT+'" width="'+(X(18)-X(0))+'" height="'+(base-PT)+'" fill="#d9b875" opacity=".14"/>';
  if(cur&&cur.wave){
    const notes=[['Apreciación','Cuando el mercado sube, tu inversión puede incrementar su valor.'],['Oportunidad de acumulación','Cuando el mercado baja, tus aportaciones pueden comprar más participaciones a precios más bajos. Ejemplo: $3,000 a $100 compran 30 participaciones; a $80 compran 37.5, antes de cargos.'],['Disciplina','Mantener tu estrategia te ayuda a evitar decisiones impulsivas por movimientos de corto plazo.'],['Horizonte largo','Con el tiempo, la estrategia tiene mayor peso que la volatilidad del camino. No garantiza ganancias.']];
    const f=t=>.2+.5*t+.13*Math.sin(2*Math.PI*2.3*t+.5)*(1-.25*t)+.04*Math.sin(2*Math.PI*7*t);
    const N=160,L=PL+10,R=W-PR,T0=PT+6,B0=base-10,px=t=>L+(R-L)*t,py=v=>B0-(B0-T0)*v;
    const argm=(a,b,sg)=>{let bt=a,bv=f(a)*sg;for(let k=0;k<=60;k++){const t=a+(b-a)*k/60;if(f(t)*sg>bv){bv=f(t)*sg;bt=t}}return bt};
    const ts=[argm(.1,.3,1),argm(.3,.55,-1),.66,argm(.82,.97,1)];
    const initial='Ejemplo educativo · sin escala monetaria · no es una proyección ni rendimiento histórico';
    const legend=$('legend');legend.textContent=initial;
    const d=$('detail');d.hidden=false;d.className='detail vol';
    d.innerHTML=notes.map((n,k)=>'<button type="button" data-vc="'+k+'"><em>'+(k+1)+'</em><b>'+n[0]+'</b><span>'+n[1].split(' Ejemplo:')[0]+'</span></button>').join('');
    // se mide de nuevo el alto del SVG con el panel superior ya presente
    const H2=Math.max(160,Math.round(sv.getBoundingClientRect().height)),B2=H2-34,T2=22,py2=v=>B2-(B2-T2)*v;
    sv.setAttribute('viewBox','0 0 '+W+' '+H2);
    const pts2=Array.from({length:N+1},(_,k)=>{const t=k/N;return (k?'L':'M')+px(t).toFixed(1)+' '+py2(f(t)).toFixed(1)});
    g='<defs><linearGradient id="vlA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d59c" stop-opacity=".22"/><stop offset="1" stop-color="#f1d59c" stop-opacity="0"/></linearGradient></defs>'+
      '<line x1="'+L+'" x2="'+L+'" y1="'+T2+'" y2="'+B2+'" stroke="#5f7d97"/><line x1="'+L+'" x2="'+R+'" y1="'+B2+'" y2="'+B2+'" stroke="#5f7d97"/>'+
      '<text transform="translate('+(L-16)+' '+((T2+B2)/2)+') rotate(-90)" text-anchor="middle" font-size="13" fill="#9fb4c6" font-weight="600">Valor de la inversión</text><text x="'+((L+R)/2)+'" y="'+(B2+24)+'" text-anchor="middle" font-size="13" fill="#9fb4c6" font-weight="600">Tiempo</text>'+
      '<path d="'+pts2.join('')+'L'+px(1)+' '+B2+'L'+px(0)+' '+B2+'Z" fill="url(#vlA)"/>'+
      '<line x1="'+px(0)+'" y1="'+py2(.2)+'" x2="'+px(1)+'" y2="'+py2(.7)+'" stroke="#d9b875" stroke-width="2.5" stroke-dasharray="7 7" opacity=".85"/>'+
      '<path d="'+pts2.join('')+'" fill="none" stroke="#e8f1f8" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>';
    notes.forEach((n,k)=>{const x=px(ts[k]),y=py2(f(ts[k]));g+='<g tabindex="0" role="button" data-vol="'+k+'" aria-label="'+n[0]+': '+n[1]+'" style="cursor:pointer"><title>'+n[0]+': '+n[1]+'</title><line x1="'+x+'" x2="'+x+'" y1="'+(y-18)+'" y2="'+T2+'" stroke="#d9b875" stroke-dasharray="3 5" opacity=".6"/><circle class="vm" cx="'+x+'" cy="'+y+'" r="15" fill="#b68b36" stroke="#fff" stroke-width="3"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" fill="#fff" font-weight="800" font-size="14">'+(k+1)+'</text></g>'});
    sv.innerHTML=g;
    const mark=k=>{d.querySelectorAll('[data-vc]').forEach(b=>b.classList.toggle('on',k!=null&&+b.dataset.vc===k));sv.querySelectorAll('[data-vol]').forEach(m=>{const on=k!=null&&+m.dataset.vol===k;m.querySelector('.vm').setAttribute('r',on?20:15);m.querySelector('.vm').setAttribute('fill',on?'#d9b875':'#b68b36')});legend.textContent=k==null?initial:notes[k][0]+' — '+notes[k][1]+' · Ejemplo ilustrativo, no garantizado.'};
    sv.querySelectorAll('[data-vol]').forEach(el=>{const show=()=>mark(Number(el.dataset.vol));el.addEventListener('mouseenter',show);el.addEventListener('focus',show);el.addEventListener('click',show);el.addEventListener('mouseleave',()=>mark(null));el.addEventListener('blur',()=>mark(null))});
    d.querySelectorAll('[data-vc]').forEach(el=>{const k=Number(el.dataset.vc);el.addEventListener('mouseenter',()=>mark(k));el.addEventListener('focus',()=>mark(k));el.addEventListener('click',()=>mark(k));el.addEventListener('mouseleave',()=>mark(null));el.addEventListener('blur',()=>mark(null))});
    return;
  }else{
    const dim=cur?' opacity=".22"':'';
    g+='<g'+dim+'><path class="'+(anim?'areain':'')+'" d="'+area(ptsR)+'" fill="url(#lzAr)"/><path id="ln" class="'+(anim?'drawing':'')+'" d="'+path(ptsR)+'" fill="none" stroke="#e8f1f8" stroke-width="3.5"/></g>';
    if(cur)g+='<g clip-path="url(#lzHl)"><path d="'+area(ptsR)+'" fill="url(#lzAr)"/><path d="'+path(ptsR)+'" fill="none" stroke="#f1d59c" stroke-width="5"/></g>';
  }
  const dot=(m,c)=>'<circle cx="'+X(m)+'" cy="'+Y(pts[m])+'" r="7" fill="'+(c||'#d9b875')+'" stroke="#fff" stroke-width="3"/>';
  if(!cur||cur.end)g+=dot(TOTAL)+callout(X(TOTAL),Y(pts[TOTAL])-16,money(calcMensual(D.fondo65))+' al mes',sigue()?'si te retiras a los 65':'ingreso estimado desde los 65','left');
  if(cur&&cur.end){g+=callout(X(END<TOTAL?END:TOTAL)-34,Math.max(Y(pts[TOTAL])+26,Math.max(4,Y(pts[TOTAL])-66)+108),'Capital: '+mill(D.fondo65),'acumulado a los 65 · pesos de '+(START.getFullYear()+65-age),'left','#6b4d12');if(END<TOTAL)g+=dot(END)}
  if(cur&&cur.range[1]===6&&(base-PT)>=260){const cxm=(PL+W-PR)/2,m=W<760,y0=PT+(base-PT)*(m?.2:.26);g+='<text x="'+cxm+'" y="'+y0+'" text-anchor="middle" style="font-size:'+(m?11:13)+'px;font-weight:800;letter-spacing:.2em;fill:#d9b875">TU PRIMER PASO</text><text x="'+cxm+'" y="'+(y0+(m?34:46))+'" text-anchor="middle" style="font-size:'+(m?22:36)+'px;font-weight:800;fill:#f3f6f9">Todo plan sólido empieza</text><text x="'+cxm+'" y="'+(y0+(m?62:90))+'" text-anchor="middle" style="font-size:'+(m?22:36)+'px;font-weight:800;fill:#f1d59c">con una decisión sencilla.</text><text x="'+cxm+'" y="'+(y0+(m?92:130))+'" text-anchor="middle" style="font-size:'+(m?13:18)+'px;font-weight:500;fill:#a9c0d3">Hoy eliges cuánto aportar. Lo demás lo vamos descubriendo juntos.</text>'}
  if(cur&&cur.range[1]===6)g+=dot(0)+callout(X(0)+14,Y(0)-18,'Hoy: '+money(S.pmt)+' al mes',dateAt(0),'right');
  if(cur&&cur.range[1]===18)g+=dot(18)+callout(X(18)+14,Y(pts[18])-20,'Mes 18: tu base está lista',dateAt(18)+' · se abren tus opciones','right');
  if(cur&&cur.chips)g+=dot(18)+dot(END)+callout(X(END)-14,Y(pts[END])-18,sigue()?'A los 65 sigues aportando':'Terminas de aportar',dateAt(END)+' · llevas '+mill(D.fondoPlan),'left');
  if(cur&&cur.bono){const B=bonoInfo();if(B){const cm=Math.min(B.creditMonth,TOTAL);
    g+='<rect x="'+X(0)+'" y="'+PT+'" width="'+(X(12)-X(0))+'" height="'+(base-PT)+'" fill="#0f8a5f" opacity=".14"/>';
    g+='<line x1="'+X(12)+'" x2="'+X(cm)+'" y1="'+(base-14)+'" y2="'+(base-14)+'" stroke="#0f8a5f" stroke-width="2.5" stroke-dasharray="3 6" stroke-linecap="round"/>';
    g+=dot(cm,'#0f8a5f')+callout(X(12)+8,Y(pts[12])-22,'Se forma el primer año',money(B.inicial)+' · '+Math.round(B.pct*100)+'% de '+money(B.annual),'right','#0f8a5f')+callout(X(cm)-14,Y(pts[cm])-18,'Bono: +'+money(B.acreditado),(W<520?'':'se acredita en '+dateAt(B.creditMonth)+' · ')+'si cumples las condiciones','left','#0f8a5f')}}
  if(cur&&cur.refund){for(let y=1;y<=S.years;y++){const m=y*12-6;g+='<circle cx="'+X(m)+'" cy="'+Y(pts[m])+'" r="5.5" fill="#0f8a5f" stroke="#fff" stroke-width="2"/>'}
    g+=callout(X(30)+8,Y(pts[30])-22,'+'+money(D.dev1)+' de vuelta','el primer año · cada punto es un año','right','#0f8a5f')}
  if(cur&&cur.at60){const M60=(60-age)*12;g+='<line x1="'+X(M60)+'" x2="'+X(M60)+'" y1="'+Y(pts[M60])+'" y2="'+base+'" stroke="#d9b875" stroke-dasharray="4 4"/>'+dot(M60)+callout(X(M60)-14,Y(pts[M60])-18,money(calcMensual(D.fondo60))+' al mes','desde los 60 · Art. 93','left')}
  sv.innerHTML=g;
  const ln=$('ln');if(ln&&anim){ln.style.setProperty('--len',ln.getTotalLength())}
}
addEventListener('resize',()=>drawChart());

// Move original controls with anchors: listeners, IDs and saved-session plumbing survive.
const moved=[];
function move(id,to,label){const e=original(id);if(!e||!to)return;const anchor=document.createComment('lienzo:'+id);e.before(anchor);moved.push({e,anchor,hidden:e.hidden,display:e.style.display});if(label){const wrap=document.createElement('label');wrap.className='original-field';wrap.textContent=label;wrap.append(e);to.append(wrap)}else to.append(e);e.hidden=false;e.style.display='';}
function restoreNodes(){for(const {e,anchor,hidden,display} of moved.splice(0)){anchor.replaceWith(e);e.hidden=hidden;e.style.display=display}}
function mountOriginals(){
 const target=$('decisionFields');
 if(target&&S.dec){
  if(S.dec==='pensar'){move('gaThinkPanel',target);}
  else{
   const title=document.createElement('h3');title.textContent='Datos para tu solicitud';target.append(title);
   for(const [id,label] of [['gaPhone','Teléfono'],['gaEmail','Correo'],['gaProfession','Profesión'],['gaCivil','Estado civil'],['gaDecision','Quién decide']])if(!original(id)?.value)move(id,target,label);
   if(S.dec==='agendar'){move('gaOpeningDate',target,'Día');move('gaOpeningTime',target,'Hora')}
  }
  const go=document.createElement('button');go.className='go';go.textContent=S.dec==='pensar'?'Guardar y continuar':'Continuar →';go.onclick=()=>{if(S.dec==='hoy'&&!window.GA_FLOW_CLASSIC&&window.GaFicha){window.GaFicha.open();return}original('gaPostCalcContinue').click();if(original('gaPreopenView')?.style.display!=='none')suspend()};target.append(go);
 }
}
function suspend(){restoreNodes();root.hidden=true;document.body.classList.remove('ga-lienzo')}
function activate(){if(window.GA_FLOW_CLASSIC)return;root.hidden=false;document.body.classList.add('ga-lienzo');recalc()}
function bootKnown(){
 const d=window.__gaKnown||{};if(!window.garbaIdentified||!d.edad||!d.ahorro)return;
 S.pdp=true;
 const vals={nombre:d.nom,edad:d.edad,metaHoy:d.des,pmt:d.ahorro,ing:d.ingreso};for(const [k,v] of Object.entries(vals))if(v!=null&&!read(k))S[k]=v;
 const join=v=>Array.isArray(v)?v.join(' · '):v||'';
 for(const [k,v] of Object.entries({dolor:d.dolor,meta:d.meta,porque:d.porque,condicion:d.condicion,freno:d.freno}))if(!read(k))S[k]=join(v);
 S.q='hola';recalc();
}
$('duda').onclick=abrirDudas;
const actions=[['Iniciar captura',()=>window.GaFicha?.open()],['Modo celular',()=>{root.classList.toggle('cellular');root.querySelector('.stage').classList.toggle('cellular')}],['Copiar resumen para WhatsApp',()=>navigator.clipboard?.writeText(window.GaThreeActs.summary())],['Más ajustes',()=>{suspend();window.GaPresentation?.focusInputs()}],['Ver detalle',()=>{suspend();window.GaLayout?.select('gap')}],['Abrir panel del asesor',()=>original('gaAdvisorPanelButton')?.click()],['Recursos',abrirDudas],['¿Cómo funciona un PPR?',()=>abrirRecurso(4)]];
for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('lMenu').open=false;fn()};$('lMenuItems').append(b)}
const returnButton=document.createElement('button');returnButton.id='gaReturnLienzo';returnButton.className='btn-light';returnButton.textContent='Volver a donde íbamos';returnButton.onclick=activate;document.querySelector('.calculator-heading')?.append(returnButton);
original('gaFlowToggle')?.addEventListener('click',()=>{if(window.GA_FLOW_CLASSIC)suspend();else activate()});
// Preserve v2r: the existing resume button restores the scenario before the results activate.
new MutationObserver(()=>{if(window.GA_FLOW_CLASSIC)return;if(original('resultsView').classList.contains('active')&&root.hidden){S.act=2;S.step=0;activate()}}).observe(original('resultsView'),{attributes:true,attributeFilter:['class']});
// La herramienta puede recalcular por su cuenta (p. ej. al abrir la calculadora ajusta el plazo): re-sincroniza con el resultado vigente.
{const f65=document.getElementById('fondo65');if(f65)new MutationObserver(()=>{if(busy||root.hidden||!(S.edad&&S.pmt))return;const k=reportState.fondo65+'|'+reportState.fondoPlan;if(k===D?._k)return;D={...reportState,dev1:reportState.devolucionFiscalPrimerAnoVista,impacto65:reportState.impactoISR65,sug:reportState.pmtSugerido,infl:reportState.infl,_k:k};S.drawnOnce=S.drawnOnce;render()}).observe(f65,{childList:true,characterData:true,subtree:true})}
document.addEventListener('ga:projection-updated',()=>{if(!busy&&!root.hidden){D=S.edad&&S.pmt?{...reportState,dev1:reportState.devolucionFiscalPrimerAnoVista,impacto65:reportState.impactoISR65,sug:reportState.pmtSugerido,infl:reportState.infl}:null;render()}});
window.addEventListener('resize',()=>{if(!root.hidden)drawChart()});
document.addEventListener('change',e=>{if(root.hidden||root.contains(e.target)||busy)return;if(Object.values(fields).includes(e.target.id))setTimeout(()=>{if(!busy&&!root.hidden)recalc()},0)});
function showSummary(){S.act=1;S.step=0;S.q='hola';recalc()}
window.GaLienzo={get act(){return S.act},get step(){return S.step},get question(){return S.q},goAct,goStep,render,recalc,activate,suspend,bootKnown,showSummary};
original('gaCredentialsModal')&&document.body.append(original('gaCredentialsModal'));
if(window.GaV2){const old=window.GaV2.boot;window.GaV2.boot=function(){old();bootKnown();if(window.GaV2._state.resume)suspend()}}
bootKnown();if(!window.GA_FLOW_CLASSIC&&!window.GaV2?._state.resume)activate();
})();
