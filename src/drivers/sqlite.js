const Database = require('better-sqlite3');
const BaseDriver = require('./base');
const path = require('path');

class SQLiteDriver extends BaseDriver {
  constructor(connectionInfo) {
    super(connectionInfo);
    this.db = null;
  }

  get type() {
    return 'sqlite';
  }

  async connect() {
    // Extract file path from URL: sqlite:///path/to/db.db
    const filePath = this.connectionInfo.url.replace(/^sqlite:\/\//, '');
    const resolvedPath = filePath.startsWith('/')
      ? filePath
      : path.resolve(process.cwd(), filePath);
    this.db = new Database(resolvedPath);
    this.db.pragma('journal_mode = WAL');
    this.connected = true;
    return true;
  }

  async query(sql, options = {}) {
    if (!this.connected) await this.connect();
    const limit = options.limit ? parseInt(options.limit, 10) : null;
    let actualSql = sql;
    if (limit && !sql.match(/\bLIMIT\s+\d+/i)) {
      actualSql = `${sql} LIMIT ${limit}`;
    }

    try {
      const stmt = this.db.prepare(actualSql);
      if (stmt.reader) {
        const rows = stmt.all();
        const fields = rows.length > 0
          ? Object.keys(rows[0]).map(k => ({ name: k, type: 'text' }))
          : [];
        return { rows, fields, rowCount: rows.length };
      } else {
        const info = stmt.run();
        return {
          rows: [{ changes: info.changes, lastInsertRowid: info.lastInsertRowid }],
          fields: [],
          rowCount: info.changes,
        };
      }
    } catch (err) {
      throw new Error(`SQLite query error: ${err.message}`);
    }
  }

  async getTables() {
    if (!this.connected) await this.connect();
    const rows = this.db.prepare(
      "SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name"
    ).all();
    return rows.map(row => ({
      name: row.name,
      type: row.type,
    }));
  }

  async getSchema(tableName) {
    if (!this.connected) await this.connect();
    const info = this.db.pragma(`table_info('${tableName}')`);
    return {
      columns: info.map(col => ({
        name: col.name,
        type: col.type,
        nullable: !col.notnull,
        default: col.dflt_value,
        pk: col.pk === 1,
      })),
      constraints: info
        .filter(col => col.pk === 1)
        .map(col => ({ type: 'PRIMARY KEY', column: col.name })),
    };
  }

  async disconnect() {
    if (this.db) {
      this.db.close();
      this.connected = false;
      this.db = null;
    }
  }
}

module.exports = SQLiteDriver;
