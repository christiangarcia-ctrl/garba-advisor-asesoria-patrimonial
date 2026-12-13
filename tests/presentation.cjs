/* Run with Playwright available via NODE_PATH. Uses only synthetic data and a local server. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const baseline=process.env.ADVISOR_BASELINE;
const output=process.env.ADVISOR_TEST_OUTPUT||path.join(require('node:os').tmpdir(),'advisor-design-checks');
fs.mkdirSync(output,{recursive:true});
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const isBefore=url.pathname.startsWith('/round2-before/');
  const isBaseline=url.pathname.startsWith('/baseline/');
  const name=(decodeURIComponent(url.pathname.replace(isBefore?'/round2-before/':isBaseline?'/baseline/':'/',''))||'index.html').replace(/\/$/,'/index.html');
  const base=isBefore?process.env.ADVISOR_ROUND2_BEFORE:isBaseline?baseline:root;
  if(!base){res.writeHead(404).end();return;}
  const file=path.resolve(base,name);
  if(!file.startsWith(path.resolve(base)+path.sep)){res.writeHead(403).end();return;}
  const type={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.gz':'application/gzip','.jpg':'image/jpeg','.png':'image/png'}[path.extname(file)]||'application/octet-stream';
  try{const bytes=fs.readFileSync(file);res.writeHead(200,{'Content-Type':type});res.end(bytes)}catch{if(!res.headersSent)res.writeHead(404);res.end()}
});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function scaledCapture(page,name){
  const bytes=await page.screenshot();
  const data=await page.evaluate(async bytes=>{const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],{type:'image/png'}));const c=document.createElement('canvas');c.width=390;c.height=Math.round(bitmap.height*390/bitmap.width);c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);return c.toDataURL('image/png').split(',')[1]},bytes.toString('base64'));
  fs.writeFileSync(path.join(output,name),Buffer.from(data,'base64'));
}
async function round3Checks(page,setCase,output){
 const snap=async name=>page.screenshot({path:path.join(output,'ronda3-'+name+'.png')});
 await page.evaluate(()=>GaLayout.select('projection'));
 for(const reg of ['151','93','ninguno']){
  await setCase(page,{regimenFiscal:reg,edad:32,years:25,pmt:3000,ingresoMensualCliente:45000,reinvertISR:true});
  assert.equal(await page.locator('#gaPathsteps [data-s]').count(),reg==='ninguno'?5:6);assert.equal(await page.locator('#reinvertISR').isVisible(),reg==='151');
  const d=await page.evaluate(()=>({shown:document.getElementById('gaPathhNum').textContent,expected:'$'+Math.round(reportState.fondo65*(.07/12)/(1-Math.pow(1+.07/12,-240))).toLocaleString('es-MX')}));assert.equal(d.shown,d.expected);
  await page.evaluate(()=>GaPath.go(0));if(reg==='151')await snap('151-inicial');
  for(let step=1;step<=6&&reg!=='ninguno';step++){await page.evaluate(n=>GaPath.go(n),step);if(reg==='151'||step>=5)await snap(reg+'-paso-'+step);}
 }
 await setCase(page,{regimenFiscal:'151',years:25,pmt:3000,reinvertISR:true});
 await page.evaluate(()=>GaPath.go(0));await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>GaPath.getStep()),1);await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>GaPath.getStep()),0);
 await page.locator('[data-s="1"]').click();await page.locator('[data-s="1"]').click();assert.equal(await page.evaluate(()=>GaPath.getStep()),0);
 await page.evaluate(()=>GaPath.go(4));for(const chip of await page.locator('#gaPath [data-chip]').all()){await chip.click();assert(await chip.getAttribute('class').then(s=>s.includes('on')))}
 assert.deepEqual(await page.locator('#years option').evaluateAll(xs=>xs.map(x=>+x.value)),[10,15,20,25]);
 await page.evaluate(()=>{document.getElementById('years').value=30});assert.equal(await page.locator('#years').inputValue(),'25');
 for(const [years,pmt,bad] of [[10,2500,true],[15,2500,false],[20,1500,true]]){await setCase(page,{years,pmt});assert.equal(await page.locator('#pmt').getAttribute('aria-invalid'),String(bad));if(bad)await snap('rojo-'+years)}
 await setCase(page,{years:25,pmt:3000,regimenFiscal:'151',reinvertISR:true});const before=await page.evaluate(()=>reportState.fondo65);
 await setCase(page,{reinvertISR:false});await page.evaluate(()=>GaPath.go(5));assert(await page.evaluate(()=>reportState.devolucionFiscalPrimerAnoVista>0));assert((await page.evaluate(()=>reportState.fondo65))<before);await snap('sin-reinvertir');
 await page.locator('#gaPathiIng').fill('60000');await page.locator('#gaPathiIng').dispatchEvent('change');assert.equal(await page.locator('#ingresoMensualCliente').inputValue(),'60000');
 await page.evaluate(()=>{document.getElementById('ingresoMensualCliente').value=70000;document.getElementById('ingresoMensualCliente').dispatchEvent(new Event('input',{bubbles:true}));GaPresentation.refresh({force:true})});assert.equal(await page.locator('#gaPathiIng').inputValue(),'70000');
 await page.evaluate(()=>scrollTo(0,0));await page.evaluate(()=>{document.getElementById('resultsView').scrollTop=0});
 // Tu camino (narración, cifra, gráfica y pasos) se ve completo sin desplazarse; la pregunta de cierre queda debajo.
 assert(await page.evaluate(()=>document.documentElement.scrollHeight<=900&&document.getElementById('gaPath').getBoundingClientRect().bottom<=Math.min(900,document.getElementById('resultsView').getBoundingClientRect().bottom)+1),'Tu camino cabe completo en 1440×900');
 await page.setViewportSize({width:390,height:844});for(const n of [0,3,5]){await page.evaluate(n=>GaPath.go(n),n);await snap('celular-paso-'+n)}await page.setViewportSize({width:1440,height:900});
}
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin=`http://127.0.0.1:${server.address().port}`;
  const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})});
  const errors=[];
  const make=async()=>{
    const context=await browser.newContext({viewport:{width:1440,height:900}});
    const page=await context.newPage();
    page.on('pageerror',error=>{errors.push(error.message);console.error('Browser error:',error.message)});
    page.on('dialog',dialog=>dialog.dismiss());
    await page.route('https://**/*',route=>route.abort());
    return page;
  };
  const page=await make();
  const load=async(p,url,classic=true)=>{await p.goto(url+(classic?'?flujo=clasico':''));await wait(250)};
  const openCalc=async(p)=>{
    await p.evaluate(()=>{
      for(const [id,value] of Object.entries({gaName:'Cliente de prueba',gaAge:'32',gaRetireAge:'65',gaGoal:'25000',gaPmt:'3000',gaTax:'93'}))document.getElementById(id).value=value;
      if(window.GaPresentation)GaShell.openProposal();else GaShell.proceedOpenProposal();
    });
    await p.locator('#resultsView.active').waitFor();await wait(200);
  };
  const values=async(p)=>p.evaluate(()=>({
    report:Object.fromEntries(Object.entries(reportState).filter(([k])=>!['ingreso65','devolucionFiscalPrimerAnoVista','metaNom65'].includes(k))),table:document.getElementById('tbody').innerText,retirement:document.getElementById('tbodyRet').innerText,
    results:['keyFondoPlan','fondo65','etapaFondo60','pmtReal','pmtDesde60','compPlan','taxFirstAmount','isrImpacto65'].map(id=>{const e=document.getElementById(id);/* la tarjeta ISR oculta conserva texto de un escenario 151 anterior (comportamiento de main): solo se compara si está visible */const card=e?.closest('#isrInsightCard');return card&&getComputedStyle(card).display==='none'?'(oculta)':e?.textContent})
  }));
  const setCase=async(p,data)=>{
    await p.evaluate(data=>{
      for(const [id,value] of Object.entries(data)){
        const el=document.getElementById(id);if(el.type==='checkbox')el.checked=value;else el.value=String(value);
      }
      userEditedPMT=true;
      document.getElementById('regimenFiscal').dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('ingresoMensualCliente').dispatchEvent(new Event('input',{bubbles:true}));
      if(window.GaPresentation)GaPresentation.refresh({force:true});else{updateSuggestion();calcAccum();}
    },data);
    await wait(200);
  };
  try{
    await load(page,origin);
    await page.screenshot({path:path.join(output,'intro-desktop.png')});
    assert.equal(await page.locator('.ga-card').evaluate(el=>Math.round(el.getBoundingClientRect().width)),1440,'Advisory uses full viewport width');
    assert.equal(await page.locator('.ga-intro-portrait').count(),0);
    await page.locator('#gaOpenResources').click();await wait(150);
    const panel=await page.locator('.ga-resources-panel-card').boundingBox();
    assert.deepEqual([Math.round(panel.width),Math.round(panel.height)],[1440,900]);
    await page.screenshot({path:path.join(output,'resources-desktop.png')});
    await page.locator('#gaAllSlides').click();
    const resourceBefore=await page.locator('#gaSlideImage').getAttribute('src');
    await page.keyboard.press('ArrowRight');await wait(100);
    assert.notEqual(await page.locator('#gaSlideImage').getAttribute('src'),resourceBefore);
    assert.equal(await page.locator('#gaSupportContent').getAttribute('data-view'),'retirement');
    await page.screenshot({path:path.join(output,'support-retirement-desktop.png')});
    for(let i=0;i<4;i++){await page.locator('#gaSlideNext').click();await wait(60)}
    assert.equal(await page.locator('#gaSupportContent').getAttribute('data-view'),'stages');
    await page.screenshot({path:path.join(output,'support-stages-desktop.png')});
    await page.locator('[data-support-view="investment"]').click();
    await page.screenshot({path:path.join(output,'support-investment-desktop.png')});
    await page.keyboard.press('Escape');
    await page.locator('[data-support-view="bonus"]').click();
    assert.equal(await page.locator('#gaSupportContent').getAttribute('data-view'),'bonus');
    await page.screenshot({path:path.join(output,'support-bonus-desktop.png')});
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#gaSupportContent').getAttribute('data-view'),'stages');
    await page.locator('[data-support-view="fiscal"]').click();
    await page.screenshot({path:path.join(output,'support-fiscal-desktop.png')});
    await page.keyboard.press('Escape');
    await page.locator('[data-support-view="costs"]').click();
    await page.screenshot({path:path.join(output,'support-costs-desktop.png')});
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#gaResourcesPanel').evaluate(el=>el.classList.contains('show')),false);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'gaOpenResources');
    assert(await page.evaluate(()=>GaShell.scenes.find(s=>s.dataset.scene==='6').dataset.skip==='1'));
    await openCalc(page);
    assert(!await page.locator('#gaPlazoConfirm').evaluate(el=>el.classList.contains('show')));
    assert(await page.locator('#captureView').isVisible());
    assert(await page.locator('#resultsView').isVisible());
    await page.screenshot({path:path.join(output,'calculator-desktop.png')});
    assert(await page.locator('#gaProjectionGraph #chartCanvas').isVisible());
    assert.equal(await page.locator('#gaProjectionMilestones section').count(),3);
    assert.equal(await page.locator('#gaPane-projection .plan-strip').count(),0);
    assert.equal(await page.locator('#gaPane-detail .plan-strip').count(),1);
    assert((await page.locator('#gaProjectionMilestones').innerText()).includes('Fin de aportaciones'));
    assert(!(await page.locator('#gaProjectionMilestones').innerText()).includes('Etapa'));
    assert(await page.locator('#edad').evaluate(el=>el.readOnly));
    assert((await page.locator('#gaCalculatorTitle').innerText()).startsWith('Cliente,'));
    await page.locator('#gaMoreSettings').click();
    assert(await page.locator('#gaCalculatorSettings #rate').isVisible());
    assert(await page.locator('#gaCalculatorSettings').evaluate(el=>Math.abs(el.getBoundingClientRect().left-(innerWidth-el.getBoundingClientRect().width)/2)<2),'Settings dialog is centered');
    await page.screenshot({path:path.join(output,'calculator-settings-desktop.png')});
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'gaMoreSettings');
    // Con el 10 % por defecto este escenario ya no tiene brecha; el caso de prueba fija 8.8 % para ejercitar el flujo de brecha.
    await page.evaluate(()=>{const r=document.getElementById('rate');r.value='8.8';r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))});await wait(300);
    await page.locator('#gaTab-gap').click();
    await page.screenshot({path:path.join(output,'calculator-gap-desktop.png')});
    assert((await page.locator('#gaProjectionGap').innerText()).includes('Brecha'));
    await page.locator('#gaTrySuggested').click();await wait(350);
    assert(await page.evaluate(()=>Math.abs(chart.data.datasets[0].data.at(-1)-chart.data.datasets[1].data.at(-1))<100),'Suggested contribution reaches the same capital target under the original non-deductible assumptions');
    await page.locator('#gaTab-projection').click();
    await page.locator('#pmt').fill('3000');await wait(350);
    const before=await page.locator('#keyFondoPlan').innerText();
    await page.locator('#pmt').fill('5000');await wait(350);
    assert.notEqual(await page.locator('#keyFondoPlan').innerText(),before,'input updates without simulation button');
    assert.equal(await page.evaluate(()=>GaPresentation.isCurrent()),true);
    const chartBefore=await page.evaluate(()=>chart.data.datasets[0].data.at(-1));
    await page.locator('#pmt').fill('6000');await wait(350);
    assert.notEqual(await page.evaluate(()=>chart.data.datasets[0].data.at(-1)),chartBefore,'chart updates with inputs');
    await page.locator('#pmt').fill('');await wait(250);
    assert.equal(await page.evaluate(()=>GaPresentation.isCurrent()),false);
    assert.equal(await page.locator('#printBtn').isDisabled(),true,'stale projection cannot be exported');
    await page.locator('#pmt').fill('3000');await wait(350);
    assert.equal(await page.locator('#printBtn').isDisabled(),false);
    await page.locator('#gaTab-detail').click();
    await page.locator('#editBtn').click();
    await page.locator('#gaTab-projection').click();
    assert(await page.locator('#resultsView').isVisible(),'adjust leaves results visible');

    if(baseline){
      const old=await make();await load(old,origin+'/baseline/index.html');await openCalc(old);
      const cases=[
        {regimenFiscal:'93',edad:32,years:15,metaHoy:25000,pmt:3000,lumpSum:0,rate:8.8,inflation:4,reinvertISR:false},
        {regimenFiscal:'151',edad:36,years:25,metaHoy:30000,pmt:3500,lumpSum:0,rate:10,inflation:4,ingresoMensualCliente:45000,reinvertISR:true},
        {regimenFiscal:'ninguno',edad:45,years:10,metaHoy:32000,pmt:7500,lumpSum:100000,rate:10,inflation:5,reinvertISR:false},
        {regimenFiscal:'151',edad:35,years:20,metaHoy:40000,pmt:5000,lumpSum:0,rate:8.8,inflation:4,ingresoMensualCliente:100000,reinvertISR:true},
        {regimenFiscal:'151',edad:35,years:20,metaHoy:40000,pmt:5000,lumpSum:0,rate:8.8,inflation:4,ingresoMensualCliente:100000,reinvertISR:false},
        {regimenFiscal:'151',edad:29,years:30,metaHoy:60000,pmt:50000,lumpSum:250000,rate:8.8,inflation:4,ingresoMensualCliente:50000,reinvertISR:true},
        {regimenFiscal:'93',edad:59,years:15,metaHoy:20000,pmt:2500,lumpSum:250000,rate:8.8,inflation:4,reinvertISR:false},
        {regimenFiscal:'ninguno',edad:40,years:15,metaHoy:32000,pmt:3000,lumpSum:0,rate:0,inflation:0,reinvertISR:false}
      ];
      for(const data of cases){await setCase(old,data);await setCase(page,data);assert.deepEqual(await values(page),await values(old),'all original financial outputs remain identical')}
      console.log(`PASS: ${cases.length} financial scenarios match the original, including report and both detail tables.`);
      await old.close();
    }
    await setCase(page,{regimenFiscal:'93',edad:32,years:15,metaHoy:25000,pmt:3000,lumpSum:0,rate:8.8,inflation:4,reinvertISR:false});
    await page.setViewportSize({width:1366,height:768});await page.evaluate(()=>window.scrollTo(0,0));await wait(200);
    await page.screenshot({path:path.join(output,'calculator-laptop.png')});
    for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1024,height:768}]){
      await page.setViewportSize(viewport);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow');
      assert(await page.locator('#captureView').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Controls have no internal scrolling');
      assert(await page.locator('#resultsView').evaluate(el=>el.clientHeight>100),'Results have space in the viewport');
    }
    await page.setViewportSize({width:390,height:844});
    await page.locator('#captureView').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(output,'calculator-mobile.png')});
    assert(await page.locator('#pmt').isVisible());
    const toolbarTop=await page.locator('.calculator-toolbar').evaluate(el=>el.getBoundingClientRect().top);
    await page.locator('#pmt').fill('4000');await wait(350);
    assert((await page.locator('#gaProjectedIncome').innerText()).includes('/mes'));
    await page.locator('#gaTab-detail').click();
    await page.locator('#resultsView').evaluate(el=>el.scrollTop=400);
    assert.equal(await page.locator('.calculator-toolbar').evaluate(el=>el.getBoundingClientRect().top),toolbarTop,'Controls stay fixed while results scroll');
    await page.screenshot({path:path.join(output,'results-mobile.png')});
    await page.locator('#gaExitToShell').click();await wait(1200);
    await page.evaluate(()=>GaShell.show(0));await wait(300);
    await page.screenshot({path:path.join(output,'intro-mobile.png')});
    await page.locator('#gaOpenResources').click();await wait(100);
    await page.screenshot({path:path.join(output,'resources-mobile.png')});
    await page.setViewportSize({width:844,height:390});await wait(500);
    await page.screenshot({path:path.join(output,'resources-mobile-landscape.png')});
    await page.locator('#gaAllSlides').click();await page.locator('#gaSlideNext').click();await wait(150);
    await page.screenshot({path:path.join(output,'support-retirement-landscape.png')});
    await page.setViewportSize({width:390,height:844});await wait(200);
    await page.screenshot({path:path.join(output,'support-retirement-mobile.png')});
    assert(await page.locator('#gaSupportContent').evaluate(el=>el.scrollWidth<=el.clientWidth),'Native support fits phone width');
    for(const view of ['ppr','investment','stages','bonus','costs','fiscal']){
      await page.evaluate(view=>GaSupport.show(view),view);await wait(100);
      assert(await page.locator('#gaSupportContent').evaluate(el=>el.scrollWidth<=el.clientWidth),view+' fits phone width');
      await page.screenshot({path:path.join(output,'support-'+view+'-mobile.png')});
    }
    await page.setViewportSize({width:844,height:390});await wait(200);
    assert.equal(await page.locator('.ga-resources-panel-card').evaluate(el=>Math.round(el.getBoundingClientRect().height)),390);
    const blank=await make();await load(blank,origin);
    await blank.evaluate(()=>{
      for(const [id,value] of Object.entries({gaName:'Cliente de prueba',gaAge:'32',gaRetireAge:'65',gaGoal:'25000',gaPmt:'',gaTax:'93'}))document.getElementById(id).value=value;
      GaShell.show(GaShell.scenes.findIndex(s=>s.dataset.scene==='5'));
    });
    assert.equal(await blank.evaluate(()=>GaShell.scenes[GaShell.nextIdx()].dataset.scene),'7','Main flow skips the old reality page');
    await blank.evaluate(()=>GaShell.openProposal());await wait(1100);
    assert(await blank.locator('#captureView').isVisible());
    assert.equal(await blank.evaluate(()=>GaPresentation.isCurrent()),false,'A new diagnosis asks for sustainable contribution in the calculator');
    await blank.locator('#pmt').fill('3000');await wait(350);
    assert.equal(await blank.evaluate(()=>GaPresentation.isCurrent()),true);
    await blank.close();
    const identified=await make();await load(identified,origin);
    await identified.evaluate(()=>{
      window.__testSaved=[];
      window.GarbaAccess={call:async(action,payload)=>{if(action==='advisory_save')window.__testSaved.push(payload);return {revision:window.__testSaved.length}}};
      window.garbaIdentified=true;
      window.__gaKnown={nom:'Cliente de prueba',edad:32,edadR:65,des:25000,ahorro:3000,reg:'NOM',dolor:['Retiro'],meta:['Seguridad'],porque:['Familia'],condicion:['Flexibilidad'],freno:['Tiempo']};
      window.__gaAdvisoryBoot={revision:0};GaV2.boot();
    });
    await openCalc(identified);await wait(1100);
    assert(await identified.evaluate(()=>GaV2._state.escenarios.length>0),'Identified session records the completed projection');
    await identified.locator('#pmt').fill('6000');await wait(1400);
    assert.equal(await identified.evaluate(()=>GaV2._state.escenarios.at(-1).in.pmt),6000,'History records live input');
    const historyCount=await identified.evaluate(()=>GaV2._state.escenarios.length);
    await identified.locator('#pmt').fill('');await wait(1100);
    assert.equal(await identified.evaluate(()=>GaV2._state.escenarios.length),historyCount,'Incomplete live input does not add a stale scenario');
    assert(await identified.evaluate(()=>window.__testSaved.length>0),'Identified saving reaches the mocked service');
    await identified.evaluate(()=>document.querySelector('#gaV2Known button.ga-v2-link').click());
    assert(await identified.evaluate(()=>GaShell.scenes.find(s=>s.dataset.scene==='6').dataset.skip==='1'),'Deepening a known diagnosis still keeps reality in the calculator');
    await identified.close();

    await require('./lienzo-checks.cjs')({make,load,origin,output,wait});
    await require('./ficha-checks.cjs')({make,load,origin,output,wait});
    await require('./ficha-docs-checks.cjs')({make,load,origin,output,wait});
    const profile=await make();await profile.setViewportSize({width:390,height:844});await load(profile,origin+'/asesor/',false);
    assert(await profile.locator('h1').innerText()==='Christian Iván García Barragán');
    assert(await profile.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    await profile.screenshot({path:path.join(output,'advisor-profile-390.png')});
    await profile.close();
    assert.deepEqual(errors,[],'No browser runtime errors');
    console.log('PASS: full-width advisory, full-screen resources, keyboard return, live input/results/chart, stale-output protection, fixed controls, result tabs, responsive layouts.');
    console.log('Screenshots:',output);
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(error=>{console.error(error);process.exitCode=1;server.close()});
