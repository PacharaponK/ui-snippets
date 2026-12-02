import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import {
  parseSfcBlocks,
  splitTokensForMatch,
  splitTokensForMatches,
  tokenizeFileLines,
  tokenizeSfcLines,
} from '../src/utils/vueHighlight.js'

test('parseSfcBlocks identifies script setup, nested template blocks, and multiple styles', () => {
  const sample = `<script setup>
const show = true
</script>

<template>
  <section>
    <template v-if="show">
      <span>Hello</span>
    </template>
  </section>
</template>

<style scoped>
.a { color: red; }
</style>

<style>
.b { color: blue; }
</style>`

  const blocks = parseSfcBlocks(sample)
  assert.deepEqual(
    blocks.map(({ id, label, kind, startLine, endLine }) => ({ id, label, kind, startLine, endLine })),
    [
      { id: 'script', label: 'Script setup', kind: 'script', startLine: 0, endLine: 2 },
      { id: 'template', label: 'Template', kind: 'template', startLine: 4, endLine: 10 },
      { id: 'style-1', label: 'Style 1', kind: 'style', startLine: 12, endLine: 14 },
      { id: 'style-2', label: 'Style 2', kind: 'style', startLine: 16, endLine: 18 },
    ],
  )
})

test('tokenizeSfcLines preserves exact line text across AppointmentCalendar.vue and shared tokens', async () => {
  const source = await readFile(
    new URL('../src/examples/customize/appointment-calendar/AppointmentCalendar.vue', import.meta.url),
    'utf8',
  )
  const tokenized = tokenizeSfcLines(source)
  const rawLines = source.split(/\r?\n/)

  assert.equal(tokenized.length, rawLines.length)
  tokenized.forEach((entry, index) => {
    assert.equal(entry.lineNumber, index + 1)
    assert.equal(entry.tokens.map(token => token.text).join(''), rawLines[index])
  })

  const keywordToken = tokenized.flatMap(entry => entry.tokens).find(token => token.type === 'keyword' && token.text === 'import')
  assert.ok(keywordToken)

  const dayViewSource = await readFile(
    new URL('../src/examples/customize/appointment-calendar/CalendarDayView.vue', import.meta.url),
    'utf8',
  )
  const dayViewTokens = tokenizeSfcLines(dayViewSource).flatMap(entry => entry.tokens)
  const directiveToken = dayViewTokens.find(token => token.type === 'directive' && token.text === 'v-if')
  assert.ok(directiveToken)

  const tokensCss = await readFile(new URL('../src/examples/customize/shared/tokens.css', import.meta.url), 'utf8')
  const cssLines = tokenizeFileLines(tokensCss, 'css')
  const varToken = cssLines.flatMap(entry => entry.tokens).find(token => token.type === 'var' && token.text.startsWith('--sched-'))
  assert.ok(varToken)
})

test('tokenizeFileLines tokenizes standalone JS and CSS files', () => {
  const jsLines = tokenizeFileLines("import { ref } from 'vue'\nconst count = ref(1)", 'js')
  assert.equal(jsLines[0].tokens[0].type, 'keyword')
  assert.equal(jsLines[1].tokens.find(t => t.type === 'number')?.text, '1')

  const cssLines = tokenizeFileLines('.box {\n  --sched-accent: #4f46e5;\n}', 'css')
  assert.equal(cssLines[1].tokens.find(t => t.type === 'var')?.text, '--sched-accent')
  assert.equal(cssLines[1].tokens.find(t => t.type === 'number')?.text, '#4f46e5')
})

test('splitTokensForMatch splits across token boundaries without altering text', () => {
  const tokens = [
    { type: 'keyword', text: 'const' },
    { type: 'plain', text: ' bookingTitle = ' },
    { type: 'string', text: "'ตารางจองล่าม'" },
  ]
  const split = splitTokensForMatch(tokens, 3, 13)
  assert.equal(split.map(part => part.text).join(''), "const bookingTitle = 'ตารางจองล่าม'")
  assert.equal(split.filter(part => part.matched).map(part => part.text).join(''), 'st booking')
})

test('splitTokensForMatches distinguishes active match from other matches on the same line', () => {
  const tokens = [{ type: 'plain', text: 'alpha beta alpha' }]
  const split = splitTokensForMatches(
    tokens,
    [{ start: 0, end: 5 }, { start: 11, end: 16 }],
    { start: 11, end: 16 },
  )
  assert.deepEqual(split, [
    { type: 'plain', text: 'alpha', matched: 'match' },
    { type: 'plain', text: ' beta ', matched: false },
    { type: 'plain', text: 'alpha', matched: 'active' },
  ])
})
