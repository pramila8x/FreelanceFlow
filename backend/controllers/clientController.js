import Client from '../models/Client.js';
import Project from '../models/Project.js';
import { clientData, HttpError } from '../utils/validation.js';
import { requireRecord, checkId } from '../utils/database.js';
export async function list(req,res) { res.json(await Client.find().sort({name:1})); }
export async function get(req,res) { res.json(await requireRecord(Client, req.params.id)); }
export async function create(req,res) { res.status(201).json(await Client.create(clientData(req.body))); }
export async function update(req,res) {
  const client = await requireRecord(Client, req.params.id);
  client.set(clientData(req.body));
  res.json(await client.save());
}
export async function remove(req,res) {
  checkId(req.params.id);
  const client = await requireRecord(Client, req.params.id);
  if (await Project.exists({clientId:client._id})) throw new HttpError(409, 'Delete or reassign this client’s projects first.');
  await client.deleteOne();
  res.status(204).end();
}
