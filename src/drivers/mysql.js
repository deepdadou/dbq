const mysql = require('mysql2/promise');
const BaseDriver = require('./base');

class MySQLDriver extends BaseDriver {
  constructor(connectionInfo) {
    super(connectionInfo);
    this.pool = null;
  }

  get type() {
    return 'mysql';
  }

  async connect() {
    this.pool = await mysql.createPool({
      uri: this.connectionInfo.url,
      waitForConnections: true,
      connectionLimit: 5,
      ...this.connectionInfo.options,
    });
    // Test connection
    const conn = await this.pool.getConnection();
    await conn.release();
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
    const [rows, fields] = await this.pool.query(actualSql);
    return {
      rows: Array.isArray(rows) ? rows : [{ affectedRows: rows.affectedRows, insertId: rows.insertId }],
      fields: fields ? fields.map(f => ({ name: f.name, type: f.type })) : [],
      rowCount: Array.isArray(rows) ? rows.length : rows.affectedRows,
    };
  }

  async getTables() {
    if (!this.connected) await this.connect();
    const [rows] = await this.pool.query(
      "SELECT TABLE_NAME as table_name, TABLE_TYPE as table_type FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() ORDER BY TABLE_NAME"
    );
    return rows.map(row => ({
      name: row.table_name,
      type: row.table_type === 'BASE TABLE' ? 'table' : 'view',
    }));
  }

  async getSchema(tableName) {
    if (!this.connected) await this.connect();
    const [columnsRows] = await this.pool.query(
      `SELECT COLUMN_NAME as column_name, DATA_TYPE as data_type, IS_NULLABLE as is_nullable,
              COLUMN_DEFAULT as column_default, CHARACTER_MAXIMUM_LENGTH as character_maximum_length
       FROM information_schema.COLUMNS
       WHERE TABLE_NAME = ? AND TABLE_SCHEMA = DATABASE()
       ORDER BY ORDINAL_POSITION`,
      [tableName]
    );
    const [constraintsRows] = await this.pool.query(
      `SELECT tc.CONSTRAINT_TYPE as constraint_type, kcu.COLUMN_NAME as column_name
       FROM information_schema.TABLE_CONSTRAINTS tc
       JOIN information_schema.KEY_COLUMN_USAGE kcu
         ON tc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
       WHERE tc.TABLE_NAME = ? AND tc.TABLE_SCHEMA = DATABASE()`,
      [tableName]
    );
    return {
      columns: columnsRows.map(col => ({
        name: col.column_name,
        type: col.data_type + (col.character_maximum_length ? `(${col.character_maximum_length})` : ''),
        nullable: col.is_nullable === 'YES',
        default: col.column_default,
      })),
      constraints: constraintsRows.map(c => ({
        type: c.constraint_type,
        column: c.column_name,
      })),
    };
  }

  async disconnect() {
    if (this.pool) {
      await this.pool.end();
      this.connected = false;
      this.pool = null;
    }
  }
}

module.exports = MySQLDriver;
