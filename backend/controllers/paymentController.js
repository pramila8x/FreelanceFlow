import Payment from '../models/Payment.js';
import Project from '../models/Project.js';
import { paymentData, assertPaymentFits } from '../utils/validation.js';
import { requireRecord, totalReceived } from '../utils/database.js';
export async function list(req,res) {
  res.json(await Payment.find().populate('projectId','title clientId').sort({paymentDate:-1,createdAt:-1}));
}
export async function get(req,res) { res.json(await requireRecord(Payment,req.params.id)); }
export async function create(req,res) {
  const data = paymentData(req.body);
  const project = await requireRecord(Project,data.projectId);
  assertPaymentFits(project.budgetPaise, await totalReceived(project._id),data.amountPaise);
  res.status(201).json(await Payment.create(data));
}
export async function update(req,res) {
  const payment = await requireRecord(Payment,req.params.id);
  const data = paymentData(req.body);
  const project = await requireRecord(Project,data.projectId);
  assertPaymentFits(project.budgetPaise,await totalReceived(project._id,payment._id),data.amountPaise);
  payment.set(data);
  res.json(await payment.save());
}
export async function remove(req,res) {
  const payment = await requireRecord(Payment,req.params.id);
  await payment.deleteOne();
  res.status(204).end();
}
