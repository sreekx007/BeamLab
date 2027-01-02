// Parametric engineering model generator. SI, no physics kernel changes.
import {fromParams,area} from './frame3d/outline.js';
import {sectionProps} from './frame3d/props.js';
export const DOFS=['ux','uy','uz','rx','ry','rz'];
export const TEMPLATES={
 cantilever:{label:'Cantilever / fixed-free',fields:['length','segments'],support:'fixed_first'},
 simply_supported:{label:'Simply supported beam',fields:['length','segments'],support:'simple'},
 free_beam:{label:'Free-free beam',fields:['length','segments'],support:'free'},
 propped:{label:'Propped cantilever',fields:['length','segments'],support:'propped'},
 portal:{label:'Portal frame',fields:['length','height','segments'],support:'base'},
 curved:{label:'Curved beam (arc)',fields:['radius','angle','segments'],support:'fixed_first'},
 helix:{label:'Helix',fields:['radius','turns','pitch','segments'],support:'fixed_first'},
 rectangle:{label:'Rectangular frame',fields:['length','width','segments'],support:'base'},
 mudmat:{label:'Mudmat / cross-member frame',fields:['length','width','cross','segments'],support:'base'},
 box:{label:'Box frame',fields:['length','width','height','segments'],support:'base'}
};
export const DEFAULTS={length:6,width:4,height:3,radius:2,angle:120,turns:1.5,pitch:2,segments:4,cross:3};
export const SHAPES={CHS:{label:'CHS / circular hollow',dims:{D:168.3,t:8}},RHS:{label:'RHS / rectangular hollow',dims:{d:200,b:100,tf:8,tw:8}},SHS:{label:'SHS / square hollow',dims:{b:150,t:8}},I:{label:'I-section',dims:{d:200,b:100,tf:10,tw:6}},FB:{label:'Solid rectangular bar',dims:{d:100,b:60}},property_only:{label:'Explicit section properties',dims:{A_m2:.01,Iy_m4:1e-5,Iz_m4:2e-5,J_m4:1.5e-5}}};
const clone=x=>structuredClone(x),need=(ok,msg)=>{if(!ok)throw Error(msg)},finite=x=>typeof x==='number'&&Number.isFinite(x),pos=x=>finite(x)&&x>0;
const sub=(a,b)=>a.map((x,i)=>x-b[i]),len=(a,b)=>Math.hypot(...sub(a,b)),add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,f)=>a.map(x=>x*f),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function hint(a,b){let d=sub(b,a),L=Math.hypot(...d);need(L>1e-9,'Zero length member');return [[0,1,0],[0,0,1],[1,0,0]].find(h=>Math.hypot(...cross(d,h))>L*.1)}
export function makeSection(id,shape,dims){need(SHAPES[shape],'Unknown section shape');need(Object.keys(dims).length===Object.keys(SHAPES[shape].dims).length&&Object.keys(SHAPES[shape].dims).every(k=>pos(dims[k])),'Section dimensions / properties must be positive');
 let props,spec={shape,dims:clone(dims)};if(shape==='property_only')props={A:dims.A_m2,Iy:dims.Iy_m4,Iz:dims.Iz_m4,J:dims.J_m4};else{let p=Object.fromEntries(Object.entries(dims).map(([k,v])=>[k,v/1000])),o=fromParams(shape,p);props=sectionProps({shape,...p});need(area(o)>0&&Math.abs(area(o)-props.A)/props.A<.01,'Section outline and properties inconsistent')}
 need([props.A,props.Iy,props.Iz,props.J].every(pos),'Invalid section properties');
 return {record:{id,kind:'property_only',A_m2:props.A,Iy_m4:props.Iy,Iz_m4:props.Iz,J_m4:props.J,polar_area_m4:props.Iy+props.Iz,source:shape==='property_only'?'Explicit user properties; no outline':'SSKM Frame3D sharp-corner section properties; J approximate except CHS'},spec};
}
export function nextId(rows,prefix,key='id'){let i=1;while(rows.some(r=>r[key]===prefix+i))i++;return prefix+i}
export function defaultsFor(type){return {...DEFAULTS,segments:type==='helix'?16:type==='curved'?12:type==='mudmat'||type==='box'?1:DEFAULTS.segments}}
export function generate(type,params={},previous=null){need(TEMPLATES[type],'Unknown template');let p={...defaultsFor(type),...params};for(let k of TEMPLATES[type].fields){need(pos(p[k])||(k==='cross'&&p[k]===0),k+' must be positive');if(['segments','cross'].includes(k))need(Number.isInteger(p[k])&&p[k]<=(k==='segments'?64:12),k+' outside range');else need(p[k]<=10000,k+' outside range')}need(type!=='curved'||p.angle<360,'Arc angle must be below 360°');need(type!=='helix'||p.segments>=Math.ceil(p.turns*4),'Helix needs at least four segments per turn');
 const defaultSection=makeSection('S1','CHS',SHAPES.CHS.dims),model={schema_version:'0.1',kind:'beam_model_snapshot',model_id:'workbench-'+type,revision:(previous?.model.revision??0)+1,units:'SI',frame:'RH_Z_UP',title:TEMPLATES[type].label,nodes:[],members:[],materials:previous?clone(previous.model.materials):[{id:'Steel',E_Pa:210e9,G_Pa:80.769230769e9,rho_kg_m3:7850,source:'Synthetic steel; user editable'}],sections:previous?clone(previous.model.sections):[defaultSection.record],supports:[],nodal_loads:[],environment:{kind:'dry',water_level_m:null,physics_enabled:false}};
 const w={schema_version:'0.1',kind:'beamlab_parametric_workspace',template:type,params:p,model,section_specs:previous?clone(previous.section_specs):{S1:defaultSection.spec},member_colors:{},loads:[],support_preset:TEMPLATES[type].support};
 let ids=new Map;function node(x){let key=x.map(v=>Math.round(v*1e9)/1e9).join(',');if(ids.has(key))return ids.get(key);let id='N'+(model.nodes.length+1);model.nodes.push({id,xyz_m:x});ids.set(key,id);return id}
 function member(i,j,color){let a=model.nodes.find(n=>n.id===i).xyz_m,b=model.nodes.find(n=>n.id===j).xyz_m,id='M'+(model.members.length+1);need(i!==j,'Coincident preset nodes');model.members.push({id,i,j,section_id:model.sections[0].id,material_id:model.materials[0].id,local_y_hint_global:hint(a,b),subdivisions:1,formulation:'elastic_EB_candidate'});w.member_colors[id]=color??'#72a7b2'}
 function edge(a,b,n=p.segments,color){let prev=node(a);for(let k=1;k<=n;k++){let q=k===n?b:add(a,scale(sub(b,a),k/n)),id=node(q);member(prev,id,color);prev=id}}
 const L=p.length,W=p.width,H=p.height,R=p.radius;
 if(['cantilever','simply_supported','free_beam','propped'].includes(type))edge([0,0,0],[L,0,0]);
 if(type==='portal'){edge([0,0,0],[0,0,H],p.segments,'#6997b1');edge([0,0,H],[L,0,H],p.segments,'#32b5ad');edge([L,0,H],[L,0,0],p.segments,'#6997b1')}
 if(type==='curved'||type==='helix'){let a=type==='curved'?p.angle*Math.PI/180:p.turns*2*Math.PI,prev;for(let k=0;k<=p.segments;k++){let t=k/p.segments,pt=[R*Math.cos(a*t),R*Math.sin(a*t),type==='helix'?p.pitch*p.turns*t:0],id=node(pt);if(k)member(prev,id,'#32b5ad');prev=id}}
 if(type==='rectangle'||type==='box'){for(let z of type==='box'?[0,H]:[0]){let corners=[[0,0,z],[L,0,z],[L,W,z],[0,W,z]];for(let i=0;i<4;i++)edge(corners[i],corners[(i+1)%4],p.segments,z?'#32b5ad':'#6997b1')}if(type==='box')for(let [x,y] of [[0,0],[L,0],[L,W],[0,W]])edge([x,y,0],[x,y,H],p.segments,'#e6b561')}
 if(type==='mudmat'){let n=p.cross+1;for(let k=0;k<n;k++){let x=L*k/n,y=L*(k+1)/n;for(let b of [0,W])edge([x,b,0],[y,b,0],p.segments,'#6997b1')}for(let k=0;k<=n;k++)edge([L*k/n,0,0],[L*k/n,W,0],p.segments,k===0||k===n?'#6997b1':'#32b5ad')}
 need(model.nodes.length<=250&&model.members.length<=400,'Preset exceeds editor limit; reduce segments or cross members');applySupports(w,w.support_preset);return w;
}
export function applySupports(w,mode){let m=w.model,first=m.nodes[0].id,last=m.nodes.at(-1).id;
 // "base" for flat frames means corner nodes, not every node. For portals and box, lowest-z corners.
 const bottom=Math.min(...m.nodes.map(n=>n.xyz_m[2])),xs=m.nodes.map(n=>n.xyz_m[0]),ys=m.nodes.map(n=>n.xyz_m[1]),ext=(v,arr)=>Math.abs(v-Math.min(...arr))<1e-8||Math.abs(v-Math.max(...arr))<1e-8;
 const base=m.nodes.filter(n=>Math.abs(n.xyz_m[2]-bottom)<1e-8&&ext(n.xyz_m[0],xs)&&ext(n.xyz_m[1],ys));
 if(mode==='free')m.supports=[];else if(mode==='fixed_first')m.supports=[{node_id:first,fixed_dofs:[...DOFS]}];else if(mode==='simple')m.supports=[{node_id:first,fixed_dofs:['ux','uy','uz','rx']},{node_id:last,fixed_dofs:['uy','uz']}];else if(mode==='propped')m.supports=[{node_id:first,fixed_dofs:[...DOFS]},{node_id:last,fixed_dofs:['uz']}];else if(mode==='fixed_ends')m.supports=[{node_id:first,fixed_dofs:[...DOFS]},{node_id:last,fixed_dofs:[...DOFS]}];else if(mode==='base')m.supports=base.map(n=>({node_id:n.id,fixed_dofs:[...DOFS]}));else if(mode!=='custom')throw Error('Unknown boundary preset');w.support_preset=mode;
}
export function loadValue(l,t){need(finite(t)&&t>=0&&t<=1,'Bad load station');if(l.kind==='uniform')return l.q0;if(l.kind==='linear')return l.q0+(l.q1-l.q0)*t;if(l.kind==='polynomial')return l.q0+l.q1*t+l.q2*t*t;if(l.kind==='sine')return l.q0+l.q1*Math.sin(Math.PI*t);throw Error('Unknown distributed load')}
const GX=[-.8611363115940526,-.3399810435848563,.3399810435848563,.8611363115940526],GW=[.3478548451374538,.6521451548625461,.6521451548625461,.3478548451374538];
export function validateWorkspace(w,C,S){need(w.kind==='beamlab_parametric_workspace'&&w.schema_version==='0.1','Wrong workspace format');C.validateModel(w.model,S);need(w.model.nodes.length<=250&&w.model.members.length<=400&&w.loads.length<=200,'Workspace size limit');let ids=new Set(w.model.nodes.map(n=>n.id)),ms=new Set(w.model.members.map(n=>n.id));
 for(let s of w.model.sections){let spec=w.section_specs[s.id];if(spec){let r=makeSection(s.id,spec.shape,spec.dims).record;for(let k of ['A_m2','Iy_m4','Iz_m4','J_m4','polar_area_m4'])need(Math.abs(r[k]-s[k])<=1e-10*Math.max(r[k],s[k]),'Section dimensions and numerical properties differ: '+s.id)}}
 need(new Set(w.loads.map(l=>l.id)).size===w.loads.length,'Duplicate load ID');for(let l of w.loads){need(typeof l.id==='string'&&/^[A-Za-z][\w-]*$/.test(l.id),'Invalid load ID');if(l.kind==='point'){need(ids.has(l.node_id)&&[l.F,l.M].every(v=>Array.isArray(v)&&v.length===3&&v.every(finite)),'Invalid point load')}else{need(['uniform','linear','polynomial','sine'].includes(l.kind)&&['x','y','z'].includes(l.axis)&&(l.target==='all'||ms.has(l.target))&&[l.q0,l.q1,l.q2].every(finite),'Invalid distributed load')}}
 return w;
}
export function compile(w,C,S,{approximate=false}={}){validateWorkspace(w,C,S);let m=clone(w.model),nodes=new Map(m.nodes.map(n=>[n.id,n.xyz_m])),map=new Map,distributed=w.loads.some(l=>l.kind!=='point');need(!distributed||approximate,'Distributed loading is defined but not a verified member-load solver feature. Enable explicit nodal load approximation or use only point loads.');
 function sum(id,F,M){let v=map.get(id)??{F:[0,0,0],M:[0,0,0]};v.F=add(v.F,F);v.M=add(v.M,M);map.set(id,v)}
 for(let l of w.loads){if(l.kind==='point'){sum(l.node_id,l.F,l.M);continue}for(let e of m.members.filter(e=>l.target==='all'||e.id===l.target)){let L=len(nodes.get(e.i),nodes.get(e.j)),axis='xyz'.indexOf(l.axis),a=0,b=0;for(let k=0;k<4;k++){let t=(GX[k]+1)/2,q=loadValue(l,t)*GW[k]*L/2;a+=q*(1-t);b+=q*t}let A=[0,0,0],B=[0,0,0];A[axis]=a;B[axis]=b;sum(e.i,A,[0,0,0]);sum(e.j,B,[0,0,0])}}
 m.nodal_loads=[...map].map(([id,v],i)=>({id:'P'+(i+1),node_id:id,force_N:v.F,moment_Nm:v.M,frame:'global',nature:'constant_preview'}));C.validateModel(m,S);return {model:m,approximate:distributed,modelText:C.serialize(m)};
}
export function previewLoads(w){let ns=new Map(w.model.nodes.map(n=>[n.id,n.xyz_m])),out=[];for(let l of w.loads){if(l.kind==='point'){out.push({at:ns.get(l.node_id),F:l.F,M:l.M,text:(k,a,v)=>k+' '+Number(v.toPrecision(4))+(k==='F'?' N':' Nm')});continue}let members=w.model.members.filter(e=>l.target==='all'||l.target===e.id);let stride=Math.max(1,Math.ceil(members.length/12));for(let e of members.filter((_,i)=>i%stride===0)){for(let t of [0.2,0.5,0.8]){let F=[0,0,0];F['xyz'.indexOf(l.axis)]=loadValue(l,t);out.push({at:add(ns.get(e.i),scale(sub(ns.get(e.j),ns.get(e.i)),t)),F,M:[0,0,0],text:(k,a,v)=>Number(v.toPrecision(3))+' N/m'})}}}return out}
export function viewerBundle(w,C){let m=w.model,ns=new Map(m.nodes.map(n=>[n.id,n.xyz_m])),sections=m.sections.map(s=>{let spec=w.section_specs[s.id];if(!spec||spec.shape==='property_only')return {id:s.id,shape:'property_only',params:{},area:s.A_m2,loops:[]};let p=Object.fromEntries(Object.entries(spec.dims).map(([k,v])=>[k,v/1000])),o=fromParams(spec.shape,p);return {id:s.id,shape:spec.shape,params:p,area:s.A_m2,loops:[o.exterior,...o.holes]}});
 return {frame3d_bundle:1,kind:'geometry-preview',model:{units:'SI'},nodes:ns,sections,members:m.members.map(e=>{let a=C.axes(ns.get(e.i),ns.get(e.j),e.local_y_hint_global);return {id:e.id,i:e.i,j:e.j,section:sections.findIndex(s=>s.id===e.section_id),frame:[a.x,a.y,a.z],length:a.L,stations:[0,a.L],color:w.member_colors[e.id]??'#72a7b2'}}),supports:m.supports.filter(s=>s.fixed_dofs.length).map(s=>({node:s.node_id,kind:s.fixed_dofs.length===6?'fixed':s.fixed_dofs.length<=2?'roller':'pin'}))};
}
export function fromModel(model){let specs=Object.fromEntries(model.sections.map(s=>[s.id,{shape:'property_only',dims:{A_m2:s.A_m2,Iy_m4:s.Iy_m4,Iz_m4:s.Iz_m4,J_m4:s.J_m4}}]));let w={schema_version:'0.1',kind:'beamlab_parametric_workspace',template:'custom',params:{...DEFAULTS},model:clone(model),section_specs:specs,member_colors:{},support_preset:'custom',loads:model.nodal_loads.map(l=>({id:l.id,kind:'point',node_id:l.node_id,F:l.force_N,M:l.moment_Nm}))};w.model.nodal_loads=[];return w}
