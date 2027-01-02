// Renderer-neutral display geometry: arbitrary visual phase/amplitude, not physical response.
'use strict';
const C=require('../../core.js'),V=require('./static-view.js');
function sample(s,index,phase,amplitude_m){
 C.need(Number.isInteger(index)&&index>=0&&index<s.modes.length&&Number.isFinite(phase)&&Number.isFinite(amplitude_m)&&amplitude_m>=0,'Invalid mode, phase or display amplitude');
 const mode=s.modes[index],q=mode.mass_normalized_shape,raw=new Map(s.nodes.map(n=>[n.mesh_node_id,{...n,displacement_m:q.slice(n.dof_start,n.dof_start+3),rotation_rad:q.slice(n.dof_start+3,n.dof_start+6)}]));
 // Include interior Hermite displacements (modes with zero nodal translations can still bend within element).
 let max=0;for(let e of s.elements)for(let j=0;j<=16;j++){let t=j/16,p=V.position(e,raw,t,1),a=raw.get(e.i).reference_xyz_m,b=raw.get(e.j).reference_xyz_m,ref=C.add(a,C.scale(C.sub(b,a),t));max=Math.max(max,C.norm(C.sub(p,ref)))}
 let factor=max>1e-12?amplitude_m/max*Math.sin(phase):0,positions=s.elements.map(e=>({element_id:e.element_id,points:Array.from({length:17},(_,i)=>V.position(e,raw,i/16,factor>=0?factor:0)).map((p,i)=>{if(factor>=0)return p;let t=i/16,ref=V.position(e,raw,t,0),pos=V.position(e,raw,t,-factor);return C.sub(C.scale(ref,2),pos)})}));
 return {mode_index:index+1,phase_rad:phase,display_amplitude_m:amplitude_m,centerline_visible:max>1e-12,positions,raw_shape:q};
}
module.exports=Object.freeze({sample});
