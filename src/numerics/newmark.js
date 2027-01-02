// W3.5 average acceleration, undamped, fixed step. M positive definite, K from verified linear assembly.
'use strict';
const policy=Object.freeze({max_free_dofs:240,max_steps:2000,max_saved_scalars:1500000,beta:.25,gamma:.5,residual_limit:1e-10});
const need=(ok,msg)=>{if(!ok)throw Error(msg)}, vector=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mv=(A,q)=>A.map(r=>dot(r,q)),norm=a=>Math.hypot(...a);
function factor(A){let n=A.length,D=A.map((r,i)=>{need(r[i]>0&&Number.isFinite(r[i]),'Nonpositive factor diagonal');return 1/Math.sqrt(r[i])}),H=A.map((r,i)=>r.map((v,j)=>v*D[i]*D[j])),L=Array.from({length:n},()=>Array(n).fill(0));
 for(let i=0;i<n;i++)for(let j=0;j<=i;j++){need(Math.abs(H[i][j]-H[j][i])<=1e-12,'Matrix symmetry guard');let x=H[i][j];for(let k=0;k<j;k++)x-=L[i][k]*L[j][k];if(i===j){need(x>1e-12,'Cholesky pivot guard');L[i][j]=Math.sqrt(x)}else L[i][j]=x/L[j][j]}
 return b=>{let y=Array(n).fill(0),z=Array(n).fill(0);for(let i=0;i<n;i++){let x=b[i]*D[i];for(let j=0;j<i;j++)x-=L[i][j]*y[j];y[i]=x/L[i][i]}for(let i=n-1;i>=0;i--){let x=y[i];for(let j=i+1;j<n;j++)x-=L[j][i]*z[j];z[i]=x/L[i][i]}let q=z.map((v,i)=>v*D[i]);need(vector(q,n),'Nonfinite solve');return q};
}
function integrate(M,K,config){
 const n=M.length,{dt_s:h,steps,initial_q,initial_v,forces}=config;
 need(n>0&&n<=policy.max_free_dofs&&M.every(r=>vector(r,n))&&K.length===n&&K.every(r=>vector(r,n)),'Invalid matrix dimensions or entries');
 need(Number.isFinite(h)&&h>0&&Number.isInteger(steps)&&steps>=1&&steps<=policy.max_steps&&Number.isFinite(h*steps)&&n*(steps+1)*6<=policy.max_saved_scalars,'Invalid dt, step count or saved-state cap');
 need(vector(initial_q,n)&&vector(initial_v,n)&&Array.isArray(forces)&&forces.length===steps+1&&forces.every(f=>vector(f,n)),'Invalid initial state or force samples');
 need(Object.keys(config).every(k=>['dt_s','steps','initial_q','initial_v','forces'].includes(k)),'Unsupported integration option');
 // M and K in mass-diagonal scaled coordinates for residual checks.
 let massSolve=factor(M),effective=factor(M.map((r,i)=>r.map((v,j)=>v+.25*h*h*K[i][j]))),D=M.map((r,i)=>1/Math.sqrt(r[i]));
 let q=initial_q.slice(),v=initial_v.slice(),k0=mv(K,q),a=massSolve(forces[0].map((x,i)=>x-k0[i])),frames=[],work=0,maxResidual=0,maxEnergyBalance=0,initialEnergy;
 function save(k){let mq=mv(M,v),ma=mv(M,a),kq=mv(K,q),f=forces[k],kinetic=.5*dot(v,mq),strain=.5*dot(q,kq),energy=kinetic+strain;
  // Absolute term sum denominator handles cancellation in rigid modes; mass scaling retains each DOF conjugacy.
  let den=norm(f.map((x,i)=>(Math.abs(x)+M[i].reduce((s,y,j)=>s+Math.abs(y*a[j]),0)+K[i].reduce((s,y,j)=>s+Math.abs(y*q[j]),0))*D[i]));
  let residual=norm(f.map((x,i)=>(ma[i]+kq[i]-x)*D[i]))/(den||1);
  need(Number.isFinite(residual)&&residual<=policy.residual_limit,'Newmark residual rejected: '+residual);
  need([kinetic,strain,energy,work].every(Number.isFinite),'Nonfinite energy');maxResidual=Math.max(maxResidual,residual);if(k===0)initialEnergy=energy;
  let eb=Math.abs(energy-initialEnergy-work)/Math.max(Math.abs(energy),Math.abs(initialEnergy),Math.abs(work),1e-30);maxEnergyBalance=Math.max(maxEnergyBalance,eb);
  frames.push({time_s:k*h,q:q.slice(),v:v.slice(),a:a.slice(),kinetic_J:kinetic,strain_J:strain,external_work_J:work,energy_balance_relative:eb,residual_relative:residual});
 }
 save(0);
 for(let k=1;k<=steps;k++){let old=q,qp=q.map((x,i)=>x+h*v[i]+.25*h*h*a[i]),vp=v.map((x,i)=>x+.5*h*a[i]),kqp=mv(K,qp);a=effective(forces[k].map((x,i)=>x-kqp[i]));q=qp.map((x,i)=>x+.25*h*h*a[i]);v=vp.map((x,i)=>x+.5*h*a[i]);work+=.5*dot(forces[k].map((x,i)=>x+forces[k-1][i]),q.map((x,i)=>x-old[i]));save(k)}
 return {frames,diagnostics:{max_scaled_residual:maxResidual,max_energy_balance_relative:maxEnergyBalance,policy}};
}
module.exports=Object.freeze({integrate,policy});
