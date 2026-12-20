import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
dotenv.config({path:fileURLToPath(new URL('.env',import.meta.url))});
async function start() {
  await connectDB(process.env.MONGODB_URI);
  const port = Number(process.env.PORT || 5000);
  const server = createApp().listen(port,'127.0.0.1',()=>console.log('FreelanceFlow API: http://localhost:'+port));
  server.on('error',async error=>{console.error(error.message);await mongoose.disconnect();process.exit(1);});
  for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(async()=>{await mongoose.disconnect();process.exit(0);}));
}
start().catch(error=>{console.error('Startup failed:',error.message);process.exit(1);});
