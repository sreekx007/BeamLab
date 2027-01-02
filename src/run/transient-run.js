// W3.5 immutable provenance-bound actual time history, not manufactured replay.
'use strict';
const C=require('../core.js'),A=require('../analysis/dynamic-assembly.js'),N=require('../numerics/newmark.js');
const need=C.need,mv=(M,q)=>M.map(r=>r.reduce((s,v,j)=>s+v*q[j],0));
function freeze(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
async function run(modelText,meshText,settingsText,S){
 const settings=C.parse(settingsText);C.check(S.transientSettings,settings);const a=await A.assemble(modelText,meshText,S,settings.mass_form);
 need(settings.kind==='beam_linear_transient_settings'&&settings.schema_version==='0.1'&&settings.model_sha256===a.model_sha256&&settings.mesh_sha256===a.mesh_sha256,'Transient settings identity mismatch');
 need(Object.keys(settings).every(k=>['kind','schema_version','model_sha256','mesh_sha256','mass_form','dt_s','steps','initial_q','initial_v','forces'].includes(k)),'Unsupported transient settings');
 const n=a.dofs.length,good=x=>Array.isArray(x)&&x.length===n&&x.every(Number.isFinite);
 need(good(settings.initial_q)&&good(settings.initial_v)&&a.fixed.every(i=>settings.initial_q[i]===0&&settings.initial_v[i]===0),'Invalid or incompatible initial state');
 need(Array.isArray(settings.forces)&&settings.forces.every(good),'Invalid full DOF force samples');
 need(n*(settings.steps+1)*7<=N.policy.max_saved_scalars,'Full history exceeds saved-state cap');
 const reduce=x=>a.free.map(i=>x[i]),expand=x=>{let v=Array(n).fill(0);a.free.forEach((j,i)=>v[j]=x[i]);return v};
 const r=N.integrate(a.Mff,a.Kff,{dt_s:settings.dt_s,steps:settings.steps,initial_q:reduce(settings.initial_q),initial_v:reduce(settings.initial_v),forces:settings.forces.map(reduce)});
 const frames=r.frames.map((f,k)=>{let q=expand(f.q),v=expand(f.v),acc=expand(f.a),internal=mv(a.K,q),momentum=mv(a.M,v),inertia=mv(a.M,acc),force=settings.forces[k],reactions=Array(n).fill(0);a.fixed.forEach(i=>reactions[i]=internal[i]+inertia[i]-force[i]);need([q,v,acc,internal,momentum,inertia,reactions].every(x=>x.every(Number.isFinite)),'Nonfinite recovered state');return {...f,q,v,a:acc,internal_actions:internal,momentum,applied_loads:force.slice(),support_reactions:reactions}});
 const model=C.parse(modelText),snap={schema_version:'0.1',kind:'beam_physical_transient_candidate',status:'accepted_candidate',method:'linear_undamped_newmark_average_acceleration',model_id:model.model_id,model_revision:model.revision,model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,settings_sha256:await C.sha(settingsText),units:'SI',frame:'RH_Z_UP',mass_form:a.mass_form,dt_s:settings.dt_s,dofs:a.dofs,fixed:a.fixed,free:a.free,frames,diagnostics:r.diagnostics};
 C.check(S.transient,snap);return freeze({modelText,meshText,settingsText,snapshot:snap});
}
// Convenience producer: exact global DOF order from fresh assembly, default zero initial state;
// explicit caller-supplied time scale on model preview loads. No automatic load activation.
async function makeSettings(modelText,meshText,S,{dt_s,scales,mass_form='consistent',initial_q,initial_v}){
 const a=await A.assemble(modelText,meshText,S,mass_form),z=()=>Array(a.dofs.length).fill(0);need(Array.isArray(scales)&&scales.length>=2&&scales.every(Number.isFinite),'Explicit finite force scales required');
 return C.serialize({schema_version:'0.1',kind:'beam_linear_transient_settings',model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,mass_form,dt_s,steps:scales.length-1,initial_q:initial_q??z(),initial_v:initial_v??z(),forces:scales.map(s=>a.f.map(f=>s*f))});
}
module.exports=Object.freeze({run,makeSettings});
