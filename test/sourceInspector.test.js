import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { extractFileApi, extractFileOutline, findFocusRange } from '../src/utils/sourceInspector.js'

test('extractFileOutline detects sections, functions, computed refs, and CSS sections', async () => {
  const [composableSrc, calendarSrc, tokensSrc] = await Promise.all([
    readFile(new URL('../src/examples/customize/appointment-calendar/useCalendarSchedule.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/examples/customize/appointment-calendar/AppointmentCalendar.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/examples/customize/shared/tokens.css', import.meta.url), 'utf8'),
  ])

  const composableOutline = extractFileOutline(composableSrc, 'js')
  assert.ok(composableOutline.some(item => item.kind === 'section' && item.label.includes('สถานะหลัก')))
  assert.ok(composableOutline.some(item => item.kind === 'export' && item.label === 'useCalendarSchedule()'))

  const vueOutline = extractFileOutline(calendarSrc, 'vue')
  assert.ok(vueOutline.some(item => item.kind === 'section' && item.label.includes('Dialog')))
  assert.ok(vueOutline.some(item => item.kind === 'computed' && item.label === 'inspectedStaff'))
  assert.ok(vueOutline.some(item => item.kind === 'function' && item.label === 'inspectEntry()'))

  const cssOutline = extractFileOutline(tokensSrc, 'css')
  assert.ok(cssOutline.some(item => item.kind === 'style' && item.label.includes('พาเลตต์สี')))
})

test('extractFileApi parses Vue props/emits, JS exports, and CSS tokens with color swatches', async () => {
  const [dayViewSrc, layoutSrc, tokensSrc] = await Promise.all([
    readFile(new URL('../src/examples/customize/appointment-calendar/CalendarDayView.vue', import.meta.url), 'utf8'),
    readFile(new URL('../src/examples/customize/appointment-calendar/scheduleLayout.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/examples/customize/shared/tokens.css', import.meta.url), 'utf8'),
  ])

  const dayViewApi = extractFileApi(dayViewSrc, 'vue')
  assert.deepEqual(
    dayViewApi.props.map(prop => prop.name),
    ['staffSchedule', 'todayKey', 'now', 'currentMinute', 'dragHoverTarget', 'roleMode', 'currentCustomerName', 'lastMovedId', 'previewOverlay'],
  )
  assert.equal(dayViewApi.props.find(prop => prop.name === 'staffSchedule')?.required, true)
  assert.equal(dayViewApi.emits.length, 6)
  assert.ok(dayViewApi.emits.some(em => em.name === 'drop-slot'))

  const layoutApi = extractFileApi(layoutSrc, 'js')
  assert.ok(layoutApi.exports.some(exp => exp.name === 'effectiveStatus' && exp.kind === 'function'))
  assert.ok(layoutApi.exports.some(exp => exp.name === 'hasScheduleConflict' && exp.kind === 'function'))

  const tokensApi = extractFileApi(tokensSrc, 'css')
  const accent = tokensApi.tokens.find(tok => tok.name === '--sched-accent')
  assert.ok(accent)
  assert.equal(accent.swatchColor, '#4f46e5')
  assert.equal(accent.scope, '.schedule-theme')
})

test('findFocusRange locates matching line and expands balanced block ranges', async () => {
  const [seedSrc, composableSrc] = await Promise.all([
    readFile(new URL('../src/examples/customize/appointment-calendar/calendarSeedData.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/examples/customize/appointment-calendar/useCalendarSchedule.js', import.meta.url), 'utf8'),
  ])

  const lunchRange = findFocusRange(seedSrc, 'lunchStart')
  assert.ok(lunchRange)
  assert.ok(lunchRange.matchedLine >= 1)
  assert.ok(lunchRange.endLine >= lunchRange.startLine)

  const saveRange = findFocusRange(composableSrc, 'function saveEntry')
  assert.ok(saveRange)
  assert.equal(saveRange.startLine, saveRange.matchedLine)
  assert.ok(saveRange.endLine > saveRange.startLine)
  assert.equal(findFocusRange(seedSrc, 'definitelyNotPresentToken'), null)
})
