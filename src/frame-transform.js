// W2.2 Fixed-reference transformation. SI, two nodes, [translation, rotation] at each.
// Reuse W1 validated reference-axis convention and W2.1 local stiffness kernel.
"use strict";
const BeamFrameTransform=(()=>{
 const C=typeof module!=='undefined'&&module.exports?require('./core.js'):BeamCore;
 const E=typeof module!=='undefined'&&module.exports?require('./elastic-element.js'):ElasticBeamElement;
 const validFrames=new WeakSet();
 const vec=(v,n,label)=>{if(!Array.isArray(v)||v.length!==n||!Array.from(v).every(x=>typeof x==='number'&&Number.isFinite(x)))throw new TypeError(label+' must have '+n+' finite components');return v};
 const finite=(x)=>{if(!Number.isFinite(x))throw new RangeError('Transformation outside numeric range');return x};
 function frame(i,j,h){vec(i,3,'Start point');vec(j,3,'End point');vec(h,3,'Local y hint');const a=C.axes(i,j,h),R=[a.x,a.y,a.z];
  R.forEach(r=>vec(r,3,'Axis'));for(let k=0;k<3;k++)for(let l=0;l<3;l++)if(Math.abs(C.dot(R[k],R[l])-(k===l?1:0))>1e-12)throw new RangeError('Invalid orthonormal axes');
  if(Math.abs(C.dot(C.cross(R[0],R[1]),R[2])-1)>1e-12)throw new RangeError('Invalid right handed axes');
  const f=Object.freeze({L_m:a.L,R:Object.freeze(R.map(r=>Object.freeze(r.slice()))) });validFrames.add(f);return f
 }
 function needFrame(f){if(!validFrames.has(f))throw new TypeError('Use a validated frame from frame()');return f.R}
 function transformMatrix(f){const R=needFrame(f);return Array.from({length:12},(_,i)=>Array.from({length:12},(_,j)=>Math.floor(i/3)===Math.floor(j/3)?R[i%3][j%3]:0))}
 function transformVector(f,q,transposed){const R=needFrame(f);vec(q,12,'Nodal vector');return Array.from({length:12},(_,i)=>{let k=i%3,b=i-k;return finite([0,1,2].reduce((s,j)=>s+(transposed?R[j][k]:R[k][j])*q[b+j],0))})}
 const toLocal=(f,q)=>transformVector(f,q,false), toGlobal=(f,q)=>transformVector(f,q,true);
 function stiffnessToGlobal(f,K){const R=needFrame(f);if(!Array.isArray(K)||K.length!==12)throw new TypeError('Require 12x12 local matrix');Array.from(K).forEach(r=>vec(r,12,'Local matrix row'));
  return Array.from({length:12},(_,i)=>Array.from({length:12},(_,j)=>{let b=i-i%3,c=j-j%3,k=i%3,l=j%3,s=0;for(let a=0;a<3;a++)for(let d=0;d<3;d++)s+=R[a][k]*K[b+a][c+d]*R[d][l];return finite(s)}))
 }
 function elementGlobalStiffness(f,p){needFrame(f);if(!p||typeof p.L_m!=='number'||!Number.isFinite(p.L_m)||p.L_m<=0||Math.abs(p.L_m-f.L_m)>1e-10*f.L_m)throw new RangeError('Property length must match reference geometry');return stiffnessToGlobal(f,E.localStiffness({...p,L_m:f.L_m}))}
 return Object.freeze({frame,transformMatrix,toLocal,toGlobal,stiffnessToGlobal,elementGlobalStiffness})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BeamFrameTransform;
