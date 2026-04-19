const Conf = require('conf');
const path = require('path');
const os = require('os');

const config = new Conf({
  projectName: 'dbq',
  defaults: {
    connections: {},
    currentConnection: null,
  },
});

function getConfig() {
  return config;
}

function getCurrentConnection() {
  const name = config.get('currentConnection');
  if (!name) return null;
  const connections = config.get('connections') || {};
  return connections[name] || null;
}

function saveConnection(name, connectionInfo) {
  const connections = config.get('connections') || {};
  connections[name] = connectionInfo;
  config.set('connections', connections);
}

function setCurrentConnection(name) {
  config.set('currentConnection', name);
}

function listConnections() {
  return config.get('connections') || {};
}

module.exports = {
  getConfig,
  getCurrentConnection,
  saveConnection,
  setCurrentConnection,
  listConnections,
};
