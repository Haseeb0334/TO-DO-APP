// server.js — entry point only, starts the HTTP server
const createApp = require('./src/app');

const PORT = process.env.PORT || 3000;
const app  = createApp();

app.listen(PORT, () => {
  console.log(`\n✅  To-Do App running at http://localhost:${PORT}`);
  console.log(`   Health:  http://localhost:${PORT}/health`);
  console.log(`   Metrics: http://localhost:${PORT}/metrics\n`);
});
