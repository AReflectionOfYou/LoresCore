'use strict';
// Rules about the repo itself: the core holds no topic, and the example's copy of the core is current.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? files(path.join(dir, d.name)) : [path.join(dir, d.name)]);
}

test('lores-core names no topic or game', () => {
  for (const file of files(path.join(root, 'lores-core'))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const word of ['Vikings', 'PurpleLore', 'HankyLore', 'ThistleLore', 'Thistle Hollow']) {
      assert.ok(!text.includes(word), path.relative(root, file) + ' mentions ' + word);
    }
  }
});

test('lores-core holds only the four engine files', () => {
  assert.deepEqual(fs.readdirSync(path.join(root, 'lores-core')).sort(), ['VERSION', 'check-quiz.js', 'lores.css', 'lores.js']);
});

test('the example has a current copy of lores-core (run: node tools/vendor-example.js)', () => {
  for (const name of fs.readdirSync(path.join(root, 'lores-core'))) {
    const a = fs.readFileSync(path.join(root, 'lores-core', name), 'utf8');
    const copy = path.join(root, 'example', 'lores-core', name);
    assert.ok(fs.existsSync(copy), 'example/lores-core/' + name + ' is missing');
    assert.equal(fs.readFileSync(copy, 'utf8'), a, 'example/lores-core/' + name + ' is out of date');
  }
  assert.deepEqual(fs.readdirSync(path.join(root, 'example', 'lores-core')).sort(), fs.readdirSync(path.join(root, 'lores-core')).sort());
});

test('the example says the town is invented, in its notice and its caption', () => {
  const text = fs.readFileSync(path.join(root, 'example', 'quiz.js'), 'utf8');
  assert.match(text, /notice: 'Thistle Hollow is an invented town/);
  assert.match(text, /caption: 'Thistle Hollow is an invented small town/);
});

test('the package version, VERSION and the newest changelog entry agree', () => {
  const version = fs.readFileSync(path.join(root, 'lores-core', 'VERSION'), 'utf8').trim();
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version, version);
  const first = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8').split('\n').find((l) => l.startsWith('## '));
  assert.equal(first, '## ' + version);
});

test('FUTURE_GAMES lists all eight ideas, with CarolLore in October 2027', () => {
  const text = fs.readFileSync(path.join(root, 'docs', 'FUTURE_GAMES.md'), 'utf8');
  assert.ok(text.includes('Nothing here has been checked. Every question still needs a source before it goes in a game.'));
  for (const name of ['HankyLore', 'SagLore', 'StickLore', 'SapLore', 'SnowLore', 'HotdishLore', 'SaintLore', 'CarolLore']) {
    assert.match(text, new RegExp('^\\| ' + name + ' \\|', 'm'), name + ' is missing');
  }
  assert.match(text, /\| CarolLore \|.*October 2027/);
});
