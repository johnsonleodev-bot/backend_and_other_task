// ============================================================
// Repository Layer — in-memory data store (simulates a DB)
// ============================================================

let employees = [
  { id: '1', name: 'Johnson', email: 'johnson@example.com', department: 'Engineering', salary: 95000, createdAt: new Date('2024-01-10').toISOString() },
  { id: '2', name: 'Bob',    email: 'bob@example.com',   department: 'Marketing',   salary: 72000, createdAt: new Date('2024-02-15').toISOString() },
  { id: '3', name: 'ram',  email: 'ram@example.com', department: 'Engineering', salary: 105000, createdAt: new Date('2024-03-20').toISOString() },
];
let nextId = 4;

const employeeRepository = {
  findAll() {
    return [...employees];
  },

  findById(id) {
    return employees.find(e => e.id === String(id)) || null;
  },

  findByEmail(email) {
    return employees.find(e => e.email === email) || null;
  },

  create(data) {
    const employee = {
      id: String(nextId++),
      ...data,
      createdAt: new Date().toISOString(),
    };
    employees.push(employee);
    return employee;
  },

  update(id, data) {
    const index = employees.findIndex(e => e.id === String(id));
    if (index === -1) return null;
    employees[index] = { ...employees[index], ...data, updatedAt: new Date().toISOString() };
    return employees[index];
  },

  delete(id) {
    const index = employees.findIndex(e => e.id === String(id));
    if (index === -1) return false;
    employees.splice(index, 1);
    return true;
  },
};

module.exports = employeeRepository;
