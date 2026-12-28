// Run: node --test tests/pipeline.test.js
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Pipeline = require('../js/pipeline.js');

test('YAML export quotes names and steps', () => {
  const yaml = Pipeline.toYaml([
    { name: 'Build: prod #1', steps: ['echo "hi"', "it's fine"] },
    { name: 'Empty', steps: [] }
  ]);
  assert.match(yaml, /"Build: prod #1":/);
  assert.match(yaml, /- "echo \\"hi\\""/);
  assert.match(yaml, /"Empty":\n {2}steps: \[\]/);
});

test('YAML export neutralises textarea/script breakouts', () => {
  const yaml = Pipeline.toYaml([
    { name: '</textarea><script>alert(1)</script>', steps: ['a\nb'] }
  ]);
  // Quoted scalar on one line: the newline is escaped, never literal.
  assert.match(yaml, /- "a\\nb"/);
  assert.equal(yaml.trim().split('\n').length, 3);
});

test('empty pipeline exports a comment, not invalid YAML', () => {
  assert.equal(Pipeline.toYaml([]), '# (empty pipeline)\n');
});

test('stage name validation', () => {
  const p = Pipeline.DEFAULT_PIPELINE;
  assert.equal(Pipeline.validateStageName('  ', p, -1), 'Stage name cannot be empty.');
  assert.match(Pipeline.validateStageName('build', p, -1), /already exists/);
  assert.equal(Pipeline.validateStageName('Build', p, 0), null); // renaming itself
  assert.equal(Pipeline.validateStageName('Package', p, -1), null);
  assert.match(Pipeline.validateStageName('x'.repeat(61), p, -1), /too long/);
});

test('step validation', () => {
  assert.match(Pipeline.validateStep(''), /cannot be empty/);
  assert.match(Pipeline.validateStep('x'.repeat(201)), /too long/);
  assert.equal(Pipeline.validateStep('npm test'), null);
});

test('parseStored falls back to defaults on garbage', () => {
  for (const raw of [null, '', 'not json', '{"a":1}', '[]', '[42]']) {
    assert.deepEqual(Pipeline.parseStored(raw), Pipeline.DEFAULT_PIPELINE, String(raw));
  }
});

test('parseStored cleans and truncates stored data', () => {
  const raw = JSON.stringify([
    { name: 'A'.repeat(100), steps: ['ok', 42, 'x'.repeat(300)] },
    { name: 7, steps: [] }
  ]);
  const parsed = Pipeline.parseStored(raw);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name.length, 60);
  assert.deepEqual(parsed[0].steps.map(s => s.length), [2, 200]);
});
