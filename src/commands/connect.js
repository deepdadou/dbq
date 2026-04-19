const chalk = require('chalk');
const ora = require('ora');
const { createDriver, detectDriverType } = require('../drivers');
const { saveConnection, setCurrentConnection } = require('../config');
const { colorizeType } = require('../utils/formatter');

async function connect(url, options = {}) {
  const type = detectDriverType(url);
  if (!type) {
    console.error(chalk.red('❌ Unsupported database URL format.'));
    console.error(chalk.gray('Supported: postgres://, mysql://, sqlite:///, mongodb://'));
    process.exit(1);
  }

  const spinner = ora(`Connecting to ${colorizeType(type)} database...`).start();
  const driver = createDriver(url);

  try {
    await driver.connect();
    const name = options.name || `conn-${Date.now()}`;

    // Save connection info
    const connInfo = {
      url,
      type,
      name,
      options: {},
      connectedAt: new Date().toISOString(),
    };

    if (options.save || options.name) {
      saveConnection(name, connInfo);
      spinner.succeed(chalk.green(`Connected and saved as "${chalk.bold(name)}" (${colorizeType(type)})`));
    } else {
      // Save as current connection even without --save
      saveConnection('__current__', connInfo);
      spinner.succeed(chalk.green(`Connected to ${colorizeType(type)} database`));
    }

    setCurrentConnection(options.name || '__current__');

    // Quick connection info
    try {
      const tables = await driver.getTables();
      console.log(chalk.gray(`📊 ${tables.length} table${tables.length !== 1 ? 's' : ''} found`));
    } catch {
      // Some databases may not support getTables right away
    }

    await driver.disconnect();
  } catch (err) {
    spinner.fail(chalk.red('Connection failed'));
    console.error(chalk.red(err.message));
    process.exit(1);
  }
}

module.exports = { connect };
