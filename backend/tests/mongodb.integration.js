import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import mongoose from 'mongoose';
import {createApp} from '../app.js';
import Client from '../models/Client.js';
import Project from '../models/Project.js';
import Payment from '../models/Payment.js';

test('real DB: full resource lifecycle, relations, balance checks and errors', {skip:!process.env.TEST_MONGODB_URI},async()=>{
  let server;
  try{
    await mongoose.connect(process.env.TEST_MONGODB_URI,{dbName:'freelanceflow_test_'+Date.now()+'_'+process.pid,serverSelectionTimeoutMS:5000});
    server=createApp().listen(0,'127.0.0.1');await once(server,'listening');
    const base='http://127.0.0.1:'+server.address().port+'/api';
    const call=async(method,path,body)=>{
      const response=await fetch(base+path,{method,headers:{'Content-Type':'application/json'},...(body!==undefined&&{body:JSON.stringify(body)})});
      return {status:response.status,data:response.status===204?null:await response.json()};
    };
    assert.equal((await call('GET','/health')).status,200);
    const c=(await call('POST','/clients',{name:'Alice',email:'alice@example.com'}));
    assert.equal(c.status,201);const cid=c.data._id;
    assert.equal((await call('GET','/clients/'+cid)).data.name,'Alice');
    assert.equal((await call('PUT','/clients/'+cid,{name:'Alice Updated',email:'alice@example.com'})).status,200);
    const input={title:'Website',clientId:cid,budgetPaise:100000,startDate:'2026-12-20',deadline:'2026-12-30',progress:25,status:'In Progress'};
    const p=await call('POST','/projects',input);assert.equal(p.status,201);const pid=p.data._id;
    assert.equal((await call('GET','/projects/'+pid)).data.clientId.name,'Alice Updated');
    assert.equal((await call('DELETE','/clients/'+cid)).status,409);
    const pay={projectId:pid,amountPaise:40000,paymentDate:'2026-12-20',method:'UPI'};
    const invalidProject=await call('POST','/payments',{...pay,projectId:'not-an-id'});
    assert.equal(invalidProject.status,400);assert.equal(invalidProject.data.message,'Invalid project ID.');
    const missingProject=await call('POST','/payments',{...pay,projectId:'507f1f77bcf86cd799439012'});
    assert.equal(missingProject.status,404);assert.equal(missingProject.data.message,'Project not found.');
    const receipt=await call('POST','/payments',pay);assert.equal(receipt.status,201);const rid=receipt.data._id;
    assert.equal(await Payment.countDocuments({projectId:pid}),1);
    assert.equal((await call('GET','/projects/'+pid)).data.remainingPaise,60000);
    const overpayment=await call('POST','/payments',{...pay,amountPaise:60001});
    assert.equal(overpayment.status,409);
    assert.equal(overpayment.data.message,"This payment is greater than the project's remaining balance. Reduce the amount or choose another project.");
    assert.equal((await call('PUT','/projects/'+pid,{...input,budgetPaise:39999})).status,409);
    assert.equal((await call('PUT','/payments/'+rid,{...pay,amountPaise:50000})).status,200);
    // Both simultaneous requests cannot consume the same remaining balance.
    const concurrent=await Promise.all([call('POST','/payments',{...pay,amountPaise:50000}),call('POST','/payments',{...pay,amountPaise:50000})]);
    assert.deepEqual(concurrent.map(x=>x.status).sort(),[201,409]);
    const second=concurrent.find(x=>x.status===201).data._id;
    assert.equal((await call('GET','/projects/'+pid)).data.paymentStatus,'Fully paid');
    assert.equal((await call('GET','/dashboard')).data.receivedPaise,100000);
    assert.equal((await call('DELETE','/projects/'+pid)).status,409);
    assert.equal((await call('PUT','/projects/'+pid,{...input,status:'Completed',progress:100})).status,200);
    assert.equal((await call('GET','/dashboard')).data.completed,1);
    assert.equal((await call('GET','/payments/'+rid)).status,200);
    assert.equal((await call('GET','/projects/not-an-id')).status,400);
    assert.equal((await call('POST','/clients',{name:'',email:'bad'})).status,400);
    assert.equal((await call('DELETE','/payments/'+rid)).status,204);
    assert.equal((await call('DELETE','/payments/'+second)).status,204);
    assert.equal((await call('DELETE','/projects/'+pid)).status,204);
    assert.equal((await call('DELETE','/clients/'+cid)).status,204);
    assert.equal((await call('GET','/clients/'+cid)).status,404);
    assert.equal(await Client.countDocuments(),0);assert.equal(await Project.countDocuments(),0);assert.equal(await Payment.countDocuments(),0);
  }finally{
    if(server)await new Promise(resolve=>server.close(resolve));
    if(mongoose.connection.readyState===1)await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
