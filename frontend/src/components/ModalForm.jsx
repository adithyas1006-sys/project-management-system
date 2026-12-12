import React,{useState}from'react';
export default function ModalForm({title,fields,onClose,onSave,initial={}}){
 const[data,setData]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const change=(k,v)=>setData(d=>({...d,[k]:v}));
 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
  <form className="modal-card" onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{await onSave(data);onClose()}catch(err){setError(err.response?.data?.message||'Could not save. Please try again.')}finally{setBusy(false)}}}>
   <div className="modal-head"><div><span className="eyebrow">WORKSPACE</span><h3>{title}</h3></div><button type="button" className="icon-btn" onClick={onClose}>×</button></div>
   {fields.map(f=><label className="field" key={f.name}>{f.label}
    {f.type==='textarea'?<textarea required={f.required} value={data[f.name]||''} onChange={e=>change(f.name,e.target.value)} placeholder={f.placeholder||''}/>:
     f.options?<select multiple={f.type==='multiselect'} value={f.type==='multiselect'?(data[f.name]||[]):(data[f.name]??f.options[0]?.value??'')} onChange={e=>change(f.name,f.type==='multiselect'?Array.from(e.target.selectedOptions,o=>o.value):e.target.value)}>{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:
     <input required={f.required} type={f.type||'text'} value={data[f.name]||''} onChange={e=>change(f.name,e.target.value)} placeholder={f.placeholder||''}/>}
   </label>)}
   {error&&<p className="error">{error}</p>}
   <div className="modal-actions"><button type="button" className="btn-soft" onClick={onClose}>Cancel</button><button disabled={busy} className="btn-primary">{busy?'Saving…':'Save changes'}</button></div>
  </form>
 </div>
}
