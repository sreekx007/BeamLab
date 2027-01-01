// Pure headless W0/W1 contract and geometry functions; no structural solver.
const BeamCore=(()=>{
"use strict";
const need=(ok,msg)=>{if(!ok)throw Error(msg)}, TOL=1e-9, clone=x=>structuredClone(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),scale=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),norm=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function unit(a){let n=norm(a);need(Number.isFinite(n)&&n>0,'Zero/invalid direction');return scale(a,1/n)}
function axes(a,b,h){let L=norm(sub(b,a));need(Number.isFinite(L)&&L>TOL,'Zero/invalid member length');let x=unit(sub(b,a)),q=unit(h),v=sub(q,scale(x,dot(x,q)));need(norm(v)>TOL,'Local y hint parallel to member');let y=unit(v);return {L,x,y,z:cross(x,y)}}
function parse(text){ // strict duplicate-key-aware JSON, not permissive JSON.parse
 let i=0;const ws=()=>{while(/[\x20\r\n\t]/.test(text[i]??'!'))i++};
 function val(depth=0){need(depth<100,'JSON nesting too deep');ws();let c=text[i];
 if(c==='{'){i++;let o=Object.create(null);ws();if(text[i]==='}'){i++;return o}while(true){ws();need(text[i]==='"','Expected object key');let k=str();need(!Object.hasOwn(o,k),'Duplicate JSON key: '+k);ws();need(text[i++]===':','Expected colon');o[k]=val(depth+1);ws();let d=text[i++];if(d==='}')return o;need(d===',','Expected comma')}}
 if(c==='['){i++;let a=[];ws();if(text[i]===']'){i++;return a}while(true){a.push(val(depth+1));ws();let d=text[i++];if(d===']')return a;need(d===',','Expected comma')}}
 if(c==='"')return str();let m=/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i));need(m,'Invalid JSON token');i+=m[0].length;let v=JSON.parse(m[0]);need(typeof v!=='number'||Number.isFinite(v),'Nonfinite number');return v}
 function str(){let start=i++;while(i<text.length){let c=text[i++];if(c==='\\'){i++;continue}if(c==='"')return JSON.parse(text.slice(start,i))}throw Error('Unterminated string')}
 let a=val();ws();need(i===text.length,'Unexpected JSON suffix');return a
}
function check(s,v,p='$'){const bad=m=>{throw Error(p+': '+m)};if(s.anyOf){need(s.anyOf.some(q=>{try{check(q,v,p);return true}catch{return false}}),p+': invalid alternative');return}
 if(s.type){const ts=Array.isArray(s.type)?s.type:[s.type];if(!ts.some(t=>t==='null'?v===null:t==='array'?Array.isArray(v):t==='object'?v!==null&&typeof v==='object'&&!Array.isArray(v):t==='integer'?Number.isInteger(v):t==='number'?typeof v==='number'&&Number.isFinite(v):typeof v===t))bad('wrong type')}
 if(Object.hasOwn(s,'const')&&!eq(s.const,v))bad('unsupported value');if(s.enum&&!s.enum.some(x=>eq(x,v)))bad('unsupported value');
 if(typeof v==='number'){if(!Number.isFinite(v))bad('nonfinite');if(s.minimum!==undefined&&v<s.minimum||s.maximum!==undefined&&v>s.maximum||s.exclusiveMinimum!==undefined&&v<=s.exclusiveMinimum)bad('outside bounds')}
 if(typeof v==='string'){if(s.pattern&&!new RegExp(s.pattern).test(v)||s.minLength!==undefined&&v.length<s.minLength)bad('invalid string')}
 if(Array.isArray(v)){if(s.minItems!==undefined&&v.length<s.minItems||s.maxItems!==undefined&&v.length>s.maxItems)bad('wrong item count');if(s.uniqueItems&&new Set(v.map(x=>JSON.stringify(x))).size!==v.length)bad('duplicate item');if(s.items)v.forEach((q,i)=>check(s.items,q,p+'['+i+']'))}
 else if(v&&typeof v==='object'){for(let k of s.required??[])if(!Object.hasOwn(v,k))bad('missing '+k);for(let k of Object.keys(v)){if(s.properties&&Object.hasOwn(s.properties,k))check(s.properties[k],v[k],p+'.'+k);else if(s.additionalProperties===false)bad('unknown '+k)}}
}
function index(rows,key='id'){let m=new Map;for(let v of rows){need(!m.has(v[key]),'Duplicate '+key+': '+v[key]);m.set(v[key],v)}return m}
function validateModel(m,S){check(S.model,m);let ns=index(m.nodes),ms=index(m.members),ss=index(m.sections),mt=index(m.materials);let connected=new Set;for(let a of ms.values()){need(ns.has(a.i)&&ns.has(a.j)&&ss.has(a.section_id)&&mt.has(a.material_id),'Unresolved member '+a.id);axes(ns.get(a.i).xyz_m,ns.get(a.j).xyz_m,a.local_y_hint_global);connected.add(a.i);connected.add(a.j)}
 for(let s of ss.values())need(Math.abs(s.polar_area_m4-s.Iy_m4-s.Iz_m4)<=1e-9*s.polar_area_m4,'Polar area must equal Iy + Iz');for(let s of index(m.supports,'node_id').values())need(ns.has(s.node_id),'Unknown support node');for(let q of index(m.nodal_loads).values())need(ns.has(q.node_id),'Unknown load node');need((m.environment.kind==='dry')===(m.environment.water_level_m===null),'Water datum mismatch');
 // Orphans permitted in editable draft, but never in a meshed/run snapshot.
 return {ns,ms,connected,warnings:m.nodes.filter(n=>!connected.has(n.id)).map(n=>'Unconnected node '+n.id)}
}
const bytes=x=>new TextEncoder().encode(x);
async function sha(text){need(globalThis.crypto?.subtle,'SHA-256 unavailable; use a modern browser on file:// or localhost');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(text))),x=>x.toString(16).padStart(2,'0')).join('')}
const serialize=x=>JSON.stringify(x,null,2)+'\n';
async function makeMesh(text,S){let m=parse(text),{ns,warnings}=validateModel(m,S);need(!warnings.length,'Mesh blocked: '+warnings.join(', '));let mesh={schema_version:'0.1',kind:'beam_mesh_snapshot',mesh_id:'mesh-r'+m.revision,model_sha256:await sha(text),nodes:m.nodes.map(n=>({id:'N-'+n.id,xyz_m:n.xyz_m,model_node_id:n.id})),elements:[]};
 let used=new Set(mesh.nodes.map(n=>n.id));for(let a of m.members){let p=ns.get(a.i).xyz_m,q=ns.get(a.j).xyz_m,L=axes(p,q,a.local_y_hint_global).L,prev='N-'+a.i;for(let j=1;j<=a.subdivisions;j++){let end=j===a.subdivisions?'N-'+a.j:'I-'+a.id+'-'+j;if(j<a.subdivisions){need(!used.has(end),'Mesh ID collision');used.add(end);mesh.nodes.push({id:end,xyz_m:add(p,scale(sub(q,p),j/a.subdivisions)),model_node_id:null})}mesh.elements.push({id:'E-'+a.id+'-'+j,member_id:a.id,i:prev,j:end,s0_m:L*(j-1)/a.subdivisions,s1_m:L*j/a.subdivisions});prev=end}}
 validateMesh(m,mesh,S);return serialize(mesh)}
