import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from '../server/snippetSource.js'
import {
  buildArchitectureLayers,
  buildFileGraph,
  buildWorkspaceSetup,
  extractRequirements,
  groupWorkspaceFiles,
  summarizeCustomizeKit,
  summarizePackageNames,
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
    ['entry', 'shared', 'tokens', 'locale'],
  )
  assert.deepEqual(
    groups.find(group => group.role === 'locale').files.map(file => file.name),
    ['en.json', 'ja.json', 'th.json'],
  )
  assert.deepEqual(
    groups.find(group => group.role === 'shared').files.map(file => file.name),
    ['customizeLocale.js', 'dateUtils.js'],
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
    { name: 'Appointment Calendar', kind: 'component', tags: ['calendar', 'schedule', 'bootstrap'], ...calWs },
    { name: 'Mini Calendar', kind: 'component', tags: ['calendar', 'mini', 'bootstrap'], ...miniWs },
    { name: 'Interpreter Schedule', kind: 'page', tags: ['calendar', 'schedule', 'bootstrap'], ...calWs },
  ]

  const kit = summarizeCustomizeKit(entries)
  assert.equal(kit.componentCount, 3)
  assert.equal(kit.pageCount, 1)
  assert.equal(kit.componentOnlyCount, 2)
  // calWs has 20 files (including scheduleConstants.js + shared/usePageData.js + shared/ConfirmActionDialog.vue + shared/customizeLocale.js + shared/locales/{th,en,ja}.json), miniWs adds mini-calendar/MiniCalendar.vue (shared files overlap)
  assert.equal(kit.uniqueFileCount, 21)

  const dateUtils = kit.sharedFiles.find(file => file.path === 'shared/dateUtils.js')
  assert.deepEqual(dateUtils.usedByComponents, ['Appointment Calendar', 'Mini Calendar', 'Interpreter Schedule'])
  assert.equal(kit.filterTags.includes('bootstrap'), false)
  assert.equal(kit.filterTags[0], 'calendar')

  const miniAnatomy = summarizeWorkspaceAnatomy(entries[1])
  // MiniCalendar.vue + shared/customizeLocale.js + shared/dateUtils.js + shared/tokens.css + shared/locales/{th,en,ja}.json
  assert.equal(miniAnatomy.totalFiles, 7)
  assert.ok(miniAnatomy.chips.includes('2 shared'))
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

test('summarizePackageNames and buildWorkspaceSetup include echarts and icon CSS cleanly', async () => {
  const reportWs = await loadWorkspace('../src/examples/customize/interpreter-report/InterpreterReport.vue')
  const pkgs = summarizePackageNames(reportWs.externalDependencies, reportWs.workspaceFiles)

  assert.ok(pkgs.includes('echarts'))
  assert.ok(pkgs.includes('primevue'))
  assert.ok(pkgs.includes('bootstrap'))
  assert.ok(pkgs.includes('bootstrap-icons'))

  const setup = buildWorkspaceSetup({
    files: reportWs.workspaceFiles,
    externalDependencies: reportWs.externalDependencies,
  })
  assert.equal(setup.entryName, 'InterpreterReport')
  assert.equal(setup.entryPath, 'interpreter-report/InterpreterReport.vue')
  assert.match(setup.installCommand, /^npm install .*echarts/)
  assert.match(setup.cssImportsSnippet, /bootstrap-icons\/font\/bootstrap-icons\.css/)
  assert.match(setup.usageSnippet, /<InterpreterReport \/>/)
  assert.deepEqual(setup.seedFiles, [])
  assert.equal(setup.tokensFile?.path, 'shared/tokens.css')
})
