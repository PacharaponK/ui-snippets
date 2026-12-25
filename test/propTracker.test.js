import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import { annotateLineForIde, buildWorkspaceIndex, createFileNavigator } from '../src/utils/ideNavigation.js'
import {
  attributeToProp,
  buildPropIndex,
  extractPropDefinitions,
  scanExpressionIdentifiers,
} from '../src/utils/propTracker.js'
import { tokenizeFileLines } from '../src/utils/vueHighlight.js'

const child = `<template>
  <div :class="{ active: open }" :title="props.label">
    {{ label }} {{ item.open }}
    <span v-for="row in rows" :key="row">{{ row }}</span>
  </div>
</template>

<script setup>
const props = defineProps({
  /** หัวข้อ */
  label: { type: String, required: true },
  open: { type: Boolean, default: false },
  rows: Array,
  row: String,
})
const upper = props.label.toUpperCase()
</script>`

const parent = `<template>
  <ChildCard
    :label="title"
    open
    v-model:rows="list"
    @close="done"
  />
  <child-card label="x" class="y" />
</template>

<script setup>
import ChildCard from './ChildCard.vue'
const title = 'T'
</script>`

test('extractPropDefinitions reads defineProps keys, types and the props variable', () => {
  const { propsVar, props } = extractPropDefinitions(child)
  assert.equal(propsVar, 'props')
  assert.deepEqual([...props.keys()], ['label', 'open', 'rows', 'row'])
  assert.equal(props.get('label').required, true)
  assert.equal(props.get('label').lineNumber, 11)
})

test('scanExpressionIdentifiers skips strings, object keys and reports member owners', () => {
  const text = `{ active: open, 'x-y': label } + props.label + \`a-\${count}\``
  const found = scanExpressionIdentifiers(text, 0, text.length).map(item => `${item.objectName ? item.objectName + '.' : ''}${item.name}`)
  assert.deepEqual(found, ['open', 'label', 'props', 'props.label', 'count'])
})

test('attributeToProp maps bound, static and v-model attributes to camelCase props', () => {
  assert.deepEqual(attributeToProp(':initial-role'), { prop: 'initialRole', offset: 1, length: 12 })
  assert.deepEqual(attributeToProp('v-model:rows'), { prop: 'rows', offset: 8, length: 4 })
  assert.equal(attributeToProp('v-model').prop, 'modelValue')
  assert.equal(attributeToProp('@close'), null)
})

test('buildPropIndex tracks definitions, script/template usages and parent attributes', () => {
  const files = [
    { path: 'card/ChildCard.vue', name: 'ChildCard.vue', language: 'vue', sourceCode: child },
    { path: 'card/Parent.vue', name: 'Parent.vue', language: 'vue', sourceCode: parent },
  ]
  const index = buildPropIndex(files, {
    resolveComponent: (file, tag) => (file.path === 'card/Parent.vue' && (tag === 'ChildCard' || tag === 'child-card') ? 'card/ChildCard.vue' : null),
  })
  const label = index.usages.get('card/ChildCard.vue#label').map(item => `${item.path.split('/')[1]}:${item.lineNumber}:${item.role}`)
  assert.deepEqual(label, [
    'ChildCard.vue:2:template', 'ChildCard.vue:3:template', 'ChildCard.vue:16:script',
    'Parent.vue:3:parent-attr', 'Parent.vue:8:parent-attr',
  ])
  // `item.open` is a member of another object, and `row` is shadowed by the v-for alias
  assert.deepEqual(
    index.usages.get('card/ChildCard.vue#open').map(item => `${item.path.split('/')[1]}:${item.lineNumber}:${item.role}`),
    ['ChildCard.vue:2:template', 'Parent.vue:4:parent-attr'],
  )
  assert.equal(index.usages.get('card/ChildCard.vue#row'), undefined)
  assert.ok(index.usages.get('card/ChildCard.vue#rows').some(item => item.role === 'parent-attr'))
  // `open` passed as a static boolean attribute, `class` is not a prop
  const parentLines = index.rangesByPath.get('card/Parent.vue')
  assert.equal(parentLines.get(4)[0].prop, 'open')
  assert.equal(parentLines.get(8).length, 1)
})

test('prop positions are the same for CRLF files', () => {
  const files = eol => [{ path: 'card/ChildCard.vue', role: 'entry', language: 'vue', sourceCode: child.replaceAll('\n', eol) }]
  assert.deepEqual(buildPropIndex(files('\r\n')).rangesByPath, buildPropIndex(files('\n')).rangesByPath)
})

test('IDE navigator marks props in a real workspace without changing line text', async () => {
  const absPath = fileURLToPath(new URL('../src/examples/customize/interpreter-schedule/InterpreterSchedule.vue', import.meta.url))
  const ws = await collectWorkspaceFiles(absPath)
  const index = buildWorkspaceIndex(ws.workspaceFiles)
  const props = []
  for (const path of ['interpreter-schedule/InterpreterSchedule.vue', 'appointment-calendar/AppointmentCalendar.vue']) {
    const file = ws.workspaceFiles.find(item => item.path === path)
    const resolve = createFileNavigator(file, index)
    for (const line of tokenizeFileLines(file.sourceCode, file.language)) {
      const tokens = annotateLineForIde(line.tokens, line, resolve)
      assert.equal(tokens.map(token => token.text).join(''), line.text)
      props.push(...tokens.filter(token => token.navTarget?.kind === 'prop').map(token => token.navTarget))
    }
  }
  const roles = new Set(props.map(target => target.role))
  for (const role of ['definition', 'script', 'template', 'parent-attr']) assert.ok(roles.has(role), `missing ${role}`)
  const toChild = props.find(target => target.role === 'parent-attr' && target.symbol === 'modelValue')
  assert.equal(toChild.ownerName, 'MiniCalendar.vue')
  assert.equal(toChild.prop.isModel, true)
})
