const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');
const { stringify } = require('csv-stringify/sync');
const { withDriver } = require('../utils/connection-helper');

async function exportData(sql, options = {}) {
  const format = options.format || 'csv';
  if (!['csv', 'json'].includes(format)) {
    console.error(chalk.red('❌ Format must be "csv" or "json"'));
    process.exit(1);
  }

  const spinner = ora('Exporting data...').start();

  try {
    const result = await withDriver(async (driver) => {
      return await driver.query(sql, { limit: 100000 });
    });

    let output;

    if (format === 'csv') {
      if (result.rows.length === 0) {
        spinner.warn(chalk.yellow('No data to export'));
        return;
      }
      const headers = result.fields.map(f => f.name);
      const rows = result.rows.map(row => headers.map(h => row[h]));
      output = stringify([headers, ...rows]);
    } else {
      output = JSON.stringify(result.rows, null, 2);
    }

    if (options.output) {
      const outputPath = path.resolve(options.output);
      fs.writeFileSync(outputPath, output, 'utf-8');
      spinner.succeed(chalk.green(`Exported ${result.rows.length} rows to ${chalk.bold(outputPath)}`));
    } else {
      spinner.succeed(chalk.green(`Exported ${result.rows.length} rows`));
      console.log(output);
    }
  } catch (err) {
    spinner.fail(chalk.red('Export failed'));
    console.error(chalk.red(err.message));
    process.exit(1);
  }
}

module.exports = { exportData };
