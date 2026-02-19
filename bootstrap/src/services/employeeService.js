// ============================================================
// Service Layer — business logic lives here
// ============================================================

const repo = require('../repositories/employeeRepository');
const { validateEmployee, validatePaginationQuery } = require('../validators/employeeValidator');
const { NotFoundError, ConflictError } = require('../middleware/errors');

const employeeService = {
  /**
   * Get all employees with optional pagination, sorting, filtering
   */
  getAllEmployees(query = {}) {
    validatePaginationQuery(query);

    let data = repo.findAll();

    // --- Filtering ---
    if (query.department) {
      data = data.filter(e =>
        e.department.toLowerCase().includes(query.department.toLowerCase())
      );
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      data = data.filter(e =>
        e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)
      );
    }

    // --- Sorting ---
    const sortBy = query.sortBy || 'createdAt';
    const order  = (query.order || 'asc').toLowerCase();

    data.sort((a, b) => {
      const valA = typeof a[sortBy] === 'string' ? a[sortBy].toLowerCase() : a[sortBy];
      const valB = typeof b[sortBy] === 'string' ? b[sortBy].toLowerCase() : b[sortBy];
      if (valA < valB) return order === 'asc' ? -1 : 1;
      if (valA > valB) return order === 'asc' ?  1 : -1;
      return 0;
    });

    // --- Pagination ---
    const page  = Math.max(1, parseInt(query.page  || 1));
    const limit = Math.min(100, Math.max(1, parseInt(query.limit || 10)));
    const total = data.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const items = data.slice(start, start + limit);

    return {
      data: items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  },

  getEmployeeById(id) {
    const employee = repo.findById(id);
    if (!employee) throw new NotFoundError('Employee', id);
    return employee;
  },

  createEmployee(body) {
    validateEmployee(body, false);

    // Unique email check
    if (repo.findByEmail(body.email)) {
      throw new ConflictError(`An employee with email '${body.email}' already exists`);
    }

    return repo.create({
      name:       body.name.trim(),
      email:      body.email.trim().toLowerCase(),
      department: body.department.trim(),
      salary:     Number(body.salary),
    });
  },

  updateEmployee(id, body) {
    // Check exists
    const existing = repo.findById(id);
    if (!existing) throw new NotFoundError('Employee', id);

    validateEmployee(body, true);

    // If email is changing, check uniqueness
    if (body.email && body.email.toLowerCase() !== existing.email) {
      const conflict = repo.findByEmail(body.email.toLowerCase());
      if (conflict) throw new ConflictError(`An employee with email '${body.email}' already exists`);
    }

    const updates = {};
    if (body.name       !== undefined) updates.name       = body.name.trim();
    if (body.email      !== undefined) updates.email      = body.email.trim().toLowerCase();
    if (body.department !== undefined) updates.department = body.department.trim();
    if (body.salary     !== undefined) updates.salary     = Number(body.salary);

    return repo.update(id, updates);
  },

  deleteEmployee(id) {
    const deleted = repo.delete(id);
    if (!deleted) throw new NotFoundError('Employee', id);
  },
};

module.exports = employeeService;
