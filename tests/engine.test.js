'use strict';
// Scoring, titles and share text.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const LoresCore = require('../lores-core/lores.js');
const { loadQuiz } = require('../lores-core/check-quiz.js');

const root = path.join(__dirname, '..');
const quiz = loadQuiz(path.join(root, 'example', 'quiz.js'));

const G = '\u{1F7E9}';
const W = '\u2B1C';

test('the version in lores.js matches lores-core/VERSION', () => {
  assert.equal(LoresCore.version, fs.readFileSync(path.join(root, 'lores-core', 'VERSION'), 'utf8').trim());
});

test('the score counts right answers', () => {
  assert.equal(LoresCore.scoreOf([]), 0);
  assert.equal(LoresCore.scoreOf([true, false, true, true]), 3);
  assert.equal(LoresCore.scoreOf(Array(15).fill(true)), 15);
});

test('each score gets the title whose lowest score is highest at or below it', () => {
  const t = (s) => LoresCore.titleFor(quiz.titles, s);
  assert.equal(t(0), 'Just Passing Through');
  assert.equal(t(3), 'Just Passing Through');
  assert.equal(t(4), 'Summer Visitor');
  assert.equal(t(11), 'Regular at the Diner');
  assert.equal(t(12), 'Pie Days Judge');
  assert.equal(t(14), 'Pie Days Judge');
  assert.equal(t(15), 'Keeper of the Diary');
});

test('titles may be listed in any order', () => {
  const titles = [{ min: 10, title: 'High' }, { min: 0, title: 'Low' }, { min: 5, title: 'Middle' }];
  assert.equal(LoresCore.titleFor(titles, 7), 'Middle');
  assert.equal(LoresCore.titleFor(titles, 10), 'High');
});

test('questions are played tier by tier, keeping their order within a tier', () => {
  const mixed = { questions: [
    { id: 'c1', tier: 3 }, { id: 'a1', tier: 1 }, { id: 'b1', tier: 2 }, { id: 'a2', tier: 1 }, { id: 'c2', tier: 3 }
  ] };
  assert.deepEqual(LoresCore.orderQuestions(mixed).map((q) => q.id), ['a1', 'a2', 'b1', 'c1', 'c2']);
  assert.deepEqual(LoresCore.orderQuestions(quiz).map((q) => q.id), quiz.questions.map((q) => q.id));
});

test('the squares are three rows of five, one per tier', () => {
  const results = [true, true, true, true, true, true, true, false, true, true, false, true, false, false, true];
  assert.deepEqual(LoresCore.squareRows(results), [G + G + G + G + G, G + G + W + G + G, W + G + W + W + G]);
});

test('the share text has exactly the agreed shape', () => {
  const results = [true, true, true, true, true, true, true, false, true, true, false, true, false, false, true];
  assert.equal(LoresCore.shareText(quiz, results), [
    'ThistleLore: 11/15',
    'Regular at the Diner',
    G + G + G + G + G,
    G + G + W + G + G,
    W + G + W + W + G,
    'https://areflectionofyou.github.io/LoresCore/example/'
  ].join('\n'));
});

test('the share text gives away no question, option, answer or fact', () => {
  const text = LoresCore.shareText(quiz, Array(15).fill(false));
  assert.match(text, /^ThistleLore: 0\/15\nJust Passing Through\n/);
  for (const q of quiz.questions) {
    for (const words of [q.question, q.fact, ...q.options]) {
      assert.ok(!text.includes(words), 'share text includes "' + words + '"');
    }
  }
});

test('a perfect game and an empty game', () => {
  assert.equal(LoresCore.shareText(quiz, Array(15).fill(true)).split('\n')[1], 'Keeper of the Diary');
  assert.equal(LoresCore.shareText(quiz, Array(15).fill(false)).split('\n')[2], W + W + W + W + W);
});
