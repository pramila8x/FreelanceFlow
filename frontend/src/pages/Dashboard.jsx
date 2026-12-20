import {Link} from 'react-router-dom';
import {Header,Empty} from '../components/Common.jsx';
import {currency,dateLabel,daysRemaining,STATUSES} from '../utils/format.js';

function DashboardIcon({name}) {
  const paths={
    projects:<><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/></>,
    active:<><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></>,
    received:<><rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M3.5 9h17m-12 5h4"/></>,
    outstanding:<><path d="M5 17 10 12l3.5 3.5L20 8"/><path d="M14.5 8H20v5.5"/></>,
    calendar:<><rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M8 3.5v4m8-4v4M4 10h16"/></>,
    arrow:<><path d="M5 12h14m-6-6 6 6-6 6"/></>
  };
  return <svg className="dashboard-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Dashboard({summary,projects,onNew}) {
  const cards=[
    ['Total projects',summary.totalProjects,'projects','blue','Across your workspace'],
    ['In progress',summary.active,'active','purple','Currently being worked on'],
    ['Payments received',currency(summary.receivedPaise),'received','green','Recorded to date'],
    ['Outstanding',currency(summary.remainingPaise),'outstanding','orange','Remaining project balance']
  ];
  return <>
    <div className="dashboard-page">
      <Header title="Overview" subtitle="Keep your freelance business organized." action={onNew} actionLabel="New project"/>
      <div className="stats dashboard-stats">{cards.map(([title,value,icon,color,caption])=><article className={'stat dashboard-stat '+color} key={title}>
        <div className="dashboard-stat-top"><span>{title}</span><span className="dashboard-stat-icon"><DashboardIcon name={icon}/></span></div>
        <strong>{value}</strong><span className="dashboard-stat-caption">{caption}</span>
      </article>)}</div>
      <div className="overview-grid dashboard-overview">
        <section className="panel dashboard-panel"><div className="panel-title dashboard-panel-title"><div><span className="dashboard-eyebrow">WORKSPACE</span><h2>Project status</h2></div><Link to="/projects" className="dashboard-text-link">All projects <DashboardIcon name="arrow"/></Link></div>
          <div className="dashboard-status-list">{STATUSES.map((status,i)=><div className="bar-row dashboard-status-row" key={status}><span>{status}</span><div className="bar-track"><div className={'bar bar-'+i} style={{width:(summary.totalProjects?summary.statuses[status]/summary.totalProjects*100:0)+'%'}}/></div><b>{summary.statuses[status]}</b></div>)}</div>
          <div className="mini-stats dashboard-mini-stats"><div><strong>{summary.clientCount}</strong><span>Clients</span></div><div><strong>{summary.completed}</strong><span>Completed</span></div><div><strong>{summary.overdue}</strong><span>Overdue</span></div></div>
        </section>
        <section className="panel dashboard-panel"><div className="panel-title dashboard-panel-title"><div><span className="dashboard-eyebrow">STAY ON TRACK</span><h2>Upcoming deadlines</h2></div><Link to="/projects" className="dashboard-text-link">View projects <DashboardIcon name="arrow"/></Link></div>
          {summary.deadlines.length?<div className="dashboard-deadlines">{summary.deadlines.map(p=><Link className="deadline-row dashboard-deadline" key={p._id} to={'/projects/'+p._id}><span className="date-icon dashboard-date"><DashboardIcon name="calendar"/><span>{dateLabel(p.deadline)}</span></span><span className="dashboard-deadline-info"><b>{p.title}</b><small>{p.clientId?.name}</small></span><span className="muted dashboard-time">{daysRemaining(p.deadline)===0?'Today':daysRemaining(p.deadline)+'d left'}</span></Link>)}</div>:<Empty title="No upcoming deadlines" description="Add a project with a deadline."/>}
          {!!summary.overdueProjects.length&&<div className="overdue-list dashboard-overdue"><h3>Overdue</h3>{summary.overdueProjects.map(p=><Link key={p._id} to={'/projects/'+p._id}>{p.title} · {dateLabel(p.deadline)}</Link>)}</div>}
        </section>
      </div>
      <section className="panel dashboard-panel dashboard-projects"><div className="panel-title dashboard-panel-title"><div><span className="dashboard-eyebrow">RECENT ACTIVITY</span><h2>Projects and balances</h2></div><Link to="/projects" className="dashboard-text-link">Manage projects <DashboardIcon name="arrow"/></Link></div>
        {projects.length?<div className="table-wrap"><table><thead><tr><th>Project</th><th>Client</th><th>Progress</th><th>Budget</th><th>Remaining</th></tr></thead><tbody>{projects.slice(0,5).map(p=><tr key={p._id}><td data-label="Project"><Link to={'/projects/'+p._id}>{p.title}</Link></td><td data-label="Client">{p.clientId?.name}</td><td data-label="Progress"><div className="progress"><div style={{width:p.progress+'%'}}/></div><small>{p.progress}%</small></td><td data-label="Budget">{currency(p.budgetPaise)}</td><td data-label="Remaining">{currency(p.remainingPaise)}</td></tr>)}</tbody></table></div>:<Empty/>}
      </section>
    </div>
  </>;
}
