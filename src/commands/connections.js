const chalk = require('chalk');
const { listConnections, getCurrentConnection } = require('../config');
const { colorizeType } = require('../utils/formatter');

async function connections() {
  const conns = listConnections();
  const current = getCurrentConnection();
  const names = Object.keys(conns).filter(n => n !== '__current__');

  if (names.length === 0) {
    console.log(chalk.gray('No saved connections. Use `dbq connect <url> --save` to save one.'));
    return;
  }

  console.log(chalk.bold('\n📡 Saved Connections:\n'));

  for (const name of names) {
    const conn = conns[name];
    const isCurrent = current && current.name === name;
    const marker = isCurrent ? chalk.green(' ← active') : '';
    console.log(`  ${chalk.bold(name)} ${colorizeType(conn.type)} ${chalk.gray(conn.url)}${marker}`);
  }

  console.log();
}

module.exports = { connections };
