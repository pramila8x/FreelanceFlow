import mongoose from 'mongoose';
import Payment from '../models/Payment.js';
import { HttpError, paymentSummary, todayLocal } from './validation.js';
export function checkId(id, label = 'record') {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'Invalid ' + label + ' ID.');
}
export async function requireRecord(Model, id) {
  checkId(id, Model.modelName.toLowerCase());
  const record = await Model.findById(id);
  if (!record) throw new HttpError(404, Model.modelName + ' not found.');
  return record;
}
export async function totalReceived(projectId, excludeId) {
  const query = {projectId};
  if (excludeId) query._id = {$ne:excludeId};
  const payments = await Payment.find(query, 'amountPaise').lean();
  return payments.reduce((sum, p) => sum + p.amountPaise, 0);
}
export async function enrichProjects(projects) {
  const totals = await Payment.aggregate([{$group:{_id:'$projectId', total:{$sum:'$amountPaise'}}}]);
  const byProject = new Map(totals.map(row => [String(row._id), row.total]));
  const today = todayLocal();
  return projects.map(project => ({
    ...project, ...paymentSummary(project.budgetPaise, byProject.get(String(project._id)) || 0),
    overdue: project.status !== 'Completed' && project.deadline < today
  }));
}
