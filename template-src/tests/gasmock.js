// Simulated Google Sheet for the Apps Script tests: load(codePath) runs Code.gs and returns helpers.
const fs=require('fs'), vm=require('vm');
function Sheet(name){ this.name=name; this.rows=[]; this.frozen=0; this.max=1000; this.fmt={}; }   // max: rows of the grid (a new tab has 1000); fmt: how a date cell is shown (as Google did on 2026-12-26: appendRow date and time, setValues date only)
const isDate=x=>Object.prototype.toString.call(x)==='[object Date]';
Sheet.prototype.getName=function(){ return this.name; };
Sheet.prototype.getLastRow=function(){ return this.rows.length; };
Sheet.prototype.getLastColumn=function(){ return this.rows.reduce((m,r)=>Math.max(m,r.length),0); };
Sheet.prototype.appendRow=function(r){ this.rows.push(r.slice()); r.forEach((x,j)=>{ if(isDate(x)) this.fmt[this.rows.length+','+(j+1)]='date and time'; }); this.max=Math.max(this.max,this.rows.length); };
Sheet.prototype.getMaxRows=function(){ return this.max; };
Sheet.prototype.insertRowsAfter=function(at,n){ if(at!==this.max) throw new Error('mock: rows are added at the end only'); this.max+=n; };
Sheet.prototype.setFrozenRows=function(n){ this.frozen=n; };
Sheet.prototype.clear=function(){ this.rows=[]; };
Sheet.prototype.getRange=function(r,c,nr=1,nc=1){ const sh=this; return {
  getValues(){ const v=[]; for(let i=0;i<nr;i++){ const row=sh.rows[r-1+i]||[]; const o=[]; for(let j=0;j<nc;j++) o.push(row[c-1+j]===undefined?'':row[c-1+j]); v.push(o);} return v; },
  setValues(v){ if(r+nr-1>sh.max) throw new Error('rows outside the sheet'); if(v.length!==nr||v.some(x=>x.length!==nc)) throw new Error(`setValues size ${v.length}x${v[0].length} != ${nr}x${nc}`);
    for(let i=0;i<nr;i++){ while(sh.rows.length<r+i) sh.rows.push([]); const row=sh.rows[r-1+i]; for(let j=0;j<nc;j++){ while(row.length<c-1+j) row.push(''); row[c-1+j]=v[i][j]; const at=(r+i)+','+(c+j); if(isDate(v[i][j])&&!sh.fmt[at]) sh.fmt[at]='date'; } } },
  copyFormatToRange(to,c1,c2,r1,r2){ for(let i=r1;i<=r2;i++) for(let j=c1;j<=c2;j++) sh.fmt[i+','+j]=sh.fmt[r+','+c]; },
  setValue(x){ this.setValues([[x]]); }, setFontWeight(){ return this; } }; };
function load(codePath){
  const book={}, ui={alerts:[],menus:[]}; let active=null;
  const cache={};
  const SS={getSheetByName:n=>book[n]||null, insertSheet:n=>(book[n]=new Sheet(n)), getActiveSheet:()=>active};
  const ctx={ SpreadsheetApp:{flush(){},getActiveSpreadsheet:()=>SS, getActiveSheet:()=>active,
      getUi:()=>({alert:m=>ui.alerts.push(m), createMenu:t=>{ const m={title:t,items:[]}; ui.menus.push(m); return {addItem(l,f){ m.items.push([l,f]); return this; }, addToUi(){}}; }})},
    LockService:{getScriptLock:()=>({waitLock(){},tryLock:()=>true,releaseLock(){}})},
    CacheService:{getScriptCache:()=>({get:k=>k in cache?cache[k]:null, put(k,v){ cache[k]=String(v); }, remove(k){ delete cache[k]; },
      getAll:ks=>Object.fromEntries(ks.filter(k=>k in cache).map(k=>[k,cache[k]])), putAll(o){ Object.assign(cache,o); }, removeAll(ks){ ks.forEach(k=>delete cache[k]); }})},
    Utilities:{getUuid:()=>require('crypto').randomUUID()},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({t,setMimeType(){return this;}})}, console, Date, JSON, Array, String, Number, isFinite, Error, Math, parseInt, Object, RegExp };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(codePath,'utf8'),ctx);
  const post=d=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(d)}}).t);
  const H=n=>book[n].rows[0].map(String), cell=(n,r,h)=>book[n].rows[r][H(n).indexOf(h)];
  return {ctx,book,ui,cache,post,H,cell,setActive:n=>{active=book[n];}};
}
module.exports={load,Sheet};
