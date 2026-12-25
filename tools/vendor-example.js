#!/usr/bin/env node
// Copy lores-core/ into example/lores-core/, so the example folder is a complete game
// that opens by double-clicking and can be copied whole to start a new one.
// Run after any change to lores-core: node tools/vendor-example.js
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const from = path.join(root, 'lores-core');
const to = path.join(root, 'example', 'lores-core');

fs.rmSync(to, { recursive: true, force: true });
fs.cpSync(from, to, { recursive: true });
console.log('Copied lores-core into example/lores-core.');
