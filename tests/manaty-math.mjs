import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const el={innerHTML:'',addEventListener(){}};
const api=new Function('document','localStorage',js.slice(0,js.indexOf("$('app').addEventListener"))+'return {problems,atLevel,proofRows,checkLine,triMatch}')({getElementById:()=>el},{getItem:()=>null,setItem(){}});
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const angle=(a,b,c)=>{const u=a.map((x,i)=>x-b[i]),v=c.map((x,i)=>x-b[i]);return Math.acos((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))};
const near=(a,b)=>Math.abs(a-b)<1e-8;
test('all 24 published problems are present at their intended levels',()=>{
 const expected=[
  ['sss1','sss2','sas1','sas2','asa1','asa2'],
  ['std2','std3','std4','std5','std6','high1','high2','high3','high4','high5'],
  ['challenge1','challenge2','challenge3','challenge4','challenge5','challenge6','challenge7','challenge8']
 ];
 assert.deepEqual([0,1,2].map(i=>api.atLevel(i).map(q=>q.id).sort()),expected.map(ids=>ids.sort()));
 assert.equal(api.problems.length,24);
});
for(const q of api.problems)test(q.id,()=>{
 const p=q.p;const val=e=>e.startsWith('∠')?angle(...[...e.slice(1)].map(k=>p[k])):dist(...[...e].map(k=>p[k]));
 for(const [a,b] of [...q.facts,...(q.extra?[q.extra]:[])])assert(near(val(a),val(b)),a+' = '+b);
 for(let i=0;i<3;i++){const j=(i+1)%3;assert(near(val(q.tri[0][i]+q.tri[0][j]),val(q.tri[1][i]+q.tri[1][j])))}
 for(const [a,b,rel] of [...(q.parallel||[]).map(v=>[...v,'//']),...(q.final?[[q.final[0],q.final[1],q.final[3]]]:[])]){
  const [u,v]=[...a].map(k=>p[k]),[w,z]=[...b].map(k=>p[k]);const dx=v[0]-u[0],dy=v[1]-u[1],ex=z[0]-w[0],ey=z[1]-w[1];assert(near(rel==='⊥'?dx*ex+dy*ey:dx*ey-dy*ex,0));
 }
 for(const r of api.proofRows(q,1)){
  const ss=r.filter(o=>o.v!==undefined),expected=ss.map(o=>o.v);assert(api.checkLine(r,expected).ok);
  const i=ss.map((o,k)=>o.group==='letter'?k:-1).filter(k=>k>=0),a=expected.slice();
  if(i.length===6&&ss.some(o=>o.v==='△')){
   for(let k=0;k<3;k++){a[i[k]]=expected[i[(k+1)%3]];a[i[k+3]]=expected[i[3+(k+1)%3]]}
   assert(api.checkLine(r,a).ok);[a[i[3]],a[i[4]]]=[a[i[4]],a[i[3]]];assert(!api.checkLine(r,a).ok);
  }else if(i.length===4){[a[i[0]],a[i[1]]]=[a[i[1]],a[i[0]]];[a[i[2]],a[i[3]]]=[a[i[3]],a[i[2]]];assert(api.checkLine(r,a).ok)}
  else if(i.length===6){[a[i[0]],a[i[2]]]=[a[i[2]],a[i[0]]];[a[i[3]],a[i[5]]]=[a[i[5]],a[i[3]]];assert(api.checkLine(r,a).ok)}
 }
});
