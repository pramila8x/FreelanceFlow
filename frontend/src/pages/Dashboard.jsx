import {Link} from 'react-router-dom';
import {Header,Empty} from '../components/Common.jsx';
import {currency,dateLabel,daysRemaining,STATUSES} from '../utils/format.js';
export default function Dashboard({summary,projects,onNew}) {
  const cards=[
    ['Total projects',summary.totalProjects,'▤','blue'],
    ['In progress',summary.active,'◷','purple'],
    ['Payments received',currency(summary.receivedPaise),'₹','green'],
    ['Outstanding',currency(summary.remainingPaise),'↗','orange']
  ];
  return <>
    <Header title="Overview" subtitle="Keep your freelance business organized." action={onNew} actionLabel="New project"/>
    <div className="stats">{cards.map(([title,value,icon,color])=><div className="stat" key={title}><div className="stat-top"><span>{title}</span><span className={'stat-icon '+color}>{icon}</span></div><strong>{value}</strong></div>)}</div>
    <div className="overview-grid">
      <section className="panel"><div className="panel-title"><h2>Project status</h2><Link to="/projects">All projects</Link></div>
        {STATUSES.map((status,i)=><div className="bar-row" key={status}><span>{status}</span><div className="bar-track"><div className={'bar bar-'+i} style={{width:(summary.totalProjects?summary.statuses[status]/summary.totalProjects*100:0)+'%'}}/></div><b>{summary.statuses[status]}</b></div>)}
        <div className="mini-stats"><div><strong>{summary.clientCount}</strong><span>Clients</span></div><div><strong>{summary.completed}</strong><span>Completed</span></div><div><strong>{summary.overdue}</strong><span>Overdue</span></div></div>
      </section>
      <section className="panel"><div className="panel-title"><h2>Upcoming deadlines</h2><Link to="/projects">View projects</Link></div>
        {summary.deadlines.length?summary.deadlines.map(p=><Link className="deadline-row" key={p._id} to={'/projects/'+p._id}><span className="date-icon">{dateLabel(p.deadline)}</span><span><b>{p.title}</b><small>{p.clientId?.name}</small></span><span className="muted">{daysRemaining(p.deadline)===0?'Today':daysRemaining(p.deadline)+'d left'}</span></Link>):<Empty title="No upcoming deadlines" description="Add a project with a deadline."/>}
        {!!summary.overdueProjects.length&&<div className="overdue-list"><h3>Overdue</h3>{summary.overdueProjects.map(p=><Link key={p._id} to={'/projects/'+p._id}>{p.title} · {dateLabel(p.deadline)}</Link>)}</div>}
      </section>
    </div>
    <section className="panel"><div className="panel-title"><h2>Projects and balances</h2><Link to="/projects">Manage projects</Link></div>
      {projects.length?<div className="table-wrap"><table><thead><tr><th>Project</th><th>Client</th><th>Progress</th><th>Budget</th><th>Remaining</th></tr></thead><tbody>{projects.slice(0,5).map(p=><tr key={p._id}><td data-label="Project"><Link to={'/projects/'+p._id}>{p.title}</Link></td><td data-label="Client">{p.clientId?.name}</td><td data-label="Progress"><div className="progress"><div style={{width:p.progress+'%'}}/></div><small>{p.progress}%</small></td><td data-label="Budget">{currency(p.budgetPaise)}</td><td data-label="Remaining">{currency(p.remainingPaise)}</td></tr>)}</tbody></table></div>:<Empty/>}
    </section>
  </>;
}
