// ============================================================
// Validation Middleware — no external libraries needed
// ============================================================

const { ValidationError } = require('../middleware/errors');

function validateEmployee(body, isUpdate = false) {
  const errors = [];

  if (!isUpdate) {
    // Required on create
    if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
      errors.push({ field: 'name', message: 'Name is required and must be at least 2 characters' });
    }
    if (!body.email || typeof body.email !== 'string') {
      errors.push({ field: 'email', message: 'Email is required' });
    }
    if (!body.department || typeof body.department !== 'string' || body.department.trim().length < 2) {
      errors.push({ field: 'department', message: 'Department is required and must be at least 2 characters' });
    }
    if (body.salary === undefined || body.salary === null) {
      errors.push({ field: 'salary', message: 'Salary is required' });
    }
  }

  // Format checks (when provided)
  if (body.email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      errors.push({ field: 'email', message: 'Email must be a valid email address' });
    }
  }

  if (body.salary !== undefined) {
    const salary = Number(body.salary);
    if (isNaN(salary) || salary < 0) {
      errors.push({ field: 'salary', message: 'Salary must be a non-negative number' });
    }
  }

  if (body.name !== undefined && body.name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
  }

  if (errors.length > 0) throw new ValidationError(errors);
}

function validatePaginationQuery(query) {
  const errors = [];
  const { page, limit, sortBy, order } = query;

  if (page !== undefined && (isNaN(Number(page)) || Number(page) < 1)) {
    errors.push({ field: 'page', message: 'Page must be a positive integer' });
  }
  if (limit !== undefined && (isNaN(Number(limit)) || Number(limit) < 1 || Number(limit) > 100)) {
    errors.push({ field: 'limit', message: 'Limit must be between 1 and 100' });
  }

  const allowedSortFields = ['name', 'email', 'department', 'salary', 'createdAt'];
  if (sortBy !== undefined && !allowedSortFields.includes(sortBy)) {
    errors.push({ field: 'sortBy', message: `sortBy must be one of: ${allowedSortFields.join(', ')}` });
  }
  if (order !== undefined && !['asc', 'desc'].includes(order.toLowerCase())) {
    errors.push({ field: 'order', message: "order must be 'asc' or 'desc'" });
  }

  if (errors.length > 0) throw new ValidationError(errors);
}

module.exports = { validateEmployee, validatePaginationQuery };
