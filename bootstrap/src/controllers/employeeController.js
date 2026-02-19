// ============================================================
// Controller Layer — HTTP request/response handling only
// ============================================================

const service = require('../services/employeeService');
const { AppError, ValidationError } = require('../middleware/errors');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload, null, 2));
}

function handleError(err, res) {
  if (err instanceof ValidationError) {
    return sendJson(res, 400, { success: false, error: 'VALIDATION_ERROR', message: err.message, details: err.errors });
  }
  if (err instanceof AppError) {
    return sendJson(res, err.statusCode, { success: false, error: err.name.replace('Error', '').toUpperCase(), message: err.message });
  }
  console.error('[Controller Error]', err);
  sendJson(res, 500, { success: false, error: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred' });
}

const employeeController = {
  // GET /employees
  getAll(req, res) {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const query = Object.fromEntries(url.searchParams.entries());
      const result = service.getAllEmployees(query);
      sendJson(res, 200, { success: true, ...result });
    } catch (err) { handleError(err, res); }
  },

  // GET /employees/:id
  getById(req, res, id) {
    try {
      const employee = service.getEmployeeById(id);
      sendJson(res, 200, { success: true, data: employee });
    } catch (err) { handleError(err, res); }
  },

  // POST /employees
  create(req, res) {
    parseBody(req, res, (body) => {
      try {
        const employee = service.createEmployee(body);
        sendJson(res, 201, { success: true, data: employee, message: 'Employee created successfully' });
      } catch (err) { handleError(err, res); }
    });
  },

  // PUT /employees/:id
  update(req, res, id) {
    parseBody(req, res, (body) => {
      try {
        const employee = service.updateEmployee(id, body);
        sendJson(res, 200, { success: true, data: employee, message: 'Employee updated successfully' });
      } catch (err) { handleError(err, res); }
    });
  },

  // DELETE /employees/:id
  delete(req, res, id) {
    try {
      service.deleteEmployee(id);
      sendJson(res, 200, { success: true, message: `Employee '${id}' deleted successfully` });
    } catch (err) { handleError(err, res); }
  },
};

// Helper: parse JSON request body
function parseBody(req, res, callback) {
  let body = '';
  req.on('data', chunk => (body += chunk));
  req.on('end', () => {
    try {
      callback(body ? JSON.parse(body) : {});
    } catch {
      sendJson(res, 400, { success: false, error: 'BAD_REQUEST', message: 'Invalid JSON body' });
    }
  });
}

module.exports = employeeController;
