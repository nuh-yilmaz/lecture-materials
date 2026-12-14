// Mission count check (engine 2026-12b; 2026-12a: 2–3): the author check expects 1–3 missions per deck, N–3·N for N decks.
// Usage: node mcount.js <base url> (serves midoff.html: 1 deck, 2 missions; decks.html: 2 decks, 2 missions; nomission.html).
// "?nm=N" loads a copy whose mission list repeats the 2 example missions N times (only the input of the check changes).
const {chromium}=require('playwright'); const H=process.argv[2];
const out=[]; const ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m);
const OLD='const M7_TASKS=MISSIONS?ORDER.filter(k=>M[k]&&M[k].mission):[];';
const NEW='const M7_TASKS=(()=>{ const a=MISSIONS?ORDER.filter(k=>M[k]&&M[k].mission):[], n=+new URLSearchParams(location.search).get("nm"), r=[]; for(let i=0;i<n;i++) r.push(a[i%a.length]); return r; })();';
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1200,height:900}});
  await ctx.route(/fonts\.|example\.invalid/,r=>r.abort());
  let replaced=0;
  await ctx.route(/\?nm=\d+$/,async r=>{ const res=await r.fetch(); let t=await res.text(); if(t.split(OLD).length===2){ t=t.replace(OLD,NEW); replaced++; } r.fulfill({response:res,body:t}); });
  const p=await ctx.newPage(); let warns=[], errs=[];
  p.on('console',m=>{ if(m.type()==='warning'&&/^M7:/.test(m.text())) warns.push(m.text()); if(m.type()==='error'&&!/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('pageerror',e=>errs.push(e.message));
  const load=async f=>{ warns=[]; errs=[]; await p.goto(H+'/'+f); await p.waitForTimeout(300); return warns; };
  let w=await load('midoff.html');
  ok(w.length===0&&errs.length===0,'1 deck, 2 missions: no M7 warning, no console error '+w.join(' | ')+errs.join(' | '));
  w=await load('midoff.html?nm=3'); ok(replaced===1&&w.length===0&&errs.length===0,'1 deck, 3 missions: no warning, no error '+errs.join(' | '));
  w=await load('midoff.html?nm=1'); ok(w.length===0&&errs.length===0,'1 deck, 1 mission: no warning (1–3 per deck since 2026-12b) '+w.join(''));
  w=await load('midoff.html?nm=4'); ok(w.length===1&&/1–3 missions per deck/.test(w[0])&&/has 4 missions for 1 deck \(expected 1–3\)/.test(w[0]),'1 deck, 4 missions: warning "expected 1–3": '+w.join(''));
  w=await load('decks.html');
  ok(w.length===0&&errs.length===0,'2 decks, 2 missions: no warning (expected 2–6) '+w.join('')+errs.join(' | '));
  w=await load('decks.html?nm=1'); ok(w.length===1&&/has 1 mission for 2 decks \(expected 2–6\)/.test(w[0]),'2 decks, 1 mission: warning "expected 2–6": '+w.join(''));
  w=await load('decks.html?nm=4'); ok(w.length===0&&errs.length===0,'2 decks, 4 missions (as Unit II): no warning, no error '+errs.join(' | '));
  w=await load('decks.html?nm=6'); ok(w.length===0,'2 decks, 6 missions: no warning');
  w=await load('decks.html?nm=7'); ok(w.length===1&&/has 7 missions for 2 decks \(expected 2–6\)/.test(w[0]),'2 decks, 7 missions: warning: '+w.join(''));
  w=await load('late10.html'); ok(w.length===1&&/has 2 missions for 10 decks \(expected 10–30\)/.test(w[0]),'10 decks, 2 missions: warning "expected 10–30": '+w.join(''));
  ok(replaced===7,"every ?nm copy had the mission list line once ("+replaced+" of 7)");
  w=await load('nomission.html'); ok(w.length===0,'MISSIONS=false: no M7 warning');
  await b.close(); console.log(out.join('\n'));
})().catch(e=>{console.log(out.join('\n')+'\nCRASH '+e.message); process.exit(1);});
