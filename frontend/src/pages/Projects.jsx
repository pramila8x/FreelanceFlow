import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Badge,Header,Search,Empty} from '../components/Common.jsx';
import {currency,dateLabel,matches,sortProjects,STATUSES} from '../utils/format.js';
export default function Projects({projects,onNew,onEdit,onDelete,clients}) {
  const [search,setSearch]=useState('');
  const [status,setStatus]=useState('All');
  const [client,setClient]=useState('All');
  const [sort,setSort]=useState('deadline-asc');
  const filtered=projects.filter(p=>matches(search,p.title,p.clientId?.name,p.description)&&(status==='All'||(status==='Overdue'?p.overdue:p.status===status))&&(client==='All'||p.clientId?._id===client));
  const rows=sortProjects(filtered,sort);
  return <><Header title="Projects" subtitle="Track deliverables, budgets and deadlines." action={onNew} actionLabel="New project"/>
    <section className="panel"><div className="panel-title"><h2>{rows.length} projects</h2></div><div className="filters"><Search value={search} onChange={setSearch} placeholder="Search projects"/><select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}>{['All',...STATUSES,'Overdue'].map(s=><option key={s}>{s}</option>)}</select><select aria-label="Filter by client" value={client} onChange={e=>setClient(e.target.value)}><option value="All">All clients</option>{clients.map(c=><option value={c._id} key={c._id}>{c.name}</option>)}</select><select aria-label="Sort projects" value={sort} onChange={e=>setSort(e.target.value)}><option value="name-asc">Project name (A–Z)</option><option value="name-desc">Project name (Z–A)</option><option value="deadline-asc">Deadline (earliest first)</option><option value="deadline-desc">Deadline (latest first)</option><option value="budget-asc">Budget (low to high)</option><option value="budget-desc">Budget (high to low)</option></select></div>
    {rows.length?<div className="table-wrap"><table><thead><tr><th>Project / client</th><th>Status</th><th>Deadline</th><th>Progress</th><th>Budget / remaining</th><th>Actions</th></tr></thead><tbody>{rows.map(p=><tr key={p._id}>
      <td data-label="Project"><Link to={'/projects/'+p._id}>{p.title}</Link><small>{p.clientId?.name}</small></td>
      <td data-label="Status"><Badge value={p.status}/>{p.overdue&&<Badge value="Overdue"/>}</td><td data-label="Deadline">{dateLabel(p.deadline)}</td>
      <td data-label="Progress"><div className="progress"><div style={{width:p.progress+'%'}}/></div><small>{p.progress}%</small></td>
      <td data-label="Budget">{currency(p.budgetPaise)}<small>{currency(p.remainingPaise)} remaining</small></td>
      <td><div className="actions"><button onClick={()=>onEdit(p)}>Edit</button><button className="danger" onClick={()=>onDelete(p)}>Delete</button></div></td>
    </tr>)}</tbody></table></div>:<Empty title="No matching projects" description="Create a project or change the filters."/>}</section></>;
}
