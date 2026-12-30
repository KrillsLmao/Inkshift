#!/usr/bin/env node
'use strict';
const fs = require('fs');
const { normalize, contrast, display, suggest } = require('./contrast');

function audit(pairs) {
  if (!Array.isArray(pairs) || !pairs.length) throw Error('Expected a non-empty JSON array.');
  return pairs.map((pair, i) => {
    try {
      if (!pair || typeof pair !== 'object' || Array.isArray(pair)) throw Error('Expected an object.');
      const { name = 'Pair ' + (i + 1), minimum = 4.5 } = pair;
      if (typeof name !== 'string' || !name.trim() || /[\x00-\x1f\x7f-\x9f]/.test(name)) {
        throw Error('Expected a plain-text name.');
      }
      if (!Number.isFinite(minimum) || minimum < 1 || minimum > 21) {
        throw Error('minimum must be a number from 1 to 21.');
      }
      const foreground = normalize(pair.foreground), background = normalize(pair.background);
      const ratio = contrast(foreground, background);
      const pass = ratio >= minimum;
      const result = { name, foreground, background, minimum, ratio, pass };
      if (!pass) {
        result.suggestedForeground = suggest(foreground, background, minimum);
        result.suggestedBackground = suggest(background, foreground, minimum);
      }
      return result;
    } catch (error) {
      throw Error('Pair ' + (i + 1) + ': ' + error.message);
    }
  });
}

function main(args) {
  if (args.includes('--help')) {
    console.log('Usage: node check.js pairs.json [--json]\nExit 0 = pass, 1 = contrast failure, 2 = invalid input.');
    return 0;
  }
  const paths = args.filter(a => a !== '--json');
  if (paths.length !== 1 || paths[0].startsWith('--')) throw Error('Usage: node check.js pairs.json [--json]');
  const rows = audit(JSON.parse(fs.readFileSync(paths[0], 'utf8').replace(/^\uFEFF/, '')));
  if (args.includes('--json')) console.log(JSON.stringify(rows, null, 2));
  else for (const r of rows) {
    console.log((r.pass ? 'PASS' : 'FAIL') + '  ' + r.name + '  ' + display(r.ratio) + ':1  (target ' + r.minimum + ':1)');
    if (!r.pass) {
      const options = [];
      if (r.suggestedForeground) options.push('foreground ' + r.suggestedForeground);
      if (r.suggestedBackground) options.push('background ' + r.suggestedBackground);
      console.log('      Try ' + (options.join(' OR ') || 'changing both colors') + '.');
    }
  }
  return rows.every(row => row.pass) ? 0 : 1;
}

if (require.main === module) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch (error) { console.error('Inkshift: ' + error.message); process.exitCode = 2; }
}
module.exports = { audit };
