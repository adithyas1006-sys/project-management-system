import React,{useEffect,useState}from'react';
import{Plus,Search,FolderKanban,Trash2,Edit3,Users}from'lucide-react';
import api from'../services/api';
import ModalForm from'../components/ModalForm';

export default function Projects(){
 const[items,setItems]=useState([]),[users,setUsers]=useState([]),[modal,setModal]=useState(null),[q,setQ]=useState(''),[error,setError]=useState('');
 const load=async()=>{try{const [p,u]=await Promise.all([api.get('/projects'),api.get('/users')]);setItems(p.data);setUsers(u.data)}catch(e){setError('Unable to load projects or teammates. Check your backend connection.')}};
 useEffect(()=>{load()},[]);
 const fields=[
  {name:'name',label:'Project name',required:true},
  {name:'description',label:'Description',type:'textarea'},
  {name:'status',label:'Status',options:['Planning','Active','On Hold','Completed'].map(x=>({value:x,label:x}))},
  {name:'priority',label:'Priority',options:['Low','Medium','High','Critical'].map(x=>({value:x,label:x}))},
  {name:'endDate',label:'End date',type:'date'},
  {name:'manager',label:'Project manager',options:[{value:'',label:'No manager'},...users.filter(u=>['Admin','Project Manager'].includes(u.role)).map(u=>({value:u._id,label:`${u.name} (${u.role})`}))]},
  {name:'members',label:'Project teammates (hold Ctrl to select multiple)',type:'multiselect',options:users.map(u=>({value:u._id,label:`${u.name} · ${u.email}`}))}
 ];
 const save=async d=>{const payload={...d,members:d.members||[],manager:d.manager||null};if(modal?.item)await api.put('/projects/'+modal.item._id,payload);else await api.post('/projects',payload);await load()};
 const remove=async id=>{if(confirm('Delete this project and all its tasks?')){await api.delete('/projects/'+id);load()}};
 return <><div className="page-heading"><div><div className="eyebrow">WORKSPACE / ORGANIZE</div><h1>Projects</h1><p>Plan, track and deliver work together.</p></div><button className="btn-primary" onClick={()=>setModal({})}><Plus size={17}/> New project</button></div>{error&&<p className="error">{error}</p>}<div className="toolbar"><div className="searchbox"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search projects…"/></div><span className="muted">{items.length} projects</span></div><div className="project-cards">{items.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())).map(p=><article className="project-card" key={p._id}><div className="card-top"><div className="project-symbol"><FolderKanban size={19}/></div><div className="card-actions"><button className="icon-btn" onClick={()=>setModal({item:{...p,manager:p.manager?._id||'',members:(p.members||[]).map(m=>m._id)}})} title="Edit project and team"><Edit3 size={16}/></button><button className="icon-btn" onClick={()=>remove(p._id)} title="Delete project"><Trash2 size={16}/></button></div></div><h3>{p.name}</h3><p>{p.description||'No description yet.'}</p><div className="card-meta"><span className={`status-pill ${p.status.toLowerCase().replace(' ','-')}`}>{p.status}</span><span className={`priority ${p.priority.toLowerCase()}`}>{p.priority}</span></div><div className="card-footer"><span>Manager: {p.manager?.name||'Not assigned'}</span><span>{p.endDate?'Due '+new Date(p.endDate).toLocaleDateString():'No deadline'}</span></div><div className="team-project-members"><Users size={13}/> {(p.members||[]).length} teammates · {(p.members||[]).slice(0,4).map(m=>m.name).join(', ')||'No members yet'}</div></article>)}</div>{!items.length&&<div className="empty panel">No projects yet. Create your first project to get started.</div>}{modal&&<ModalForm title={modal.item?'Edit project & team':'Create project & add team'} initial={modal.item?{...modal.item,endDate:modal.item.endDate?.slice(0,10)||''}:{members:[]}} fields={fields} onClose={()=>setModal(null)} onSave={save}/>}</>
}
