// ============================================================
// Router — maps URL patterns to controller actions
// ============================================================

const controller = require('./controllers/employeeController');
const { AppError, ValidationError } = require('./middleware/errors');

// Pattern: /employees/:id
const ID_ROUTE = /^\/employees\/([^/]+)\/?$/;
const BASE_ROUTE = /^\/employees\/?$/;
const DOCS_ROUTE = /^\/api-docs(\/.*)?$/;

function router(req, res) {
  const { method, url } = req;

  // Strip query string for routing
  const path = url.split('?')[0];

  try {
    // --- Swagger docs ---
    if (DOCS_ROUTE.test(path)) {
      return serveDocs(req, res, path);
    }

    // --- /employees ---
    if (BASE_ROUTE.test(path)) {
      if (method === 'GET')  return controller.getAll(req, res);
      if (method === 'POST') return controller.create(req, res);
      return notFound(res, method, path);
    }

    // --- /employees/:id ---
    const idMatch = path.match(ID_ROUTE);
    if (idMatch) {
      const id = idMatch[1];
      if (method === 'GET')    return controller.getById(req, res, id);
      if (method === 'PUT')    return controller.update(req, res, id);
      if (method === 'DELETE') return controller.delete(req, res, id);
      return notFound(res, method, path);
    }

    // --- 404 ---
    notFound(res, method, path);

  } catch (err) {
    errorHandler(err, res);
  }
}

function notFound(res, method, path) {
  sendJson(res, 404, {
    success: false,
    error: 'NOT_FOUND',
    message: `Route ${method} ${path} does not exist`,
  });
}

function errorHandler(err, res) {
  if (err instanceof ValidationError) {
    return sendJson(res, 400, {
      success: false,
      error: 'VALIDATION_ERROR',
      message: err.message,
      details: err.errors,
    });
  }
  if (err instanceof AppError) {
    return sendJson(res, err.statusCode, {
      success: false,
      error: err.name.replace('Error', '').toUpperCase(),
      message: err.message,
    });
  }
  // Unexpected errors
  console.error('[Unhandled Error]', err);
  sendJson(res, 500, {
    success: false,
    error: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected error occurred',
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload, null, 2));
}

// ── Swagger / OpenAPI docs (served as static HTML + inline spec) ──────────
function serveDocs(req, res, path) {
  if (path === '/api-docs' || path === '/api-docs/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(swaggerHtml());
    return;
  }
  if (path === '/api-docs/spec.json') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(openApiSpec(), null, 2));
    return;
  }
  sendJson(res, 404, { success: false, message: 'Doc asset not found' });
}

function openApiSpec() {
  return {
    openapi: '3.0.0',
    info: {
      title: 'Employee Management API',
      version: '1.0.0',
      description: 'REST API for managing employees — built with Node.js (zero dependencies)',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Local dev server' }],
    tags: [{ name: 'Employees', description: 'Employee CRUD operations' }],
    paths: {
      '/employees': {
        get: {
          tags: ['Employees'],
          summary: 'List all employees',
          description: 'Returns a paginated, sortable, filterable list of employees',
          parameters: [
            { name: 'page',       in: 'query', schema: { type: 'integer', default: 1 },    description: 'Page number' },
            { name: 'limit',      in: 'query', schema: { type: 'integer', default: 10 },   description: 'Items per page (max 100)' },
            { name: 'sortBy',     in: 'query', schema: { type: 'string',  enum: ['name','email','department','salary','createdAt'] }, description: 'Field to sort by' },
            { name: 'order',      in: 'query', schema: { type: 'string',  enum: ['asc','desc'], default: 'asc' }, description: 'Sort direction' },
            { name: 'department', in: 'query', schema: { type: 'string' }, description: 'Filter by department (partial match)' },
            { name: 'search',     in: 'query', schema: { type: 'string' }, description: 'Search by name or email' },
          ],
          responses: {
            200: { description: 'Paginated employee list', content: { 'application/json': { schema: { $ref: '#/components/schemas/EmployeeListResponse' } } } },
          },
        },
        post: {
          tags: ['Employees'],
          summary: 'Create a new employee',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/EmployeeInput' } } },
          },
          responses: {
            201: { description: 'Employee created' },
            400: { description: 'Validation error' },
            409: { description: 'Email already exists' },
          },
        },
      },
      '/employees/{id}': {
        get: {
          tags: ['Employees'], summary: 'Get employee by ID',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Employee found' }, 404: { description: 'Employee not found' } },
        },
        put: {
          tags: ['Employees'], summary: 'Update employee',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/EmployeeUpdate' } } } },
          responses: { 200: { description: 'Updated' }, 400: { description: 'Validation error' }, 404: { description: 'Not found' } },
        },
        delete: {
          tags: ['Employees'], summary: 'Delete employee',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { 200: { description: 'Deleted' }, 404: { description: 'Not found' } },
        },
      },
    },
    components: {
      schemas: {
        EmployeeInput: {
          type: 'object', required: ['name', 'email', 'department', 'salary'],
          properties: {
            name:       { type: 'string', example: 'Jane Doe', minLength: 2 },
            email:      { type: 'string', format: 'email', example: 'jane@example.com' },
            department: { type: 'string', example: 'Engineering', minLength: 2 },
            salary:     { type: 'number', minimum: 0, example: 85000 },
          },
        },
        EmployeeUpdate: {
          type: 'object',
          properties: {
            name:       { type: 'string', minLength: 2 },
            email:      { type: 'string', format: 'email' },
            department: { type: 'string', minLength: 2 },
            salary:     { type: 'number', minimum: 0 },
          },
        },
        Employee: {
          type: 'object',
          properties: {
            id:         { type: 'string' },
            name:       { type: 'string' },
            email:      { type: 'string' },
            department: { type: 'string' },
            salary:     { type: 'number' },
            createdAt:  { type: 'string', format: 'date-time' },
            updatedAt:  { type: 'string', format: 'date-time' },
          },
        },
        EmployeeListResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: { type: 'array', items: { $ref: '#/components/schemas/Employee' } },
            pagination: {
              type: 'object',
              properties: {
                total:      { type: 'integer' },
                page:       { type: 'integer' },
                limit:      { type: 'integer' },
                totalPages: { type: 'integer' },
                hasNext:    { type: 'boolean' },
                hasPrev:    { type: 'boolean' },
              },
            },
          },
        },
      },
    },
  };
}

function swaggerHtml() {
  return `<!DOCTYPE html>
<html>
<head>
  <title>Employee API – Swagger UI</title>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    SwaggerUIBundle({
      url: '/api-docs/spec.json',
      dom_id: '#swagger-ui',
      presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
      layout: 'BaseLayout',
      deepLinking: true,
    });
  </script>
</body>
</html>`;
}

module.exports = router;
