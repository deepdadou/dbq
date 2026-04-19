const chalk = require('chalk');
const Table = require('cli-table3');

const TYPE_COLORS = {
  postgresql: chalk.blue,
  mysql: chalk.cyan,
  sqlite: chalk.green,
  mongodb: chalk.magenta,
};

function colorizeType(type) {
  const colorFn = TYPE_COLORS[type];
  return colorFn ? colorFn(type) : type;
}

function formatTable(rows, fields, options = {}) {
  if (!rows || rows.length === 0) {
    return chalk.gray('(no rows)');
  }

  const showHeader = options.header !== false;
  const head = fields.map(f => chalk.bold.cyan(f.name));

  const table = new Table({
    head: showHeader ? head : [],
    style: {
      head: [],
      border: ['gray'],
      'padding-left': 1,
      'padding-right': 1,
    },
    chars: {
      top: '─',
      'top-mid': '┬',
      'top-left': '┌',
      'top-right': '┐',
      bottom: '─',
      'bottom-mid': '┴',
      'bottom-left': '└',
      'bottom-right': '┘',
      left: '│',
      'left-mid': '├',
      mid: '─',
      'mid-mid': '┼',
      right: '│',
      'right-mid': '┤',
      middle: '│',
    },
  });

  for (const row of rows) {
    const values = fields.map(f => {
      const val = row[f.name];
      if (val === null) return chalk.gray('NULL');
      if (val === undefined) return chalk.gray('—');
      if (typeof val === 'number') return chalk.yellow(String(val));
      if (typeof val === 'boolean') return val ? chalk.green('true') : chalk.red('false');
      if (val instanceof Date) return chalk.blue(val.toISOString());
      if (typeof val === 'object') return chalk.magenta(JSON.stringify(val));
      return String(val);
    });
    table.push(values);
  }

  return table.toString();
}

function formatTableList(tables) {
  if (!tables || tables.length === 0) {
    return chalk.gray('(no tables)');
  }

  const table = new Table({
    head: [chalk.bold.cyan('Name'), chalk.bold.cyan('Type')],
    style: {
      head: [],
      border: ['gray'],
      'padding-left': 1,
      'padding-right': 1,
    },
    chars: {
      top: '─',
      'top-mid': '┬',
      'top-left': '┌',
      'top-right': '┐',
      bottom: '─',
      'bottom-mid': '┴',
      'bottom-left': '└',
      'bottom-right': '┘',
      left: '│',
      'left-mid': '├',
      mid: '─',
      'mid-mid': '┼',
      right: '│',
      'right-mid': '┤',
      middle: '│',
    },
  });

  for (const t of tables) {
    table.push([
      chalk.white(t.name),
      t.type === 'table' ? chalk.green('table') : chalk.yellow(t.type),
    ]);
  }

  return table.toString();
}

function formatSchema(schema) {
  const lines = [];

  if (schema.columns && schema.columns.length > 0) {
    const table = new Table({
      head: [
        chalk.bold.cyan('Column'),
        chalk.bold.cyan('Type'),
        chalk.bold.cyan('Nullable'),
        chalk.bold.cyan('Default'),
      ],
      style: {
        head: [],
        border: ['gray'],
        'padding-left': 1,
        'padding-right': 1,
      },
      chars: {
        top: '─', 'top-mid': '┬', 'top-left': '┌', 'top-right': '┐',
        bottom: '─', 'bottom-mid': '┴', 'bottom-left': '└', 'bottom-right': '┘',
        left: '│', 'left-mid': '├', mid: '─', 'mid-mid': '┼',
        right: '│', 'right-mid': '┤', middle: '│',
      },
    });

    for (const col of schema.columns) {
      table.push([
        chalk.white(col.name),
        chalk.yellow(col.type),
        col.nullable ? chalk.green('YES') : chalk.red('NO'),
        col.default ? chalk.gray(String(col.default)) : chalk.gray('—'),
      ]);
    }
    lines.push(table.toString());
  }

  if (schema.constraints && schema.constraints.length > 0) {
    lines.push(chalk.bold('\nConstraints:'));
    for (const c of schema.constraints) {
      lines.push(`  ${chalk.cyan(c.type)} → ${chalk.white(c.column)}`);
    }
  }

  if (schema.note) {
    lines.push(chalk.gray(`\n💡 ${schema.note}`));
  }

  return lines.join('\n');
}

function formatRowCount(rowCount) {
  return chalk.gray(`(${rowCount} row${rowCount !== 1 ? 's' : ''})`);
}

module.exports = {
  colorizeType,
  formatTable,
  formatTableList,
  formatSchema,
  formatRowCount,
};
