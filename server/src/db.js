import fs from "fs";
import path from "path";
import { createRequire } from "module";
import initSqlJs from "sql.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dataDir, "sportedge.sqlite");
const require = createRequire(import.meta.url);

let db;

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function persistDatabase() {
  const buffer = Buffer.from(db.export());
  fs.writeFileSync(dbPath, buffer);
}

function run(sql, params = []) {
  const statement = db.prepare(sql);
  statement.bind(params);
  statement.step();
  statement.free();

  const result = db.exec("SELECT last_insert_rowid() AS id, changes() AS changes");
  persistDatabase();

  return Promise.resolve({
    id: result[0]?.values?.[0]?.[0] || 0,
    changes: result[0]?.values?.[0]?.[1] || 0
  });
}

function get(sql, params = []) {
  const statement = db.prepare(sql);
  statement.bind(params);

  if (!statement.step()) {
    statement.free();
    return Promise.resolve(undefined);
  }

  const row = statement.getAsObject();
  statement.free();
  return Promise.resolve(row);
}

function all(sql, params = []) {
  const statement = db.prepare(sql);
  statement.bind(params);
  const rows = [];

  while (statement.step()) {
    rows.push(statement.getAsObject());
  }

  statement.free();
  return Promise.resolve(rows);
}

async function initDatabase() {
  const SQL = await initSqlJs({
    locateFile: (file) => path.dirname(require.resolve("sql.js/dist/sql-wasm.wasm")) + path.sep + file
  });

  if (fs.existsSync(dbPath)) {
    db = new SQL.Database(fs.readFileSync(dbPath));
  } else {
    db = new SQL.Database();
  }

  await run(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      level TEXT NOT NULL,
      goal TEXT NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      duration INTEGER NOT NULL,
      feeling TEXT NOT NULL,
      note TEXT
    )
  `);
}

export { all, dbPath, get, initDatabase, run };
