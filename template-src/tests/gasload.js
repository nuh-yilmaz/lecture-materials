// Google at work, simulated: Code.gs unchanged, up to 30 requests at the same moment (each in its own thread), one script lock,
// a cache that may lose entries, and a Sheet whose writes other requests see only after flush() or at the end of the request.
//   const g=await start({code:'<Code.gs>', speed:10}); await g.post(row) → {status,text}; g.get({board:…}); g.book; g.close()
// speed: how many times faster than Google. lat: ms of each step at Google's speed (estimates: together they give about
// 0.65 s per row for script 2026-12a, as measured on 2026-12-26). faults: set while it runs (see below).
const {Worker,isMainThread,workerData,receiveMessageOnPort,MessageChannel,parentPort}=require('worker_threads'), fs=require('fs'), vm=require('vm');
const LAT={start:400,cache:30,lock:60,read:80,write:200,row:2};
if(!isMainThread){ worker(); } else module.exports={start,LAT};

function worker(){
  const {port,sig,code,speed,t0}=workerData; let ops=[], dead=false;
  const call=(n,...a)=>{ if(dead) throw new Error('stopped by Google'); Atomics.store(sig,0,0); port.postMessage([n,a]); Atomics.wait(sig,0,0); const m=receiveMessageOnPort(port).message;
    if(m.dead) dead=true; if(m.err) throw new Error(m.err); return m.v; };
  class D extends Date{ constructor(...a){ if(a.length) super(...a); else super(D.now()); } static now(){ return Math.round(t0+(Date.now()-t0)*speed); } }
  const push=()=>{ if(ops.length){ const o=ops; ops=[]; call('write',o); } }, read=(...a)=>{ push(); return call('read',...a); };
  const own=v=>v.map(r=>r.map(x=>x instanceof Date?new D(+x):x));
  const sheet=n=>({ getName:()=>n, getLastRow:()=>read(n,'getLastRow'), getLastColumn:()=>read(n,'getLastColumn'), getMaxRows:()=>read(n,'getMaxRows'),
    appendRow(r){ ops.push([n,'appendRow',[Array.from(r)]]); }, setFrozenRows(k){ ops.push([n,'setFrozenRows',[k]]); }, insertRowsAfter(a,k){ ops.push([n,'insertRowsAfter',[a,k]]); },
    getRange:(...a)=>({ getValues:()=>own(read(n,'getValues',a)), setValues(v){ ops.push([n,'setValues',[a,Array.from(v,r=>Array.from(r))]]); }, copyFormatToRange(to,...p){ ops.push([n,'format',[a,p]]); } }) });
  const ctx={ console, Date:D, LockService:{getScriptLock:()=>({ tryLock:ms=>call('lock',ms), waitLock(ms){ if(!call('lock',ms)) throw new Error('Lock timeout: another process was holding the lock for too long.'); }, releaseLock(){ call('unlock'); } })},
    SpreadsheetApp:{ flush:push, getActiveSpreadsheet:()=>({ getSheetByName:n=>read(n,'has')?sheet(n):null, insertSheet(n){ ops.push([n,'insertSheet',[]]); push(); return sheet(n); } }) },
    CacheService:{getScriptCache:()=>({ get:k=>call('cache','get',k), put:(k,v,s)=>call('cache','put',k,v,s), remove:k=>call('cache','remove',k), getAll:k=>call('cache','getAll',Array.from(k)), putAll:(o,s)=>call('cache','putAll',{...o},s), removeAll:k=>call('cache','removeAll',Array.from(k)) })},
    Utilities:{getUuid:()=>require('crypto').randomUUID()},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({t,setMimeType(){ return this; }})} };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(code,'utf8'),ctx);
  parentPort.on('message',({fn,arg})=>{ dead=false; ops=[]; let r;
    try{ r={text:ctx[fn](arg).t}; push(); }catch(e){ r={err:e.message}; }   // an error outside the script's own try gives Google's error page
    parentPort.postMessage(r); });
  parentPort.postMessage({ready:true});
}

