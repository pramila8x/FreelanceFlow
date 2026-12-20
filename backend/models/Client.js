import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: {type:String, required:true, trim:true, maxlength:100},
  email: {type:String, required:true, trim:true, lowercase:true, maxlength:150, match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},
  company: {type:String, default:'', maxlength:100},
  phone: {type:String, default:'', maxlength:40},
  notes: {type:String, default:'', maxlength:1000}
}, {timestamps:true, versionKey:false});
export default mongoose.model('Client', schema);
