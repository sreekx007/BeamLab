"use strict";
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),B=require('../src/elastic-element.js'),F=require('../src/frame-transform.js'),fixture=require('../fixtures/w22-transform.json');
const [p,s,h,q,f,delta,twist]=fixture.inputs.map(x=>x.value);
const max=a=>Math.max(...a.map(Math.abs)),dot=(a,b)=>a.reduce((z,x,i)=>z+x*b[i],0),mul=(A,v)=>A.map(r=>dot(r,v)),add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,s)=>a.map(v=>v*s),sub=(a,b)=>add(a,scale(b,-1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],z=()=>Array(12).fill(0),L=p.L_m;
const R=[s.axis_x_numerator,s.axis_y_numerator,s.axis_z_numerator].map(a=>scale(a,1/s.denominator)),A=s.A_m,end=add(A,scale(R[0],L)),hint=scale(add(R[1],scale(R[0],s.y_hint_x_fraction)),s.y_hint_scale);
const frames=[{a:A,b:end,h:hint,R},{a:h.A_m,b:h.B_m,h:h.y_hint,R:[[.6,.8,0],[0,0,1],[.8,-.6,0]]}].map(x=>({...x,F:F.frame(x.a,x.b,x.h)}));
const K=B.localStiffness(p);
// Independent reference: apply local axes to each separate triplet; construct full T with explicit four blocks.
function oracleGlobal(R,v){let out=[];for(let b=0;b<4;b++){let a=v.slice(b*3,b*3+3);for(let j=0;j<3;j++)out.push(a[0]*R[0][j]+a[1]*R[1][j]+a[2]*R[2][j])}return out}
function oracleLocal(R,v){return [0,3,6,9].flatMap(b=>R.map(row=>dot(row,v.slice(b,b+3))))}
function matrixRef(R){let cols=Array.from({length:12},(_,j)=>{let basis=z();basis[j]=1;return oracleGlobal(R,mul(K,oracleLocal(R,basis)))});return Array.from({length:12},(_,i)=>cols.map(c=>c[i]))}
const ds=i=>i%6<3?L:1,normalized=(M)=>{let V=M.map((r,i)=>r.map((v,j)=>v*ds(i)*ds(j))),smax=max(V.flat());return {V,smax,S:V.map(r=>r.map(v=>v/smax))}};
const scaledDiff=(a,b)=>{let {V,smax}=normalized(b);return max(a.flatMap((r,i)=>r.map((v,j)=>(v*ds(i)*ds(j)-V[i][j])/smax)))};
function vectorDiff(a,b){return Math.max(...[0,3,6,9].map(k=>max(sub(a.slice(k,k+3),b.slice(k,k+3)))/Math.max(1e-30,max(b.slice(k,k+3)))))}
function rel(a,b){return Math.abs(a-b)/Math.abs(b)}
function rigidModes(dr){let modes=[];for(let i=0;i<3;i++){let e=[0,0,0];e[i]=1;modes.push([...e,0,0,0,...e,0,0,0]);modes.push([0,0,0,...e,...scale(cross(e,dr),1/L),...e])}return modes}
function evaluate(x){
 const a=x.F,R=x.R,G=F.elementGlobalStiffness(a,p),expected=matrixRef(R),qg=oracleGlobal(R,q),fg=oracleGlobal(R,f),qActual=F.toGlobal(a,q),fActual=F.toGlobal(a,f),ql=F.toLocal(a,qg),fl=F.toLocal(a,fg),S=normalized(G).S;
 const reversed=F.elementGlobalStiffness(F.frame(x.b,x.a,x.h),p),swap=i=>(i+6)%12,permuted=reversed.map((r,i)=>r.map((v,j)=>reversed[swap(i)][swap(j)]));
 let axial=z();axial[6]=delta;let tors=z();tors[9]=twist;let axAct=mul(G,oracleGlobal(R,axial)),trAct=mul(G,oracleGlobal(R,tors)),expectedAx=p.E_Pa*p.A_m2*delta/L,expectedTr=p.G_Pa*p.J_m4*twist/L;
 let axRef=oracleGlobal(R,[-expectedAx,0,0,0,0,0,expectedAx,0,0,0,0,0]),trRef=oracleGlobal(R,[0,0,0,-expectedTr,0,0,0,0,0,expectedTr,0,0]);
 const metrics={
 axis_component_abs_error:max(a.R.flatMap((r,i)=>sub(r,R[i]))),
 orthogonality_det_error:Math.max(max(a.R.flatMap((r,i)=>a.R.map((v,j)=>dot(r,v)-(i===j?1:0)))),Math.abs(dot(cross(a.R[0],a.R[1]),a.R[2])-1)),
 vector_roundtrip_scaled_error:Math.max(vectorDiff(qActual,qg),vectorDiff(fActual,fg),vectorDiff(ql,q),vectorDiff(fl,f)),
 scaled_matrix_congruence_error:Math.max(scaledDiff(G,expected),scaledDiff(G,G.map((r,i)=>r.map((v,j)=>G[j][i])))),
 relative_energy_work_error:Math.max(rel(dot(qg,mul(G,qg)),dot(q,mul(K,q))),rel(dot(qActual,fActual),dot(q,f))),
 scaled_global_rigid_residual:Math.max(...rigidModes(sub(x.b,x.a)).map(v=>max(mul(S,v)))),
 scaled_reversal_error:scaledDiff(permuted,G),
 axial_force_abs_error:max([0,1,2,6,7,8].map(i=>axAct[i]-axRef[i])),
 torsion_moment_abs_error:max([3,4,5,9,10,11].map(i=>trAct[i]-trRef[i]))};
 return {metrics,axes:a.R,global_matrix:G,independent_global_matrix:expected,axial:{actual:axAct,expected:axRef},torsion:{actual:trAct,expected:trRef},local_energy_J:dot(q,mul(K,q))/2,global_energy_J:dot(qg,mul(G,qg))/2}
}
const outputs=frames.map(evaluate),metrics=Object.fromEntries(Object.keys(outputs[0].metrics).map(k=>[k,Math.max(...outputs.map(x=>x.metrics[k]))]));
const bad=[()=>F.frame(A,A,hint),()=>F.frame(A,end,R[0]),()=>F.frame(A,end,[0,0,0]),()=>F.frame([1,NaN,3],end,hint),()=>F.frame([1,2],end,hint),()=>F.elementGlobalStiffness(frames[0].F,{...p,L_m:4.1})];let rejects=bad.map(fn=>{try{fn();return false}catch{return true}});metrics.invalid_cases_rejected=rejects.filter(Boolean).length;
test('DB-LIN-TRANSFORM r1: all ten frozen acceptance metrics',()=>{for(let c of fixture.acceptance){let a=metrics[c.metric];assert.ok(c.operator==='eq'?a===c.limit:a<=c.limit,c.metric+': '+a+' vs '+c.limit)}});
test('All four disjoint R blocks: translation and rotational order',()=>{for(let x of frames){let T=F.transformMatrix(x.F);for(let i=0;i<12;i++)for(let j=0;j<12;j++)assert.ok(Math.abs(T[i][j]-(Math.floor(i/3)===Math.floor(j/3)?x.R[i%3][j%3]:0))<=1e-12)}});
test('Endpoint reversal, unchanged y direction and reversed x/z',()=>{for(let x of frames){let a=F.frame(x.b,x.a,x.h);assert.ok(max(a.R.flatMap((r,i)=>sub(r,scale(x.R[i],i===1?1:-1))))<=1e-12);assert.ok(evaluate(x).metrics.scaled_reversal_error<=1e-12)}});
test('Pure axial loading and pure twist do not create spurious conjugate components',()=>{for(let x of outputs){assert.ok(max([3,4,5,9,10,11].map(i=>x.axial.actual[i]))<=1e-5);assert.ok(max([0,1,2,6,7,8].map(i=>x.torsion.actual[i]))<=1e-5)}});
test('Reject forged frame, wrong dimensions, sparse and nonfinite vectors/matrices',()=>{let a=frames[0].F;assert.throws(()=>F.toLocal({L_m:4,R},q),TypeError);for(let v of [[],Array(12),[...q.slice(0,11),Infinity]])assert.throws(()=>F.toGlobal(a,v),TypeError);assert.throws(()=>F.stiffnessToGlobal(a,Array(12)),TypeError);assert.ok(Object.isFrozen(a.R)&&Object.isFrozen(a.R[0]))});
test('Reference-frame identity yields unchanged local stiffness and preserves inputs',()=>{let p0=JSON.stringify(p),a=F.frame([0,0,0],[L,0,0],[0,1,0]);assert.deepEqual(F.elementGlobalStiffness(a,p),K.map(r=>r.map(v=>v===0?0:v)));assert.equal(JSON.stringify(p),p0)});
if(process.env.W22_EVIDENCE)fs.writeFileSync(process.env.W22_EVIDENCE,JSON.stringify({fixture,metrics,outputs,environment:process.version},null,2)+'\n');
