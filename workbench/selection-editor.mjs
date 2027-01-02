import {addNode,moveNode,offsetNode,lineNode,deleteMember,deleteNode,splitMember,projectionStation,endStation,equalStations} from './geometry-edit.mjs';
export function createSelectionEditor({viewer,getWorkspace,commit,C,openLoad,openSupport}){
 const $=id=>document.getElementById(id),el=$('selectionContent'),esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),f=x=>String(Number(x.toPrecision(12)));
 let state={mode:null,nodes:[],member:null},message='',error=false;
 const options=(rows,selected,blank='Choose…')=>'<option value="">'+esc(blank)+'</option>'+rows.map(r=>'<option value="'+esc(r.id)+'" '+(r.id===selected?'selected':'')+'>'+esc(r.id)+'</option>').join('');
 const select=(id,label,rows,selected,blank)=>'<label>'+label+'<select id="'+id+'">'+options(rows,selected,blank)+'</select></label>';
 const field=(id,label,value)=>'<label>'+label+'<input id="'+id+'" type="number" step="any" value="'+esc(value)+'"></label>';
 const xyz=(prefix,values,labels=['X (m)','Y (m)','Z (m)'])=>'<div class="fields xyz">'+values.map((v,i)=>field(prefix+i,labels[i],v)).join('')+'</div>';
 const btn=(action,label,cls='')=>'<button class="full-action '+cls+'" data-geo="'+action+'">'+label+'</button>';
 const group=(label,body,open=false)=>'<details '+(open?'open':'')+'><summary>'+label+'</summary>'+body+'</details>';
 const val=id=>{let a=$(id);if(!a||a.value.trim()==='')throw Error('Enter a value for '+id);let v=Number(a.value);if(!Number.isFinite(v))throw Error('Enter a finite number');return v};
 const coords=id=>[0,1,2].map(i=>val(id+i));
 function render(){let w=getWorkspace(),m=w.model;state.nodes=state.nodes.filter(id=>m.nodes.some(n=>n.id===id));if(!m.members.some(e=>e.id===state.member))state.member=null;
  let [a,b]=state.nodes,first=m.nodes.find(n=>n.id===a),e=m.members.find(e=>e.id===state.member),L=e?Math.hypot(...C.sub(m.nodes.find(n=>n.id===e.i).xyz_m,m.nodes.find(n=>n.id===e.j).xyz_m)):0;
  let nodeCount=first?m.members.filter(e=>e.i===a||e.j===a).length:0,loadCount=first?w.loads.filter(l=>l.node_id===a||m.members.some(e=>(e.i===a||e.j===a)&&(e.id===l.target||l.target==='path'&&l.path_members.includes(e.id)))).length:0;
  el.innerHTML='<h3>Geometry tools</h3><div class="select-mode"><button data-geo="mode-node" aria-pressed="'+(state.mode==='node')+'">Pick nodes</button><button data-geo="mode-member" aria-pressed="'+(state.mode==='member')+'">Pick member</button><button data-geo="clear">Clear</button></div><p class="selection-status">Tap the model or select IDs below. Tap a selected node again to deselect; up to two ordered nodes.</p><div class="fields">'+select('geoNodeA','Node A',m.nodes,a)+select('geoNodeB','Node B',m.nodes.filter(n=>n.id!==a),b)+select('geoMember','Member',m.members,state.member)+'</div>'+
   (first?'<div class="tool-options">'+group('Node '+esc(a)+' · coordinates',xyz('coord',first.xyz_m)+btn('move','Apply coordinates','primary'),true)+group('Loads and supports',btn('node-load','Apply point force / moment')+btn('node-support','Apply boundary condition'))+group('Add relative node',xyz('offset',[1,0,0],['ΔX (m)','ΔY (m)','ΔZ (m)'])+btn('offset','Add node'))+group('Delete node', '<p class="selection-status">Also removes '+nodeCount+' connected member(s), attached supports and '+loadCount+' targeted/point load(s).</p>'+btn('deleteNode','Delete '+esc(a),'danger'))+'</div>':'')+
   (a&&b?'<div class="tool-options">'+group('Continuous load along A → B',btn('path-load','Apply distributed load along path'))+group('Add node along A → B','<label>Position<select id="lineMode"><option value="fraction">Fraction ξ (0=A, 1=B)</option><option value="distance">Signed distance from A (m)</option></select></label>'+field('lineValue','Position',0.5)+'<p class="selection-status">Outside 0–1 extends the line; no member is created.</p>'+btn('line','Add collinear node'),true)+'</div>':'')+
   (e?'<div class="tool-options"><p class="selection-id">'+esc(e.id)+' · '+esc(e.i)+' → '+esc(e.j)+' · '+f(L)+' m</p>'+group('Member loads and supports',btn('member-load','Apply distributed load')+select('memberEndForLoad','Member end',m.nodes.filter(n=>n.id===e.i||n.id===e.j),[a,b].find(n=>n===e.i||n===e.j)??e.i)+btn('end-load','Apply point load at end')+btn('end-support','Apply boundary condition at end'))+group('Split into equal parts',field('splitCount','Number of parts',2)+btn('equal','Split member','primary'),true)+group('Split at parametric stations','<label>ξ values (0–1), comma-separated<input id="splitStations" type="text" value="0.25, 0.75"></label>'+btn('stations','Split at stations'))+group('Split at perpendicular projection',select('projectNode','Reference node',m.nodes,b??a,'Choose reference')+'<p class="selection-status">Projects in 3D onto the member; must lie inside its ends.</p>'+btn('project','Split at projection'))+group('Split from end node',select('endNode','Measure from',m.nodes.filter(n=>n.id===e.i||n.id===e.j),[a,b].find(n=>n===e.i||n===e.j)??e.i)+field('endDistance','Distance (m)',f(L/2))+btn('distance','Split at distance'))+group('Delete member','<p class="selection-status">Endpoints remain; targeted loads and affected continuous path loads are removed.</p>'+btn('deleteMember','Delete '+esc(e.id),'danger'))+'</div>':'')+
   '<p id="geoStatus" class="selection-status '+(error?'error':'')+'" role="status">'+esc(message)+'</p>';
  viewer.setSelection({...state,nodes:[...state.nodes]});
 }
 function feedback(s,err=false){message=s;error=err;if($('geoStatus')){$('geoStatus').textContent=s;$('geoStatus').classList.toggle('error',err)}}
 function picked(kind,id){if(kind==='node'){if(state.nodes.includes(id))state.nodes=state.nodes.filter(n=>n!==id);else state.nodes=[...state.nodes.slice(-1),id]}else state.member=state.member===id?null:id;message='';render()}
 viewer.onPick(picked);
 el.addEventListener('change',e=>{let t=e.target;if(t.id==='geoNodeA'){state.nodes=[t.value,state.nodes[1]].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i);state.mode='node'}else if(t.id==='geoNodeB'){state.nodes=[state.nodes[0],t.value].filter(Boolean);state.mode='node'}else if(t.id==='geoMember'){state.member=t.value||null;state.mode='member'}else return;message='';render()});
 el.addEventListener('click',ev=>{let kind=ev.target.closest('[data-geo]')?.dataset.geo;if(!kind)return;
  if(kind==='mode-node'||kind==='mode-member'){state.mode=kind.slice(5);message='';render();return}if(kind==='clear'){clear();return}
  try{let [a,b]=state.nodes,id=state.member,w=getWorkspace(),fn,description,newId=null,split=null;
   if(kind==='node-load'){openLoad({kind:'point',node_id:a});return}
   if(kind==='node-support'){openSupport(a);return}
   if(kind==='member-load'){openLoad({kind:'uniform',target:id});return}
   if(kind==='path-load'){openLoad({kind:'sine',target:'path',path_start:a,path_end:b,q0:0,q1:-1000});return}
   if(kind==='end-load'){openLoad({kind:'point',node_id:$('memberEndForLoad').value||w.model.members.find(e=>e.id===id).i});return}
   if(kind==='end-support'){openSupport($('memberEndForLoad').value||w.model.members.find(e=>e.id===id).i);return}
   if(kind==='move'){let p=coords('coord');fn=n=>moveNode(n,a,p,C);description='Updated node '+a}
   if(kind==='offset'){let p=coords('offset');fn=n=>{newId=offsetNode(n,a,p)};description='Added relative node'}
   if(kind==='line'){let v=val('lineValue'),mode=$('lineMode').value;fn=n=>{newId=lineNode(n,a,b,v,mode)};description='Added collinear node'}
   if(kind==='deleteNode'){fn=n=>deleteNode(n,a);description='Deleted node '+a+' and connected members'}
   if(kind==='deleteMember'){fn=n=>deleteMember(n,id);description='Deleted member '+id}
   if(['equal','stations','project','distance'].includes(kind)){let ts,reuseNode=null;if(kind==='equal')ts=equalStations(val('splitCount'));if(kind==='stations'){ts=$('splitStations').value.split(',').map(t=>{if(!t.trim())throw Error('Empty station');return Number(t)})}if(kind==='project'){reuseNode=$('projectNode').value;let t=projectionStation(w,id,reuseNode);ts=[t];let e=w.model.members.find(e=>e.id===id);if(t<=0||t>=1||reuseNode===e.i||reuseNode===e.j)throw Error('Projection must fall strictly inside the selected member')}if(kind==='distance')ts=[endStation(w,id,$('endNode').value,val('endDistance'))];fn=n=>{split=splitMember(n,id,ts,{reuseNode})};description='Split '+id+' into '+(ts.length+1)+' parts'}
   if(!fn)return;let outcome=commit(fn,{message:description});if(outcome!==true){feedback(typeof outcome==='string'?outcome:'Edit could not be applied',true);return}
   if(newId)state.nodes=[newId];if(split)state.nodes=split.nodes.slice(-2);message=description+(newId?' · '+newId:split?' · '+split.nodes.join(', '):'');error=false;render();
  }catch(e){feedback(e.message,true)}
 });
 function clear(){state={mode:null,nodes:[],member:null};message='';error=false;render()}
 return {render,clear};
}
