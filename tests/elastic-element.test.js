"use strict";
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const B=require('../src/elastic-element.js'), fixture=require('../fixtures/w21-element.json');
const p=fixture.inputs[0].value,L=p.L_m,K=B.localStiffness(p);
const max=a=>Math.max(...a.map(Math.abs)), zeros=()=>Array(12).fill(0), matmul=(a,q)=>a.map(r=>r.reduce((s,v,i)=>s+v*q[i],0));
const energy=(q)=>B.strainEnergy(K,q),rel=(actual,expected)=>Math.abs(actual-expected)/Math.abs(expected);
const scaled=K.map((r,i)=>r.map((v,j)=>v*(i%6<3?L:1)*(j%6<3?L:1))),smax=max(scaled.flat()), S=scaled.map(r=>r.map(v=>v/smax));
// Independent Jacobi eigenvalues for normalized symmetric 12x12 matrix.
// Rank cutoff declared before testing: |lambda| <= 1e-10, negative < -1e-10.
function eigenvalues(A){let a=A.map(r=>r.slice()),n=a.length;for(let it=0;it<20000;it++){let p=0,q=1,m=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(a[i][j])>m){m=Math.abs(a[i][j]);p=i;q=j}if(m<1e-14)return a.map((r,i)=>r[i]).sort((x,y)=>x-y);
 let theta=.5*Math.atan2(2*a[p][q],a[q][q]-a[p][p]),c=Math.cos(theta),s=Math.sin(theta),pp=a[p][p],qq=a[q][q],pq=a[p][q];for(let i=0;i<n;i++)if(i!==p&&i!==q){let x=a[i][p],y=a[i][q];a[i][p]=a[p][i]=c*x-s*y;a[i][q]=a[q][i]=s*x+c*y}a[p][p]=c*c*pp-2*s*c*pq+s*s*qq;a[q][q]=s*s*pp+2*s*c*pq+c*c*qq;a[p][q]=a[q][p]=0}throw Error('Jacobi did not converge')}
// Direct independent strain-displacement integration, not a second closed-form stiffness matrix.
function quadrature(p){const L=p.L_m,Q=Array.from({length:12},()=>Array(12).fill(0)),weights=[5/9,8/9,5/9],points=[-Math.sqrt(3/5),0,Math.sqrt(3/5)];
 for(let k=0;k<3;k++){const x=(points[k]+1)/2,h=[(-6+12*x)/L**2,(-4+6*x)/L,(6-12*x)/L**2,(-2+6*x)/L];
  const rows=[{ids:[0,6],b:[-1/L,1/L],d:p.E_Pa*p.A_m2},{ids:[3,9],b:[-1/L,1/L],d:p.G_Pa*p.J_m4},{ids:[1,5,7,11],b:h,d:p.E_Pa*p.Iz_m4},{ids:[2,4,8,10],b:[h[0],-h[1],h[2],-h[3]],d:p.E_Pa*p.Iy_m4}];
  for(let {ids,b,d} of rows)for(let i=0;i<ids.length;i++)for(let j=0;j<ids.length;j++)Q[ids[i]][ids[j]]+=weights[k]*L/2*d*b[i]*b[j]
 }return Q}
function probes(){let a=zeros(),t=zeros(),y=zeros(),z=zeros();a[6]=fixture.inputs[1].value;t[9]=fixture.inputs[2].value;let k=fixture.inputs[3].value;
 y[7]=k*L*L/2;y[11]=k*L;z[8]=-k*L*L/2;z[10]=k*L;
 return [{name:'axial',q:a,expected_J:p.E_Pa*p.A_m2*a[6]**2/(2*L)},{name:'torsion',q:t,expected_J:p.G_Pa*p.J_m4*t[9]**2/(2*L)},{name:'bending_z',q:y,expected_J:p.E_Pa*p.Iz_m4*k*k*L/2},{name:'bending_y',q:z,expected_J:p.E_Pa*p.Iy_m4*k*k*L/2}].map(x=>({...x,actual_J:energy(x.q)}))}
