import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Header,Search,Empty} from '../components/Common.jsx';
import {matches} from '../utils/format.js';
export default function Clients({clients,projects,onNew,onEdit,onDelete}) {
  const [search,setSearch]=useState('');
  const rows=clients.filter(c=>matches(search,c.name,c.email,c.company));
  return <><Header title="Clients" subtitle="Manage contacts and the projects they belong to." action={onNew} actionLabel="New client"/>
    <section className="panel"><div className="panel-title"><h2>All clients · {rows.length}</h2><Search value={search} onChange={setSearch} placeholder="Search clients"/></div>
    {rows.length?<div className="client-grid">{rows.map(c=>{
      const associated=projects.filter(p=>p.clientId?._id===c._id);
      return <article className="client-card" key={c._id}><div className="client-top"><span className="avatar">{c.name.slice(0,2).toUpperCase()}</span><div><h3>{c.name}</h3><p>{c.company||'Independent client'}</p></div></div>
      <dl><dt>Email</dt><dd><a href={'mailto:'+c.email}>{c.email}</a></dd><dt>Phone</dt><dd>{c.phone||'—'}</dd></dl>
      {c.notes&&<p className="notes">{c.notes}</p>}
      <div className="client-projects"><b>{associated.length} project{associated.length===1?'':'s'}</b>{associated.map(p=><Link key={p._id} to={'/projects/'+p._id}>{p.title}</Link>)}</div>
      <div className="actions"><button onClick={()=>onEdit(c)}>Edit</button><button className="danger" onClick={()=>onDelete(c)}>Delete</button></div></article>;
    })}</div>:<Empty title={search?'No matching clients':'No clients yet'} description="Add a client before creating a project."/>}</section></>;
}
