export const STATUSES=['Pending','In Progress','Completed','On Hold'];
export const METHODS=['Bank transfer','UPI','Cash','Card','Other'];
export function currency(paise) {
  return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format((paise||0)/100);
}
export function toPaise(value) {
  if(!/^\d+(\.\d{1,2})?$/.test(String(value))) throw new Error('Enter a positive amount with at most two decimal places.');
  const [rupees, decimals=''] = String(value).split('.');
  const paise = Number(rupees)*100+Number(decimals.padEnd(2,'0'));
  if(!Number.isSafeInteger(paise)||paise<=0||paise>1000000000) throw new Error('Enter a positive amount up to ₹1 crore.');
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
