import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import {
  buildArchitectureLayers,
  buildFileGraph,
  extractRequirements,
  groupWorkspaceFiles,
  summarizeCustomizeKit,
  summarizeWorkspaceAnatomy,
} from '../src/utils/workspaceAnatomy.js'

async function loadWorkspace(relPath) {
  const absPath = fileURLToPath(new URL(relPath, import.meta.url))
  return collectWorkspaceFiles(absPath)
}

test('buildFileGraph computes direct uses and reverse usedBy edges accurately', async () => {
  const calWs = await loadWorkspace('../src/examples/customize/appointment-calendar/AppointmentCalendar.vue')
  const graph = buildFileGraph(calWs.workspaceFiles)

  assert.ok(graph['appointment-calendar/AppointmentCalendar.vue'].uses.includes('appointment-calendar/useCalendarSchedule.js'))
  assert.ok(graph['appointment-calendar/AppointmentCalendar.vue'].uses.includes('shared/tokens.css'))
  assert.deepEqual(graph['appointment-calendar/AppointmentCalendar.vue'].usedBy, [])

  assert.deepEqual(
    graph['appointment-calendar/useCalendarSchedule.js'].usedBy,
    ['appointment-calendar/AppointmentCalendar.vue'],
  )
  assert.ok(
    graph['appointment-calendar/useCalendarSchedule.js'].uses.includes('appointment-calendar/useScheduleDrag.js'),
  )
  assert.ok(
    graph['appointment-calendar/scheduleLayout.js'].usedBy.includes('appointment-calendar/CalendarDayView.vue'),
  )
  assert.ok(
    graph['shared/dateUtils.js'].usedBy.includes('appointment-calendar/scheduleLayout.js'),
  )
  assert.ok(
    graph['shared/dateUtils.js'].usedBy.includes('appointment-calendar/useCalendarSchedule.js'),
  )
})

test('groupWorkspaceFiles preserves canonical role order and omits empty groups', async () => {
  const miniWs = await loadWorkspace('../src/examples/customize/mini-calendar/MiniCalendar.vue')
  const groups = groupWorkspaceFiles(miniWs.workspaceFiles)

  assert.deepEqual(
    groups.map(group => group.role),
    ['entry', 'shared', 'tokens'],
  )
  assert.deepEqual(
    groups.find(group => group.role === 'shared').files.map(file => file.name),
    ['dateUtils.js'],
  )
})

test('extractRequirements detects PrimeVue components, Bootstrap, Bootstrap Icons, and shared tokens', async () => {
  const calWs = await loadWorkspace('../src/examples/customize/appointment-calendar/AppointmentCalendar.vue')
  const reqs = extractRequirements({
    ...calWs,
    tags: ['calendar', 'bootstrap'],
  })

  const byId = Object.fromEntries(reqs.map(item => [item.id, item]))
  assert.equal(byId.vue.label, 'Vue 3')
  assert.ok(byId.primevue.detail.includes('Button'))
  assert.ok(byId.primevue.detail.includes('SelectButton'))
  assert.ok(byId.primevue.detail.includes('Dialog'))
  assert.equal(byId.bootstrap.label, 'Bootstrap 5')
  assert.equal(byId['bootstrap-icons'].label, 'Bootstrap Icons')
  assert.equal(byId.tokens.detail, 'shared/tokens.css (.schedule-theme)')
})

test('summarizeCustomizeKit counts unique files across components without double-counting shared files', async () => {
  const [calWs, miniWs] = await Promise.all([
    loadWorkspace('../src/examples/customize/appointment-calendar/AppointmentCalendar.vue'),
    loadWorkspace('../src/examples/customize/mini-calendar/MiniCalendar.vue'),
  ])

  const entries = [
    { name: 'Appointment Calendar', tags: ['calendar', 'schedule', 'bootstrap'], ...calWs },
    { name: 'Mini Calendar', tags: ['calendar', 'mini', 'bootstrap'], ...miniWs },
  ]

  const kit = summarizeCustomizeKit(entries)
  assert.equal(kit.componentCount, 2)
  // calWs has 15 files (including AutoBalanceSidebar.vue), miniWs adds mini-calendar/MiniCalendar.vue (shared/dateUtils.js overlaps)
  assert.equal(kit.uniqueFileCount, 16)

  const dateUtils = kit.sharedFiles.find(file => file.path === 'shared/dateUtils.js')
  assert.deepEqual(dateUtils.usedByComponents, ['Appointment Calendar', 'Mini Calendar'])
  assert.equal(kit.filterTags.includes('bootstrap'), false)
  assert.equal(kit.filterTags[0], 'calendar')

  const miniAnatomy = summarizeWorkspaceAnatomy(entries[1])
  // MiniCalendar.vue + shared/dateUtils.js + shared/tokens.css (ธีม indigo)
  assert.equal(miniAnatomy.totalFiles, 3)
  assert.ok(miniAnatomy.chips.includes('1 shared'))
})

test('buildArchitectureLayers organizes workspace files into ordered dependency layers', async () => {
  const [calWs, miniWs] = await Promise.all([
    loadWorkspace('../src/examples/customize/appointment-calendar/AppointmentCalendar.vue'),
    loadWorkspace('../src/examples/customize/mini-calendar/MiniCalendar.vue'),
  ])

  const calLayers = buildArchitectureLayers(calWs.workspaceFiles)
  assert.deepEqual(calLayers.map(layer => layer.id), ['entry', 'views', 'logic', 'foundation'])
  assert.ok(calLayers.find(l => l.id === 'logic').nodes.some(n => n.name === 'scheduleLayout.js'))

  const miniLayers = buildArchitectureLayers(miniWs.workspaceFiles)
  assert.deepEqual(miniLayers.map(layer => layer.id), ['entry', 'foundation'])
})
