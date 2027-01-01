// W2.1 dry straight prismatic small-rotation linear Euler–Bernoulli beam.
// Local nodes i,j each [u,v,w,rx,ry,rz]; SI. No assembly or actual solve.
"use strict";
const ElasticBeamElement=(()=>{
 const positive=(x,k)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<=0)throw new RangeError(k+' must be finite and positive');return x};
 const finite=(x,k)=>{if(!Number.isFinite(x))throw new RangeError(k+' outside numeric range');return x};
 const DOF=Object.freeze(['u_i','v_i','w_i','rx_i','ry_i','rz_i','u_j','v_j','w_j','rx_j','ry_j','rz_j']);
 function localStiffness(p){
  const L=positive(p.L_m,'L_m'),E=positive(p.E_Pa,'E_Pa'),G=positive(p.G_Pa,'G_Pa'),A=positive(p.A_m2,'A_m2'),Iy=positive(p.Iy_m4,'Iy_m4'),Iz=positive(p.Iz_m4,'Iz_m4'),J=positive(p.J_m4,'J_m4');
  const K=Array.from({length:12},()=>Array(12).fill(0));
  function put(idx,b,s){for(let i=0;i<idx.length;i++)for(let j=0;j<idx.length;j++)K[idx[i]][idx[j]]=finite(b[i][j]*s[i]*s[j],'stiffness entry')}
  function pair(i,j,k){positive(k,'axial/torsional stiffness');put([i,j],[[k,-k],[-k,k]],[1,1])}
  function bend(idx,EI,sign){
   // Separate coefficients avoid evaluating powers of L when unnecessary.
   const a=positive(12*EI/L/L/L,'bending translation coefficient'),b=positive(6*EI/L/L,'bending coupling coefficient'),c=positive(4*EI/L,'bending rotation coefficient'),d=positive(2*EI/L,'bending cross-rotation coefficient');
   put(idx,[[a,b,-a,b],[b,c,-b,d],[-a,-b,a,-b],[b,d,-b,c]],[1,sign,1,sign])
  }
  pair(0,6,E*A/L);pair(3,9,G*J/L);
  bend([1,5,7,11],E*Iz,1); // v'=rz
  bend([2,4,8,10],E*Iy,-1); // w'=-ry
  return K;
 }
 function localEndActions(K,q){
  if(!Array.isArray(q)||q.length!==12||!q.every(v=>typeof v==='number'&&Number.isFinite(v)))throw new TypeError('Require 12 finite local DOFs');
  if(!Array.isArray(K)||K.length!==12||!K.every(r=>Array.isArray(r)&&r.length===12&&r.every(Number.isFinite)))throw new TypeError('Require finite 12x12 matrix');
  return K.map(row=>finite(row.reduce((s,v,j)=>s+v*q[j],0),'end action'))
 }
 function strainEnergy(K,q){let f=localEndActions(K,q);return finite(0.5*q.reduce((s,v,i)=>s+v*f[i],0),'strain energy')}
 return Object.freeze({DOF,localStiffness,localEndActions,strainEnergy})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ElasticBeamElement;
