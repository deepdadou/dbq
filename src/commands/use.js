const chalk = require('chalk');
const { listConnections, setCurrentConnection } = require('../config');
const { colorizeType } = require('../utils/formatter');

async function use(name) {
  const conns = listConnections();
  if (!conns[name]) {
    console.error(chalk.red(`❌ Connection "${name}" not found. Use \`dbq connections\` to list saved connections.`));
    process.exit(1);
  }

  setCurrentConnection(name);
  console.log(chalk.green(`✅ Switched to ${chalk.bold(name)} (${colorizeType(conns[name].type)})`));
}

module.exports = { use };
