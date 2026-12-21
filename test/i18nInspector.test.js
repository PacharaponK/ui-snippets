import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import { createTranslator } from '../src/examples/customize/shared/customizeLocale.js'
import { annotateLineForIde, buildWorkspaceIndex, createFileNavigator } from '../src/utils/ideNavigation.js'
import {
  buildLocaleCatalog,
  extractTranslationTables,
  findTranslationCalls,
  parseLocaleBundle,
  resolveCatalogEntry,
  splitTokensForTranslationCalls,
} from '../src/utils/i18nInspector.js'

const customizeRoot = fileURLToPath(new URL('../src/examples/customize/', import.meta.url))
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

function bundle(obj) {
  return JSON.stringify(obj, null, 2) + '\n'
}

const sampleCatalog = buildLocaleCatalog([
  { path: 'shared/locales/th.json', sourceCode: bundle({ common: { cancel: 'ยกเลิก' }, Demo: { title: 'หัวข้อ {n}' } }) },
  { path: 'shared/locales/en.json', sourceCode: bundle({ common: { cancel: 'Cancel' }, Demo: { title: 'Title {n}' } }) },
  { path: 'shared/locales/ja.json', sourceCode: bundle({ common: { cancel: 'キャンセル' }, Demo: { title: 'タイトル {n}' } }) },
])

test('parseLocaleBundle indexes namespace keys with their line numbers', () => {
  const { messages, lines, keyAtLine } = parseLocaleBundle(bundle({ common: { cancel: 'Cancel' }, Demo: { title: 'Title' } }))
  assert.equal(messages.Demo.title, 'Title')
  assert.equal(lines.get('common.cancel'), 3)
  assert.equal(lines.get('Demo.title'), 6)
  assert.deepEqual(keyAtLine.get(6), { namespace: 'Demo', key: 'title', start: 4, end: 11 })
})

test('resolveCatalogEntry reads every locale and falls back to the common namespace', () => {
  const own = resolveCatalogEntry(sampleCatalog, 'Demo', 'title')
  assert.equal(own.namespace, 'Demo')
  assert.deepEqual([own.th, own.en, own.ja], ['หัวข้อ {n}', 'Title {n}', 'タイトル {n}'])
  assert.deepEqual(own.locations.ja, { path: 'shared/locales/ja.json', lineNumber: 6 })

  const shared = resolveCatalogEntry(sampleCatalog, 'Demo', 'cancel')
  assert.equal(shared.namespace, 'common')
  assert.equal(shared.ja, 'キャンセル')
  assert.equal(resolveCatalogEntry(sampleCatalog, 'Demo', 'missing'), null)

  const tables = extractTranslationTables(`const t = createTranslator('Demo')`, sampleCatalog)
  assert.equal(tables.get('t').get('cancel').en, 'Cancel')
})

test('createTranslator reads the shared locale JSON (namespace first, then common)', () => {
  const t = createTranslator('InterpreterSchedule')
  assert.equal(t('sidebarLabel', undefined, 'th'), 'ปฏิทิน & ตัวกรอง')
  assert.equal(t('sidebarLabel', undefined, 'en'), 'Calendar & Filters')
  assert.equal(t('sidebarLabel', undefined, 'ja'), 'カレンダー・フィルター')
  const common = createTranslator('AppointmentEditorDialog')
  assert.equal(common('cancel', undefined, 'en'), 'Cancel')
  assert.equal(common('unknownKey'), 'unknownKey')
})

async function listSourceFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(entries.map(entry => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? listSourceFiles(full) : [full]
  }))
  return nested.flat().filter(file => /\.(vue|js)$/.test(file))
}

test('locale JSON files share identical keys and cover every static t() call', async () => {
  const bundles = {}
  for (const locale of ['th', 'en', 'ja']) {
    bundles[locale] = JSON.parse(await readFile(path.join(customizeRoot, 'shared/locales', `${locale}.json`), 'utf8'))
  }
  const keysOf = obj => Object.entries(obj).flatMap(([ns, entries]) => Object.keys(entries).map(key => `${ns}.${key}`)).sort()
  assert.deepEqual(keysOf(bundles.en), keysOf(bundles.th))
  assert.deepEqual(keysOf(bundles.ja), keysOf(bundles.th))
  for (const locale of ['th', 'en', 'ja']) {
    for (const [ns, entries] of Object.entries(bundles[locale])) {
      for (const [key, text] of Object.entries(entries)) {
        assert.ok(typeof text === 'string' && text.length > 0, `${locale}.json ${ns}.${key} is empty`)
      }
    }
  }

  const missing = []
  let calls = 0
  for (const file of await listSourceFiles(customizeRoot)) {
    const source = await readFile(file, 'utf8')
    const namespace = source.match(/createTranslator\('([\w$]+)'\)/)?.[1]
    if (!namespace) continue
    for (const match of source.matchAll(/(?<![\w$.])t\(\s*'([\w$]+)'/g)) {
      calls += 1
      if (bundles.th[namespace]?.[match[1]] == null && bundles.th.common?.[match[1]] == null) {
        missing.push(`${path.relative(customizeRoot, file)} → ${namespace}.${match[1]}`)
      }
    }
  }
  assert.ok(calls > 500)
  assert.deepEqual(missing, [])
})

test('IDE navigator attaches all three translations to t() calls and JSON keys in a real workspace', async () => {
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
  assert.equal(sidebar.namespace, 'InterpreterSchedule')
  assert.equal(sidebar.targetPath, 'shared/locales/th.json')
  const thFile = ws.workspaceFiles.find(file => file.path === 'shared/locales/th.json')
  assert.match(thFile.sourceCode.split('\n')[sidebar.lineNumber - 1], /^\s*"sidebarLabel":/)
  const enLoc = sidebar.locations.en
  const enFile = ws.workspaceFiles.find(file => file.path === enLoc.path)
  assert.match(enFile.sourceCode.split('\n')[enLoc.lineNumber - 1], /"sidebarLabel": "Calendar & Filters"/)

  // Hovering a key inside ja.json shows the same three translations
  const jaFile = ws.workspaceFiles.find(file => file.path === 'shared/locales/ja.json')
  assert.equal(jaFile.role, 'locale')
  const jaResolve = createFileNavigator(jaFile, index)
  const jaLine = tokenizeFileLines(jaFile.sourceCode, jaFile.language).find(line => line.text.includes('"sidebarLabel"'))
  const jaTokens = annotateLineForIde(jaLine.tokens, jaLine, jaResolve)
  const keyToken = jaTokens.find(token => token.navTarget?.kind === 'i18n-key')
  assert.equal(keyToken.text, '"sidebarLabel"')
  assert.equal(keyToken.navTarget.translations.th, 'ปฏิทิน & ตัวกรอง')
  assert.equal(jaTokens.map(token => token.text).join(''), jaLine.text)
})
