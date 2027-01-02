// W3.3 symmetric generalized eigensolution; no damping, prestress or rigid modes.
'use strict';
const A=require('../analysis/dynamic-assembly.js');
const policy=Object.freeze({max_free_dofs:120,max_sweeps:100,offdiag_relative:1e-15,min_mass_pivot:1e-12,min_eigen_ratio:1e-12,residual_relative:1e-8,orthogonality:1e-9});
const zeros=n=>Array(n).fill(0),mat=n=>Array.from({length:n},()=>zeros(n)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mul=(M,q)=>M.map(r=>dot(r,q)),norm=a=>Math.hypot(...a),transpose=M=>M[0].map((_,i)=>M.map(r=>r[i]));
function lower(L,b){let q=zeros(b.length);for(let i=0;i<q.length;i++){let s=b[i];for(let j=0;j<i;j++)s-=L[i][j]*q[j];q[i]=s/L[i][i]}return q}
function upper(L,b){let q=zeros(b.length);for(let i=q.length-1;i>=0;i--){let s=b[i];for(let j=i+1;j<q.length;j++)s-=L[j][i]*q[j];q[i]=s/L[i][i]}return q}
function diagonalise(H){const n=H.length,V=mat(n);V.forEach((r,i)=>r[i]=1);const scale=Math.max(...H.map((r,i)=>Math.abs(r[i])));if(!(scale>0&&Number.isFinite(scale)))throw Error('Invalid whitened stiffness');
 let sweeps=0;
 for(;sweeps<policy.max_sweeps;sweeps++){let max=0;for(let p=0;p<n;p++)for(let q=p+1;q<n;q++)max=Math.max(max,Math.abs(H[p][q]));if(max<=policy.offdiag_relative*scale)break;
 for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){let b=H[p][q];if(Math.abs(b)<=policy.offdiag_relative*scale/n)continue;let tau=(H[q][q]-H[p][p])/(2*b),t=(tau>=0?1:-1)/(Math.abs(tau)+Math.hypot(1,tau)),c=1/Math.hypot(1,t),s=t*c;
 H[p][p]-=t*b;H[q][q]+=t*b;H[p][q]=H[q][p]=0;
 for(let k=0;k<n;k++){if(k!==p&&k!==q){let x=H[k][p],y=H[k][q];H[k][p]=H[p][k]=c*x-s*y;H[k][q]=H[q][k]=s*x+c*y}let x=V[k][p],y=V[k][q];V[k][p]=c*x-s*y;V[k][q]=s*x+c*y}
 }}
 if(sweeps===policy.max_sweeps)throw Error('Modal Jacobi did not converge');return {values:H.map((r,i)=>r[i]),vectors:transpose(V),sweeps};
}
async function solve(modelText,meshText,S,form='consistent'){
 let a=await A.assemble(modelText,meshText,S,form),n=a.free.length;if(!n||n>policy.max_free_dofs)throw Error('Modal free DOF count outside 1..'+policy.max_free_dofs);if(a.components.some(c=>!c.has_constraints))throw Error('Modal analysis blocks unrestrained component');
 let D=a.Mff.map((r,i)=>{if(!(r[i]>0))throw Error('Nonpositive mass diagonal');return 1/Math.sqrt(r[i])}),M=a.Mff.map((r,i)=>r.map((v,j)=>v*D[i]*D[j])),K=a.Kff.map((r,i)=>r.map((v,j)=>v*D[i]*D[j])),L=mat(n);
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){let s=M[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){if(!(s>policy.min_mass_pivot))throw Error('Mass Cholesky pivot rejected');L[i][j]=Math.sqrt(s)}else L[i][j]=s/L[j][j]}
 // H=L^-1 K L^-T; triangular solves, not explicit inversion.
 let P=transpose(transpose(K).map(b=>lower(L,b))),H=P.map(r=>lower(L,r));let hscale=Math.max(...H.map((r,i)=>Math.abs(r[i])));for(let i=0;i<n;i++)for(let j=0;j<i;j++){if(Math.abs(H[i][j]-H[j][i])>1e-10*hscale)throw Error('Whitened stiffness symmetry guard');H[i][j]=H[j][i]=(H[i][j]+H[j][i])/2}
 const original=H.map(r=>r.slice()),e=diagonalise(H),max=Math.max(...e.values),order=e.values.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]);let modes=[],maxR=0,maxO=0,ys=[];
 for(const [lam,i] of order){if(!(lam>policy.min_eigen_ratio*max))throw Error('Modal stiffness mechanism or poorly separated eigenvalue');let y=e.vectors[i],hy=mul(original,y),r=norm(hy.map((v,j)=>v-lam*y[j]))/(norm(hy)+Math.abs(lam)*norm(y));if(!(r<=policy.residual_relative))throw Error('Modal residual rejected: '+r);maxR=Math.max(maxR,r);
 let q=upper(L,y).map((v,j)=>v*D[j]),Mq=mul(a.Mff,q),mass=dot(q,Mq);if(!Number.isFinite(mass)||Math.abs(mass-1)>policy.orthogonality)throw Error('Modal mass normalization rejected');for(const other of ys)maxO=Math.max(maxO,Math.abs(dot(other,Mq)));maxO=Math.max(maxO,Math.abs(mass-1));ys.push(q);let full=zeros(a.dofs.length);a.free.forEach((k,j)=>full[k]=q[j]);let dominant=full.reduce((k,v,j)=>Math.abs(v)>Math.abs(full[k])?j:k,0);if(full[dominant]<0)full=full.map(v=>-v);
 modes.push({index:modes.length+1,lambda_rad2_s2:lam,frequency_Hz:Math.sqrt(lam)/(2*Math.PI),mass_normalized_shape:full,residual_relative:r})}
 if(!(maxO<=policy.orthogonality))throw Error('Modal mass orthogonality rejected');
 return {kind:'candidate_linear_modal_solution',status:'solved_candidate',model_sha256:a.model_sha256,mesh_sha256:a.mesh_sha256,mass_form:form,dofs:a.dofs,fixed:a.fixed,free:a.free,modes,diagnostics:{max_residual_relative:maxR,max_mass_orthogonality_error:maxO,sweeps:e.sweeps,policy},assumptions:'Dry reference geometry; no prestress, damping, time history or rigid-body modes'};
}
module.exports=Object.freeze({solve,policy});
