const config = require('./config');
const { initDb } = require('./db');

async function main() {
  await initDb();
  const app = require('./app');
  app.listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
