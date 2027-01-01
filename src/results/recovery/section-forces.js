// W2.5 headless signed section actions, no solver invocation or renderer dependency.
"use strict";
const C=require('../../core.js'), F=require('../../frame-transform.js'), E=require('../../elastic-element.js');
const INTERPRETATION='constant_preview_as_dead_global_for_candidate';
const COMPONENTS=Object.freeze(['N','Vy','Vz','T','My','Mz']);
const UNITS=Object.freeze(['N','N','N','Nm','Nm','Nm']);
const DOF=['ux','uy','uz','rx','ry','rz'];
const POLICY=Object.freeze({absolute_force_N:1e-6,absolute_moment_Nm:1e-6,relative:1e-8,max_station_count:101});
const need=(ok,msg)=>{if(!ok)throw Error('Section recovery blocked: '+msg)};
const finite=x=>{need(Number.isFinite(x),'nonfinite numeric value');return x};
const vec=(a,n,name)=>{need(Array.isArray(a)&&a.length===n&&Array.from(a).every(Number.isFinite),name+' invalid');return a};
const max=a=>a.reduce((s,v)=>Math.max(s,Math.abs(v)),0);
const ordered=a=>a.slice().sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function unique(rows,key='id'){need(Array.isArray(rows),'missing list');let a=new Map;for(let x of rows){need(x&&typeof x[key]==='string'&&!a.has(x[key]),'missing or duplicate '+key);a.set(x[key],x)}return a}
function metrics(a,b){return {force_N:max(a.slice(0,3).map((v,i)=>finite(v-b[i]))),moment_Nm:max(a.slice(3,6).map((v,i)=>finite(v-b[i+3])))}}
function close(a,b,scaleF,scaleM,label){
 let d=metrics(a,b);need(d.force_N<=POLICY.absolute_force_N+POLICY.relative*scaleF&&d.moment_Nm<=POLICY.absolute_moment_Nm+POLICY.relative*scaleM,label);
 return d;
}
function scales(local,L){
 let f=Math.max(max(local.slice(0,3)),max(local.slice(6,9))),m=Math.max(max(local.slice(3,6)),max(local.slice(9,12)));
 return [finite(Math.max(f,m/L)),finite(Math.max(m,f*L))];
}
// Positive cut face acts on left segment: balance right segment.
// At i+, -p_i; at j-, +p_j. For any x, M=M_j+(L-x)e_x x F_j.
function rightCut(p,x,L){let [N,Vy,Vz,T,My,Mz]=p.slice(6);return [N,Vy,Vz,T,finite(My-(L-x)*Vz),finite(Mz+(L-x)*Vy)]}
function leftCut(p,x){let [Fx,Fy,Fz,Tx,My,Mz]=p;return [-Fx,-Fy,-Fz,-Tx,finite(-My-x*Fz),finite(-Mz+x*Fy)]}
async function recover(modelText,meshText,solutionText,S,options={}){
 need(options.loadInterpretation===INTERPRETATION,'explicit W2.4 load interpretation required');
 let fractions=options.stationFractions??[0,.25,.5,.75,1];
 need(Array.isArray(fractions)&&fractions.length>=2&&fractions.length<=POLICY.max_station_count&&fractions[0]===0&&fractions.at(-1)===1&&Array.from(fractions).every((v,i)=>Number.isFinite(v)&&v>=0&&v<=1&&(i===0||v>fractions[i-1])),'stations must be strictly ascending fractions including 0 and 1');
 fractions=fractions.slice();
 let m=C.parse(modelText),mesh=C.parse(meshText),s=C.parse(solutionText);
 C.validateMesh(m,mesh,S);
 need(m.environment.kind==='dry'&&m.environment.physics_enabled===false,'only dry W2.4 supported');
 let [mh,sh,solutionHash]=await Promise.all([C.sha(modelText),C.sha(meshText),C.sha(solutionText)]);
 need(mesh.model_sha256===mh&&s.model_sha256===mh&&s.mesh_sha256===sh,'stale or mismatched snapshots');
 need(s.kind==='candidate_linear_static_solution'&&s.status==='solved_candidate','accepted W2.4 candidate solution required');
 let nodes=ordered(mesh.nodes),byNode=unique(nodes),members=unique(m.members),sections=unique(m.sections),materials=unique(m.materials),nodeIdx=new Map(nodes.map((n,i)=>[n.id,6*i]));
 let n=nodes.length*6;need(n<=600,'W2.4 dense DOF limit');need(Array.isArray(s.dofs)&&s.dofs.length===n,'DOF list invalid');
 let q=vec(s.displacements,n,'displacements'),f=vec(s.applied_loads,n,'applied loads'),r=vec(s.support_reactions,n,'support reactions');
 let bound=new Map(nodes.filter(x=>x.model_node_id!==null).map(x=>[x.model_node_id,x.id]));
 let fixed=new Set;for(let sup of m.supports)for(let d of sup.fixed_dofs)fixed.add(nodeIdx.get(bound.get(sup.node_id))+DOF.indexOf(d));
 let expectedF=Array(n).fill(0);
 for(let l of ordered(m.nodal_loads)){let k=nodeIdx.get(bound.get(l.node_id));[...l.force_N,...l.moment_Nm].forEach((v,j)=>expectedF[k+j]=finite(expectedF[k+j]+v))}
 for(let i=0;i<n;i++){
  let d=s.dofs[i],nn=nodes[Math.floor(i/6)],j=i%6;
  need(d&&d.index===i&&d.mesh_node_id===nn.id&&d.model_node_id===nn.model_node_id&&d.component===DOF[j]&&d.fixed===fixed.has(i)&&d.unit===(j<3?'m':'rad')&&d.conjugate_unit===(j<3?'N':'Nm'),'DOF identity or units mismatch');
  need(f[i]===expectedF[i],'applied load mismatch');
  need(!fixed.has(i)||q[i]===0,'fixed displacement nonzero');need(fixed.has(i)||r[i]===0,'reaction at free DOF');
 }
 need(equal(s.fixed,[...fixed].sort((a,b)=>a-b))&&equal(s.free,Array.from({length:n},(_,i)=>i).filter(i=>!fixed.has(i))),'constraint partition mismatch');
 let actions=unique(s.element_end_actions),es=ordered(mesh.elements);
 need(actions.size===es.length,'end action count mismatch');
 let elements=[],sum=Array(n).fill(0),globalF=0,globalM=0,maxEndF=0,maxEndM=0;
 for(let e of es){
  let p=actions.get(e.id),a=members.get(e.member_id),gather=[e.i,e.j].flatMap(id=>DOF.map((_,j)=>nodeIdx.get(id)+j));
  need(p&&p.member_id===e.member_id&&p.i===e.i&&p.j===e.j&&equal(p.gather,gather),'end action identity/gather mismatch');
  let g=vec(p.global_end_actions,12,'end action vector'),fr=F.frame(byNode.get(e.i).xyz_m,byNode.get(e.j).xyz_m,a.local_y_hint_global),L=fr.L_m;
  need(Math.abs(e.s1_m-e.s0_m-L)<=1e-9,'element station length mismatch');
  let local=F.toLocal(fr,g),u=F.toLocal(fr,gather.map(i=>q[i]));
  let K=E.localStiffness({...materials.get(a.material_id),...sections.get(a.section_id),L_m:L}),kq=K.map(row=>finite(row.reduce((v,k,i)=>finite(v+k*u[i]),0)));
  let [sf,sm]=scales(local,L);let [qf,qm]=scales(kq,L);sf=Math.max(sf,qf);sm=Math.max(sm,qm);
  close(local.slice(0,6),kq.slice(0,6),sf,sm,'i action/displacement inconsistency');
  close(local.slice(6,12),kq.slice(6,12),sf,sm,'j action/displacement inconsistency');
  globalF=Math.max(globalF,sf);globalM=Math.max(globalM,sm);
  let samples=fractions.map(xi=>{
   let x=xi*L,values=rightCut(local,x,L),d=close(values,leftCut(local,x),sf,sm,'element cut equilibrium mismatch');
   maxEndF=Math.max(maxEndF,d.force_N);maxEndM=Math.max(maxEndM,d.moment_Nm);
   return {xi,element_station_m:x,member_station_m:xi===0?e.s0_m:xi===1?e.s1_m:e.s0_m+xi*(e.s1_m-e.s0_m),cut_side:xi===0?'i_plus':xi===1?'j_minus':'interior',values:vec(values,6,'section actions')};
  });
  gather.forEach((j,i)=>sum[j]=finite(sum[j]+g[i]));
  elements.push({element_id:e.id,member_id:e.member_id,i:e.i,j:e.j,s0_m:e.s0_m,s1_m:e.s1_m,L_m:L,reference_axes_global:fr.R.map(x=>x.slice()),local_end_actions:local,samples});
 }
 let maxNodeF=0,maxNodeM=0;
 for(let i=0;i<n;i+=6){
  let expected=f.slice(i,i+6).map((v,j)=>finite(v+r[i+j])),actual=sum.slice(i,i+6);
  let d=close(actual,expected,Math.max(globalF,max(expected.slice(0,3))),Math.max(globalM,max(expected.slice(3))),'assembled nodal equilibrium mismatch');
  maxNodeF=Math.max(maxNodeF,d.force_N);maxNodeM=Math.max(maxNodeM,d.moment_Nm);
 }
 // Deterministic physical station order; preserve both one-sided records, even on a shared node.
 elements.sort((a,b)=>a.member_id<b.member_id?-1:a.member_id>b.member_id?1:a.s0_m-b.s0_m);
 return {schema_version:'0.1',kind:'candidate_linear_static_section_actions',status:'recovered_candidate',model_sha256:mh,mesh_sha256:sh,solution_sha256:solutionHash,load_interpretation:INTERPRETATION,frame:'element_reference_local',sign_convention:'positive_local_x_cut_face_on_left_segment',components:COMPONENTS.slice(),units:UNITS.slice(),station_fractions:fractions,elements,diagnostics:{max_cut_force_error_N:maxEndF,max_cut_moment_error_Nm:maxEndM,max_nodal_force_error_N:maxNodeF,max_nodal_moment_error_Nm:maxNodeM,policy:POLICY}};
}
module.exports=Object.freeze({recover,COMPONENTS,UNITS,INTERPRETATION,POLICY});
