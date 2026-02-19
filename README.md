# Employee Management REST API

> Node.js REST API — **zero external dependencies** — layered architecture (Controller / Service / Repository)

---

## 🚀 Quick Start

```bash
node server.js
# Server starts on http://localhost:3000
# Swagger docs at http://localhost:3000/api-docs
```

**Requirements:** Node.js 18+

---

## 📁 Project Structure

```
employee-api/
├── server.js                          # Entry point — HTTP server bootstrap
└── src/
    ├── router.js                      # URL routing + global error handling + Swagger
    ├── controllers/
    │   └── employeeController.js      # HTTP layer (parse req, send res)
    ├── services/
    │   └── employeeService.js         # Business logic, orchestration
    ├── repositories/
    │   └── employeeRepository.js      # Data access (in-memory store)
    ├── validators/
    │   └── employeeValidator.js       # Input validation rules
    └── middleware/
        └── errors.js                  # Custom error classes
```

---

## 🔗 API Endpoints

### `GET /employees`
List all employees with **pagination**, **sorting**, and **filtering**.

| Query Param  | Type    | Default      | Description                                           |
|-------------|---------|--------------|-------------------------------------------------------|
| `page`      | integer | `1`          | Page number                                           |
| `limit`     | integer | `10`         | Items per page (max 100)                              |
| `sortBy`    | string  | `createdAt`  | `name` \| `email` \| `department` \| `salary` \| `createdAt` |
| `order`     | string  | `asc`        | `asc` \| `desc`                                       |
| `department`| string  | —            | Filter by department (partial match)                  |
| `search`    | string  | —            | Search by name or email                               |

**Example:**
```
GET /employees?page=1&limit=5&sortBy=salary&order=desc&department=Engineering
```

**Response:**
```json
{
  "success": true,
  "data": [ { "id": "1", "name": "Johnson", ... } ],
  "pagination": {
    "total": 10,
    "page": 1,
    "limit": 5,
    "totalPages": 2,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

### `POST /employees`
Create a new employee.

**Body (required fields):**
```json
{
  "name": "Jane",
  "email": "jane@example.com",
  "department": "Engineering",
  "salary": 85000
}
```

**Responses:** `201 Created` | `400 Validation Error` | `409 Email Conflict`

---

### `GET /employees/:id`
Get a single employee by ID.

**Responses:** `200 OK` | `404 Not Found`

---

### `PUT /employees/:id`
Partial update — send only the fields you want to change.

```json
{ "salary": 95000 }
```

**Responses:** `200 OK` | `400 Validation Error` | `404 Not Found` | `409 Email Conflict`

---

### `DELETE /employees/:id`
Delete an employee.

**Responses:** `200 OK` | `404 Not Found`

---

## ✅ Validation Rules

| Field        | Create   | Update   | Rules                                    |
|-------------|----------|----------|------------------------------------------|
| `name`      | Required | Optional | Min 2 characters                         |
| `email`     | Required | Optional | Valid email format, must be unique        |
| `department`| Required | Optional | Min 2 characters                         |
| `salary`    | Required | Optional | Non-negative number                      |

**Validation error response:**
```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "message": "Validation failed",
  "details": [
    { "field": "email", "message": "Email must be a valid email address" },
    { "field": "salary", "message": "Salary must be a non-negative number" }
  ]
}
```

---

## 🏗️ Architecture — Layered Design

```
HTTP Request
    │
    ▼
┌─────────────┐
│   Router    │  URL pattern matching, CORS, global error catch
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Controller  │  Parse req body/params → call service → send HTTP response
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Service   │  Business logic: validation, uniqueness checks, data shaping
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Repository  │  Data access only — CRUD on in-memory store
└─────────────┘
```

**Error hierarchy:**
```
AppError (base)
├── NotFoundError  → 404
├── ConflictError  → 409
└── ValidationError → 400 (with field-level details)
```

---

## 📖 Swagger Docs

Available at **`http://localhost:3000/api-docs`** — interactive UI with full OpenAPI 3.0 spec.

JSON spec: `http://localhost:3000/api-docs/spec.json`

---

## 🧪 cURL Examples

```bash
# List employees (paginated, sorted by salary desc)
curl "http://localhost:3000/employees?sortBy=salary&order=desc&limit=5"

# Create employee
curl -X POST http://localhost:3000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","department":"Engineering","salary":85000}'

# Get by ID
curl http://localhost:3000/employees/1

# Update salary
curl -X PUT http://localhost:3000/employees/1 \
  -H "Content-Type: application/json" \
  -d '{"salary":95000}'

# Delete
curl -X DELETE http://localhost:3000/employees/1

# Search + filter
curl "http://localhost:3000/employees?search=alice&department=Eng"
```

---

## ✨ Features Checklist

- [x] `POST /employees` — create
- [x] `GET /employees` — list all
- [x] `GET /employees/:id` — get one
- [x] `PUT /employees/:id` — update
- [x] `DELETE /employees/:id` — delete
- [x] Layered architecture (Controller → Service → Repository)
- [x] Exception handling with custom error classes
- [x] Input validation with field-level error messages
- [x] In-memory data store (seeded with 3 employees)
- [x] **Pagination** (page, limit, totalPages, hasNext, hasPrev)
- [x] **Sorting** (any field, asc/desc)
- [x] **Filtering** (by department, full-text search)
- [x] **Swagger / OpenAPI 3.0** documentation (`/api-docs`)
- [x] Zero external dependencies (pure Node.js built-ins)
- [x] CORS headers included
