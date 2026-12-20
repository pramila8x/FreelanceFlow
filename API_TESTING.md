# Postman and API testing

Start MongoDB and the API. Import FreelanceFlow.postman_collection.json into Postman. Run requests in order on a disposable local database. The collection automatically saves the IDs for created records; do not run its delete requests on your own existing records.

Example client body:

```json
{"name":"Example Client","email":"sample@example.com","company":"Example Studio","phone":"1234567890","notes":"Disposable test"}
```

Example project body (replace clientId with created client's _id):

```json
{"title":"Portfolio Website","clientId":"REPLACE_CLIENT_ID","budgetPaise":2500000,"startDate":"2026-12-20","deadline":"2026-12-30","status":"In Progress","progress":50,"description":"Example project"}
```

Example payment body (replace projectId):

```json
{"projectId":"REPLACE_PROJECT_ID","amountPaise":1000000,"paymentDate":"2026-12-20","method":"UPI","notes":"Advance"}
```

| Test | Expected |
|---|---|
| GET /api/health | 200 |
| Create a client/project/payment | 201 and unique ID |
| GET resource list and single record | 200 |
| PUT each resource with valid fields | 200 |
| GET project after partial payment | receivedPaise and remainingPaise calculated |
| Pay more than remaining | 409 |
| Reduce budget below existing payments | 409 |
| Delete client with project or project with payments | 409 |
| Invalid email, invalid date, or progress >100 | 400 |
| Invalid ObjectId | 400 |
| Missing valid ObjectId | 404 |
| Delete payment then project then client | 204 |
| GET /api/dashboard | summary updated |

All payment and budget API amounts are integer paise. The Postman import is provided but must be executed on your machine; see TESTING.md for the actual automated test results.
