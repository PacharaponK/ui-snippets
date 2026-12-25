import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles, getSourceSections } from '../server/snippetSource.js'

test('finds the opening lines of top-level Vue blocks, including repeated styles', () => {
  const source = [
    '<!--',
    '<style>ignored</style>',
    '-->',
    '  <script setup>',
    'const tag = `<style>`',
    '</script>',
    '<script>export default {}</script>',
    '  <template',
    '    lang="html">',
    '    <div><template v-if="true">Nested</template></div>',
    '  </template>',
    '<style scoped></style>',
    '  <style>.example { color: red }</style>',
  ].join('\r\n')

  assert.deepEqual(getSourceSections(source), [
    { label: 'Script setup', lineIndex: 3 },
    { label: 'Script', lineIndex: 6 },
    { label: 'Template', lineIndex: 7 },
    { label: 'Style 1', lineIndex: 11 },
    { label: 'Style 2', lineIndex: 12 },
  ])
})

test('collectWorkspaceFiles auto-traces only dependencies used by each customize component', async () => {
  const miniPath = fileURLToPath(new URL('../src/examples/customize/mini-calendar/MiniCalendar.vue', import.meta.url))
  const miniWs = await collectWorkspaceFiles(miniPath)
  const miniPaths = miniWs.workspaceFiles.map(file => file.path)

  assert.ok(miniPaths.includes('mini-calendar/MiniCalendar.vue'))
  assert.ok(miniPaths.includes('shared/dateUtils.js'))
  assert.equal(miniPaths.some(item => item.startsWith('appointment-calendar/')), false)
  assert.equal(miniPaths.includes('shared/scheduleHelpers.js'), false)

  const miniEntry = miniWs.workspaceFiles.find(file => file.role === 'entry')
  assert.equal(miniEntry.imports['../shared/dateUtils'], 'shared/dateUtils.js')

  const calPath = fileURLToPath(new URL('../src/examples/customize/appointment-calendar/AppointmentCalendar.vue', import.meta.url))
  const calWs = await collectWorkspaceFiles(calPath)
  const calPaths = calWs.workspaceFiles.map(file => file.path)

  for (const expected of [
    'appointment-calendar/AppointmentCalendar.vue',
    'appointment-calendar/useCalendarSchedule.js',
    'appointment-calendar/scheduleLayout.js',
    'appointment-calendar/useScheduleDrag.js',
    'appointment-calendar/scheduleConstants.js',
    'appointment-calendar/CalendarDayView.vue',
    'appointment-calendar/CalendarWeekView.vue',
    'appointment-calendar/CalendarMonthView.vue',
    'appointment-calendar/CalendarOverviewView.vue',
    'appointment-calendar/AppointmentDetailsDialog.vue',
    'appointment-calendar/AppointmentEditorDialog.vue',
    'shared/tokens.css',
    'shared/dateUtils.js',
    'shared/scheduleHelpers.js',
  ]) {
    assert.ok(calPaths.includes(expected), `Expected ${expected} in AppointmentCalendar workspace`)
  }
  assert.deepEqual(calWs.externalDependencies, [
    'primevue/avatar',
    'primevue/button',
    'primevue/dialog',
    'primevue/inputtext',
    'primevue/message',
    'primevue/select',
    'primevue/selectbutton',
    'primevue/skeleton',
    'primevue/tag',
    'primevue/textarea',
    'primevue/toggleswitch',
    'primevue/usetoast',
    'vue',
  ])

  const kpiPath = fileURLToPath(new URL('../src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue', import.meta.url))
  const kpiWs = await collectWorkspaceFiles(kpiPath)
  const kpiPaths = kpiWs.workspaceFiles.map(file => file.path)
  assert.deepEqual([...kpiPaths].sort(), [
    'schedule-kpi-cards/ScheduleKpiCards.vue',
    'shared/customizeLocale.js',
    'shared/locales/en.json',
    'shared/locales/ja.json',
    'shared/locales/th.json',
    'shared/tokens.css',
  ])
  assert.deepEqual(kpiWs.externalDependencies, [
    'primevue/progressbar',
    'primevue/selectbutton',
    'primevue/skeleton',
    'primevue/tag',
    'vue',
  ])

  const shellPath = fileURLToPath(new URL('../src/examples/customize/workspace-app-shell/WorkspaceAppShell.vue', import.meta.url))
  const shellWs = await collectWorkspaceFiles(shellPath)
  assert.deepEqual(shellWs.workspaceFiles.map(file => file.path).sort(), [
    'shared/customizeLocale.js',
    'shared/locales/en.json',
    'shared/locales/ja.json',
    'shared/locales/th.json',
    'shared/tokens.css',
    'shared/usePageData.js',
    'workspace-app-shell/NotificationPopover.vue',
    'workspace-app-shell/WorkspaceAppShell.vue',
    'workspace-app-shell/shellNavigation.js',
  ])

  const evalPath = fileURLToPath(new URL('../src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue', import.meta.url))
  const evalWs = await collectWorkspaceFiles(evalPath)
  assert.ok(evalWs.workspaceFiles.map(file => file.path).includes('shared/scheduleHelpers.js'))
  assert.ok(evalWs.workspaceFiles.map(file => file.path).includes('interpreter-evaluation/EvaluationFormCard.vue'))
  assert.ok(evalWs.workspaceFiles.map(file => file.path).includes('interpreter-evaluation/useInterpreterEvaluation.js'))

  const mgmtPath = fileURLToPath(new URL('../src/examples/customize/interpreter-management/InterpreterManagement.vue', import.meta.url))
  const mgmtWs = await collectWorkspaceFiles(mgmtPath)
  assert.ok(mgmtWs.workspaceFiles.map(file => file.path).includes('shared/scheduleHelpers.js'))
  assert.ok(mgmtWs.workspaceFiles.map(file => file.path).includes('interpreter-management/OtFlexTabPanel.vue'))
  assert.ok(mgmtWs.workspaceFiles.map(file => file.path).includes('interpreter-management/LeaveTabPanel.vue'))
  assert.ok(mgmtWs.workspaceFiles.map(file => file.path).includes('interpreter-management/ManagementKpiCards.vue'))
  assert.ok(mgmtWs.workspaceFiles.map(file => file.path).includes('interpreter-management/ManagementTabs.vue'))
  assert.ok(mgmtWs.externalDependencies.includes('primevue/datatable'))
  assert.ok(mgmtWs.externalDependencies.includes('primevue/usetoast'))

  const reportPath = fileURLToPath(new URL('../src/examples/customize/interpreter-report/InterpreterReport.vue', import.meta.url))
  const reportWs = await collectWorkspaceFiles(reportPath)
  const reportFiles = reportWs.workspaceFiles.map(file => file.path)
  for (const expected of [
    'interpreter-report/InterpreterActionsDrawer.vue',
    'interpreter-report/ReportChart.vue',
    'interpreter-report/ReportHoursTable.vue',
    'interpreter-report/reportMetrics.js',
    'interpreter-report/reportHelpers.js',
    'shared/scheduleHelpers.js',
    'shared/tokens.css',
  ]) {
    assert.ok(reportFiles.includes(expected), expected)
  }
  assert.ok(reportWs.externalDependencies.includes('echarts/core'))
  assert.ok(reportWs.externalDependencies.includes('primevue/datatable'))
  assert.ok(reportWs.externalDependencies.includes('primevue/drawer'))
  assert.ok(reportWs.externalDependencies.includes('primevue/radiobutton'))

  const fbPath = fileURLToPath(new URL('../src/examples/customize/interpreter-feedback/InterpreterFeedback.vue', import.meta.url))
  const fbWs = await collectWorkspaceFiles(fbPath)
  const fbFiles = fbWs.workspaceFiles.map(file => file.path)
  for (const expected of [
    'interpreter-feedback/InterpreterFeedback.vue',
    'interpreter-feedback/FeedbackTable.vue',
    'interpreter-feedback/FeedbackTrendPanel.vue',
    'interpreter-feedback/feedbackChartOptions.js',
    'interpreter-report/ReportChart.vue',
    'interpreter-feedback/FeedbackCommentsPanel.vue',
    'interpreter-feedback/feedbackMetrics.js',
    'interpreter-feedback/useInterpreterFeedback.js',
    'shared/scheduleHelpers.js',
    'shared/tokens.css',
  ]) {
    assert.ok(fbFiles.includes(expected), expected)
  }
  assert.ok(fbWs.externalDependencies.includes('primevue/datatable'))
  assert.ok(fbWs.externalDependencies.includes('primevue/selectbutton'))
  assert.ok(fbWs.externalDependencies.includes('echarts/core'))

  const schedPagePath = fileURLToPath(new URL('../src/examples/customize/interpreter-schedule/InterpreterSchedule.vue', import.meta.url))
  const schedPageWs = await collectWorkspaceFiles(schedPagePath)
  const schedPageFiles = schedPageWs.workspaceFiles.map(file => file.path)
  for (const expected of [
    'interpreter-schedule/InterpreterSchedule.vue',
    'interpreter-schedule/useInterpreterSchedule.js',
    'appointment-calendar/AppointmentCalendar.vue',
    'schedule-kpi-cards/ScheduleKpiCards.vue',
    'mini-calendar/MiniCalendar.vue',
    'schedule-filter-panel/ScheduleFilterPanel.vue',
    'shared/scheduleHelpers.js',
    'shared/dateUtils.js',
    'shared/tokens.css',
  ]) {
    assert.ok(schedPageFiles.includes(expected), `Expected ${expected} in InterpreterSchedule workspace`)
  }

  const settingsPath = fileURLToPath(new URL('../src/examples/customize/interpreter-settings/InterpreterSettings.vue', import.meta.url))
  const settingsWs = await collectWorkspaceFiles(settingsPath)
  const settingsFiles = settingsWs.workspaceFiles.map(file => file.path)
  for (const expected of [
    'interpreter-settings/InterpreterSettings.vue',
    'interpreter-settings/LunchSlotCard.vue',
    'interpreter-settings/SpecialHolidaysCard.vue',
    'interpreter-settings/ActingManagerCard.vue',
    'interpreter-settings/ProfileSettingsCard.vue',
    'interpreter-settings/EvaluationFormSettingsCard.vue',
    'interpreter-settings/settingsHelpers.js',
    'interpreter-settings/useInterpreterSettings.js',
    'shared/ConfirmActionDialog.vue',
    'shared/customizeLocale.js',
    'shared/dateUtils.js',
    'shared/tokens.css',
    'shared/locales/th.json',
    'shared/locales/en.json',
    'shared/locales/ja.json',
  ]) {
    assert.ok(settingsFiles.includes(expected), `Expected ${expected} in InterpreterSettings workspace`)
  }
  assert.equal(settingsFiles.length, 15)
  assert.equal(settingsFiles.includes('interpreter-settings/settingsSeedData.js'), false)
  assert.equal(settingsFiles.includes('shared/scheduleHelpers.js'), false)
  assert.equal(settingsFiles.some(file => file.startsWith('interpreter-evaluation/')), false)
})

test('collectWorkspaceFiles handles circular JS imports without infinite recursion', async () => {
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'snippet-cycle-'))
  try {
    await mkdir(path.join(tmpDir, 'comp'), { recursive: true })
    await mkdir(path.join(tmpDir, 'shared'), { recursive: true })
    await writeFile(
      path.join(tmpDir, 'comp/Entry.vue'),
      `<script setup>\nimport { a } from '../shared/a'\n</script>\n<template><div>{{ a }}</div></template>\n`,
    )
    await writeFile(path.join(tmpDir, 'shared/a.js'), `import { b } from './b.js'\nexport const a = b + 1\n`)
    await writeFile(path.join(tmpDir, 'shared/b.js'), `import { a } from './a.js'\nexport const b = 2\n`)

    const ws = await collectWorkspaceFiles(path.join(tmpDir, 'comp/Entry.vue'), { rootDir: tmpDir })
    assert.deepEqual(
      ws.workspaceFiles.map(file => file.path).sort(),
      ['comp/Entry.vue', 'shared/a.js', 'shared/b.js'],
    )
  } finally {
    await rm(tmpDir, { recursive: true, force: true })
  }
})
