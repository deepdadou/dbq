const { MongoClient } = require('mongodb');
const BaseDriver = require('./base');

class MongoDBDriver extends BaseDriver {
  constructor(connectionInfo) {
    super(connectionInfo);
    this.client = null;
    this.db = null;
    this.dbName = null;
  }

  get type() {
    return 'mongodb';
  }

  async connect() {
    this.client = new MongoClient(this.connectionInfo.url, {
      ...this.connectionInfo.options,
    });
    await this.client.connect();
    // Extract DB name from URL or use 'test' as default
    const url = new URL(this.connectionInfo.url);
    this.dbName = url.pathname.slice(1) || 'test';
    this.db = this.client.db(this.dbName);
    this.connected = true;
    return true;
  }

  async query(queryStr, options = {}) {
    if (!this.connected) await this.connect();
    let queryObj;
    try {
      queryObj = JSON.parse(queryStr);
    } catch {
      throw new Error('MongoDB query must be a valid JSON object: {"collection": "name", "filter": {...}, "limit": 10}');
    }

    const { collection: collName, filter = {}, limit, projection, sort } = queryObj;
    if (!collName) {
      throw new Error('MongoDB query must include "collection" field');
    }

    const coll = this.db.collection(collName);
    let cursor = coll.find(filter);

    if (projection) cursor = cursor.project(projection);
    if (sort) cursor = cursor.sort(sort);
    const lim = limit || options.limit || 100;
    cursor = cursor.limit(parseInt(lim, 10));

    const rows = await cursor.toArray();
    const fields = rows.length > 0
      ? Object.keys(rows[0]).map(k => ({ name: k, type: 'mixed' }))
      : [];
    return { rows, fields, rowCount: rows.length };
  }

  async getTables() {
    if (!this.connected) await this.connect();
    const collections = await this.db.listCollections().toArray();
    return collections.map(col => ({
      name: col.name,
      type: col.type === 'view' ? 'view' : 'collection',
    }));
  }

  async getSchema(collectionName) {
    if (!this.connected) await this.connect();
    // MongoDB is schemaless — sample documents to infer schema
    const coll = this.db.collection(collectionName);
    const sample = await coll.find({}).limit(10).toArray();
    
    const fieldMap = {};
    for (const doc of sample) {
      for (const [key, value] of Object.entries(doc)) {
        if (!fieldMap[key]) {
          fieldMap[key] = { name: key, types: new Set() };
        }
        fieldMap[key].types.add(typeof value);
      }
    }

    return {
      columns: Object.values(fieldMap).map(f => ({
        name: f.name,
        type: [...f.types].join(' | '),
        nullable: true,
        default: null,
      })),
      constraints: [],
      note: 'MongoDB is schemaless. Schema inferred from sample of 10 documents.',
    };
  }

  async disconnect() {
    if (this.client) {
      await this.client.close();
      this.connected = false;
      this.client = null;
      this.db = null;
    }
  }
}

module.exports = MongoDBDriver;
