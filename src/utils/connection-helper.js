const chalk = require('chalk');
const ora = require('ora');
const { createDriver } = require('../drivers');
const { getCurrentConnection, saveConnection, setCurrentConnection } = require('../config');

async function getDriver(requireConnection = true) {
  const connInfo = getCurrentConnection();
  if (!connInfo) {
    if (requireConnection) {
      console.error(chalk.red('❌ No active connection. Use `dbq connect <url>` first.'));
      process.exit(1);
    }
    return null;
  }

  const driver = createDriver(connInfo.url, connInfo.options);
  
  const spinner = ora('Connecting...').start();
  try {
    await driver.connect();
    spinner.succeed(chalk.green(`Connected to ${chalk.bold(connInfo.name || connInfo.url)}`));
    return driver;
  } catch (err) {
    spinner.fail(chalk.red('Connection failed'));
    console.error(chalk.red(err.message));
    process.exit(1);
  }
}

async function withDriver(callback) {
  const driver = await getDriver();
  try {
    return await callback(driver);
  } finally {
    await driver.disconnect();
  }
}

module.exports = { getDriver, withDriver };
