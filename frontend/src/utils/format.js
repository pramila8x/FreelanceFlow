export const STATUSES=['Pending','In Progress','Completed','On Hold'];
export const METHODS=['Bank transfer','UPI','Cash','Card','Other'];
export function currency(paise) {
  return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format((paise||0)/100);
}
export function toPaise(value) {
  const amount=String(value).trim();
  if(amount&&Number.isFinite(Number(amount))&&Number(amount)<=0) throw new Error('Amount must be greater than ₹0.');
  if(!/^\d+(\.\d{1,2})?$/.test(amount)) throw new Error('Enter a valid rupee amount with no more than two decimal places.');
  const [rupees, decimals=''] = amount.split('.');
  const paise = Number(rupees)*100+Number(decimals.padEnd(2,'0'));
  if(!Number.isSafeInteger(paise)) throw new Error('Enter a valid rupee amount.');
  if(paise>1000000000) throw new Error('Amount cannot exceed ₹1 crore.');
  return paise;
}
export function today(){
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function dateLabel(value) {
  if(!value) return '—';
  return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
}
export function daysRemaining(date,now=today()){
  return Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(now+'T00:00:00Z'))/86400000);
}
export function matches(query,...fields){return fields.some(value=>String(value??'').toLowerCase().includes(query.trim().toLowerCase()));}
export function sortProjects(projects,order='deadline-asc'){
  const comparators={
    'name-asc':(a,b)=>String(a.title??'').localeCompare(String(b.title??''),undefined,{sensitivity:'base'}),
    'name-desc':(a,b)=>String(b.title??'').localeCompare(String(a.title??''),undefined,{sensitivity:'base'}),
    'deadline-asc':(a,b)=>String(a.deadline??'').localeCompare(String(b.deadline??'')),
    'deadline-desc':(a,b)=>String(b.deadline??'').localeCompare(String(a.deadline??'')),
    'budget-asc':(a,b)=>(a.budgetPaise??0)-(b.budgetPaise??0),
    'budget-desc':(a,b)=>(b.budgetPaise??0)-(a.budgetPaise??0)
  };
  return [...projects].sort(comparators[order]||(()=>0));
}
