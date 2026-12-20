# FreelanceFlow — Freelancer Project Management System

A small, single-user MERN application for freelancers to centralize clients, projects, deadlines and payment records. This does not process or transfer money. Payments are records of money already received.

## Features

- Client CRUD and linked project list.
- Project CRUD, client assignment, budget, dates, status and progress.
- Project details with payment history and outstanding balance.
- Payment CRUD, partial payments and automatically calculated balances/status.
- Dashboard with counts, project status, upcoming and overdue deadlines, total received and outstanding.
- Search/filter clients, projects and payments; responsive interface.
- Backend validation and understandable errors, including preventing overpayment, invalid dates and deletion of linked records.

## Windows + VS Code setup

1. Install Node.js 22.12+ (supported LTS recommended), VS Code, MongoDB Community Server and optionally MongoDB Compass. Install the required Code0 extension from https://marketplace.visualstudio.com/items?itemName=frigga.code0.
2. Extract the ZIP and open the **FreelanceFlow** folder (containing package.json) in VS Code.
3. In PowerShell:

```powershell
node -v
npm ci
Copy-Item backend/.env.example backend/.env
Get-Service *MongoDB*
```

If MongoDB is installed as a service, start it from Services (services.msc) if not already running. Connect Compass to mongodb://127.0.0.1:27017. If using Atlas instead, update MONGODB_URI with your own connection string and authorized IP/database user. Never commit credentials.

Your backend/.env should be:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/freelanceflow
CLIENT_ORIGIN=http://localhost:5173
```

4. Stop CareerTrack or any other application using ports 5000/5173. Then run from the project root:

```powershell
npm run dev
```

Open http://localhost:5173. API health: http://localhost:5000/api/health. For separate terminals, run npm run dev -w backend and npm run dev -w frontend. On PowerShell execution policy issues, switch the VS Code terminal profile to Command Prompt; use copy backend\.env.example backend\.env in that shell.

## Try the application

1. Go to Clients, add a sample client.
2. Go to Projects, create a project for that client with budget ₹25,000, start date and deadline. Select In Progress and 50% progress.
3. Open the project detail page, record ₹10,000 received by UPI. Balance is ₹15,000, status Partially paid.
4. Try recording another ₹16,000: backend rejects it. Record ₹15,000 instead; project is Fully paid.
5. Attempt to delete the client or project while related records exist: blocked. To delete a test project, delete its payments first, then the project, then client.
6. Refresh: records persist in MongoDB. Dashboard totals reflect all projects.

## Architecture

Browser → React pages/components → Fetch API → Vite proxy → Express routes → controllers → Mongoose models → MongoDB

Frontend uses React Router for separate pages, useState/useEffect for data and UI state, shared form dialog, and CSS media queries. The backend uses Express 5 async request handling, validation utilities, controllers and a shared CRUD router.

### Data model

- **Client**: name, email, company, phone, notes.
- **Project**: clientId (ObjectId referencing Client), title, description, budgetPaise, startDate, deadline, status, progress.
- **Payment**: projectId (ObjectId referencing Project), amountPaise, paymentDate, method, notes.

Relationships: Client 1 → many Projects; Project 1 → many Payments. All records have timestamps. Mongoose populate includes associated client/project names in list responses. Payment and budget values are integer paise, so ₹100.50 = 10050, preventing floating-point rounding errors. API accepts budgetPaise and amountPaise; forms convert from rupees.

The app calculates received, remaining, and payment status from payment records rather than storing redundant totals. An overdue project is one with a deadline before today's date and a status other than Completed. A Completed project has 100% progress. The frontend automatically sets completion progress to 100%.

## REST endpoints

Base URL http://localhost:5000/api

| Method | Paths | Result |
|---|---|---|
| GET | /health | 200 DB connected, 503 disconnected |
| GET | /clients, /projects, /payments | List |
| GET | /clients/:id, /projects/:id, /payments/:id | Get single resource |
| POST | /clients, /projects, /payments | Create, 201 |
| PUT | /clients/:id, /projects/:id, /payments/:id | Replace editable fields, 200 |
| DELETE | /clients/:id, /projects/:id, /payments/:id | Delete, 204 |
| GET | /dashboard | Summary |

Errors: 400 invalid input/ID, 404 missing resource, 409 conflict (linked records, overpayment, budget below paid amount), 413 oversized body, 500 unexpected error.

See API_TESTING.md and the included Postman collection for sample bodies.

## Tests

```powershell
npm test
npm run build
```

To run the actual MongoDB integration test, start MongoDB and execute:

```powershell
$env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017"
npm run test:integration -w backend
Remove-Item Env:TEST_MONGODB_URI
```

The test creates and deletes a uniquely named temporary database, not your normal freelanceflow database. Use a dedicated test database server/user with permission to create and drop temporary databases. Without the variable it skips. See TESTING.md for verified results and manual checks.

## Assessment and Code0

Read LEARNING_GUIDE.md for step-by-step explanations. Use Code0 in your own VS Code during development and document 3–5 actual activities in CODE0_USAGE.md. The provided log is a template, not a claim of completed activities. Do not claim you wrote or tested something you did not.

## Limitations

- Local single-user application without authentication, authorization or user isolation. Do not expose it to the public as-is.
- No actual payment gateway, tax invoices, or financial advice. INR only; recorded amounts and balances, not bank processing.
- No paging, notifications or email delivery. Search and filters are client-side; appropriate for small personal datasets.
- Writes are serialized in one Node process to protect balance/relationship checks. Multi-instance or external database writers would need database-level transactions and a stronger concurrency design.
- Date-only deadlines are compared in the backend's local timezone. Client and server should use the same calendar timezone for local development.
- Backend binds to localhost; deployment needs separate production hosting and security configuration.

## GitHub submission

After implementing your own changes, testing and documenting genuine Code0 use, initialize Git in the root folder, review git status, ensure .env and node_modules are ignored, and commit. Create an empty repository, then set its remote URL and push.

```powershell
git init
git add .
git status
git commit -m "Build FreelanceFlow MERN application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/freelanceflow.git
git push -u origin main
```
