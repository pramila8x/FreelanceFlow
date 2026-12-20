import Project from '../models/Project.js';
import Client from '../models/Client.js';
import Payment from '../models/Payment.js';
import { projectData, HttpError } from '../utils/validation.js';
import { requireRecord, enrichProjects, totalReceived, checkId } from '../utils/database.js';
export async function list(req,res) {
  const records = await Project.find().populate('clientId','name company email').sort({deadline:1}).lean();
  res.json(await enrichProjects(records));
}
export async function get(req,res) {
  checkId(req.params.id);
  const project = await Project.findById(req.params.id).populate('clientId','name company email').lean();
  if (!project) throw new HttpError(404,'Project not found.');
  res.json((await enrichProjects([project]))[0]);
}
export async function create(req,res) {
  const data = projectData(req.body);
  await requireRecord(Client, data.clientId);
  res.status(201).json(await Project.create(data));
}
export async function update(req,res) {
  const project = await requireRecord(Project, req.params.id);
  const data = projectData(req.body);
  await requireRecord(Client, data.clientId);
  if (data.budgetPaise < await totalReceived(project._id)) throw new HttpError(409, 'Budget cannot be less than payments already received.');
  project.set(data);
  res.json(await project.save());
}
export async function remove(req,res) {
  const project = await requireRecord(Project,req.params.id);
  if (await Payment.exists({projectId:project._id})) throw new HttpError(409,'Delete the project’s payment records first.');
  await project.deleteOne();
  res.status(204).end();
}
