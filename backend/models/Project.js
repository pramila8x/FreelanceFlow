import mongoose from 'mongoose';
import { STATUSES, isDate } from '../utils/validation.js';
const schema = new mongoose.Schema({
  clientId: {type:mongoose.Schema.Types.ObjectId, ref:'Client', required:true, index:true},
  title: {type:String, required:true, trim:true, maxlength:120},
  description: {type:String, default:'', maxlength:2000},
  budgetPaise: {type:Number, required:true, min:1, max:1000000000, validate:Number.isSafeInteger},
  startDate: {type:String, required:true, validate:isDate},
  deadline: {type:String, required:true, validate:isDate, index:true},
  status: {type:String, enum:STATUSES, default:'Pending'},
  progress: {type:Number, min:0, max:100, default:0, validate:Number.isInteger}
}, {timestamps:true, versionKey:false});
export default mongoose.model('Project', schema);
