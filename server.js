// ============================================================
// Entry Point — HTTP server bootstrap
// ============================================================

const http = require('http');
const router = require('./bootstrap/src/router');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  // CORS headers (for browser clients / Swagger UI)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  router(req, res);
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ┌─────────────────────────────────────────────┐');
  console.log(`  │  🚀 Employee API running on port ${PORT}        │`);
  console.log('  │                                             │');
  console.log(`  │  API Base:   http://localhost:${PORT}/employees │`);
  console.log(`  │  API Docs:   http://localhost:${PORT}/api-docs  │`);
  console.log('  └─────────────────────────────────────────────┘');
  console.log('');
});

module.exports = server;