function validateMesh(m,mesh,S){check(S.mesh,mesh);let {ns,ms}=validateModel(m,S),mn=index(mesh.nodes),es=index(mesh.elements),bound=new Map,used=new Set,interior=new Set;for(let n of mn.values())if(n.model_node_id!==null){let id=n.model_node_id;need(ns.has(id)&&!bound.has(id)&&norm(sub(n.xyz_m,ns.get(id).xyz_m))<=TOL,'Invalid endpoint binding');bound.set(id,n.id)}need(bound.size===ns.size,'Missing endpoint binding');
 for(let e of es.values()){need(ms.has(e.member_id)&&mn.has(e.i)&&mn.has(e.j)&&e.i!==e.j,'Bad mesh element reference');used.add(e.i);used.add(e.j)}need(used.size===mn.size,'Orphan mesh node');
 for(let a of ms.values()){let p=ns.get(a.i).xyz_m,q=ns.get(a.j).xyz_m,L=norm(sub(q,p)),e=mesh.elements.filter(e=>e.member_id===a.id).sort((a,b)=>a.s0_m-b.s0_m),n=a.subdivisions,prev=bound.get(a.i);need(e.length===n,'Wrong subdivision count');for(let j=0;j<n;j++){let z=e[j];need(z.i===prev&&Math.abs(z.s0_m-L*j/n)<=TOL&&Math.abs(z.s1_m-L*(j+1)/n)<=TOL,'Station gap or disconnected chain');for(let [id,t] of [[z.i,j/n],[z.j,(j+1)/n]])need(norm(sub(mn.get(id).xyz_m,add(p,scale(sub(q,p),t))))<=TOL,'Mesh coordinate mismatch');if(j<n-1){need(mn.get(z.j).model_node_id===null&&!interior.has(z.j),'Unexpected shared interior');interior.add(z.j)}prev=z.j}need(prev===bound.get(a.j),'Wrong endpoint')}
 return mn
}
async function bundle(modelText,meshText,historyText,S){let m=parse(modelText),mesh=parse(meshText),r=parse(historyText),mn=validateMesh(m,mesh,S);check(S.result,r);let mh=await sha(modelText),sh=await sha(meshText);need(mesh.model_sha256===mh&&r.model_sha256===mh&&r.mesh_sha256===sh,'Stale/mismatched snapshot fingerprints');let fs=index(r.fields);need(fs.has('u')&&[...fs.keys()].every(x=>['u','marker'].includes(x)),'Missing/unknown field');for(let [k,f] of fs){let w=k==='u'?[3,'m','global']:[1,'1','scalar'];need(eq([f.components,f.unit,f.frame],w),'Field metadata mismatch')}
 let prev=-1;for(let fr of r.frames){need(fr.time_s>prev,'Duplicate or unsorted frame time');prev=fr.time_s;let vs=index(fr.values,'field_id');need(vs.size===fs.size&&[...fs.keys()].every(x=>vs.has(x)),'Missing/unknown frame field');for(let [k,v] of vs){let ss=index(v.samples,'node_id');need(ss.size===mn.size&&[...mn.keys()].every(x=>ss.has(x)),'Missing/unknown node sample');for(let s of ss.values())need(Array.isArray(s.value)===(k==='u'),'Sample dimension mismatch')}}
 return {m,mesh,r,modelText,meshText,historyText,mh,sh}
}
function sample(r,i,k,id){let fr=r.frames[i];need(fr,'Unknown frame');let f=fr.values.find(v=>v.field_id===k),s=f?.samples.find(s=>s.node_id===id);need(s,'Unknown field/node');return s.value}
function position(b,i,id,s=1){return add(b.mesh.nodes.find(n=>n.id===id).xyz_m,scale(sample(b.r,i,'u',id),s))}
function markerMax(r){let a=[];for(let f of r.frames)for(let s of f.values.find(v=>v.field_id==='marker')?.samples??[])a.push({time:f.time_s,node:s.node_id,value:s.value});return a.length?a.reduce((a,b)=>b.value>a.value?b:a):null}
function edit(m,fn,S){let n=clone(m);fn(n);n.revision=m.revision+1;validateModel(n,S);return n}
function frameAt(r,t){let i=0;while(i+1<r.frames.length&&r.frames[i+1].time_s<=t)i++;return i}
return {need,clone,parse,check,axes,validateModel,validateMesh,makeMesh,bundle,sha,serialize,sample,position,markerMax,edit,frameAt,add,sub,scale,dot,norm,cross}
})();
if(typeof module!=='undefined')module.exports=BeamCore;
