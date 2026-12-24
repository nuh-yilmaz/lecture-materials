// Leaving the test page while a result is being sent (sendResult in engine2.js, fix of 2026-12-24).
// Usage: node sendleave.js <page url> [<page url> …]   (pages with a SHEET_URL; every request to it is caught here, no real row is sent)
const {chromium}=require('playwright'); const out=[]; const ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m);
const wait=ms=>new Promise(z=>setTimeout(z,ms));
async function page(b,url){
  const errs=[], posts=[], st={fail:false,hold:null};
  const ctx=await b.newContext({viewport:{width:1100,height:800}});
  await ctx.route(u=>!/^(127\.0\.0\.1|localhost)$/.test(u.hostname),async r=>{
    if(r.request().method()!=='POST') return r.abort();
    posts.push(JSON.parse(r.request().postData()).test); if(st.hold) await st.hold;
    return st.fail?r.abort():r.fulfill({status:200,body:'ok'}); });
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>errs.push(e.message)); await p.goto(url+'#pre'); await p.waitForSelector('#qsubmit');
  const go=async h=>{ await p.evaluate(x=>{ location.hash=x; },h); await wait(150); };
  const answer=async mode=>{ await go(mode); if(await p.locator('#prog').count()) await p.selectOption('#prog',{index:1});
    await p.evaluate(()=>{ document.querySelector('#quiz input[id^="r-"],#quiz input[id^="tf-"]').checked=true; });
    await p.click('#qsubmit'); await p.click('#qforce'); await p.waitForFunction(()=>!document.querySelector('#sendbox').hidden); };
  // press "send" and stop with the request on its way; the returned function lets the reply through
  const send=async fail=>{ let free; st.fail=!!fail; st.hold=new Promise(z=>free=z); const n=posts.length; await p.click('#qsend');
    for(let i=0;i<50&&posts.length===n;i++) await wait(20); return async()=>{ free(); await wait(250); }; };
  const sent=mode=>p.evaluate(m=>{ for(const k of Object.keys(localStorage)){ let v; try{ v=JSON.parse(localStorage[k]); }catch(e){ continue; } const r=v&&(v[m]||v[m+'1']); if(r&&r.raw) return !!r.sent; } return null; },mode), msg=()=>p.evaluate(()=>(document.querySelector('#sendmsg')||{}).textContent);
  return {p,ctx,errs,posts,hold:h=>{ st.hold=h; },go,answer,send,sent,msg};
}
async function check(b,url){
  const nm=new URL(url).pathname.replace(/^\/|\/?index\.html$/g,'')+': ';
  { const x=await page(b,url);
    await x.answer('pre'); let free=await x.send(true); await x.go('now'); await free();
    ok(x.errs.length===0,nm+'failed sending after leaving for the Now page: no script error '+JSON.stringify(x.errs));
    await x.go('pre'); ok(!(await x.sent('pre'))&&await x.p.isEnabled('#qsend'),nm+'the result is not marked as sent and can be sent again');
    x.errs.length=0; free=await x.send(); await x.go('now'); await free();
    ok(x.errs.length===0,nm+'reply after leaving for the Now page: no script error '+JSON.stringify(x.errs));
    ok(await x.sent('pre')&&x.posts.length===2,nm+'the result is marked as sent');
    await x.go('pre'); ok(await x.p.isDisabled('#qsend')&&/PHY-/.test(await x.msg()),nm+'back on the test: shown as sent, button off');
    await x.ctx.close(); }
  { const x=await page(b,url);
    await x.answer('pre'); await x.answer('post'); await x.go('pre');
    const free=await x.send(); await x.go('post'); const before=await x.msg(); await free();
    ok(await x.sent('pre')&&!(await x.sent('post'))&&await x.msg()===before,nm+'reply of the pre-test on the post-test screen: its message does not change');
    ok(await x.p.evaluate(()=>[...document.querySelectorAll('[data-rb],[data-fb]')].every(e=>!e.disabled)&&[...document.querySelectorAll('[data-mp]')].every(e=>!e.readOnly)),nm+'the feedback form of the post-test stays open');
    ok(x.errs.length===0,nm+'no script errors '+JSON.stringify(x.errs)); await x.ctx.close(); }
  { const x=await page(b,url);
    await x.answer('pre'); const free=await x.send(); await x.p.click('#lang button[data-l="en"]'); await free();
    ok(await x.p.isDisabled('#qsend')&&/PHY-/.test(await x.msg()),nm+'TR | EN switch while sending: the new screen shows "sent", button off');
    ok(x.errs.length===0,nm+'no script errors '+JSON.stringify(x.errs)); await x.ctx.close(); }
  { const x=await page(b,url), p=x.p;   // mini-quiz: round 1 is sent by itself after the last question; the student goes to the Now page at once
    if(await p.locator('#prog').count()) await p.selectOption('#prog',{index:1});
    await x.go('mid1'); let free; const hold=new Promise(z=>free=z); await p.click('#kstart');
    for(let i=0;i<3;i++){ await p.waitForSelector('[data-k],[data-tf],#kgo'); if(i===2) x.hold(hold); await p.locator('[data-k],[data-tf],#kgo').first().click(); await p.click('#knext'); }
    await p.waitForSelector('#sendmsg'); for(let i=0;i<50&&!x.posts.length;i++) await wait(20);
    await x.go('now'); free(); await wait(250);
    ok(x.errs.length===0&&x.posts.join()==='mid1',nm+'mini-quiz, reply after leaving for the Now page: no script error '+JSON.stringify(x.errs));
    await x.go('mid1'); ok(await x.sent('mid1')&&await p.isHidden('#qsend')&&/PHY-/.test(await x.msg()),nm+'back on the round: shown as sent, no button');
    await x.ctx.close(); }
}
(async()=>{ const b=await chromium.launch(); const urls=process.argv.slice(2);
  for(let i=0;i<urls.length;i+=3) await Promise.all(urls.slice(i,i+3).map(u=>check(b,u).catch(e=>out.push('CRASH '+u+' '+e.message))));
  console.log(out.join('\n')); await b.close(); })();
