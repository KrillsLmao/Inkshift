'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { normalize, luminance, contrast, display, suggest } = require('../contrast');
const { audit } = require('../check');
let count = 0;
function test(name, fn) {
  fn();
  count++;
  console.log('ok ' + count + ' - ' + name);
}
test('accepts short and long hex with optional hash and spaces', () => {
  assert.equal(normalize(' aB9 '), '#AABB99');
  assert.equal(normalize('#Abcd12'), '#ABCD12');
});
test('rejects alpha, numbers, invalid characters and malformed lengths', () => {
  for (const x of ['#fffe','#ffffffff','zz0','0xfff','##fff', '', 0, null]) {
    assert.throws(() => normalize(x), TypeError);
  }
});
test('sRGB weights for primary colors', () => {
  assert.equal(luminance('#f00'),0.2126);
  assert.equal(luminance('#0f0'),0.7152);
  assert.equal(luminance('#00f'),0.0722);
});
test('sRGB linearization breakpoint', () => {
  assert.ok(Math.abs(luminance('0a0a0a')-0.003035269835488375) < 1e-10);
  assert.ok(Math.abs(luminance('0b0b0b')-0.003346535763899161) < 1e-10);
});
test('contrast extremes and symmetry', () => {
  assert.equal(contrast('#000','#FFF'),21);
  assert.equal(contrast('#2fd','22ffdd'),1);
  assert.equal(contrast('123','456'),contrast('456','123'));
});
test('threshold decisions precede formatting', () => {
  assert.equal(display(4.49999),'4.49');
  assert.equal(display(21),'21.00');
  const results = audit(['777','767676'].map(foreground => ({foreground, background:'fff'})));
  assert.equal(results[0].pass,false);
  assert.equal(results[1].pass,true);
  assert.equal(results[0].suggestedForeground,'#767676');
});
test('target exactly met passes', () => {
  assert.equal(audit([{ foreground:'000', background:'fff', minimum:21 }])[0].pass,true);
});
test('suggestions preserve passing pairs and handle impossible targets', () => {
  assert.equal(suggest('fff','000',7),'#FFFFFF');
  assert.equal(suggest('555','777',7),null);
  assert.throws(() => suggest('000','fff',22), RangeError);
});
test('every suggestion meets its target across 192 combinations', () => {
  const sample = ['000','fff','f08','829393','321','ee1','888','345abc'];
  for (const a of sample) for (const b of sample) for (const minimum of [3,4.5,7]) {
    const next = suggest(a,b,minimum);
    if (next) assert.ok(contrast(next,b)>=minimum);
    else assert.ok(Math.max(contrast('fff',b),contrast('000',b)) < minimum);
  }
});
test('audit rejects bad input with array position', () => {
  assert.throws(() => audit([]), /non-empty/);
  assert.throws(() => audit([{ foreground:'000',background:'fff' },null]), /Pair 2/);
  assert.throws(() => audit([{ foreground:'000',background:'fff', minimum:'7' }]), /Pair 1/);
});
function cli(...args) {
  return spawnSync(process.execPath,[path.join(__dirname,'..','check.js'), ...args], {encoding:'utf8'});
}
test('example includes a failing caption with a usable fix', () => {
  const result = cli(path.join(__dirname,'..','examples','pairs.json'),'--json');
  assert.equal(result.status,1);
  const rows = JSON.parse(result.stdout);
  assert.deepEqual(rows.map(row=>row.pass),[true,true,false]);
  assert.equal(rows[2].suggestedForeground,'#767676');
});
test('CLI reports invalid input separately from contrast failures', () => {
  assert.equal(cli('--help').status,0);
  assert.equal(cli().status,2);
  assert.equal(cli(path.join(__dirname,'..','package.json')).status,2);
});
console.log(count + ' tests passed');
