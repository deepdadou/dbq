class BaseDriver {
  constructor(connectionInfo) {
    this.connectionInfo = connectionInfo;
    this.connected = false;
  }

  async connect() {
    throw new Error('connect() must be implemented by subclass');
  }

  async query(sql, options = {}) {
    throw new Error('query() must be implemented by subclass');
  }

  async getTables() {
    throw new Error('getTables() must be implemented by subclass');
  }

  async getSchema(tableName) {
    throw new Error('getSchema() must be implemented by subclass');
  }

  async disconnect() {
    throw new Error('disconnect() must be implemented by subclass');
  }

  get type() {
    return 'base';
  }
}

module.exports = BaseDriver;
