const { Client } = require('pg');
const BaseDriver = require('./base');

class PostgresDriver extends BaseDriver {
  constructor(connectionInfo) {
    super(connectionInfo);
    this.client = null;
  }

  get type() {
    return 'postgresql';
  }

  async connect() {
    this.client = new Client({
      connectionString: this.connectionInfo.url,
      ...this.connectionInfo.options,
    });
    await this.client.connect();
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
    const result = await this.client.query(actualSql);
    return {
      rows: result.rows,
      fields: result.fields.map(f => ({ name: f.name, type: f.dataTypeID })),
      rowCount: result.rowCount,
    };
  }

  async getTables() {
    if (!this.connected) await this.connect();
    const result = await this.client.query(
      "SELECT table_name, table_type FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
    );
    return result.rows.map(row => ({
      name: row.table_name,
      type: row.table_type === 'BASE TABLE' ? 'table' : 'view',
    }));
  }

  async getSchema(tableName) {
    if (!this.connected) await this.connect();
    const columnsResult = await this.client.query(
      `SELECT column_name, data_type, is_nullable, column_default, character_maximum_length
       FROM information_schema.columns
       WHERE table_name = $1 AND table_schema = 'public'
       ORDER BY ordinal_position`,
      [tableName]
    );
    const constraintsResult = await this.client.query(
      `SELECT tc.constraint_type, kcu.column_name
       FROM information_schema.table_constraints tc
       JOIN information_schema.key_column_usage kcu
         ON tc.constraint_name = kcu.constraint_name
       WHERE tc.table_name = $1 AND tc.table_schema = 'public'`,
      [tableName]
    );
    return {
      columns: columnsResult.rows.map(col => ({
        name: col.column_name,
        type: col.data_type + (col.character_maximum_length ? `(${col.character_maximum_length})` : ''),
        nullable: col.is_nullable === 'YES',
        default: col.column_default,
      })),
      constraints: constraintsResult.rows.map(c => ({
        type: c.constraint_type,
        column: c.column_name,
      })),
    };
  }

  async disconnect() {
    if (this.client) {
      await this.client.end();
      this.connected = false;
      this.client = null;
    }
  }
}

module.exports = PostgresDriver;
