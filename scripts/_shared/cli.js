'use strict'

/** Command-line flags shared by the scripts: `--name` switches and `--name value` options. */
const argv = process.argv.slice(2)

/** True when `--name` was passed. */
const flag = (name) => argv.includes(name)

/** The value after `--name`, or `fallback` when it's missing. */
function option(name, fallback) {
  const i = argv.indexOf(name)
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback
}

module.exports = { argv, flag, option }
