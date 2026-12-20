import {Link,useParams} from 'react-router-dom';
import {Badge,Header,Empty} from '../components/Common.jsx';
import {PaymentTable} from './Payments.jsx';
import {currency,dateLabel} from '../utils/format.js';
export default function ProjectDetails({projects,payments,onEdit,onPayment,onEditPayment,onDeletePayment}) {
  const {id}=useParams();
  const p=projects.find(item=>item._id===id);
  if(!p)return <section className="panel"><Empty title="Project not found"/><Link to="/projects">Back to projects</Link></section>;
  return <><Link className="back" to="/projects">← All projects</Link><Header title={p.title} subtitle={'Client: '+(p.clientId?.name||'Unknown')} />
    <section className="panel detail"><div className="panel-title"><div><Badge value={p.status}/>{p.overdue&&<Badge value="Overdue"/>}<Badge value={p.paymentStatus}/></div><button className="secondary" onClick={()=>onEdit(p)}>Edit project</button></div><p className="notes">{p.description||'No description.'}</p><dl><dt>Start date</dt><dd>{dateLabel(p.startDate)}</dd><dt>Deadline</dt><dd>{dateLabel(p.deadline)}</dd><dt>Progress</dt><dd>{p.progress}%<div className="progress"><div style={{width:p.progress+'%'}}/></div></dd></dl></section>
    <div className="stats three">{[['Budget',p.budgetPaise],['Received',p.receivedPaise],['Remaining',p.remainingPaise]].map(([label,value])=><div className="stat" key={label}><span>{label}</span><strong>{currency(value)}</strong></div>)}</div>
    <section className="panel"><div className="panel-title"><h2>Payment history</h2><button className="primary" onClick={()=>onPayment(p._id)}>+ Record payment</button></div><PaymentTable payments={payments.filter(item=>item.projectId?._id===p._id)} onEdit={onEditPayment} onDelete={onDeletePayment}/></section></>;
}
