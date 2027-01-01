// W2.6 renderer-neutral static adapter. Reference geometry and display interpolation are not new solved samples.
// Camera convention and unlit signed scalar ramp adapted from Frame3D a25625946 (viewer/src/scene.js, field.js).
"use strict";
const C=require('../../core.js');
const ORTHO_VIEWS=Object.freeze({xy:{dir:[0,0,1],up:[0,1,0]},xz:{dir:[0,-1,0],up:[0,0,1]},yz:{dir:[1,0,0],up:[0,0,1]}});
const DIV=[[.17,.32,.75],[.55,.69,.92],[.96,.96,.96],[.95,.62,.52],[.75,.13,.12]];
function signedColor(v,max){let u=max>0?(1+v/max)*.5:.5,x=Math.min(1,Math.max(0,u))*(DIV.length-1),k=Math.min(DIV.length-2,Math.floor(x)),f=x-k;return 'rgb('+DIV[k].map((a,j)=>Math.round(255*(a+(DIV[k+1][j]-a)*f))).join(',')+')'}
function byNode(snapshot){return new Map(snapshot.nodes.map(n=>[n.mesh_node_id,n]))}
function projectLocal(a,v){return a.map(x=>C.dot(x,v))}
function projectGlobal(a,v){return [0,1,2].map(i=>a.reduce((s,x,j)=>s+x[i]*v[j],0))}
function position(e,nodes,xi,scale=1){
 C.need(Number.isFinite(xi)&&xi>=0&&xi<=1&&Number.isFinite(scale)&&scale>=0,'Bad display station/scale');
 let i=nodes.get(e.i),j=nodes.get(e.j),a=e.reference_axes_global,L=e.L_m;
 let u=projectLocal(a,i.displacement_m),v=projectLocal(a,j.displacement_m),r=projectLocal(a,i.rotation_rad),s=projectLocal(a,j.rotation_rad);
 let t=xi,t2=t*t,t3=t2*t,h1=1-3*t2+2*t3,h2=L*(t-2*t2+t3),h3=3*t2-2*t3,h4=L*(-t2+t3);
 // EB local y slope = rz, local z slope = -ry. Linear axial interpolation.
 let d=[(1-t)*u[0]+t*v[0],h1*u[1]+h2*r[2]+h3*v[1]+h4*s[2],h1*u[2]-h2*r[1]+h3*v[2]-h4*s[1]];
 let ref=C.add(i.reference_xyz_m,C.scale(C.sub(j.reference_xyz_m,i.reference_xyz_m),t));return C.add(ref,C.scale(projectGlobal(a,d),scale));
}
function memberElements(snapshot,id){return snapshot.elements.filter(e=>e.member_id===id)}
function exactRows(snapshot,id,component){
 let k=snapshot.section_components.indexOf(component);C.need(k>=0,'Unknown component');return memberElements(snapshot,id).flatMap(e=>e.samples.map(s=>({element_id:e.element_id,member_id:e.member_id,xi:s.xi,s_m:s.member_station_m,side:s.cut_side,value:s.values[k],values:s.values})));
}
function peak(snapshot,component){let k=snapshot.section_components.indexOf(component);C.need(k>=0,'Unknown component');let best=null;for(let e of snapshot.elements)for(let s of e.samples){let value=s.values[k];if(!best||Math.abs(value)>Math.abs(best.value))best={element_id:e.element_id,member_id:e.member_id,xi:s.xi,s_m:s.member_station_m,side:s.cut_side,value};}return best}
module.exports=Object.freeze({ORTHO_VIEWS,signedColor,byNode,position,memberElements,exactRows,peak});
