// W2.3 Dense reference assembly, no solve or engineering result.
// Explicit model/mesh byte fingerprints; W0 preview loads require opt-in interpretation.
"use strict";
const BeamStaticAssembly=(()=>{
 const C=typeof module!=='undefined'&&module.exports?require('./core.js'):BeamCore;
 const F=typeof module!=='undefined'&&module.exports?require('./frame-transform.js'):BeamFrameTransform;
 const DOF=Object.freeze(['ux','uy','uz','rx','ry','rz']), MAX_DOFS=600, INTERPRETATION='constant_preview_as_dead_global_for_candidate';
 const sorted=(rows)=>rows.slice().sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 const finite=(n)=>{if(!Number.isFinite(n))throw new RangeError('Assembly outside finite numeric range');return n};
 async function assemble(modelText,meshText,S,options={}){
  if(options.loadInterpretation!==INTERPRETATION)throw new Error('Explicit candidate dead-global nodal-load interpretation required');
  const m=C.parse(modelText),mesh=C.parse(meshText);
  C.validateModel(m,S);
  if(m.environment.kind!=='dry'||m.environment.physics_enabled!==false)throw new Error('Only dry candidate assembly supported');
  const mh=await C.sha(modelText),sh=await C.sha(meshText);
  C.check(S.mesh,mesh);
  if(mesh.model_sha256!==mh)throw new Error('Stale mesh/model fingerprint');
  const n=mesh.nodes.length*6;if(n>MAX_DOFS)throw new RangeError('Dense assembly exceeds '+MAX_DOFS+' DOFs');
  C.validateMesh(m,mesh,S);
  const nodes=sorted(mesh.nodes), nodeIndex=new Map(nodes.map((x,i)=>[x.id,i])), byNode=new Map(nodes.map(x=>[x.id,x]));
  const bound=new Map(nodes.filter(x=>x.model_node_id!==null).map(x=>[x.model_node_id,x.id]));
  const members=new Map(m.members.map(x=>[x.id,x])),sections=new Map(m.sections.map(x=>[x.id,x])),materials=new Map(m.materials.map(x=>[x.id,x]));
  const K=Array.from({length:n},()=>Array(n).fill(0)), f=Array(n).fill(0), fixedSet=new Set, elements=[],adj=new Map(nodes.map(x=>[x.id,new Set]));
  for(const e of sorted(mesh.elements)){
   const member=members.get(e.member_id),sec=sections.get(member.section_id),mat=materials.get(member.material_id);
   const frame=F.frame(byNode.get(e.i).xyz_m,byNode.get(e.j).xyz_m,member.local_y_hint_global),p={...sec,...mat,L_m:frame.L_m};
   const k=F.elementGlobalStiffness(frame,p),gather=[e.i,e.j].flatMap(id=>DOF.map((_,j)=>nodeIndex.get(id)*6+j));
   for(let i=0;i<12;i++)for(let j=0;j<12;j++)K[gather[i]][gather[j]]=finite(K[gather[i]][gather[j]]+k[i][j]);
   elements.push({id:e.id,member_id:e.member_id,i:e.i,j:e.j,gather,L_m:frame.L_m,R:frame.R,properties:p});
   adj.get(e.i).add(e.j);adj.get(e.j).add(e.i)
  }
  for(const load of sorted(m.nodal_loads)){const b=6*nodeIndex.get(bound.get(load.node_id));[...load.force_N,...load.moment_Nm].forEach((v,j)=>f[b+j]=finite(f[b+j]+v))}
  for(const support of m.supports){let b=6*nodeIndex.get(bound.get(support.node_id));for(const k of support.fixed_dofs)fixedSet.add(b+DOF.indexOf(k))}
  const fixed=[...fixedSet].sort((a,b)=>a-b),free=Array.from({length:n},(_,i)=>i).filter(i=>!fixedSet.has(i));
  const dofs=nodes.flatMap((x,i)=>DOF.map((component,j)=>({index:6*i+j,mesh_node_id:x.id,model_node_id:x.model_node_id,component,unit:j<3?'m':'rad',conjugate_unit:j<3?'N':'Nm',fixed:fixedSet.has(6*i+j)})));
  const seen=new Set,components=[];
  for(const a of nodes){if(seen.has(a.id))continue;const queue=[a.id];seen.add(a.id);for(let j=0;j<queue.length;j++)for(const b of adj.get(queue[j]))if(!seen.has(b)){seen.add(b);queue.push(b)}
   const ids=queue.sort(),fixedDofs=ids.flatMap(id=>DOF.map((_,k)=>6*nodeIndex.get(id)+k)).filter(i=>fixedSet.has(i)).sort((a,b)=>a-b);
   components.push({mesh_node_ids:ids,fixed_dofs:fixedDofs,has_constraints:fixedDofs.length>0})
  }
  // Preserve original full K and f including constrained loads. No penalty, stabilization, rank claim or inversion.
  return {kind:'candidate_linear_static_assembly',model_sha256:mh,mesh_sha256:sh,load_interpretation:INTERPRETATION,dofs,elements,components,K,f,fixed,free,Kff:free.map(i=>free.map(j=>K[i][j])),ff:free.map(i=>f[i]),status:'assembled_not_solved'}
 }
 return Object.freeze({assemble,DOF,MAX_DOFS,INTERPRETATION})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BeamStaticAssembly;
