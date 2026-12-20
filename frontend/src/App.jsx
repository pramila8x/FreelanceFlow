import {useState,useEffect} from 'react';
import {Routes,Route,Link,useNavigate} from 'react-router-dom';
import Layout from './components/Layout.jsx';
import {FormDialog} from './components/Common.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Clients from './pages/Clients.jsx';
import Projects from './pages/Projects.jsx';
import Payments from './pages/Payments.jsx';
import ProjectDetails from './pages/ProjectDetails.jsx';
import {api} from './services/api.js';
import {STATUSES,METHODS,today,toPaise,currency} from './utils/format.js';

export default function App(){
  const navigate=useNavigate();
  const [data,setData]=useState(null);
  const [revision,setRevision]=useState(0);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [modal,setModal]=useState(null);
  const [loading,setLoading]=useState(true);
  function refresh(){setRevision(v=>v+1);}
  useEffect(()=>{
    const controller=new AbortController();let active=true;
    setLoading(true);setError('');
    Promise.all([api.list('clients',controller.signal),api.list('projects',controller.signal),api.list('payments',controller.signal),api.dashboard(controller.signal)])
      .then(([clients,projects,payments,summary])=>{if(active)setData({clients,projects,payments,summary});})
      .catch(err=>{if(active)setError(err.message);})
      .finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;controller.abort();};
  },[revision]);

  function open(resource,record=null,projectId=''){
    if(resource==='projects'&&!data.clients.length){setNotice('Add a client first.');navigate('/clients');setModal({resource:'clients',record:null});return;}
    if(resource==='payments'&&!data.projects.length){setNotice('Add a project first.');navigate('/projects');return;}
    setModal({resource,record,projectId});
  }
  async function save(values){
    await api.save(modal.resource,modal.record?._id,values);
    setModal(null);setNotice('Saved successfully.');refresh();
  }
  async function remove(resource,record){
    if(!window.confirm('Delete this record? This cannot be undone.'))return;
    try{await api.remove(resource,record._id);setNotice('Deleted successfully.');refresh();}
    catch(err){setNotice(err.message);}
  }
  const clients=data?.clients||[],projects=data?.projects||[],payments=data?.payments||[];
  let form;
  if(modal){
    const {resource,record:r,projectId}=modal;
    const title=(r?'Edit ':'New ')+({clients:'client',projects:'project',payments:'payment'}[resource]);
    if(resource==='clients')form={title,initial:{name:r?.name||'',email:r?.email||'',company:r?.company||'',phone:r?.phone||'',notes:r?.notes||''},fields:[
      {name:'name',label:'Client name',required:true,maxLength:100},{name:'email',label:'Email',type:'email',required:true,maxLength:150},{name:'company',label:'Company',maxLength:100},{name:'phone',label:'Phone',type:'tel',maxLength:40},{name:'notes',label:'Notes',type:'textarea',wide:true,maxLength:1000}
    ]};
    if(resource==='projects')form={title,initial:{title:r?.title||'',clientId:r?.clientId?._id||clients[0]?._id||'',budget:r?String(r.budgetPaise/100):'',startDate:r?.startDate||today(),deadline:r?.deadline||today(),status:r?.status||'Pending',progress:String(r?.progress||0),description:r?.description||''},fields:[
      {name:'title',label:'Project title',required:true,maxLength:120,wide:true},{name:'clientId',label:'Client',type:'select',required:true,options:clients.map(c=>({value:c._id,label:c.name}))},{name:'budget',label:'Budget (₹)',type:'number',required:true,min:'0.01',step:'0.01',max:10000000},{name:'startDate',label:'Start date',type:'date',required:true},{name:'deadline',label:'Deadline',type:'date',required:true},{name:'status',label:'Status',type:'select',options:STATUSES,required:true},{name:'progress',label:'Progress (%)',type:'number',min:0,max:100,step:1,required:true},{name:'description',label:'Description',type:'textarea',wide:true,maxLength:2000}
    ],prepare:v=>{const {budget,...rest}=v;return {...rest,budgetPaise:toPaise(budget),progress:v.status==='Completed'?100:Number(v.progress)};}};
    if(resource==='payments')form={title,initial:{projectId:r?.projectId?._id||projectId||projects[0]?._id||'',amount:r?String(r.amountPaise/100):'',paymentDate:r?.paymentDate||today(),method:r?.method||METHODS[0],notes:r?.notes||''},fields:[
      {name:'projectId',label:'Project',type:'select',required:true,wide:true,options:projects.map(p=>({value:p._id,label:p.title+' · remaining '+currency(p.remainingPaise)}))},{name:'amount',label:'Amount received (₹)',type:'number',min:'0.01',step:'0.01',max:10000000,required:true},{name:'paymentDate',label:'Payment date',type:'date',required:true},{name:'method',label:'Method',type:'select',options:METHODS,required:true,wide:true},{name:'notes',label:'Notes',type:'textarea',wide:true,maxLength:1000}
    ],prepare:v=>{const {amount,...rest}=v;return {...rest,amountPaise:toPaise(amount)};}};
  }
  const actions=resource=>({onNew:()=>open(resource),onEdit:r=>open(resource,r),onDelete:r=>remove(resource,r)});
  return <Layout>
    {notice&&<div className="alert" role="status"><span>{notice}</span><button className="icon-button" onClick={()=>setNotice('')} aria-label="Dismiss notice">×</button></div>}
    {error&&<div className="alert error" role="alert"><span>{error}</span><button className="secondary" onClick={refresh}>Retry</button></div>}
    {loading&&<p role="status" className="loading">Loading workspace…</p>}
    {!loading&&!error&&data&&<Routes>
      <Route path="/" element={<Dashboard summary={data.summary} projects={projects} onNew={()=>open('projects')}/>}/>
      <Route path="/clients" element={<Clients clients={clients} projects={projects} {...actions('clients')}/>}/>
      <Route path="/projects" element={<Projects clients={clients} projects={projects} {...actions('projects')}/>}/>
      <Route path="/projects/:id" element={<ProjectDetails projects={projects} payments={payments} onEdit={r=>open('projects',r)} onPayment={id=>open('payments',null,id)} onEditPayment={r=>open('payments',r)} onDeletePayment={r=>remove('payments',r)}/>}/>
      <Route path="/payments" element={<Payments projects={projects} payments={payments} summary={data.summary} {...actions('payments')}/>}/>
      <Route path="*" element={<div className="panel">Page not found. <Link to="/">Go to overview</Link></div>}/>
    </Routes>}
    {form&&<FormDialog {...form} onClose={()=>setModal(null)} onSave={save}/>}
  </Layout>;
}
