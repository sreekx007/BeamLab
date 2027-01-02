// Geometry-only topology operations. Caller applies each action atomically to a cloned workspace.
import {nextId,hint} from './model.mjs';
const EPS=1e-9,need=(ok,msg)=>{if(!ok)throw Error(msg)}, sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,t)=>a.map(v=>v*t),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a);
const node=(w,id)=>{let n=w.model.nodes.find(n=>n.id===id);need(n,'Select an existing node');return n},member=(w,id)=>{let e=w.model.members.find(e=>e.id===id);need(e,'Select an existing member');return e};
function xyz(p){need(Array.isArray(p)&&p.length===3&&p.every(Number.isFinite),'Enter three finite coordinates');return p}
function duplicate(w,p,except){return w.model.nodes.find(n=>n.id!==except&&norm(sub(n.xyz_m,p))<=EPS)}
export function addNode(w,p){xyz(p);let same=duplicate(w,p);need(!same,'A node already exists at that position: '+same?.id);need(w.model.nodes.length<250,'Node limit reached');let id=nextId(w.model.nodes,'N');w.model.nodes.push({id,xyz_m:[...p]});return id}
export function moveNode(w,id,p,C){xyz(p);let n=node(w,id),same=duplicate(w,p,id);need(!same,'A node already exists at that position: '+same?.id);n.xyz_m=[...p];for(let e of w.model.members.filter(e=>e.i===id||e.j===id)){let a=node(w,e.i).xyz_m,b=node(w,e.j).xyz_m;try{C.axes(a,b,e.local_y_hint_global)}catch{e.local_y_hint_global=hint(a,b)}}}
export function offsetNode(w,id,delta){return addNode(w,add(node(w,id).xyz_m,xyz(delta)))}
export function lineNode(w,a,b,value,mode='fraction'){let p=node(w,a).xyz_m,d=sub(node(w,b).xyz_m,p),L=norm(d);need(L>EPS&&Number.isFinite(value),'Select two distinct nodes and a finite station');need(['fraction','distance'].includes(mode),'Unknown station mode');return addNode(w,add(p,scale(d,mode==='distance'?value/L:value)))}
export function deleteMember(w,id){member(w,id);w.model.members=w.model.members.filter(e=>e.id!==id);delete w.member_colors[id];w.loads=w.loads.filter(l=>l.target!==id&&!(l.target==='path'&&l.path_members.includes(id)));for(let l of w.loads)if(l.member_stations)delete l.member_stations[id]}
export function deleteNode(w,id){node(w,id);let connected=w.model.members.filter(e=>e.i===id||e.j===id).map(e=>e.id);for(let e of connected)deleteMember(w,e);w.model.nodes=w.model.nodes.filter(n=>n.id!==id);w.model.supports=w.model.supports.filter(s=>s.node_id!==id);w.model.nodal_loads=w.model.nodal_loads.filter(l=>l.node_id!==id);w.loads=w.loads.filter(l=>l.node_id!==id);w.support_preset='custom';return connected}
function geometry(w,id){let e=member(w,id),a=node(w,e.i).xyz_m,b=node(w,e.j).xyz_m,d=sub(b,a),L=norm(d);need(L>EPS,'Zero-length member');return {e,a,d,L}}
export function projectionStation(w,id,nid){let {a,d,L}=geometry(w,id),p=node(w,nid).xyz_m;return dot(sub(p,a),d)/(L*L)}
export function endStation(w,id,nid,distance){let {e,L}=geometry(w,id);need(nid===e.i||nid===e.j,'Select one end node of the selected member');need(Number.isFinite(distance)&&distance>EPS&&distance<L-EPS,'Distance must be strictly inside the member');return nid===e.i?distance/L:1-distance/L}
export function equalStations(n){need(Number.isInteger(n)&&n>=2&&n<=250,'Number of equal parts must be an integer from 2 to 250');return Array.from({length:n-1},(_,i)=>(i+1)/n)}
export function splitMember(w,id,stations,{reuseNode=null}={}){
 let {e,a,d,L}=geometry(w,id);need(Array.isArray(stations)&&stations.length&&stations.every(Number.isFinite),'Enter valid parametric stations');let ts=[...stations].sort((a,b)=>a-b),cuts=[0,...ts,1];need(cuts.slice(1).every((t,i)=>(t-cuts[i])*L>EPS),'Stations must be distinct and strictly inside the member');
 need(w.model.nodes.length+ts.length-(reuseNode?1:0)<=250&&w.model.members.length+ts.length<=400,'Split exceeds workspace size limit');
 let ids=[e.i],newNodes=[];for(let t of ts){let p=add(a,scale(d,t)),same=duplicate(w,p);let nid;if(same&&same.id===reuseNode)nid=same.id;else nid=addNode(w,p);ids.push(nid);newNodes.push(nid)}ids.push(e.j);
 // Preserve parent ID on first segment; preserve orientation, attributes and at least original mesh density.
 let color=w.member_colors[id],index=w.model.members.indexOf(e),children=[];
 for(let i=0;i<ids.length-1;i++){let mid=i===0?id:nextId([...w.model.members,...children],'M');children.push({...structuredClone(e),id:mid,i:ids[i],j:ids[i+1],subdivisions:Math.max(1,Math.ceil(e.subdivisions*(cuts[i+1]-cuts[i])-1e-10))});if(color)w.member_colors[mid]=color}
 w.model.members.splice(index,1,...children);
 // Preserve the original load law over each child, including a subinterval of a sine law.
 for(let l of [...w.loads]){if(l.target==='path'){if(l.path_members.includes(id))l.path_members=l.path_members.flatMap(mid=>mid===id?children.map(c=>c.id):[mid]);continue}if(l.kind==='point'||(l.target!=='all'&&l.target!==id))continue;let [a,b]=l.member_stations&&Object.hasOwn(l.member_stations,id)?l.member_stations[id]:[0,1];let ranges=children.map((c,i)=>[a+(b-a)*cuts[i],a+(b-a)*cuts[i+1]]);
  if(l.target==='all'){l.member_stations={...l.member_stations};children.forEach((c,i)=>l.member_stations[c.id]=ranges[i])}
  else{let source=structuredClone(l);children.forEach((c,i)=>{let target=i===0?l:{...structuredClone(source),id:nextId(w.loads,'L')};target.target=c.id;target.member_stations={[c.id]:ranges[i]};if(i)w.loads.push(target)})}
 }
 return {nodes:newNodes,members:children.map(e=>e.id)};
}
export class History {
 constructor(limit=60){this.limit=limit;this.past=[];this.future=[]}
 record(w){this.past.push(structuredClone(w));if(this.past.length>this.limit)this.past.shift();this.future=[]}
 undo(w){if(!this.past.length)return null;this.future.push(structuredClone(w));return this.past.pop()}
 redo(w){if(!this.future.length)return null;this.past.push(structuredClone(w));return this.future.pop()}
}
