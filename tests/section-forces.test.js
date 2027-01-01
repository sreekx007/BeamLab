"use strict";
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const C=require('../src/core.js'),A=require('../src/static-assembly.js'),B=require('../src/static-solver.js'),R=require('../src/results/recovery/section-forces.js'),P=require('../fixtures/w25-section-forces.json');
const S={model:require('../contracts/model.schema.json'),mesh:require('../contracts/mesh.schema.json'),result:require('../contracts/result.schema.json')},opts={loadInterpretation:A.INTERPRETATION,stationFractions:P.station_fractions},dofs=A.DOF;
const z=()=>[0,0,0],max=a=>Math.max(0,...a.map(Math.abs)),diff=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,b)=>a.map(v=>v*b),I=[[1,0,0],[0,1,0],[0,0,1]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),toGlobal=(axes,v)=>[0,1,2].map(i=>dot(axes.map(a=>a[i]),v));
function model(nodes,members,n,loads,supports){
 let p=P.properties;
 return {schema_version:'0.1',kind:'beam_model_snapshot',model_id:'w25-model',revision:1,units:'SI',frame:'RH_Z_UP',title:'Synthetic section action benchmark',nodes:nodes.map(([id,xyz_m])=>({id,xyz_m})),materials:[{id:'mat',E_Pa:p.E_Pa,G_Pa:p.G_Pa,rho_kg_m3:p.rho_kg_m3,source:'synthetic'}],sections:[{id:'sec',kind:'property_only',A_m2:p.A_m2,Iy_m4:p.Iy_m4,Iz_m4:p.Iz_m4,J_m4:p.J_m4,polar_area_m4:p.polar_area_m4,source:'synthetic'}],members:members.map(([id,i,j,h])=>({id,i,j,section_id:'sec',material_id:'mat',local_y_hint_global:h,subdivisions:n,formulation:'elastic_EB_candidate'})),supports:supports.map(([node_id,fixed_dofs])=>({node_id,fixed_dofs})),nodal_loads:loads.map(([id,node_id,force_N,moment_Nm])=>({id,node_id,force_N,moment_Nm,frame:'global',nature:'constant_preview'})),environment:{kind:'dry',water_level_m:null,physics_enabled:false}}
}
function cant(n,F,M,reverse=false,a=z(),b=[P.cantilever.length_m,0,0],h=[0,1,0]){return model([['A',a],['B',b]],[['AB',reverse?'B':'A',reverse?'A':'B',h]],n,[['P','B',F,M]],[['A',dofs]])}
async function bundle(m){let mt=C.serialize(m),mesh=await C.makeMesh(mt,S),s=await B.solve(mt,mesh,S,opts),st=C.serialize(s);return {mt,mesh,s,st}}
async function recover(b,over=opts){return R.recover(b.mt,b.mesh,b.st,S,over)}
const rows=[];
function compare(label,n,b,result,oracle,axesByMember,lengthByMember){
 assert.deepEqual(result.components,['N','Vy','Vz','T','My','Mz']);assert.deepEqual(result.units,['N','N','N','Nm','Nm','Nm']);assert.equal(result.sign_convention,'positive_local_x_cut_face_on_left_segment');assert.equal(result.solution_sha256,crypto.createHash('sha256').update(b.st).digest('hex'));assert.equal(result.model_sha256,b.s.model_sha256);assert.equal(result.mesh_sha256,b.s.mesh_sha256);
 let stations=[],axisErr=0,stationErr=0,maxF=0,maxM=0,jumpF=0,jumpM=0;
 const previous=new Map,counts=new Map;
 for(let e of result.elements){
  const axis=axesByMember[e.member_id],L=lengthByMember[e.member_id],idx=counts.get(e.member_id)??0;
  counts.set(e.member_id,idx+1);axisErr=Math.max(axisErr,max(diff(e.reference_axes_global.flat(),axis.flat())));
  assert.equal(e.samples.length,P.station_fractions.length);
  for(let i=0;i<e.samples.length;i++){
   let sm=e.samples[i],xi=P.station_fractions[i],x=L*(idx+xi)/n,expected=oracle(e.member_id,x);
   assert.equal(sm.xi,xi);assert.equal(sm.cut_side,xi===0?'i_plus':xi===1?'j_minus':'interior');stationErr=Math.max(stationErr,Math.abs(sm.member_station_m-x),Math.abs(sm.element_station_m-xi*L/n));
   let err=diff(sm.values,expected);maxF=Math.max(maxF,max(err.slice(0,3)));maxM=Math.max(maxM,max(err.slice(3)));
   stations.push({member:e.member_id,element:e.element_id,x_m:sm.member_station_m,side:sm.cut_side,actual:sm.values,expected});
  }
  let prev=previous.get(e.member_id);if(prev){assert.equal(prev.j,e.i);let d=diff(prev.samples.at(-1).values,e.samples[0].values);jumpF=Math.max(jumpF,max(d.slice(0,3)));jumpM=Math.max(jumpM,max(d.slice(3)))}
  previous.set(e.member_id,e);
 }
 for(let [id,count] of counts)assert.equal(count,n,id);assert.equal(counts.size,Object.keys(lengthByMember).length);
 const metrics={max_force_absolute_error_N:maxF,max_moment_absolute_error_Nm:maxM,max_axis_absolute_error:axisErr,max_station_absolute_error_m:stationErr,max_endpoint_equilibrium_force_error_N:result.diagnostics.max_cut_force_error_N,max_endpoint_equilibrium_moment_error_Nm:result.diagnostics.max_cut_moment_error_Nm,max_unloaded_interior_jump_force_N:jumpF,max_unloaded_interior_jump_moment_Nm:jumpM};
 for(let [k,v] of Object.entries(metrics))assert.ok(v<=P.acceptance[k],label+' '+k+' '+v);
 rows.push({label,n,model_sha256:result.model_sha256,mesh_sha256:result.mesh_sha256,solution_sha256:result.solution_sha256,metrics,diagnostics:result.diagnostics,stations});
}
function cut(F,M,L,x){return [F[0],F[1],F[2],M[0],M[1]-(L-x)*F[2],M[2]+(L-x)*F[1]]}
test('W2.5 cantilever signed axial/shear/torsion/both bending, combined and separate actions, zero and compression',async()=>{
 let {tip_force_N:F,tip_moment_Nm:M,length_m:L}=P.cantilever;
 const cases=[['combined',F,M],['zero',z(),z()],['compressive',[-F[0],0,0],z()]];
 for(let i=0;i<3;i++){let f=z(),m=z();f[i]=F[i];m[i]=M[i];cases.push(['force-'+i,f,z()],['moment-'+i,z(),m]);}
 for(let n of P.subdivisions)for(let [label,f,m] of cases){let b=await bundle(cant(n,f,m)),r=await recover(b);compare(label,n,b,r,(_,x)=>cut(f,m,L,x),{AB:I},{AB:L})}
});
test('W2.5 same physical loads with reversed member direction and explicit rotated axes',async()=>{
 let {tip_force_N:F,tip_moment_Nm:M,length_m:L}=P.cantilever,rot=P.rotated;
 for(let n of P.subdivisions){
  let b=await bundle(cant(n,F,M,true)),r=await recover(b);
  // Reversed positive cut face is the opposite physical face; axes [-X,+Y,-Z].
  compare('reversed',n,b,r,(_,s)=>[F[0],-F[1],F[2],M[0],-(M[1]-s*F[2]),M[2]+s*F[1]],{AB:[[-1,0,0],[0,1,0],[0,0,-1]]},{AB:L});
  b=await bundle(cant(n,toGlobal(rot.reference_axes,rot.local_force_N),toGlobal(rot.reference_axes,rot.local_moment_Nm),false,rot.a_m,rot.b_m,rot.y_hint));r=await recover(b);
  compare('inclined',n,b,r,(_,x)=>cut(rot.local_force_N,rot.local_moment_Nm,L,x),{AB:rot.reference_axes},{AB:L});
 }
});
test('W2.5 L-frame independent cut equilibrium and changing member axes',async()=>{
 let f=P.frame;
 for(let n of P.subdivisions){let b=await bundle(model([['A',f.a_m],['B',f.b_m],['C',f.c_m]],[['AB','A','B',[0,1,0]],['BC','B','C',[0,0,1]]],n,[['P','C',f.load_N,z()]],[['A',dofs]])),r=await recover(b);
 compare('L-frame',n,b,r,(id,x)=>id==='AB'?[0,0,1000,2000,-1000*(2-x),0]:[0,1000,0,0,0,1000*(2-x)],{AB:I,BC:[[0,1,0],[0,0,1],[1,0,0]]},{AB:2,BC:2});}
});
test('W2.5 simply supported point-load jump kept as distinct one-sided member values',async()=>{
 for(let n of P.subdivisions){let b=await bundle(model([['A',z()],['MID',[2,0,0]],['B',[4,0,0]]],[['AM','A','MID',[0,1,0]],['MB','MID','B',[0,1,0]]],n,[['P','MID',[0,P.simply_supported.point_load_y_N,0],z()]],[['A',['ux','uy','uz','rx']],['B',['uy','uz']]])),r=await recover(b);
 compare('simply-supported',n,b,r,(id,s)=>id==='AM'?[0,500,0,0,0,-500*s]:[0,-500,0,0,0,-1000+500*s],{AM:I,MB:I},{AM:2,MB:2});
 let left=r.elements.filter(e=>e.member_id==='AM').at(-1).samples.at(-1),right=r.elements.find(e=>e.member_id==='MB').samples[0];assert.equal(left.cut_side,'j_minus');assert.equal(right.cut_side,'i_plus');assert.ok(Math.abs(left.values[1]-right.values[1]-1000)<=1e-5);assert.ok(Math.abs(left.values[5]-right.values[5])<=1e-5);
 }
});
const blocked=[];
test('W2.5 rejects stale, malformed, unsupported and inconsistent result candidates',async()=>{
 const b=await bundle(cant(2,P.cantilever.tip_force_N,P.cantilever.tip_moment_Nm));
 const altered=(fn)=>{let x=structuredClone(b.s);fn(x);return {...b,st:C.serialize(x)}};
 let cases=[
 ['stale model fingerprint',altered(s=>s.model_sha256='0'.repeat(64)),opts,/stale/],
 ['stale mesh fingerprint',altered(s=>s.mesh_sha256='0'.repeat(64)),opts,/stale/],
 ['wrong solution kind/status',altered(s=>s.status='failed'),opts,/accepted/],
 ['missing element',altered(s=>s.element_end_actions.pop()),opts,/count/],
 ['duplicate element',altered(s=>s.element_end_actions[1]=s.element_end_actions[0]),opts,/duplicate/],
 ['wrong member/node binding',altered(s=>s.element_end_actions[0].member_id='OTHER'),opts,/identity/],
 ['wrong DOF gather',altered(s=>s.element_end_actions[0].gather[0]=999),opts,/gather/],
 ['nonfinite end action',{...b,st:b.st.replace(/("global_end_actions":\s*\[\s*)[-\d.eE+]+/,'$1'+'1e999')},opts,/Nonfinite/],
 ['inconsistent end action/displacement',altered(s=>s.element_end_actions[0].global_end_actions[0]+=100),opts,/inconsistency/],
 ['unbalanced free-node solution',altered(s=>{s.displacements.fill(0);s.support_reactions.fill(0);s.element_end_actions.forEach(e=>e.global_end_actions.fill(0))}),opts,/nodal equilibrium/],
 ['invalid station sequence',b,{...opts,stationFractions:[0,.5,.5,1]},/stations/],
 ['unsupported interpretation',b,{...opts,loadInterpretation:'unknown'},/interpretation/]
 ];
 for(let [label,x,o,rx] of cases){let err;try{await recover(x,o)}catch(e){err=e.message}assert.ok(err,label+' was accepted');assert.match(err,rx);blocked.push({label,error:err})}
 assert.equal(blocked.length,P.acceptance.guard_expected_rejections);assert.deepEqual(blocked.map(x=>x.label),P.rejection_cases);
});
test('W2.5 custom exact station fractions and deterministic non-mutating snapshot recovery',async()=>{
 let b=await bundle(cant(1,P.cantilever.tip_force_N,P.cantilever.tip_moment_Nm)),o={...opts,stationFractions:[0,.13,.73,1]},r=await recover(b,o);
 assert.deepEqual(r,await recover(b,o));assert.deepEqual(r.station_fractions,o.stationFractions);for(let s of r.elements[0].samples){assert.equal(s.member_station_m,4*s.xi);assert.ok(max(diff(s.values,cut(P.cantilever.tip_force_N,P.cantilever.tip_moment_Nm,4,4*s.xi)))<=1e-5)}
});
test('Capture frozen W2.5 verification metrics and every analytical station comparison',()=>{
 const keys=Object.keys(P.acceptance).filter(k=>k!=='guard_expected_rejections'),metrics=Object.fromEntries(keys.map(k=>[k,Math.max(...rows.map(r=>r.metrics[k]))]));
 assert.equal(rows.length,39);assert.equal(blocked.length,12);
 let e={fixture_sha256:crypto.createHash('sha256').update(fs.readFileSync(require.resolve('../fixtures/w25-section-forces.json'))).digest('hex'),environment:process.version,metrics,case_count:rows.length,station_count:rows.reduce((n,r)=>n+r.stations.length,0),blocked_case_count:blocked.length,blocked,rows};
 if(process.env.W25_EVIDENCE)fs.writeFileSync(process.env.W25_EVIDENCE,JSON.stringify(e)+'\n');
});
