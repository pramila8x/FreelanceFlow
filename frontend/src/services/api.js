const base=(import.meta.env.VITE_API_URL||'/api').replace(/\/$/,'');
export async function request(path,options={}) {
  let response;
  try {response=await fetch(base+path,{...options,headers:{'Content-Type':'application/json',...options.headers}});}
  catch(error){if(error.name==='AbortError') throw error; throw new Error('Cannot reach the API. Check that the backend is running.');}
  if(response.status===204) return null;
  let data;
  try {data=await response.json();} catch {throw new Error('Unexpected server response. Check the API setup.');}
  if(!response.ok) throw new Error(data.message||'Request failed.');
  return data;
}
export const api={
  list:(resource,signal)=>request('/'+resource,{signal}),
  dashboard:signal=>request('/dashboard',{signal}),
  save:(resource,id,data)=>request('/'+resource+(id?'/'+id:''),{method:id?'PUT':'POST',body:JSON.stringify(data)}),
  remove:(resource,id)=>request('/'+resource+'/'+id,{method:'DELETE'})
};
