const path = require('path');
const fs = require('fs');
const config = require('../config');

let db = null;
let initPromise = null;

function getDbPath() {
  return path.isAbsolute(config.dbPath)
    ? config.dbPath
    : path.resolve(process.cwd(), config.dbPath);
}

function getParamNames(sql) {
  const matches = sql.match(/@(\w+)/g);
  return matches ? matches.map((m) => m.slice(1)) : [];
}

function sqlToQuestionMarks(sql) {
  return sql.replace(/@\w+/g, '?');
}

function prepare(sql) {
  if (!db) throw new Error('Database not initialized. Call await initDb() first.');
  const paramNames = getParamNames(sql);
  const sqlWithPlaceholders = sqlToQuestionMarks(sql);
  const stmt = db.prepare(sqlWithPlaceholders);
  return {
    run(...params) {
      const p = params.length === 1 && params[0] && typeof params[0] === 'object' && !Array.isArray(params[0])
        ? paramNames.map((n) => params[0][n])
        : params;
      stmt.bind(p);
      stmt.step();
      stmt.free();
    },
    get(...params) {
      const p = params.length === 1 && params[0] && typeof params[0] === 'object' && !Array.isArray(params[0])
        ? paramNames.map((n) => params[0][n])
        : params;
      stmt.bind(p);
      const row = stmt.step() ? stmt.getAsObject() : null;
      stmt.free();
      return row;
    },
    all(...params) {
      const p = params.length === 1 && params[0] && typeof params[0] === 'object' && !Array.isArray(params[0])
        ? paramNames.map((n) => params[0][n])
        : params;
      stmt.bind(p);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      stmt.free();
      return rows;
    },
  };
}

async function initDb() {
  if (db) return db;
  if (initPromise) return initPromise;
  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();
  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (fs.existsSync(dbPath)) {
    const buf = fs.readFileSync(dbPath);
    db = new SQL.Database(buf);
  } else {
    db = new SQL.Database();
  }
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);
  initPromise = Promise.resolve(db);
  return db;
}

function saveDb() {
  if (!db) return;
  const dbPath = getDbPath();
  const data = db.export();
  const buf = Buffer.from(data);
  fs.writeFileSync(dbPath, buf);
}

function getDb() {
  return db;
}

module.exports = {
  initDb,
  saveDb,
  getDb,
  get db() {
    return db;
  },
  prepare,
};
