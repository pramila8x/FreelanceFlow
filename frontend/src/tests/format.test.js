import test from 'node:test';
import assert from 'node:assert/strict';
import {toPaise,daysRemaining,matches,sortProjects} from '../utils/format.js';
test('rupees converted precisely to paise',()=>{assert.equal(toPaise('99.99'),9999);assert.equal(toPaise('1.1'),110);assert.equal(toPaise('1'),100);});
test('zero and negative amounts receive a clear validation message',()=>{for(const v of ['0','-1'])assert.throws(()=>toPaise(v),{message:'Amount must be greater than ₹0.'});});
test('empty, malformed, overly precise and over-limit amounts receive useful errors',()=>{for(const v of ['','1.005','abc'])assert.throws(()=>toPaise(v),{message:'Enter a valid rupee amount with no more than two decimal places.'});assert.throws(()=>toPaise('10000000.01'),{message:'Amount cannot exceed ₹1 crore.'});});
test('deadline day difference and search matching',()=>{assert.equal(daysRemaining('2026-12-25','2026-12-20'),5);assert.equal(daysRemaining('2026-12-19','2026-12-20'),-1);assert.equal(matches('pUnE','Alice','Pune'),true);});
test('projects sort by name, deadline and budget in both directions without mutation',()=>{
  const projects=[
    {title:'Gamma',deadline:'2026-03-10',budgetPaise:300},
    {title:'alpha',deadline:'2026-01-03',budgetPaise:100},
    {title:'Beta',deadline:'2026-02-01',budgetPaise:200}
  ];
  const names=order=>sortProjects(projects,order).map(project=>project.title);
  assert.deepEqual(names('name-asc'),['alpha','Beta','Gamma']);
  assert.deepEqual(names('name-desc'),['Gamma','Beta','alpha']);
  assert.deepEqual(names('deadline-asc'),['alpha','Beta','Gamma']);
  assert.deepEqual(names('deadline-desc'),['Gamma','Beta','alpha']);
  assert.deepEqual(names('budget-asc'),['alpha','Beta','Gamma']);
  assert.deepEqual(names('budget-desc'),['Gamma','Beta','alpha']);
  assert.deepEqual(sortProjects(projects).map(project=>project.title),['alpha','Beta','Gamma']);
  assert.deepEqual(projects.map(project=>project.title),['Gamma','alpha','Beta']);
});
