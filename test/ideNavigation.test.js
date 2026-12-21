import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import {
  annotateLineForIde,
  buildWorkspaceIndex,
  createFileNavigator,
  extractImportedBindings,
} from '../src/utils/ideNavigation.js'
import { tokenizeFileLines } from '../src/utils/vueHighlight.js'

async function loadWorkspace(relPath) {
  const absPath = fileURLToPath(new URL(relPath, import.meta.url))
  return collectWorkspaceFiles(absPath)
}

test('extractImportedBindings resolves default, named, and aliased relative imports', () => {
  const code = `<script setup>
import MiniCalendar from '../mini-calendar/MiniCalendar.vue'
import { staff, statusItems as statuses } from '../shared/scheduleData'
import Button from 'primevue/button'
</script>`
  const imports = {
    '../mini-calendar/MiniCalendar.vue': 'mini-calendar/MiniCalendar.vue',
    '../shared/scheduleData': 'shared/scheduleData.js',
  }

  const map = extractImportedBindings(code, 'vue', imports)
  assert.equal(map.get('MiniCalendar')?.targetPath, 'mini-calendar/MiniCalendar.vue')
  assert.equal(map.get('MiniCalendar')?.exportedName, 'default')
  assert.equal(map.get('staff')?.targetPath, 'shared/scheduleData.js')
  assert.equal(map.get('staff')?.exportedName, 'staff')
  assert.equal(map.get('statuses')?.targetPath, 'shared/scheduleData.js')
  assert.equal(map.get('statuses')?.exportedName, 'statusItems')
  assert.equal(map.has('Button'), false)
})

test('createFileNavigator resolves component tags, imported symbols, local functions, and CSS vars', async () => {
  const ws = await loadWorkspace('../src/examples/customize/interpreter-schedule/InterpreterSchedule.vue')
  const index = buildWorkspaceIndex(ws.workspaceFiles)
  const entry = ws.workspaceFiles.find(file => file.role === 'entry')
  const resolve = createFileNavigator(entry, index)
  const lines = tokenizeFileLines(entry.sourceCode, entry.language)

  // Component tag in <template>: <MiniCalendar ... />
  const miniLine = lines.find(line => line.text.includes('<MiniCalendar'))
  const miniAnnotated = annotateLineForIde(miniLine.tokens, miniLine, resolve)
  const miniTag = miniAnnotated.find(token => token.text === 'MiniCalendar')
  assert.equal(miniTag?.navTarget?.kind, 'component-tag')
  assert.equal(miniTag?.navTarget?.targetPath, 'mini-calendar/MiniCalendar.vue')

  // Import string in <script setup>
  const importLine = lines.find(line => line.text.includes('AppointmentCalendar.vue'))
  const importAnnotated = annotateLineForIde(importLine.tokens, importLine, resolve)
  const importStr = importAnnotated.find(token => token.type === 'string')
  assert.equal(importStr?.navTarget?.kind, 'import-path')
  assert.equal(importStr?.navTarget?.targetPath, 'appointment-calendar/AppointmentCalendar.vue')

  // Imported symbol in CalendarDayView -> jumps to exact export line in scheduleLayout.js
  const dayView = ws.workspaceFiles.find(file => file.path === 'appointment-calendar/CalendarDayView.vue')
  const dayResolve = createFileNavigator(dayView, index)
  const dayLines = tokenizeFileLines(dayView.sourceCode, dayView.language)
  const effectiveLine = dayLines.find(line => line.text.includes('effectiveStatus('))
  const effectiveAnnotated = annotateLineForIde(effectiveLine.tokens, effectiveLine, dayResolve)
  const effectiveToken = effectiveAnnotated.find(token => token.text === 'effectiveStatus')
  assert.equal(effectiveToken?.navTarget?.kind, 'import-symbol')
  assert.equal(effectiveToken?.navTarget?.targetPath, 'appointment-calendar/scheduleLayout.js')
  assert.ok(effectiveToken.navTarget.lineNumber > 1)

  // CSS custom property in CalendarDayView -> resolves to shared/tokens.css
  const cssVarLine = dayLines.find(line => line.text.includes('--sched-slot-height'))
  const cssVarAnnotated = annotateLineForIde(cssVarLine.tokens, cssVarLine, dayResolve)
  const cssVarToken = cssVarAnnotated.find(token => token.text === '--sched-slot-height')
  assert.equal(cssVarToken?.navTarget?.kind, 'css-var')
  assert.equal(cssVarToken?.navTarget?.targetPath, 'shared/tokens.css')
  assert.ok(cssVarToken.navTarget.lineNumber >= 1)
})
