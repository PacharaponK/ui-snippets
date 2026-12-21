import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildLineGuides,
  computeIndentLevels,
  decorateLinesWithIndentGuides,
  detectIndentUnit,
  findActiveGuide,
} from '../src/utils/indentGuides.js'
import { tokenizeFileLines } from '../src/utils/vueHighlight.js'

const sample = [
  'function a() {',
  '  if (x) {',
  '    foo()',
  '',
  '    bar()',
  '  }',
  '',
  '  return 1',
  '}',
]

test('detectIndentUnit picks 2 or 4 spaces and ignores JSDoc continuation lines', () => {
  assert.equal(detectIndentUnit(sample), 2)
  assert.equal(detectIndentUnit(['a {', '    b', '        c', '    d', '}']), 4)
  assert.equal(detectIndentUnit(['/**', ' * doc', ' */', 'x']), 2)
})

test('computeIndentLevels carries guides through blank lines inside a block', () => {
  assert.deepEqual(computeIndentLevels(sample, 2), [0, 1, 2, 2, 2, 1, 1, 1, 0])
})

test('findActiveGuide highlights the enclosing block, or the block a line opens', () => {
  const levels = computeIndentLevels(sample, 2)
  assert.deepEqual(findActiveGuide(levels, sample, 2), { depth: 2, start: 2, end: 4 })
  assert.deepEqual(findActiveGuide(levels, sample, 1), { depth: 2, start: 2, end: 4 })
  assert.deepEqual(findActiveGuide(levels, sample, 0), { depth: 1, start: 1, end: 7 })
  assert.equal(findActiveGuide(levels, sample, -1), null)
})

test('buildLineGuides moves leading whitespace into rainbow guide columns without losing text', () => {
  const tokens = [{ type: 'plain', text: '    ' }, { type: 'plain', text: 'foo' }, { type: 'punct', text: '()' }]
  const { guides, tokens: rest } = buildLineGuides('    foo()', tokens, 2, 2, 2)
  assert.deepEqual(guides.map(g => [g.depth, g.color, g.text, g.active]), [[1, 0, '  ', false], [2, 1, '  ', true]])
  assert.equal(guides.map(g => g.text).join('') + rest.map(t => t.text).join(''), '    foo()')

  // Blank lines get empty guide columns (width comes from CSS)
  const blank = buildLineGuides('', [], 2, 2)
  assert.deepEqual(blank.guides.map(g => g.text), ['', ''])
  // Odd indentation keeps the extra space as normal text
  const odd = buildLineGuides('   * doc', [{ type: 'comment', text: '   * doc' }], 1, 2)
  assert.equal(odd.tokens[0].text, ' * doc')
})

test('decorateLinesWithIndentGuides keeps every line text intact for a real SFC', () => {
  const source = `<template>\n  <div>\n    <span>{{ t('x') }}</span>\n  </div>\n</template>\n\n<script setup>\nconst a = {\n  b: 1,\n}\n</script>\n`
  const lines = decorateLinesWithIndentGuides(tokenizeFileLines(source, 'vue'), { activeLineNumber: 3 })
  for (const line of lines) {
    assert.equal(line.guides.map(g => g.text).join('') + line.tokens.map(t => t.text).join(''), line.text)
  }
  assert.equal(lines[2].guides.length, 2)
  assert.equal(lines[2].guides[1].active, true)
})
