// W3.1: small-rotation EB kinetic energy, SI, local [u,v,w,rx,ry,rz] at i,j.
'use strict';
const positive=(v,k)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<=0)throw Error(k+' must be finite and positive');return v};
function localMass(p,form='consistent'){
 const L=positive(p.L_m,'L_m'),rho=positive(p.rho_kg_m3,'rho_kg_m3'),A=positive(p.A_m2,'A_m2'),Ip=positive(p.polar_area_m4,'polar_area_m4'),m=positive(rho*A*L,'element mass'),I=positive(rho*Ip*L,'polar mass moment');
 if(!['consistent','hrz_lumped'].includes(form))throw Error('Unsupported mass form');
 const M=Array.from({length:12},()=>Array(12).fill(0));
 const put=(ids,b,s,f)=>ids.forEach((i,a)=>ids.forEach((j,c)=>{M[i][j]=b[a][c]*s[a]*s[c]*f}));
 if(form==='consistent'){
  put([0,6],[[2,1],[1,2]],[1,1],m/6);put([3,9],[[2,1],[1,2]],[1,1],I/6);
  const b=[[156,22*L,54,-13*L],[22*L,4*L*L,13*L,-3*L*L],[54,13*L,156,-22*L],[-13*L,-3*L*L,-22*L,4*L*L]];
  put([1,5,7,11],b,[1,1,1,1],m/420);put([2,4,8,10],b,[1,-1,1,-1],m/420);
 }else for(let i of [0,6]){M[i][i]=M[i+1][i+1]=M[i+2][i+2]=m/2;M[i+3][i+3]=I/2;M[i+4][i+4]=M[i+5][i+5]=m*L*L/78}
 if(!M.every((r,i)=>r.every(Number.isFinite)&&r[i]>0))throw Error('Mass matrix outside numeric range');
 return M;
}
module.exports=Object.freeze({localMass});
