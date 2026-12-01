import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { parseSfcBlocks, splitTokensForMatch, tokenizeSfcLines } from '../src/utils/vueHighlight.js'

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

test('tokenizeSfcLines preserves exact line text across AppointmentCalendar.vue', async () => {
  const source = await readFile(new URL('../src/examples/customize/AppointmentCalendar.vue', import.meta.url), 'utf8')
  const tokenized = tokenizeSfcLines(source)
  const rawLines = source.split(/\r?\n/)

  assert.equal(tokenized.length, rawLines.length)
  tokenized.forEach((entry, index) => {
    assert.equal(entry.lineNumber, index + 1)
    assert.equal(entry.tokens.map(token => token.text).join(''), rawLines[index])
  })

  const keywordToken = tokenized.flatMap(entry => entry.tokens).find(token => token.type === 'keyword' && token.text === 'import')
  assert.ok(keywordToken)
  const directiveToken = tokenized.flatMap(entry => entry.tokens).find(token => token.type === 'directive' && token.text === 'v-if')
  assert.ok(directiveToken)
  const varToken = tokenized.flatMap(entry => entry.tokens).find(token => token.type === 'var' && token.text.startsWith('--schedule-'))
  assert.ok(varToken)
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
