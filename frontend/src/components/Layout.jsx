import {NavLink} from 'react-router-dom';
const items=[['/','Overview','◫'],['/projects','Projects','▤'],['/clients','Clients','◎'],['/payments','Payments','₹']];
export default function Layout({children}) {
  return <div className="layout">
    <aside className="sidebar">
      <NavLink className="brand" to="/"><span className="brand-icon" aria-hidden="true">f.</span><span>Freelance<span>Flow</span></span></NavLink>
      <nav aria-label="Main navigation">{items.map(([url,label,icon])=><NavLink end={url==='/'} to={url} key={url}><span aria-hidden="true">{icon}</span>{label}</NavLink>)}</nav>
      <div className="sidebar-footer">Personal workspace<span>Projects, clients & payments</span></div>
    </aside>
    <main className="main">{children}</main>
  </div>;
}
