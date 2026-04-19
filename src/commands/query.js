const chalk = require('chalk');
const ora = require('ora');
const { withDriver } = require('../utils/connection-helper');
const { formatTable, formatRowCount } = require('../utils/formatter');

async function query(sql, options = {}) {
  const spinner = ora('Executing query...').start();

  try {
    const result = await withDriver(async (driver) => {
      return await driver.query(sql, { limit: options.limit });
    });

    spinner.succeed(chalk.green('Query executed'));

    if (result.rows.length === 0) {
      console.log(chalk.gray('(no rows returned)'));
      if (result.rowCount > 0) {
        console.log(formatRowCount(result.rowCount));
      }
      return;
    }

    const output = formatTable(result.rows, result.fields, {
      header: options.header !== false,
    });
    console.log(output);
    console.log(formatRowCount(result.rows.length));
  } catch (err) {
    spinner.fail(chalk.red('Query failed'));
    console.error(chalk.red(err.message));
    process.exit(1);
  }
}

module.exports = { query };
