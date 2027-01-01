"use strict";
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const C=require('../src/core.js'),Run=require('../src/run/static-run.js'),Store=require('../src/results/store/physical-static.js'),V=require('../src/ui/viewer/static-view.js'),P=require('../fixtures/w26-physical.json');
const S={model:require('../contracts/model.schema.json'),mesh:require('../contracts/mesh.schema.json'),result:require('../contracts/result.schema.json'),physical:require('../contracts/physical-static.schema.json')},mt=fs.readFileSync(require.resolve('../fixtures/model.json'),'utf8');
const max=(a,b)=>Math.max(...a.map((x,i)=>Math.abs(x-b[i]))),sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const result=Run.run(mt,S),metrics={};
test('W2.6 accepted static physical result independent cantilever oracle',async()=>{let r=await result,s=r.snapshot,a=s.nodes.find(n=>n.model_node_id==='A'),b=s.nodes.find(n=>n.model_node_id==='B'),first=s.elements[0].samples[0],last=s.elements.at(-1).samples.at(-1);
 metrics.max_displacement_abs_error_m=max(b.displacement_m,P.reference.tip_global_u_m);metrics.max_reaction_force_abs_error_N=max(a.reaction_N,P.reference.root_reaction_N);metrics.max_reaction_moment_abs_error_Nm=max(a.reaction_Nm,P.reference.root_moment_Nm);metrics.max_section_action_force_abs_error_N=Math.max(max(first.values.slice(0,3),P.reference.root_section_actions.slice(0,3)),max(last.values.slice(0,3),P.reference.tip_section_actions.slice(0,3)));metrics.max_section_action_moment_abs_error_Nm=Math.max(max(first.values.slice(3),P.reference.root_section_actions.slice(3)),max(last.values.slice(3),P.reference.tip_section_actions.slice(3)));
 for(let k of Object.keys(metrics))assert.ok(metrics[k]<=P.acceptance[k],k);
 assert.equal(s.kind,'beam_physical_static_candidate');assert.equal(s.status,'accepted_candidate');assert.equal(s.model_sha256,sha(mt));assert.equal(s.mesh_sha256,sha(r.meshText));assert.equal(s.solution_sha256,sha(r.solutionText));assert.equal(s.recovery_sha256,sha(r.recoveryText));assert.ok(Object.isFrozen(s.nodes[0]));assert.ok(!('time_s' in s));assert.ok(!('frames' in s));assert.equal(s.elements.length,2);assert.ok(s.elements.every(e=>e.samples.length===5))
});
test('W2.6 centreline Hermite display, scale independent of physical data',async()=>{let {snapshot:s}=await result,nodes=V.byNode(s),e=s.elements[0],p=V.position(e,nodes,1,1),ref=V.position(e,nodes,1,0),p5=V.position(e,nodes,1,5);
 metrics.max_interpolated_midspan_error_m=max(p,P.reference.interior_position_m);assert.ok(metrics.max_interpolated_midspan_error_m<=P.acceptance.max_interpolated_midspan_error_m);
 assert.ok(max(p5,C.add(ref,C.scale(C.sub(p,ref),5)))<=1e-12);
 // Interior of first element (not a mesh node): independent cubic cantilever expression.
 let x=1.25,refPoint=[1+.6*x,2+.8*x,0],want=[...refPoint.slice(0,2),-1000*x*x*(15-x)/(6*210e9*2e-5)];assert.ok(max(V.position(e,nodes,.5,1),want)<=1e-9);
 assert.equal(s.nodes.find(n=>n.model_node_id==='B').displacement_m[2],(await result).snapshot.nodes.find(n=>n.model_node_id==='B').displacement_m[2])
});
test('W2.6 exact identity, local signed samples and colour mapping; no manufactured or altered result accepted',async()=>{let r=await result,s=r.snapshot;assert.deepEqual(await Store.checkSnapshot(s,r.modelText,r.meshText,r.solutionText,r.recoveryText,S),s);
 let bad=structuredClone(s);bad.nodes[0].displacement_m[0]=1;await assert.rejects(Store.checkSnapshot(bad,r.modelText,r.meshText,r.solutionText,r.recoveryText,S),/content mismatch/);
 let m=C.parse(mt);m.revision++;await assert.rejects(Store.checkSnapshot(s,C.serialize(m),r.meshText,r.solutionText,r.recoveryText,S),/revision mismatch/);
 await assert.rejects(Store.makeSnapshot(r.modelText,r.meshText,fs.readFileSync(require.resolve('../fixtures/history.json'),'utf8'),r.recoveryText,S),/Accepted static solution/);
 let rows=V.exactRows(s,'M1','Mz');assert.equal(rows.length,10);assert.equal(rows[4].s_m,rows[5].s_m);assert.equal(rows[4].side,'j_minus');assert.equal(rows[5].side,'i_plus');assert.ok(Math.abs(V.peak(s,'Mz').value+5000)<1e-5);
 assert.equal(V.signedColor(-1,1),'rgb(43,82,191)');assert.equal(V.signedColor(0,1),'rgb(245,245,245)');assert.equal(V.signedColor(1,1),'rgb(191,33,31)');
});
test('W2.6 blocked runs never produce candidate snapshots',async()=>{let m=C.parse(mt);m.supports=[];await assert.rejects(Run.run(C.serialize(m),S),/blocked/);m=C.parse(mt);m.environment={kind:'still_water_datum_display_only',water_level_m:0,physics_enabled:false};await assert.rejects(Run.run(C.serialize(m),S),/dry/);});
test('W2.6 exact evidence metrics',async()=>{await result;assert.equal(Object.keys(metrics).length,6);if(process.env.W26_EVIDENCE)fs.writeFileSync(process.env.W26_EVIDENCE,JSON.stringify({fixture_sha256:sha(fs.readFileSync(require.resolve('../fixtures/w26-physical.json'),'utf8')),environment:process.version,metrics,snapshot:(await result).snapshot},null,2)+'\n')});
