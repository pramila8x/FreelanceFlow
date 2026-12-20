import { useEffect, useRef, useState } from 'react';
export function Badge({value}) {
  return <span className={'badge '+String(value).toLowerCase().replace(/\s+/g,'-')}>{value}</span>;
}
export function Header({title,subtitle,action,actionLabel}) {
  return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action&&<button className="primary" onClick={action}>+ {actionLabel}</button>}</div>;
}
export function Empty({title='No records yet',description='Add a record to get started.'}) {
  return <div className="empty"><div className="empty-symbol" aria-hidden="true">◇</div><h3>{title}</h3><p>{description}</p></div>;
}
export function Search({value,onChange,placeholder='Search…'}) {
  return <input className="search" type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}/>;
}
export function FormDialog({title,fields,initial,onClose,onSave,prepare=(v)=>v}) {
  const [values,setValues]=useState(initial);
  const [error,setError]=useState('');
  const [saving,setSaving]=useState(false);
  const dialog=useRef(null);
  useEffect(()=>{
    const el=dialog.current;el.showModal();
    return ()=>el.close();
  },[]);
  function change(e){
    const {name,value}=e.target;
    setValues(v=>({...v,[name]:value}));setError('');
  }
  async function submit(e){
    e.preventDefault();setSaving(true);setError('');
    try {await onSave(prepare(values));}
    catch(err){setError(err.message);}
    finally{setSaving(false);}
  }
  return <dialog ref={dialog} className="modal" onCancel={e=>{e.preventDefault();if(!saving)onClose();}} aria-labelledby="modal-title">
    <div className="modal-heading"><h2 id="modal-title">{title}</h2><button className="icon-button" type="button" onClick={onClose} disabled={saving} aria-label="Close">×</button></div>
    <form onSubmit={submit}>
      <div className="form-grid">
        {fields.map(({name,label,type='text',options,wide,required,maxLength,min,max,step,placeholder})=><label key={name} className={'field '+(wide?'wide':'')}>
          <span>{label}{required?' *':''}</span>
          {type==='select'?<select name={name} value={values[name]} onChange={change} required={required}>
            <option value="" disabled>Select…</option>{options.map(o=>typeof o==='string'?<option key={o}>{o}</option>:<option key={o.value} value={o.value}>{o.label}</option>)}
          </select>:type==='textarea'?<textarea name={name} value={values[name]} onChange={change} maxLength={maxLength} rows={3} placeholder={placeholder} required={required}/>:<input name={name} type={type} value={values[name]} onChange={change} required={required} maxLength={maxLength} min={min} max={max} step={step} placeholder={placeholder}/>}
        </label>)}
      </div>
      {error&&<p className="alert error" role="alert">{error}</p>}
      <div className="modal-actions"><button className="secondary" type="button" onClick={onClose} disabled={saving}>Cancel</button><button className="primary" disabled={saving}>{saving?'Saving…':'Save'}</button></div>
    </form>
  </dialog>;
}
