import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import {
  extractCssClassDefinitions,
  findClassAttributeRanges,
  findClassRangesByLine,
} from '../src/utils/cssClassIndex.js'
import { annotateLineForIde, buildWorkspaceIndex, createFileNavigator } from '../src/utils/ideNavigation.js'
import { tokenizeFileLines } from '../src/utils/vueHighlight.js'

const sfc = `<template>
  <div class="card is-open" :class="{
    'is-active': active,
    collapsed: !open,
  }">
    <span :class="['badge', on ? 'badge-on' : '']" />
  </div>
</template>

<style scoped>
/* .commented-out { } */
.card,
.parent .is-active:hover {
  background: url(x.png);
  margin: .5rem;
}
@media (max-width: 600px) {
  .badge { color: red; }
}
</style>`

test('extractCssClassDefinitions finds selector classes and skips comments, urls, and numbers', () => {
  const defs = extractCssClassDefinitions(sfc, 'vue')
  assert.deepEqual(defs.map(def => [def.className, def.lineNumber]), [
    ['card', 12], ['parent', 13], ['is-active', 13], ['badge', 18],
  ])
  assert.equal(defs[0].selector, '.card, .parent .is-active:hover')
})

test('findClassAttributeRanges reads static and bound class attributes', () => {
  const line = `<i class="bi bi-x" :class="[open ? 'is-open' : 'is-closed', { active: on }]" />`
  assert.deepEqual(findClassAttributeRanges(line).map(range => line.slice(range.start, range.end)), [
    'bi', 'bi-x', 'is-open', 'is-closed', 'active',
  ])
})

test('findClassRangesByLine handles :class objects spanning several lines', () => {
  const byLine = findClassRangesByLine(sfc, 'vue')
  const lines = sfc.split('\n')
  const names = [...byLine].map(([lineNumber, ranges]) => [lineNumber, ranges.map(r => lines[lineNumber - 1].slice(r.start, r.end))])
  assert.deepEqual(names, [
    [2, ['card', 'is-open']],
    [3, ['is-active']],
    [4, ['collapsed']],
    [6, ['badge', 'badge-on']],
  ])
})

test('IDE navigator links template classes to their CSS rule (same file first)', async () => {
  const absPath = fileURLToPath(new URL('../src/examples/customize/interpreter-schedule/InterpreterSchedule.vue', import.meta.url))
  const ws = await collectWorkspaceFiles(absPath)
  const index = buildWorkspaceIndex(ws.workspaceFiles)
  const entry = ws.workspaceFiles.find(file => file.role === 'entry')
  const resolve = createFileNavigator(entry, index)
  const lines = tokenizeFileLines(entry.sourceCode, entry.language)

  const annotated = lines.map(line => ({ line, tokens: annotateLineForIde(line.tokens, line, resolve) }))
  for (const { line, tokens } of annotated) {
    assert.equal(tokens.map(token => token.text).join(''), line.text)
  }
  const classTokens = annotated.flatMap(({ tokens }) => tokens.filter(token => token.navTarget?.kind === 'css-class'))
  const main = classTokens.find(token => token.text === 'schedule-page-main')
  assert.ok(main, 'expected schedule-page-main to link to CSS')
  assert.equal(main.navTarget.targetPath, entry.path)
  assert.match(lines[main.navTarget.lineNumber - 1].text, /\.schedule-page-main/)
  assert.ok(main.navTarget.matches.length >= 1)
  // Bootstrap utilities are not defined in the workspace, so they stay plain text
  assert.equal(classTokens.some(token => token.text === 'd-flex'), false)
})
