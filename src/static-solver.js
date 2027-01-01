// W2.4 dry linear static candidate solver. No browser physical-result contract.
// Diagonal congruence equilibration; Cholesky factorization (no inverse or artificial restraints).
"use strict";
const BeamStaticSolver=(()=>{
 const C=typeof module!=='undefined'&&module.exports?require('./core.js'):BeamCore;
 const F=typeof module!=='undefined'&&module.exports?require('./frame-transform.js'):BeamFrameTransform;
 const A=typeof module!=='undefined'&&module.exports?require('./static-assembly.js'):BeamStaticAssembly;
 const policy=Object.freeze({pivot_min:1e-12,symmetry_max:1e-12,backward_error_max:1e-10,global_balance_max:1e-10});
 const finite=(n)=>{if(!Number.isFinite(n))throw new RangeError('Static solution outside finite numeric range');return n};
 const zeros=n=>Array(n).fill(0),dot=(a,b)=>a.reduce((s,v,i)=>finite(s+v*b[i]),0),mul=(M,q)=>M.map(r=>dot(r,q)),max=a=>a.reduce((s,x)=>Math.max(s,Math.abs(x)),0);
 function factorSolve(K,f){
  const n=f.length;if(!n)return {q:[],min_normalized_pivot:null,max_normalized_pivot:null,scaled_symmetry_error:0,backward_error:0};
  const D=K.map((r,i)=>{if(!Number.isFinite(r[i])||r[i]<=0)throw Error('Static stiffness nonpositive diagonal; mechanism or invalid stiffness');return finite(1/Math.sqrt(r[i]))});
  const H=K.map((r,i)=>r.map((v,j)=>finite((v*D[i])*D[j]))),g=f.map((v,i)=>finite(v*D[i]));
  let sym=0;for(let i=0;i<n;i++)for(let j=0;j<i;j++)sym=Math.max(sym,Math.abs(H[i][j]-H[j][i]));if(sym>policy.symmetry_max)throw Error('Scaled stiffness symmetry guard failed');
  let L=Array.from({length:n},()=>zeros(n)),min=Infinity,maxP=0;
  for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
   let a=H[i][j];for(let k=0;k<j;k++)a=finite(a-L[i][k]*L[j][k]);
   if(i===j){if(a<=policy.pivot_min)throw Error('Static solve blocked: singular or poorly conditioned normalized Cholesky pivot '+a+' at free index '+i);min=Math.min(min,a);maxP=Math.max(maxP,a);L[i][j]=Math.sqrt(a)}
   else L[i][j]=finite(a/L[j][j]);
  }
  let y=zeros(n),z=zeros(n);
  for(let i=0;i<n;i++){let s=g[i];for(let j=0;j<i;j++)s=finite(s-L[i][j]*y[j]);y[i]=finite(s/L[i][i])}
  for(let i=n-1;i>=0;i--){let s=y[i];for(let j=i+1;j<n;j++)s=finite(s-L[j][i]*z[j]);z[i]=finite(s/L[i][i])}
  const hz=mul(H,z),den=H.map((r,i)=>finite(r.reduce((s,v,j)=>finite(s+Math.abs(v*z[j])),Math.abs(g[i])))),floor=Number.EPSILON*max(den);
  const backward=max(hz.map((v,i)=>{let d=Math.max(den[i],floor);return d===0?(v===g[i]?0:Infinity):Math.abs(v-g[i])/d}));
  if(!Number.isFinite(backward)||backward>policy.backward_error_max)throw Error('Static scaled backward error exceeds guard: '+backward);
  return {q:z.map((v,i)=>finite(v*D[i])),min_normalized_pivot:min,max_normalized_pivot:maxP,scaled_symmetry_error:sym,backward_error:backward}
 }
 function balance(nodes,assembly,reactions){
  const byNode=new Map(nodes.map(n=>[n.id,n.xyz_m])),origin=byNode.get(assembly.dofs[0].mesh_node_id),Fsum=zeros(3),Msum=zeros(3);let fs=0,ms=0,length=0;
  for(let i=0;i<assembly.dofs.length;i+=6){const arm=C.sub(byNode.get(assembly.dofs[i].mesh_node_id),origin);length=Math.max(length,finite(C.norm(arm)));
   for(const v of [assembly.f,reactions]){let f=v.slice(i,i+3),m=v.slice(i+3,i+6),lever=C.cross(arm,f);for(let k=0;k<3;k++){Fsum[k]=finite(Fsum[k]+f[k]);Msum[k]=finite(Msum[k]+m[k]+lever[k])}fs=finite(fs+C.norm(f));ms=finite(ms+C.norm(m)+C.norm(lever))}
  }
  if(!(length>0))throw Error('Invalid equilibrium reference length');
  const forceScale=finite(Math.max(fs,ms/length)),momentScale=finite(Math.max(ms,fs*length)),rf=forceScale?max(Fsum)/forceScale:max(Fsum),rm=momentScale?max(Msum)/momentScale:max(Msum);
  return {origin_m:origin.slice(),length_scale_m:length,force_N:Fsum,moment_Nm:Msum,force_scale_N:forceScale,moment_scale_Nm:momentScale,normalized_force_error:rf,normalized_moment_error:rm,normalized_error:Math.max(rf,rm)}
 }
 async function solve(modelText,meshText,S,options){
  const a=await A.assemble(modelText,meshText,S,options);
  if(a.components.some(x=>!x.has_constraints))throw Error('Static solve blocked: unrestrained connected component');
  const s=factorSolve(a.Kff,a.ff),q=zeros(a.dofs.length);a.free.forEach((k,i)=>q[k]=s.q[i]);
  const internal=mul(a.K,q),residual=internal.map((v,i)=>finite(v-a.f[i])),reactions=zeros(q.length);a.fixed.forEach(i=>reactions[i]=residual[i]);
  const nodes=C.parse(meshText).nodes,b=balance(nodes,a,reactions);
  if(!Number.isFinite(b.normalized_error)||b.normalized_error>policy.global_balance_max)throw Error('Global force/moment equilibrium guard failed: '+b.normalized_error);
  // Diagnostic end actions K_e q_e, forces applied to element ends in global axes. No section-force diagrams.
  const byNode=new Map(nodes.map(n=>[n.id,n.xyz_m]));
  const endActions=a.elements.map(e=>{let fr=F.frame(byNode.get(e.i),byNode.get(e.j),e.R[1]),K=F.elementGlobalStiffness(fr,e.properties);return {id:e.id,member_id:e.member_id,i:e.i,j:e.j,gather:e.gather,global_end_actions:mul(K,e.gather.map(k=>q[k]))}});
  const strain_energy_J=finite(.5*dot(q,internal)),external_work_J=finite(dot(q,a.f));
  const {q:freeDisplacements,...factorDiagnostics}=s;
  return {kind:'candidate_linear_static_solution',status:'solved_candidate',model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,dofs:a.dofs,displacements:q,support_reactions:reactions,residual,applied_loads:a.f,fixed:a.fixed,free:a.free,element_end_actions:endActions,strain_energy_J,external_work_J,diagnostics:{...factorDiagnostics,global_balance:b,free_force_residual_N:max(a.free.filter(i=>i%6<3).map(i=>residual[i])),free_moment_residual_Nm:max(a.free.filter(i=>i%6>=3).map(i=>residual[i])),policy}}
 }
 return Object.freeze({solve,policy})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BeamStaticSolver;
