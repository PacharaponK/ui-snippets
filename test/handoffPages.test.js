import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { renderHandoffPageDocs } from '../server/handoffPageDocs.js'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import { customizeApiDocs } from '../src/data/customizeApiDocs.js'
import { handoffPages } from '../src/data/handoffPages.js'
import { copyState, fingerprint } from '../src/utils/copyTracker.js'
import { buildHandoffFiles } from '../src/utils/handoffFiles.js'
import { extractFileApi } from '../src/utils/sourceInspector.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const customizeRoot = path.join(root, 'src/examples/customize')
const pascal = id => id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('')
const entryPath = id => path.join(customizeRoot, id, `${pascal(id)}.vue`)
const componentIds = readdirSync(customizeRoot).filter(id => existsSync(entryPath(id)))

test('every page copies without mock data or a mention of this library', async () => {
  assert.equal(componentIds.length, 11)
  for (const id of componentIds) {
    const { workspaceFiles } = await collectWorkspaceFiles(entryPath(id))
    for (const file of workspaceFiles) {
      assert.doesNotMatch(file.path, /SeedData\.js$/, `${id} imports ${file.path}`)
      assert.doesNotMatch(file.sourceCode, /ui-snippets/i, `${file.path} mentions the library`)
    }
  }
})

test('buildHandoffFiles lists shared files first and the page itself last', () => {
  const files = buildHandoffFiles(['page/Page.vue', 'page/usePage.js', 'shared/tokens.css', 'part/Part.vue', 'shared/dateUtils.js'].map(item => ({ path: item })))
  assert.deepEqual(files.map(file => file.sourcePath), ['shared/dateUtils.js', 'shared/tokens.css', 'part/Part.vue', 'page/usePage.js', 'page/Page.vue'])
  assert.equal(files.at(-1).destPath, 'src/components/page/Page.vue')
})

test('handoff guides match the real props, events, and web example files', () => {
  for (const [id, page] of Object.entries(handoffPages)) {
    const api = extractFileApi(readFileSync(entryPath(id), 'utf8'), 'vue')
    const propNames = api.props.map(prop => prop.name)
    const emitNames = api.emits.map(item => item.name)
    for (const { prop } of page.data) {
      assert.ok(propNames.includes(prop.split(/[.[]/)[0]), `${id}: unknown prop ${prop}`)
    }
    for (const { name } of page.events ?? []) assert.ok(emitNames.includes(name.replace('@', '')), `${id}: unknown event ${name}`)
    for (const file of page.webFiles) {
      const source = readFileSync(path.join(root, 'docs/handoff/web', page.slug, file.path), 'utf8')
      assert.doesNotMatch(source, /ui-snippets|SeedData/i, `${page.slug}/${file.path}`)
      for (const { name } of file.path.startsWith('services/') && !file.path.includes('mappers') ? page.actions ?? [] : []) {
        assert.ok(source.includes(name), `${file.path} has no ${name}`)
      }
    }
  }
})

test('API docs cover every prop and event of each component', () => {
  for (const id of componentIds) {
    const api = extractFileApi(readFileSync(entryPath(id), 'utf8'), 'vue')
    const docs = customizeApiDocs[id]
    assert.deepEqual(Object.keys(docs.props ?? {}).sort(), api.props.map(prop => prop.name).sort(), id)
    assert.deepEqual(Object.keys(docs.emits ?? {}).sort(), api.emits.map(item => item.name).sort(), id)
    for (const shape of docs.dataShapes ?? []) assert.ok(existsSync(path.join(customizeRoot, shape.file)), `${id}: ${shape.file}`)
  }
})

test('generated page guides are in sync (run node scripts/build-handoff-pages.mjs)', async () => {
  for (const { slug, content } of await renderHandoffPageDocs()) {
    assert.equal(readFileSync(path.join(root, `docs/handoff/pages/${slug}.md`), 'utf8'), content, slug)
  }
})

test('copyState flags files that changed after they were copied', () => {
  const copied = { 'shared/tokens.css': fingerprint('a') }
  assert.equal(copyState(copied, 'shared/tokens.css', 'a'), 'copied')
  assert.equal(copyState(copied, 'shared/tokens.css', 'b'), 'outdated')
  assert.equal(copyState(copied, 'shared/dateUtils.js', 'a'), 'todo')
})
