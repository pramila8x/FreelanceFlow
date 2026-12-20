import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Header,Empty,Search} from '../components/Common.jsx';
import {currency,dateLabel,matches} from '../utils/format.js';
export function PaymentTable({payments,onEdit,onDelete}) {
  return payments.length?<div className="table-wrap"><table><thead><tr><th>Project</th><th>Amount received</th><th>Date</th><th>Method</th><th>Notes</th><th>Actions</th></tr></thead><tbody>{payments.map(p=><tr key={p._id}><td data-label="Project"><Link to={'/projects/'+p.projectId?._id}>{p.projectId?.title}</Link></td><td data-label="Amount" className="received">{currency(p.amountPaise)}</td><td data-label="Date">{dateLabel(p.paymentDate)}</td><td data-label="Method">{p.method}</td><td data-label="Notes">{p.notes||'—'}</td><td><div className="actions"><button onClick={()=>onEdit(p)}>Edit</button><button className="danger" onClick={()=>onDelete(p)}>Delete</button></div></td></tr>)}</tbody></table></div>:<Empty title="No payments found" description="Record a payment to track money already received."/>
}
export default function Payments({payments,projects,onNew,onEdit,onDelete,summary}) {
  const [search,setSearch]=useState('');
  const [project,setProject]=useState('All');
  const rows=payments.filter(p=>matches(search,p.projectId?.title,p.method,p.notes)&&(project==='All'||p.projectId?._id===project));
  return <><Header title="Payments" subtitle="Record money received and monitor outstanding balances." action={onNew} actionLabel="Record payment"/>
    <div className="stats two"><div className="stat"><span>Total received</span><strong>{currency(summary.receivedPaise)}</strong></div><div className="stat"><span>Outstanding balance</span><strong>{currency(summary.remainingPaise)}</strong></div></div>
    <section className="panel"><div className="panel-title"><h2>Payment history · {rows.length}</h2></div><div className="filters"><Search value={search} onChange={setSearch} placeholder="Search payments"/><select aria-label="Filter payment project" value={project} onChange={e=>setProject(e.target.value)}><option value="All">All projects</option>{projects.map(p=><option key={p._id} value={p._id}>{p.title}</option>)}</select></div><PaymentTable payments={rows} onEdit={onEdit} onDelete={onDelete}/></section></>;
}