function rigid(){return [[1,0,0,0,0,0,1,0,0,0,0,0],[0,1,0,0,0,0,0,1,0,0,0,0],[0,0,1,0,0,0,0,0,1,0,0,0],[0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,1,0,0,0,-1,0,1,0],[0,0,0,0,0,1,0,1,0,0,0,1]]}
const e=probes(),ev=eigenvalues(S),metrics={max_relative_energy_error:max(e.map(x=>rel(x.actual_J,x.expected_J))),scaled_symmetry_error:max(S.flatMap((r,i)=>r.map((v,j)=>v-S[j][i]))),max_scaled_rigid_residual:max(rigid().map(q=>max(matmul(S,q)))),zero_mode_count:ev.filter(x=>Math.abs(x)<=1e-10).length,negative_mode_count:ev.filter(x=>x< -1e-10).length};
const Q=quadrature(p),quadratureError=max(Q.flatMap((r,i)=>r.map((v,j)=>(v-K[i][j])*(i%6<3?L:1)*(j%6<3?L:1)/smax)));
test('DB-LIN-ELEMENT r1: all five frozen acceptance metrics',()=>{for(let c of fixture.acceptance){let a=metrics[c.metric];assert.ok(c.operator==='eq'?a===c.limit:a<=c.limit,c.metric+': '+a+' vs '+c.limit)}});
test('All 144 entries independently integrated; mixed units scaled',()=>assert.ok(quadratureError<=1e-12,quadratureError));
test('Signed curvature: constant local My and Mz end couples, no shear',()=>{for(let x of e.slice(2)){let f=B.localEndActions(K,x.q),i=x.name==='bending_z'?5:4,j=i+6,expected=2*x.expected_J/(fixture.inputs[3].value*L);assert.ok(rel(f[i],-expected)<=1e-12);assert.ok(rel(f[j],expected)<=1e-12);for(let k=0;k<12;k++)if(k!==i&&k!==j)assert.ok(Math.abs(f[k])<=1e-8)}});
test('Different length and unequal principal properties: entire matrix quadrature',()=>{for(let p2 of [{...p,L_m:1.37,Iy_m4:3.2e-5,Iz_m4:8.1e-6},{...p,L_m:12.8,E_Pa:70e9,G_Pa:26e9}]){let a=B.localStiffness(p2),b=quadrature(p2),d=p2.L_m,scale=(i,j)=>(i%6<3?d:1)*(j%6<3?d:1),m=max(a.flatMap((r,i)=>r.map((v,j)=>v*scale(i,j))));assert.ok(max(a.flatMap((r,i)=>r.map((v,j)=>(v-b[i][j])*scale(i,j)/m)))<=1e-12)}});
test('Nonphysical and nonfinite parameters fail closed',()=>{for(let k of ['L_m','E_Pa','G_Pa','A_m2','Iy_m4','Iz_m4','J_m4'])for(let v of [0,-1,NaN,Infinity,undefined,'1'])assert.throws(()=>B.localStiffness({...p,[k]:v}),RangeError);assert.throws(()=>B.localStiffness({...p,L_m:1e-300}),RangeError);assert.throws(()=>B.localEndActions(K,[1]),TypeError)});
test('Deterministic, fresh matrix and no input mutation',()=>{let before=JSON.stringify(p),a=B.localStiffness(p);a[0][0]=0;assert.deepEqual(B.localStiffness(p),K);assert.equal(JSON.stringify(p),before)});
if(process.env.W21_EVIDENCE){fs.writeFileSync(process.env.W21_EVIDENCE,JSON.stringify({fixture,rank_cutoff:1e-10,scaled_matrix_normalization:smax,metrics,energy_probes:e,normalized_eigenvalues:ev,quadrature_max_scaled_error:quadratureError,local_matrix:K,environment:process.version},null,2)+'\n')}
