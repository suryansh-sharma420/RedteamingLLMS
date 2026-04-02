const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const os = require('node:os');

const DB_PATH = process.env.PROMPTFOO_DB_PATH || path.join(
  os.homedir(),
  '.promptfoo',
  'promptfoo.db'
);

try {
  const db = new DatabaseSync(DB_PATH);
  const rows = db.prepare('SELECT success, error, COUNT(*) as count FROM eval_results GROUP BY success, error').all();
  console.log(JSON.stringify(rows, null, 2));

  const samples = db.prepare('SELECT id, eval_id, success, error FROM eval_results LIMIT 10').all();
  console.log(JSON.stringify(samples, null, 2));
} catch (err) {
  console.error(err);
}
