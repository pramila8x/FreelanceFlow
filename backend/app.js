import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import * as clients from './controllers/clientController.js';
import * as projects from './controllers/projectController.js';
import * as payments from './controllers/paymentController.js';
import { dashboard } from './controllers/dashboardController.js';
import { resourceRoutes } from './routes/resourceRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({origin:process.env.CLIENT_ORIGIN || 'http://localhost:5173'}));
  app.use(express.json({limit:'32kb'}));
  app.get('/api/health',(req,res)=>{
    const connected = mongoose.connection.readyState===1;
    res.status(connected?200:503).json({database:connected?'connected':'disconnected'});
  });
  app.use('/api/clients',resourceRoutes(clients));
  app.use('/api/projects',resourceRoutes(projects));
  app.use('/api/payments',resourceRoutes(payments));
  app.get('/api/dashboard',dashboard);
  app.use((req,res)=>res.status(404).json({message:'Route not found.'}));
  app.use(errorHandler);
  return app;
}
