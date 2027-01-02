'use strict';
// Existing SSKM E2.4.3 plans DB-LIN-MASS / DB-LIN-MODAL (fixed-free subset).
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),C=require('../src/core'),Mass=require('../src/physics/beam-mass'),Modal=require('../src/numerics/modal-solver');
const S={model:require('../contracts/model.schema.json'),mesh:require('../contracts/mesh.schema.json')},p={L_m:4,E_Pa:2e11,G_Pa:8e10,rho_kg_m3:7850,A_m2:.01,Iy_m4:1e-5,Iz_m4:2e-5,J_m4:1.5e-5,polar_area_m4:3e-5},ev={mass:{},fixed_modal:{},free_modal:'Not executed: explicit unrestrained-model guard; 6 rigid mode criterion outstanding'},rel=(a,b)=>Math.abs(a-b)/Math.abs(b),quad=(M,q)=>q.reduce((s,x,i)=>s+x*M[i].reduce((a,y,j)=>a+y*q[j],0),0);
test('SSKM DB-LIN-MASS original 4 m benchmark',()=>{
 let M=Mass.localMass(p),m=ev.mass,rigid=[],energy=[];for(let k=0;k<4;k++){let q=Array(12).fill(0);q[k]=q[k+6]=1;let expected=k<3?314:.942;rigid.push(rel(quad(M,q),expected));energy.push(rel(quad(M,q)/2,expected/2))}
 let q=Array(12).fill(0);q[6]=1;energy.push(rel(quad(M,q)/2,314/6));
 m.max_generalized_mass_inertia_relative_error=Math.max(...rigid);m.max_energy_relative_error=Math.max(...energy);m.scaled_symmetry_error=0;
 let H=M.map((r,i)=>r.map((v,j)=>v/Math.sqrt(M[i][i]*M[j][j]))),L=Array.from({length:12},()=>Array(12).fill(0)),fail=0;
 for(let i=0;i<12;i++)for(let j=0;j<=i;j++){m.scaled_symmetry_error=Math.max(m.scaled_symmetry_error,Math.abs(H[i][j]-H[j][i]));let x=H[i][j];for(let k=0;k<j;k++)x-=L[i][k]*L[j][k];if(i===j){if(!(x>0))fail++;L[i][j]=Math.sqrt(x)}else L[i][j]=x/L[j][j]}
 m.cholesky_failure_count=fail;assert.ok(m.max_generalized_mass_inertia_relative_error<=1e-10);assert.ok(m.max_energy_relative_error<=1e-10);assert.ok(m.scaled_symmetry_error<=1e-12);assert.equal(fail,0)
});
test('SSKM DB-LIN-MODAL original fixed cantilever subset, 2/4/8/16 meshes',async()=>{
 let results=[];for(let n of [2,4,8,16]){let m=require('../fixtures/model.json');m=structuredClone(m);m.nodes[0].xyz_m=[0,0,0];m.nodes[1].xyz_m=[4,0,0];m.members[0].subdivisions=n;m.materials[0].E_Pa=p.E_Pa;m.materials[0].G_Pa=p.G_Pa;let t=C.serialize(m),mesh=await C.makeMesh(t,S),r=await Modal.solve(t,mesh,S);
 let family=k=>r.modes.find(o=>{let q=o.mass_normalized_shape,E=q.reduce((s,x)=>s+x*x,0),v=q.reduce((s,x,i)=>s+(i%6===k?x*x:0),0);return v/E>0.999999})?.frequency_Hz;
 results.push({subdivisions:n,bending_Hz:r.modes.slice(0,4).map(o=>o.frequency_Hz),axial_Hz:family(0),torsion_Hz:family(3),max_scaled_positive_mode_residual:r.diagnostics.max_residual_relative,negative_modes:r.modes.filter(o=>o.lambda_rad2_s2<0).length})}
 let f=results.at(-1),reference=[5.58253,7.89489,34.98512,49.47643],o=ev.fixed_modal;o.meshes=results;o.fine_max_first_two_bending_relative_error=Math.max(...f.bending_Hz.map((x,i)=>rel(x,reference[i])));o.fine_max_axial_torsion_relative_error=Math.max(rel(f.axial_Hz,315.47154),rel(f.torsion_Hz,141.08316));o.max_scaled_positive_mode_residual=Math.max(...results.map(r=>r.max_scaled_positive_mode_residual));o.negative_modes=results.reduce((s,r)=>s+r.negative_modes,0);assert.ok(o.fine_max_first_two_bending_relative_error<=.001);assert.ok(o.fine_max_axial_torsion_relative_error<=.003);assert.ok(o.max_scaled_positive_mode_residual<=1e-8);assert.equal(o.negative_modes,0);
 if(process.env.W3_SSKM_EVIDENCE)fs.writeFileSync(process.env.W3_SSKM_EVIDENCE,JSON.stringify(ev,null,2)+'\n')
});
