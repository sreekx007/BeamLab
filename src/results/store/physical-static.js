// W2.6 candidate physical result contract. No solver invocation or rendering.
"use strict";
const C=require('../../core.js');
const clone=x=>structuredClone(x), need=C.need;
function deepFreeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(deepFreeze);Object.freeze(x)}return x}
async function makeSnapshot(modelText,meshText,solutionText,recoveryText,S){
 const m=C.parse(modelText),mesh=C.parse(meshText),sol=C.parse(solutionText),rec=C.parse(recoveryText);
 C.validateMesh(m,mesh,S);
 const [mh,meshHash,sh,rh]=await Promise.all([modelText,meshText,solutionText,recoveryText].map(C.sha));
 need(sol.kind==='candidate_linear_static_solution'&&sol.status==='solved_candidate','Accepted static solution required');
 need(rec.kind==='candidate_linear_static_section_actions'&&rec.status==='recovered_candidate','Accepted section recovery required');
 need(mesh.model_sha256===mh&&sol.model_sha256===mh&&rec.model_sha256===mh&&sol.mesh_sha256===meshHash&&rec.mesh_sha256===meshHash&&rec.solution_sha256===sh,'Physical snapshot revision mismatch');
 need(rec.frame==='element_reference_local'&&rec.sign_convention==='positive_local_x_cut_face_on_left_segment','Section frame/sign mismatch');
 const meshNodes=new Map(mesh.nodes.map(n=>[n.id,n])),meshEls=new Map(mesh.elements.map(e=>[e.id,e]));
 need(sol.dofs.length===mesh.nodes.length*6&&sol.displacements.length===sol.dofs.length&&sol.support_reactions.length===sol.dofs.length,'Static DOF mismatch');
 let seen=new Set,nodes=[];
 const order=['ux','uy','uz','rx','ry','rz'];
 for(let i=0;i<sol.dofs.length;i+=6){const dofs=sol.dofs.slice(i,i+6),id=dofs[0].mesh_node_id,n=meshNodes.get(id);
  need(n&&!seen.has(id)&&dofs.every((d,j)=>d.index===i+j&&d.mesh_node_id===id&&d.model_node_id===n.model_node_id&&d.component===order[j]),'Static node mapping mismatch');
  seen.add(id);nodes.push({mesh_node_id:id,model_node_id:n.model_node_id,reference_xyz_m:n.xyz_m.slice(),displacement_m:sol.displacements.slice(i,i+3),rotation_rad:sol.displacements.slice(i+3,i+6),reaction_N:sol.support_reactions.slice(i,i+3),reaction_Nm:sol.support_reactions.slice(i+3,i+6),fixed_dofs:dofs.filter(d=>d.fixed).map(d=>d.component)});
 }
 seen=new Set;let elements=rec.elements.map(e=>{const r=meshEls.get(e.element_id);need(r&&!seen.has(e.element_id)&&['member_id','i','j','s0_m','s1_m'].every(k=>r[k]===e[k]),'Static section mapping mismatch');seen.add(e.element_id);return {element_id:e.element_id,member_id:e.member_id,i:e.i,j:e.j,s0_m:e.s0_m,s1_m:e.s1_m,L_m:e.L_m,reference_axes_global:clone(e.reference_axes_global),samples:clone(e.samples)}});
 need(seen.size===mesh.elements.length,'Missing static section results');
 const snap={schema_version:'0.1',kind:'beam_physical_static_candidate',status:'accepted_candidate',analysis:'linear_static_dry_EB',model_id:m.model_id,model_revision:m.revision,model_sha256:mh,mesh_sha256:meshHash,solution_sha256:sh,recovery_sha256:rh,method:'W2.4-W2.5',frame:'RH_Z_UP',units:'SI',section_frame:'element_reference_local',section_sign:'positive_local_x_cut_face_on_left_segment',section_components:rec.components.slice(),section_units:rec.units.slice(),load_interpretation:rec.load_interpretation,nodes,elements};
 C.check(S.physical,snap);return deepFreeze(snap)
}
// Import is deliberately not enabled. This verifies exact equality against the producer's source snapshots.
async function checkSnapshot(snap,modelText,meshText,solutionText,recoveryText,S){
 C.check(S.physical,snap);const expected=await makeSnapshot(modelText,meshText,solutionText,recoveryText,S);need(JSON.stringify(snap)===JSON.stringify(expected),'Physical snapshot content mismatch');return expected;
}
module.exports=Object.freeze({makeSnapshot,checkSnapshot});
