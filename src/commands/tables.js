const chalk = require('chalk');
const ora = require('ora');
const { withDriver } = require('../utils/connection-helper');
const { formatTableList } = require('../utils/formatter');

async function tables() {
  const spinner = ora('Fetching tables...').start();

  try {
    const result = await withDriver(async (driver) => {
      return await driver.getTables();
    });

    spinner.succeed(chalk.green(`Found ${result.length} table${result.length !== 1 ? 's' : ''}`));
    console.log(formatTableList(result));
  } catch (err) {
    spinner.fail(chalk.red('Failed to fetch tables'));
    console.error(chalk.red(err.message));
    process.exit(1);
  }
}

module.exports = { tables };