async function start({code,speed=10,slots=30,lat={}}){
  const L={...LAT,...lat}, {Sheet}=require('./gasmock.js'), book={}, cache=new Map(), t0=Date.now(), faults={}, stat={writes:0,most:0,full:0,runs:0};
  const after=ms=>new Promise(z=>setTimeout(z,ms/speed)); let holder=null; const queue=[];
  const next=()=>{ if(holder||!queue.length) return; const [w]=queue.splice(Math.floor(Math.random()*queue.length),1); clearTimeout(w.timer); holder=w.who; w.go(true); };   // Google promises no order
  const free=who=>{ if(holder===who){ holder=null; next(); } };
  const alive=k=>{ const c=cache.get(k); if(c&&c.until<Date.now()){ cache.delete(k); return null; } return c?c.v:null; };
  const put=(k,v,s)=>{ if(faults.loseCache&&Math.random()<faults.loseCache) return; if(String(v).length>1e5) throw new Error('Argument too large: value'); cache.set(k,{v:String(v),until:Date.now()+s*1000/speed}); };
  const S={
    async lock(who,ms){ await after(L.lock); if(holder===who) return true; if(!holder){ holder=who; return true; }
      return new Promise(go=>{ const w={who,go}; w.timer=setTimeout(()=>{ queue.splice(queue.indexOf(w),1); go(false); },ms/speed); queue.push(w); }); },
    async unlock(who){ await after(L.lock/2); free(who); },
    async cache(who,op,k,v,s){ await after(L.cache); if(faults.noCache) throw new Error('Service unavailable: Cache');
      if(op==='get') return alive(k); if(op==='put') return void put(k,v,s); if(op==='remove') return void cache.delete(k); if(op==='removeAll') return void k.forEach(x=>cache.delete(x));
      if(op==='putAll') return void Object.entries(k).forEach(([a,b])=>put(a,b,v)); const o={}; k.forEach(x=>{ const y=alive(x); if(y!==null) o[x]=y; }); return o; },
    async read(who,n,op,a){ await after(L.read); const sh=book[n]; if(op==='has') return !!sh; return op==='getValues'?sh.getRange(...a).getValues():sh[op](); },
    async write(who,list){ await after(L.write+L.row*list.reduce((m,[,op,a])=>m+(op==='setValues'?a[1].length:1),0));
      if(faults.die&&faults.die(list)){ const e=new Error('stopped by Google'); e.dead=true; throw e; }
      if(faults.refuse&&faults.refuse(list)) throw new Error('Service Spreadsheets failed');
      for(const [n,op,a] of list){ if(op==='insertSheet'){ if(!book[n]) book[n]=new Sheet(n); continue; } if(op==='setValues') book[n].getRange(...a[0]).setValues(a[1]); else if(op==='format') book[n].getRange(...a[0]).copyFormatToRange(null,...a[1]); else book[n][op](...a); }
      const rows=list.reduce((m,[,op,a])=>m+(op==='setValues'&&a[0][0]>1?a[1].length:op==='appendRow'?1:0),0); if(rows){ stat.writes++; stat.most=Math.max(stat.most,rows); } } };
  const pool=[], idle=[], ready=[];
  for(let i=0;i<slots;i++){ const {port1,port2}=new MessageChannel(), sig=new Int32Array(new SharedArrayBuffer(4)); const w={id:i,th:new Worker(__filename,{workerData:{port:port2,sig,code,speed,t0},transferList:[port2]})};
    port1.on('message',async([n,a])=>{ let m; try{ m={v:await S[n](w,...a)}; }catch(e){ m={err:e.message,dead:e.dead}; } port1.postMessage(m); Atomics.store(sig,0,1); Atomics.notify(sig,0); });
    ready.push(new Promise(z=>w.th.once('message',z))); pool.push(w); idle.push(w); }
  await Promise.all(ready);
  async function run(fn,arg){ if(!idle.length){ stat.full++; await after(200); return {status:429,text:'<!DOCTYPE html><title>Error</title>There are too many scripts running simultaneously for this Google user account.'}; }
    const w=idle.pop(); stat.runs++; await after(L.start); const r=await new Promise(z=>{ w.th.once('message',z); w.th.postMessage({fn,arg}); }); free(w); idle.push(w);
    return r.err?{status:500,text:'<!DOCTYPE html><title>Error</title>Exception: '+r.err}:{status:200,text:r.text}; }
  return { book, faults, stat, cache, speed, now:()=>Math.round(t0+(Date.now()-t0)*speed), post:d=>run('doPost',{postData:{contents:typeof d==='string'?d:JSON.stringify(d)}}), get:p=>run('doGet',{parameter:p}),
    close:()=>Promise.all(pool.map(w=>w.th.terminate())) };
}
