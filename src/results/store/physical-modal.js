// W3.4 modal candidate, immutable, bound to exact model/mesh/solution. No physical time/force.
'use strict';
const C=require('../../core.js'),need=C.need;
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
async function makeSnapshot(modelText,meshText,solutionText,S){
 let m=C.parse(modelText),mesh=C.parse(meshText),s=C.parse(solutionText),[mh,sh,solh]=await Promise.all([modelText,meshText,solutionText].map(C.sha));
 C.validateMesh(m,mesh,S);need(s.kind==='candidate_linear_modal_solution'&&s.status==='solved_candidate'&&mesh.model_sha256===mh&&s.model_sha256===mh&&s.mesh_sha256===sh,'Modal solution identity mismatch');
 const ids=new Map(mesh.nodes.map(n=>[n.id,n])),members=new Map(m.members.map(x=>[x.id,x])),seen=new Set,nodes=[];
 need(s.dofs.length===6*ids.size,'Modal DOF count mismatch');
 for(let i=0;i<s.dofs.length;i+=6){let ds=s.dofs.slice(i,i+6),id=ds[0].mesh_node_id,n=ids.get(id);need(n&&!seen.has(id)&&ds.every((d,j)=>d.index===i+j&&d.mesh_node_id===id&&d.model_node_id===n.model_node_id&&d.component===['ux','uy','uz','rx','ry','rz'][j]),'Modal DOF mapping mismatch');seen.add(id);nodes.push({mesh_node_id:id,model_node_id:n.model_node_id,reference_xyz_m:n.xyz_m,dof_start:i})}
 need(s.fixed.length+s.free.length===s.dofs.length&&new Set([...s.fixed,...s.free]).size===s.dofs.length&&s.fixed.every(i=>s.dofs[i]?.fixed===true)&&s.free.every(i=>s.dofs[i]?.fixed===false),'Modal partition mismatch');
 need(s.modes.length===s.free.length&&s.modes.every((r,i)=>r.index===i+1&&r.mass_normalized_shape.length===s.dofs.length&&r.mass_normalized_shape.every(Number.isFinite)&&s.fixed.every(k=>r.mass_normalized_shape[k]===0)&&r.frequency_Hz>=0&&(i===0||r.frequency_Hz>=s.modes[i-1].frequency_Hz)&&(r.mode_type==='rigid_body'?r.frequency_Hz===0&&r.lambda_rad2_s2===0:r.frequency_Hz>0&&Math.abs(r.frequency_Hz**2*(2*Math.PI)**2-r.lambda_rad2_s2)<=1e-12*r.lambda_rad2_s2)),'Modal shape or frequency mismatch');
 const elements=mesh.elements.map(e=>{let a=C.axes(ids.get(e.i).xyz_m,ids.get(e.j).xyz_m,members.get(e.member_id).local_y_hint_global);return {element_id:e.id,member_id:e.member_id,i:e.i,j:e.j,L_m:a.L,reference_axes_global:[a.x,a.y,a.z]}});
 const snap={schema_version:'0.1',kind:'beam_physical_modal_candidate',status:'accepted_candidate',method:'linear_dry_generalized_eigenproblem',model_id:m.model_id,model_revision:m.revision,model_sha256:mh,mesh_sha256:sh,solution_sha256:solh,units:'SI',frame:'RH_Z_UP',mass_form:s.mass_form,nodes,elements,fixed:s.fixed,free:s.free,modes:s.modes,diagnostics:s.diagnostics};
 C.check(S.modal,snap);return freeze(snap);
}
async function checkSnapshot(snap,modelText,meshText,solutionText,S){C.check(S.modal,snap);let expected=await makeSnapshot(modelText,meshText,solutionText,S);need(JSON.stringify(snap)===JSON.stringify(expected),'Modal snapshot content mismatch');return expected}
module.exports=Object.freeze({makeSnapshot,checkSnapshot});
