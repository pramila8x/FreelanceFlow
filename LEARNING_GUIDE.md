# Build and understand FreelanceFlow — learning path

Start with one resource at a time. Type and experiment with the code rather than only memorizing it.

| Step | Files | Concepts and why |
|---|---|---|
| 1. Node setup | package.json, backend/server.js | npm manages dependencies and scripts; ES modules import/export; Express listens for HTTP requests |
| 2. Environment & DB | backend/.env.example, config/db.js | dotenv reads configuration; async/await waits for Mongoose connection before starting API |
| 3. Client model | models/Client.js | Mongoose schema defines fields and validators; collection stores JSON-like documents |
| 4. Client CRUD | controllers/clientController.js, routes/resourceRoutes.js | Route chooses handler; controller reads req.body/req.params, saves documents, responds in JSON |
| 5. Project model | models/Project.js, controllers/projectController.js | ObjectId references client; populate retrieves related name; enforce dates, status and budget |
| 6. Payment model | models/Payment.js, controllers/paymentController.js | One-to-many relationships, integer paise, sum and balance; reject excess payment |
| 7. Supporting logic | utils/validation.js, utils/database.js | Input allow-list, type checks, date comparison, aggregation for totals, validate IDs, shared helpers |
| 8. Error handling | middleware/errorHandler.js, middleware/serializeWrites.js | Central error response, Express 5 forwards rejected promises; serialize writes in single server process |
| 9. App wiring | backend/app.js | express.json parses bodies; CORS config; register routes; health endpoint; separate server startup from app for tests |
| 10. React startup | frontend/index.html, src/main.jsx, vite.config.js | Vite, JSX, createRoot and BrowserRouter; proxy /api to server |
| 11. Fetch service | services/api.js | fetch sends method + JSON body; parse responses and check response.ok; handle 204 |
| 12. App state | src/App.jsx | useState for data, dialog and errors; useEffect fetches data; Promise.all loads resources; cleanup aborts stale requests |
| 13. UI components | components/Common.jsx, components/Layout.jsx | Props, reusable form and navigation; controlled inputs; .map rendering; useRef for dialog |
| 14. Pages | pages/Clients.jsx, Projects.jsx, ProjectDetails.jsx, Payments.jsx | Render lists, dynamic route params, local search/filter, connect actions to parent |
| 15. Dashboard | controllers/dashboardController.js, pages/Dashboard.jsx | Derive totals from database, filter overdue/upcoming projects, render chart with CSS |
| 16. Styling | styles.css | CSS grid, flexbox, breakpoints, responsive mobile rows |
| 17. Testing | backend/tests, frontend/src/tests | Node test runner, unit assertions, actual MongoDB integration and API checks |

## Request lifecycle: record a payment

1. User enters project, ₹10,000, date and method in FormDialog.
2. Controlled form state stores inputs as strings.
3. App's prepare function converts rupees to integer paise (1000000) using toPaise.
4. api.save('payments', null, data) sends POST /api/payments as JSON.
5. Express parses JSON, routes to paymentController.create.
6. paymentData validates field types and date. requireRecord checks referenced Project exists.
7. totalReceived sums previous payments. assertPaymentFits rejects overpayment with HTTP 409.
8. Payment.create writes document into MongoDB. Controller sends status 201.
9. React closes form, increments revision, and useEffect reloads lists and dashboard.
10. Project's received and remaining amounts are calculated from payments; no duplicated totals in documents.

## Practice exercises

- Add a client with invalid email; observe 400 and read the client validator.
- Trace POST /api/projects to the controller and schema. Add a sample client and project in Compass.
- Explain why deleting a client with associated projects would create orphan references.
- Add another valid payment method yourself; update backend and frontend enum arrays, test both.
- Write a new test for a date edge case, run npm test.
- Change a dashboard card or filter; verify underlying data stays intact.

## Similarities to Spring Boot

Express controller = @RestController logic; route = @GetMapping/@PostMapping etc; Mongoose model = entity plus repository-style methods; .env = application.properties; npm = Maven package management. The technologies differ internally but the layered architecture is similar.

## Interview: explain design decisions

- Why MongoDB? Flexible documents, schema checks through Mongoose, references for client/project relationships.
- Why integer paise? Avoid floating-point rounding while calculating balances.
- Why compute totals? Avoid storing inconsistently updated duplicate amounts.
- Why centralized error handler? Consistent messages and status codes.
- Why separate app and server? Integration tests can start an Express app on a temporary port without the normal startup script.
- Why protect deletions? MongoDB does not automatically enforce relational foreign keys.
- Why local filtering? Small demonstration dataset; large datasets require backend filtering/pagination.
- Why no authentication? Intentionally scoped to a local technical assessment, not a production-ready multi-user system.
