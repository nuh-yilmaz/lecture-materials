// Phone width (iPhone 13, 390 px): long match and fill options must not widen the test column. Usage: node longopt.js <file>
const {chromium,devices}=require('playwright'); const out=[]; const ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch(); const c=await b.newContext({...devices['iPhone 13']}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await c.route(/fonts\.|example\.invalid/,r=>r.abort());
await p.goto('file://'+process.argv[2]+'#test'); await p.waitForTimeout(400);
for(const m of ['pre','post']){
  await p.evaluate(m=>{document.querySelector('#qmode button[data-m="'+m+'"]').click();},m); await p.waitForTimeout(300);
  const n=await p.evaluate(()=>{ const long='uzun seçenek / long option '.repeat(5); let k=0;
    document.querySelectorAll('#quiz .match select, #quiz .fblank select').forEach(s=>{ if(s.options.length>1){ s.options[1].text=long; s.value=s.options[1].value; k++; } }); return k; });
  await p.waitForTimeout(100);
  const sw=await p.evaluate(()=>document.documentElement.scrollWidth);
  ok(n>0,m+': long text set in '+n+' match and fill boxes'); ok(sw<=390,m+': no horizontal scroll at 390 px with long options: '+sw);
}
ok(errs.length===0,'no script errors '+JSON.stringify(errs));
console.log(out.join('\n')); await b.close();})();
