#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const pkg = require('../package.json');

program
  .name('dbq')
  .description('🗄️  A multi-database query CLI — PostgreSQL, MySQL, SQLite & MongoDB')
  .version(pkg.version);

// connect command
program
  .command('connect <url>')
  .description('Connect to a database')
  .option('-n, --name <name>', 'Save connection with a name')
  .option('--save', 'Save connection to config')
  .action(async (url, options) => {
    const { connect } = require('../src/commands/connect');
    await connect(url, options);
  });

// query command
program
  .command('query <sql>')
  .description('Execute a SQL query')
  .option('-l, --limit <number>', 'Limit number of rows', '100')
  .option('--no-header', 'Don\'t show column headers')
  .action(async (sql, options) => {
    const { query } = require('../src/commands/query');
    await query(sql, options);
  });

// tables command
program
  .command('tables')
  .description('List all tables in the connected database')
  .action(async () => {
    const { tables } = require('../src/commands/tables');
    await tables();
  });

// schema command
program
  .command('schema <table>')
  .description('Show table structure')
  .action(async (table) => {
    const { schema } = require('../src/commands/schema');
    await schema(table);
  });

// export command
program
  .command('export <sql>')
  .description('Export query results to CSV or JSON')
  .option('-f, --format <format>', 'Output format: csv or json', 'csv')
  .option('-o, --output <path>', 'Output file path')
  .action(async (sql, options) => {
    const { exportData } = require('../src/commands/export');
    await exportData(sql, options);
  });

// connections command
program
  .command('connections')
  .description('List saved connections')
  .action(async () => {
    const { connections } = require('../src/commands/connections');
    await connections();
  });

// use command
program
  .command('use <name>')
  .description('Switch to a saved connection')
  .action(async (name) => {
    const { use } = require('../src/commands/use');
    await use(name);
  });

program.parse(process.argv);
