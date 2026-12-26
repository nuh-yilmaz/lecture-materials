// Apps Script 2026-12c: queue and one write for all waiting results, with real simultaneous requests (gasload.js).
// Usage: node gas_queue.js <Code.gs> [<older Code.gs> to compare]   (about 40 s; 20 times faster than Google)
const {start}=require('./gasload.js'), {load}=require('./gasmock.js'); const CODE=process.argv[2], OLD=process.argv[3];
const out=[]; const ok=(c,m)=>{ out.push((c?'PASS ':'FAIL ')+m); }; const wait=ms=>new Promise(z=>setTimeout(z,ms));
const reply=r=>{ try{ return JSON.parse(r.text); }catch(e){ return null; } };
const row=(i,x={})=>({schema:2,course:'full-hall',alias:'PHY-'+String(i).padStart(4,'0'),test:'pre',cols:[['Q1 mcq (4)',i%5],['A1','=B'+i],['K1 parts',i%2?'01101':'00010'],['Lecturer',null],['Version','v1'],['Language','TR']],...x});
const table=s=>s.rows.slice(1).map(r=>r.map((v,j)=>j?String(v):'').join('|')).sort().join('\n');
// what the page does (engine 2026-12c): the same row again after a random, growing wait, until {ok:true}
async function page(g,d,tries=30){ let w=2000; for(let n=1;n<=tries;n++){ const a=reply(await g.post(d)); if(a&&a.ok===true) return n; await wait(w*(.5+Math.random())/g.speed); w=Math.min(30000,w*2); } return 0; }
async function hall(g,n,ms,make=row){ const t=g.now(); const r=await Promise.all([...Array(n)].map(async(_,i)=>{ await wait(ms*i/n/g.speed); const k=await page(g,make(i)); return {k,at:g.now()-t}; })); return {saved:r.filter(x=>x.k).length,most:Math.max(...r.map(x=>x.k)),last:Math.max(...r.map(x=>x.at))}; }
const once=(g,tab)=>{ const k=g.book[tab].rows.slice(1).map(r=>r[1]+'|'+r[2]); return new Set(k).size===k.length; };
async function part(name,opt,f){ const g=await start({code:CODE,speed:20,...opt}); try{ await f(g); }catch(e){ out.push('CRASH '+name+' '+e.stack); } await g.close(); }
(async()=>{
  const one=load(CODE); [...Array(120)].forEach((_,i)=>one.post(row(i)));   // the same rows, one after another
  if(OLD){ const o=load(OLD); [...Array(120)].forEach((_,i)=>o.post(row(i))); ok(table(o.book['full-hall'])===table(one.book['full-hall'])&&o.H('full-hall').join()===one.H('full-hall').join(),'120 rows one after another: same tab and same cells as with the older script'); }
  await Promise.all([
  part('hall',{},async g=>{
    const r=await hall(g,120,3000); const T=g.book['full-hall'];
    ok(r.saved===120&&T.rows.length===121&&once(g,'full-hall'),`120 results in 3 s: ${r.saved} accepted, ${T.rows.length-1} rows, no double code (last after ${Math.round(r.last/1000)} s, at most ${r.most} tries)`);
    ok(table(T)===table(one.book['full-hall']),'every cell is the same as when the rows are written one after another');
    ok(g.stat.writes<60&&g.stat.most>=5,`${g.stat.writes} writes for 120 rows, at most ${g.stat.most} rows in one write`);
    ok([...g.cache.keys()].filter(k=>k[0]==='q').length===0,'the queue is empty afterwards');
    ok(T.rows.slice(1).every((_,i)=>T.fmt[(i+2)+',1']==='date and time'),'every Timestamp cell shows date and time, also in rows written together'); }),
  part('twice',{},async g=>{
    await g.post(row(0,{course:'twice'})); const T=g.book.twice; T.rows[1][6]='note of the lecturer';
    const a=await Promise.all([...Array(12)].map(async(_,k)=>{ await wait(k*40/20*5); return reply(await g.post(row(k%2,{course:'twice',cols:[['Q1 mcq (4)',k],['K1 parts','00110'],['Lecturer',null]]}))); }));
    const s0=T.rows.find(r=>r[1]==='PHY-0000'), s1=T.rows.find(r=>r[1]==='PHY-0001');
    ok(a.every(x=>x&&x.ok)&&T.rows.length===3&&s0[3]===10&&s1[3]===11,'the same code and test sent 6 times at once: one row, the newest result stays ('+[T.rows.length-1,s0[3],s1[3]].join(', ')+')');
    ok(s0[6]==='note of the lecturer','a lecturer cell stays when its row is written again in a batch'); ok(s0[5]==="'00110"&&s1[5]==="'00110",'part marks stay text'); }),
  part('mixed',{},async g=>{
    const jobs=[...Array(24)].map((_,i)=>i%4===0?row(i,{course:'tab-a'}):i%4===1?row(i,{course:'tab-b-quiz',test:'mid1',cols:[['R1',1],['S1',.5]]}):i%4===2?{course:'tab-old',alias:'NF-'+i,test:'pre',s1:20,total:i}:row(i,{course:'tab-a',cols:'x'}));
    const a=(await Promise.all(jobs.map(d=>g.post(d)))).map(reply), at=k=>a.filter((_,i)=>i%4===k);
    ok(at(0).every(x=>x.ok&&x.schema===2)&&g.book['tab-a'].rows.length===7&&at(1).every(x=>x.ok)&&g.book['tab-b-quiz'].rows.length===7,'two tabs in the same batch: 6 rows in each');
    ok(at(2).every(x=>x.ok&&x.schema===1)&&g.book['tab-old'].rows.length===7&&g.book['tab-old'].rows[0].length===17,'old pages (schema 1): 6 rows in the 17 old columns');
    ok(at(3).every(x=>x&&x.ok===false&&x.error==='bad cols'),'a wrong message is refused alone, the others of the batch are saved');
    ok(reply(await g.post('no json')).ok===false&&reply(await g.get({board:'tab-b-quiz',test:'mid1',n:'5'})).n===6,'broken text is refused; the board counts the 6 rows'); }),
  part('cache',{},async g=>{
    g.faults.loseCache=.4; let r=await hall(g,60,2000,i=>row(i,{course:'loses'})); ok(r.saved===60&&g.book.loses.rows.length===61&&once(g,'loses'),'the cache loses 4 of 10 entries: 60 of 60 saved, no double code'); g.faults.loseCache=0;
    g.faults.noCache=true; r=await hall(g,25,4000,i=>row(i,{course:'none'})); ok(r.saved===25&&g.book.none.rows.length===26&&once(g,'none'),'no cache at all: 25 of 25 saved, no double code'); }),
  part('stopped',{},async g=>{
    let left=3; g.faults.die=l=>l.some(([,op,a])=>op==='setValues'&&a[1].length>1)&&left-->0; const r=await hall(g,60,2000,i=>row(i,{course:'dies'}));
    ok(left<=0&&r.saved===60&&g.book.dies.rows.length===61&&once(g,'dies'),'Google stops 3 requests in the middle of a batch: 60 of 60 saved, no double code'); g.faults.die=null;
    g.faults.refuse=l=>l.some(([,op,a])=>op==='setValues'?a[1].some(x=>x.includes('PHY-0007')):op==='appendRow'&&a[0].includes('PHY-0007')); const a=await Promise.all([...Array(20)].map((_,i)=>g.post(row(i,{course:'poison'})))), A=a.map(reply), T=g.book.poison.rows.map(x=>x[1]);
    ok(A.every((x,i)=>x&&(i===7?x.ok===false:x.ok===true||x.error==='busy'))&&A.every((x,i)=>!x.ok||T.includes(row(i).alias))&&!T.includes('PHY-0007'),`a result that the Sheet refuses does not stop the others (${A.filter(x=>x.ok).length} of 19 saved at the first try)`); }),
  part('broken',{},async g=>{ await g.post(row(0,{course:'broken'})); g.book.broken.rows[0]=['x','y','z']; let bad=0; const T0=g.now(), stop=[...Array(4)].map(async(_,k)=>{ while(g.now()-T0<12000){ const a=reply(await g.post(row(900+k,{course:'broken'}))); if(a&&/missing column/.test(a.error)) bad++; await wait(20); } });
    const r=await hall(g,100,4000,i=>row(i,{course:'healthy'})); await Promise.all(stop); ok(r.saved===100&&g.book.healthy.rows.length===101&&g.stat.writes<60&&bad>0,`a tab without its columns does not slow the others: 100 of 100 saved with ${g.stat.writes} writes; its own results are refused (${bad})`); }),
  part('old pages',{lat:{write:3000}},async g=>{ const a=(await Promise.all([...Array(28)].map((_,i)=>g.post(row(i,{course:'once'}))))).map(reply); await g.post(row(99,{course:'once'}));
    ok(g.book.once.rows.length===30&&once(g,'once'),`pages that send only once: 28 at the same moment, all rows in the Sheet (${a.filter(x=>x&&x.ok).length} answered in time)`); }),
  part('busy',{lat:{write:3000}},async g=>{
    const seen=[]; const a=await Promise.all([...Array(80)].map(async(_,i)=>{ await wait(i*3); const r=await g.post(row(i,{course:'slow'})); const x=reply(r); if(x&&x.ok) seen.push(g.book.slow&&g.book.slow.rows.some(q=>q[1]===row(i).alias)); return {r,x}; }));
    ok(seen.length>0&&seen.every(Boolean),`{ok:true} only when the row is in the Sheet (${seen.length} answers looked at when they came)`);
    ok(a.some(z=>z.r.status===429)&&a.every(z=>!z.x||z.x.ok===true||z.x.error==='busy'),'above 30 requests: Google\'s error page; no other refusal than "busy"'); }),
  part('rem',{},async g=>{ const a=await Promise.all([g.post({schema:'rem',course:'introduction',email:'a@b.co',days:14,lang:'tr'}),g.post({schema:'rem',course:'introduction',email:'c@d.co',days:14,lang:'en'}),...[...Array(10)].map((_,i)=>g.post(row(i,{course:'with-rem'})))]);
    let mail=false; for(const c of g.cache.values()) if(/@/.test(c.v)) mail=true;
    ok(a.every(x=>reply(x).ok)&&g.book.reminders.rows.length===3&&g.book['with-rem'].rows.length===11&&!mail,'reminders between results: 2 rows; no e-mail address in the cache'); }),
  part('grid',{},async g=>{ await g.post(row(0,{course:'long'})); const T=g.book.long; while(T.rows.length<995) T.rows.push(['',`PHY-X${T.rows.length}`,'pre']);
    const r=await hall(g,20,200,i=>row(i+1,{course:'long'})); ok(r.saved===20&&T.rows.length===1015&&T.max>=1015,'the tab grows past its 1,000 rows'); })
  ]);
  console.log(out.join('\n'));
})();
