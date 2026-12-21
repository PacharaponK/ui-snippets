import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import { annotateLineForIde, buildWorkspaceIndex, createFileNavigator } from '../src/utils/ideNavigation.js'
import {
  extractTranslationTables,
  findTranslationCalls,
  splitTokensForTranslationCalls,
} from '../src/utils/i18nInspector.js'
import { tokenizeFileLines } from '../src/utils/vueHighlight.js'

test('extractTranslationTables reads inline createTranslator tables', () => {
  const code = `import { createTranslator } from '../shared/customizeLocale'
const t = createTranslator({
  pageAria: {
    th: 'หน้าตาราง',
    en: 'Schedule page', // trailing comment
    ja: 'スケジュール',
  },
  'quoted-key': { th: 'ก', en: "It's \\"ok\\"", ja: 'あ' },
  plain: 'same text',
})`
  const tables = extractTranslationTables(code)
  const entries = tables.get('t')
  assert.ok(entries)
  assert.deepEqual(entries.get('pageAria'), {
    key: 'pageAria', th: 'หน้าตาราง', en: 'Schedule page', ja: 'スケジュール', lineNumber: 3,
  })
  assert.equal(entries.get('quoted-key').en, 'It\'s "ok"')
  assert.equal(entries.get('plain').ja, 'same text')
})

test('extractTranslationTables follows createTranslator(IDENT) to a const table', () => {
  const code = `const MESSAGES = {
  savedOt: { th: 'บันทึก OT ให้ {name}', en: 'Saved OT for {name}.', ja: '{name}の残業' },
}
const OTHER = { savedOt: { th: 'x', en: 'x', ja: 'x' } }
const t = createTranslator(MESSAGES)`
  const entries = extractTranslationTables(code).get('t')
  assert.equal(entries.get('savedOt').en, 'Saved OT for {name}.')
  assert.equal(entries.get('savedOt').lineNumber, 2)
})

test('findTranslationCalls locates t() calls in script and template attribute text', () => {
  const tables = new Map([['t', new Map([
    ['a', { key: 'a', th: 'ก', en: 'A', ja: 'あ', lineNumber: 2 }],
    ['b', { key: 'b', th: 'ข', en: 'B', ja: 'い', lineNumber: 3 }],
  ])]])
  const line = `  <Button :label="open ? t('a') : t('b', { n })" :title="format('a')" />`
  const calls = findTranslationCalls(line, tables)
  assert.deepEqual(calls.map(call => line.slice(call.start, call.end)), [`t('a')`, `t('b'`])
  assert.equal(findTranslationCalls(`x.t('a') + t(key) + t('missing')`, tables).length, 0)
})

test('splitTokensForTranslationCalls keeps text intact and tags only the call range', () => {
  const tokens = [{ type: 'attr', text: ':label' }, { type: 'punct', text: '=' }, { type: 'string', text: `"t('a')"` }]
  const text = tokens.map(token => token.text).join('')
  const calls = [{ start: text.indexOf('t('), end: text.indexOf(')') + 1, key: 'a' }]
  const result = splitTokensForTranslationCalls(tokens, calls)
  assert.equal(result.map(token => token.text).join(''), text)
  assert.deepEqual(result.filter(token => token.i18nCall).map(token => token.text), [`t('a')`])
  assert.ok(result.every(token => token.type))
})

test('IDE navigator attaches all three translations to t() calls in a real workspace', async () => {
  const absPath = fileURLToPath(new URL('../src/examples/customize/interpreter-schedule/InterpreterSchedule.vue', import.meta.url))
  const ws = await collectWorkspaceFiles(absPath)
  const index = buildWorkspaceIndex(ws.workspaceFiles)
  const entry = ws.workspaceFiles.find(file => file.role === 'entry')
  const resolve = createFileNavigator(entry, index)
  const lines = tokenizeFileLines(entry.sourceCode, entry.language)

  const targets = lines.flatMap(line => (
    annotateLineForIde(line.tokens, line, resolve)
      .filter(token => token.navTarget?.kind === 'i18n-key')
      .map(token => token.navTarget)
  ))
  const sidebar = targets.find(target => target.symbol === 'sidebarLabel')
  assert.ok(sidebar, 'expected a hoverable t(\'sidebarLabel\') call')
  assert.deepEqual(sidebar.translations, {
    th: 'ปฏิทิน & ตัวกรอง',
    en: 'Calendar & Filters',
    ja: 'カレンダー・フィルター',
  })
  assert.equal(sidebar.targetPath, entry.path)
  assert.match(lines[sidebar.lineNumber - 1].text, /^\s*sidebarLabel:/)
})
