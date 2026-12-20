import Client from '../models/Client.js';
import Project from '../models/Project.js';
import { enrichProjects } from '../utils/database.js';
import { STATUSES, todayLocal } from '../utils/validation.js';
export async function dashboard(req,res) {
  const [clientCount,raw] = await Promise.all([Client.countDocuments(),Project.find().populate('clientId','name').sort({deadline:1}).lean()]);
  const projects = await enrichProjects(raw);
  const statuses = Object.fromEntries(STATUSES.map(status => [status,0]));
  let receivedPaise=0, remainingPaise=0, overdue=0;
  for(const project of projects) {
    statuses[project.status]++;
    receivedPaise += project.receivedPaise;
    remainingPaise += project.remainingPaise;
    if(project.overdue) overdue++;
  }
  res.json({clientCount,totalProjects:projects.length,active:statuses['In Progress'],completed:statuses.Completed,overdue,receivedPaise,remainingPaise,statuses,
    deadlines:projects.filter(p=>p.status!=='Completed' && p.deadline>=todayLocal()).slice(0,5),
    overdueProjects:projects.filter(p=>p.overdue).slice(0,5)});
}
