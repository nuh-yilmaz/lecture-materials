// Delayed test with chapter decks (engine 2026-12b): k = LATE_CAP ÷ decks items per deck (LATE_CAP 12), chosen by the
// deck's late:[item numbers]; a part with fewer items than its deck is scaled to 100; total = mean of the parts.
// Usage: node latecap.js <base url> (serves late3.html, late3nolist.html, late3bad.html, late10.html, decks.html).
// Template items per deck: 1 mcq 4 · 2 tf 10 · 3 order 16 · 4 match 15 · 5 fill 15 · 6 order 24.
const {chromium}=require('playwright'); const H=process.argv[2];
const out=[]; const ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m);
const rec=t=>({raw:{ans:[],conf:[]},qs:[],auto:50,self:{},fb:null,mp:null,sent:true,t});
const D=864e5;
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844}});
  const posts=[];
  await ctx.route(/example\.invalid/,r=>{ const q=r.request(); if(q.method()==='POST') posts.push(JSON.parse(q.postData()));
    r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true,"top":[],"items":[],"n":0}'}); });
  await ctx.route(/fonts\./,r=>r.abort());
  const p=await ctx.newPage(); let errs=[], cerr=[], cwarn=[];
  p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  p.on('console',m=>{ const t=m.text(); if(m.type()==='error'&&!/Failed to load resource/.test(t)) cerr.push(t); if(m.type()==='warning'&&/late/.test(t)) cwarn.push(t); });
  const t0=Date.now();
  const load=async(f,st,hash)=>{ await p.goto(H+'/'+f+'#now'); await p.evaluate(st=>{ localStorage.clear(); localStorage.setItem('sim-code','"PHY-7KQ2"'); localStorage.setItem('sim-program','"tip-tr"');
      if(st) localStorage.setItem('tpl-t4',JSON.stringify(st)); },st);
    errs=[]; cerr=[]; cwarn=[]; await p.goto('about:blank'); await p.goto(H+'/'+f+'#'+(hash||'now')); await p.waitForTimeout(300); };
  const txt=async s=>(await p.$(s))?(await p.textContent(s)):'';
  const items=()=>p.$$eval('#quiz .q',e=>e.filter(x=>/^q\d+$/.test(x.id)).length);
  const qtexts=()=>p.$$eval('#quiz .q',e=>e.filter(x=>/^q\d+$/.test(x.id)).map(x=>x.textContent));
  const col=(P,n)=>{ const c=(P.cols||[]).find(x=>x[0]===n); return c?c[1]:undefined; };
  const qcols=P=>(P.cols||[]).map(c=>c[0]).filter(n=>/^Q\d+ [a-z]+ \(\d+\)$/.test(n));
  const noSide=()=>p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth);
  const all3={post1:rec(t0-17*D),post2:rec(t0-16*D),post3:rec(t0-15*D)};

  // ---- 3 decks, late lists given: 4 items per deck, in deck order and item order
  await load('late3.html',null,'now');
  ok(!cerr.length&&!cwarn.length&&!errs.length,'3 decks with late lists: no author-check error or warning '+cerr.concat(cwarn,errs).join(' | '));
  await load('late3.html',{post1:rec(t0-1*D)},'late');
  ok(/«Bölüm 3» son testinden 14 gün sonra açılır\. Ünitenin bütün kısımlarından sorular sorulur\./.test(await txt('#quiz')),'before the last post-test: the new text (items from every part of the unit)');
  await load('late3.html',all3,'late');
  ok(await items()===12&&!(await p.$('.deckhead')),'delayed test: 12 items (4 per deck × 3), no deck title');
  const qt=await qtexts();
  ok(!/\(\d\)/.test(qt[0])&&/\(2\)/.test(qt[4])&&/\(3\)/.test(qt[8])&&/\(3\)/.test(qt[11]),'deck order: items 1–4 from deck 1, 5–8 from deck 2, 9–12 from deck 3');
  ok(await noSide(),'delayed test with 12 items: no sideways scroll at 390 px');
  await p.check('#r-late-4-1'); await p.check('#cf-late-4-1'); await p.click('#qsubmit'); await p.waitForTimeout(150); await p.click('#qforce'); await p.waitForTimeout(200);
  const res=await txt('#qres');
  // d1 [2,4,5,6]: 64 + 8 + 4 = 76, blank → 4/76 = 5.26; d2 [1,2,3,4]: 45 + 8 + 4 = 57, mcq right and sure → (4+2+4)/57 = 17.54; d3 [3,4,5,6]: 70 + 8 + 4 = 82 → 4.88
  ok(/Bölüm 1: 5,26\/100/.test(res)&&/Bölüm 2: 17,54\/100/.test(res)&&/Bölüm 3: 4,88\/100/.test(res)&&/9,23\/100/.test(res),'parts scaled to 100 (5.26, 17.54, 4.88), total = mean 9.23 ('+res.trim().replace(/\s+/g,' ')+')');
  posts.length=0; await p.click('#qsend'); await p.waitForTimeout(400);
  const PL=posts[0]||{};
  ok(PL.course==='template-late'&&PL.test==='late','delayed row goes to tab template-late, Test = late');
  ok(qcols(PL).join('|')==='Q1 tf (10)|Q2 match (15)|Q3 fill (15)|Q4 order (24)|Q5 mcq (4)|Q6 tf (10)|Q7 order (16)|Q8 match (15)|Q9 order (16)|Q10 match (15)|Q11 fill (15)|Q12 order (24)',
    'item columns follow the late lists (d3 [6,3,4,5] sorted to 3,4,5,6): '+qcols(PL).join(' · '));
  ok(col(PL,'Auto total (179)')===4&&col(PL,'Part d1 (100)')===5.26&&col(PL,'Part d2 (100)')===17.54&&col(PL,'Part d3 (100)')===4.88&&col(PL,'Total (100)')===9.23,'delayed row: Auto total (179) 4, parts 5.26 · 17.54 · 4.88, Total 9.23');
  ok(String(col(PL,'Item codes')||'').split(' ').length===12,'delayed row: 12 item codes');
  ok(!errs.length,'no page error '+errs.join(' | '));

  // ---- no late lists: the first 4 items of each deck, one warning per deck
  await load('late3nolist.html',all3,'late');
  ok(cwarn.length===3&&cwarn.every(w=>/^DECKS\[\d\]\.late: the delayed test uses 4 of the deck's 6 items; list them, e\.g\. late:\[1,2,3,4\]/.test(w))&&!cerr.length,'no late lists: 3 warnings, one per deck, naming late:[1,2,3,4] '+cwarn.join(' | ')+cerr.join(' | '));
  ok(await items()===12,'no late lists: still 12 items (first 4 per deck)');
  await p.check('#r-late-0-1'); await p.click('#qsubmit'); await p.waitForTimeout(150); await p.click('#qforce'); await p.waitForTimeout(200);
  posts.length=0; await p.click('#qsend'); await p.waitForTimeout(400);
  ok(qcols(posts[0]||{}).map(n=>n.replace(/^Q\d+ /,'')).join('|')===Array(3).fill('mcq (4)|tf (10)|order (16)|match (15)').join('|'),'no late lists: items 1–4 of each deck');

  // ---- wrong late lists: author check errors, first 4 items used
  await load('late3bad.html',all3,'late');
  ok(cerr.length===2&&/DECKS\[1\]\.late: use exactly 4 different item numbers from 1 to 6 \(LATE_CAP 12 ÷ 3 decks\)/.test(cerr[0])&&/DECKS\[2\]\.late: use exactly 4/.test(cerr[1])&&!errs.length,'wrong lists (an item twice; 2 instead of 4): 2 author-check errors, page runs '+cerr.join(' | '));
  ok(await items()===12,'wrong lists: 12 items (first 4 of decks 2 and 3)');

  // ---- 10 decks: 1 item per deck
  await load('late10.html',Object.fromEntries(Array.from({length:10},(_,i)=>['post'+(i+1),rec(t0-(25-i)*D)])),'late');
  ok(!cerr.length&&!cwarn.length&&!errs.length,'10 decks with late:[1]: no author-check error or warning '+cerr.concat(cwarn,errs).join(' | '));
  ok(await items()===10,'10 decks: 10 items (1 per deck)');
  await p.check('#r-late-0-1'); await p.check('#cf-late-0-1'); await p.click('#qsubmit'); await p.waitForTimeout(150); await p.click('#qforce'); await p.waitForTimeout(200);
  posts.length=0; await p.click('#qsend'); await p.waitForTimeout(400);
  const P10=posts[0]||{};
  // each part: mcq 4 + 2 + 4 = 10; deck 1 right and sure → 10/10 = 100; decks 2–10 blank → 4/10 = 40; total (100 + 9 × 40) / 10 = 46
  ok(qcols(P10).length===10&&qcols(P10).every(n=>/mcq \(4\)$/.test(n))&&col(P10,'Part d1 (100)')===100&&col(P10,'Part d10 (100)')===40&&col(P10,'Total (100)')===46,'10 decks: 10 mcq items, parts 100 and 9 × 40, Total 46 ('+col(P10,'Total (100)')+')');

  // ---- 2 decks: LATE_CAP 12 gives all 6 items per deck, as engine 2026-12a (no list needed, no warning)
  await load('decks.html',{post1:rec(t0-20*D),post2:rec(t0-15*D)},'late');
  ok(await items()===12&&!cwarn.length&&!cerr.length,'2 decks: 12 items (all 6 per deck), no late warning');
  await b.close(); console.log(out.join('\n'));
})().catch(e=>{console.log(out.join('\n')+'\nCRASH '+e.message); process.exit(1);});
