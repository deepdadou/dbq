const PostgresDriver = require('./postgres');
const MySQLDriver = require('./mysql');
const SQLiteDriver = require('./sqlite');
const MongoDBDriver = require('./mongodb');

function detectDriverType(url) {
  if (url.startsWith('postgres://') || url.startsWith('postgresql://')) {
    return 'postgresql';
  }
  if (url.startsWith('mysql://') || url.startsWith('mysql2://')) {
    return 'mysql';
  }
  if (url.startsWith('sqlite:///')) {
    return 'sqlite';
  }
  if (url.startsWith('mongodb://') || url.startsWith('mongodb+srv://')) {
    return 'mongodb';
  }
  return null;
}

function createDriver(url, options = {}) {
  const type = detectDriverType(url);
  if (!type) {
    throw new Error(
      `Unsupported database URL: ${url}\n` +
      'Supported formats: postgres://, mysql://, sqlite:///, mongodb://'
    );
  }

  const connectionInfo = { url, options };

  switch (type) {
    case 'postgresql':
      return new PostgresDriver(connectionInfo);
    case 'mysql':
      return new MySQLDriver(connectionInfo);
    case 'sqlite':
      return new SQLiteDriver(connectionInfo);
    case 'mongodb':
      return new MongoDBDriver(connectionInfo);
    default:
      throw new Error(`Unknown driver type: ${type}`);
  }
}

module.exports = { detectDriverType, createDriver };
