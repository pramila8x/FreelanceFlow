import mongoose from 'mongoose';
import { METHODS, isDate } from '../utils/validation.js';
const schema = new mongoose.Schema({
  projectId: {type:mongoose.Schema.Types.ObjectId, ref:'Project', required:true, index:true},
  amountPaise: {type:Number, required:true, min:1, max:1000000000, validate:Number.isSafeInteger},
  paymentDate: {type:String, required:true, validate:isDate},
  method: {type:String, enum:METHODS, required:true},
  notes: {type:String, default:'', maxlength:1000}
}, {timestamps:true, versionKey:false});
export default mongoose.model('Payment', schema);
