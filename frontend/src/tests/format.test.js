import test from 'node:test';
import assert from 'node:assert/strict';
import {toPaise,daysRemaining,matches} from '../utils/format.js';
test('rupees converted precisely to paise',()=>{assert.equal(toPaise('99.99'),9999);assert.equal(toPaise('1.1'),110);assert.equal(toPaise('1'),100);});
test('invalid and overly precise amounts rejected',()=>{for(const v of ['0','-1','1.005','abc'])assert.throws(()=>toPaise(v));});
test('deadline day difference and search matching',()=>{assert.equal(daysRemaining('2026-12-25','2026-12-20'),5);assert.equal(daysRemaining('2026-12-19','2026-12-20'),-1);assert.equal(matches('pUnE','Alice','Pune'),true);});
