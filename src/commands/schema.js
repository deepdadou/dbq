const chalk = require('chalk');
const ora = require('ora');
const { withDriver } = require('../utils/connection-helper');
const { formatSchema } = require('../utils/formatter');

async function schema(tableName) {
  const spinner = ora(`Fetching schema for "${tableName}"...`).start();

  try {
    const result = await withDriver(async (driver) => {
      return await driver.getSchema(tableName);
    });

    spinner.succeed(chalk.green(`Schema for ${chalk.bold(tableName)}`));
    console.log(formatSchema(result));
  } catch (err) {
    spinner.fail(chalk.red(`Failed to fetch schema for "${tableName}"`));
    console.error(chalk.red(err.message));
    process.exit(1);
  }
}

module.exports = { schema };
