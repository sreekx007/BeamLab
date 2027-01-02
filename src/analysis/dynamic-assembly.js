// W3.2: reuse exact mesh, DOF ordering and reference-frame stiffness assembly.
'use strict';
const C=require('../core.js'),A=require('../static-assembly.js'),F=require('../frame-transform.js'),Mass=require('../physics/beam-mass.js');
async function assemble(modelText,meshText,S,form='consistent'){
 const a=await A.assemble(modelText,meshText,S,{loadInterpretation:A.INTERPRETATION}),nodes=new Map(C.parse(meshText).nodes.map(n=>[n.id,n])),n=a.dofs.length,M=Array.from({length:n},()=>Array(n).fill(0));let mass_kg=0;
 for(const e of a.elements){let fr=F.frame(nodes.get(e.i).xyz_m,nodes.get(e.j).xyz_m,e.R[1]),me=F.stiffnessToGlobal(fr,Mass.localMass(e.properties,form));mass_kg+=e.properties.rho_kg_m3*e.properties.A_m2*e.L_m;
 for(let i=0;i<12;i++)for(let j=0;j<12;j++)M[e.gather[i]][e.gather[j]]+=me[i][j]}
 if(!Number.isFinite(mass_kg)||!M.every(r=>r.every(Number.isFinite)))throw Error('Nonfinite global mass');
 return {...a,kind:'candidate_linear_dynamic_assembly',status:'assembled_not_solved',mass_form:form,mass_kg,M,Mff:a.free.map(i=>a.free.map(j=>M[i][j]))};
}
// Equivalent load for uniform rigid base acceleration, -M*Gamma*a. Full vector
// (including constrained entries), not a support excitation or transient solve.
function baseAccelerationLoad(a,acc){if(a.kind!=='candidate_linear_dynamic_assembly'||!Array.isArray(acc)||acc.length!==3||!acc.every(Number.isFinite))throw Error('Require dynamic assembly and finite XYZ base acceleration');const g=a.dofs.map((_,i)=>i%6<3?acc[i%6]:0);let f=a.M.map(r=>-r.reduce((s,v,j)=>s+v*g[j],0));if(!f.every(Number.isFinite))throw Error('Nonfinite acceleration load');return f}
module.exports=Object.freeze({assemble,baseAccelerationLoad});
