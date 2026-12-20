export const STATUSES = ['Pending', 'In Progress', 'Completed', 'On Hold'];
export const METHODS = ['Bank transfer', 'UPI', 'Cash', 'Card', 'Other'];
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function requireObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'Expected a JSON object.');
}
export function text(body, key, max, required = false, label = key) {
  const raw = body[key] ?? '';
  if (typeof raw !== 'string' || raw.trim().length > max) throw new HttpError(400, label + ' must be text with no more than ' + max + ' characters.');
  if (required && !raw.trim()) throw new HttpError(400, label + ' is required.');
  return raw.trim();
}
export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function validDate(body, key, label = key) {
  if (!isDate(body[key])) throw new HttpError(400, label + ' must be a valid YYYY-MM-DD date.');
  return body[key];
}
// Integer paise avoid floating-point rounding errors in payment totals.
export function money(value, label = 'Amount') {
  if (!Number.isSafeInteger(value) || value <= 0 || value > 1000000000) throw new HttpError(400, label + ' must be a positive whole number of paise no greater than ₹1 crore.');
  return value;
}
export function clientData(body) {
  requireObject(body);
  const name = text(body, 'name', 100, true);
  const email = text(body, 'email', 150, true).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.');
  return { name, email, company: text(body, 'company', 100), phone: text(body, 'phone', 40), notes: text(body, 'notes', 1000) };
}
export function projectData(body) {
  requireObject(body);
  const title = text(body, 'title', 120, true);
  const clientId = text(body, 'clientId', 24, true);
  const budgetPaise = money(body.budgetPaise, 'Budget');
  const startDate = validDate(body, 'startDate');
  const deadline = validDate(body, 'deadline');
  if (deadline < startDate) throw new HttpError(400, 'Deadline cannot be before the start date.');
  const status = body.status ?? 'Pending';
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid project status.');
  const progress = body.progress ?? 0;
  if (!Number.isInteger(progress) || progress < 0 || progress > 100) throw new HttpError(400, 'Progress must be an integer between 0 and 100.');
  if ((status === 'Completed') !== (progress === 100)) throw new HttpError(400, 'Completed projects must be 100% complete, and only completed projects can be 100%.');
  return {title, clientId, budgetPaise, startDate, deadline, status, progress, description: text(body, 'description', 2000)};
}
export function paymentData(body) {
  requireObject(body);
  const projectId = text(body, 'projectId', 24, true, 'Project');
  const method = body.method ?? 'Bank transfer';
  if (!METHODS.includes(method)) throw new HttpError(400, 'Choose a valid payment method.');
  return {projectId, amountPaise: money(body.amountPaise, 'Payment amount'), paymentDate: validDate(body, 'paymentDate', 'Payment date'), method, notes: text(body, 'notes', 1000)};
}
export function paymentSummary(budgetPaise, receivedPaise) {
  return {receivedPaise, remainingPaise: budgetPaise - receivedPaise,
    paymentStatus: receivedPaise === 0 ? 'Unpaid' : receivedPaise === budgetPaise ? 'Fully paid' : 'Partially paid'};
}
export function assertPaymentFits(budget, existing, amount) {
  if (existing + amount > budget) throw new HttpError(409, "This payment is greater than the project's remaining balance. Reduce the amount or choose another project.");
}
export function todayLocal() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
