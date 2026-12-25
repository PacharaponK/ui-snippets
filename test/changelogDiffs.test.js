import assert from 'node:assert/strict'
import { test } from 'node:test'
import { collectChangelogDiffs } from '../server/changelogDiffs.js'
import { handoffChangelogSpecs } from '../src/data/handoffChangelogSpecs.js'
import { parseUnifiedDiff } from '../src/utils/unifiedDiff.js'

test('parseUnifiedDiff tracks hunk headers, line numbers, additions, deletions, and new-file status', () => {
  const patch = [
    'diff --git a/a.js b/a.js',
    'new file mode 100644',
    '--- /dev/null',
    '+++ b/a.js',
    '@@ -0,0 +1,3 @@',
    '+const a = 1',
    '+const b = 2',
    '+export { a, b }',
  ].join('\n')

  const parsed = parseUnifiedDiff(patch)
  assert.equal(parsed.status, 'added')
  assert.equal(parsed.additions, 3)
  assert.equal(parsed.deletions, 0)
  assert.equal(parsed.hunks.length, 1)
  assert.deepEqual(
    parsed.hunks[0].lines.map(line => [line.type, line.oldLine, line.newLine, line.text]),
    [
      ['add', null, 1, 'const a = 1'],
      ['add', null, 2, 'const b = 2'],
      ['add', null, 3, 'export { a, b }'],
    ],
  )

  const modPatch = [
    'diff --git a/b.js b/b.js',
    '--- a/b.js',
    '+++ b/b.js',
    '@@ -10,3 +10,4 @@ function demo() {',
    ' const keep = true',
    '-const oldVal = 1',
    '+const newVal = 2',
    '+const extra = 3',
  ].join('\n')

  const mod = parseUnifiedDiff(modPatch)
  assert.equal(mod.status, 'modified')
  assert.equal(mod.additions, 2)
  assert.equal(mod.deletions, 1)
  assert.deepEqual(
    mod.hunks[0].lines.map(line => [line.type, line.oldLine, line.newLine]),
    [
      ['context', 10, 10],
      ['del', 11, null],
      ['add', null, 11],
      ['add', null, 12],
    ],
  )
})

test('collectChangelogDiffs extracts real per-file git diffs for changelog entries', () => {
  const diffs = collectChangelogDiffs(handoffChangelogSpecs)
  const composableEntry = diffs['page-composables']
  assert.equal(Object.keys(composableEntry).length, 9)
  assert.equal(composableEntry['interpreter-schedule/useInterpreterSchedule.js'].status, 'added')

  const handoffEntry = diffs['all-pages-handoff-ready']
  assert.equal(Object.keys(handoffEntry).length, 55)
  assert.equal(handoffEntry['shared/usePageData.js'].status, 'added')
  assert.equal(handoffEntry['shared/scheduleData.js'].status, 'deleted')

  assert.equal(Object.keys(diffs['tables-10-rows']).length, 10)

  const penpotEntry = diffs['penpot-sync-2026-12-24']
  assert.ok(penpotEntry, 'Expected penpot-sync-2026-12-24 diff map')
  assert.equal(Object.keys(penpotEntry).length, 25)
  assert.equal(penpotEntry['interpreter-settings/EvaluationFormSettingsCard.vue'].status, 'added')
  assert.equal(penpotEntry['interpreter-feedback/FeedbackCriteriaPanel.vue'].status, 'deleted')

  const paginationEntry = diffs['customize-pagination']
  assert.ok(paginationEntry, 'Expected customize-pagination diff map')
  assert.equal(Object.keys(paginationEntry).length, 13)
  assert.ok(paginationEntry['shared/tokens.css'].patch.includes('.p-paginator'))
  assert.ok(paginationEntry['interpreter-management/DirectoryTabPanel.vue'].patch.includes('paginatorReport'))

  const confirmEntry = diffs['confirm-destructive-actions']
  assert.ok(confirmEntry, 'Expected confirm-destructive-actions diff map')
  assert.equal(confirmEntry['shared/ConfirmActionDialog.vue'].status, 'added')
  assert.ok(confirmEntry['interpreter-settings/InterpreterSettings.vue'].patch.includes('ConfirmActionDialog'))

  const utcEntry = diffs['utc-thai-time']
  assert.ok(utcEntry, 'Expected utc-thai-time diff map')
  assert.ok(utcEntry['shared/dateUtils.js'].additions > 100)
  assert.ok(utcEntry['shared/dateUtils.js'].patch.includes('fromServerUtcToThaiIso'))
  assert.ok(utcEntry['interpreter-settings/useInterpreterSettings.js'].additions > 30)

  // ตรวจรายการที่ซอยย่อยจาก e7e650c..256208b ทั้ง 6 ส่วน
  assert.equal(Object.keys(diffs['toast-icons-settings']).length, 9)
  assert.ok(diffs['toast-icons-settings']['interpreter-settings/InterpreterSettings.vue'].patch.includes('useToast'))
  assert.ok(diffs['toast-icons-settings']['shared/tokens.css'].patch.includes('.cz-section-icon'))

  assert.equal(Object.keys(diffs['toast-icons-sort-management']).length, 5)
  assert.ok(diffs['toast-icons-sort-management']['interpreter-management/DirectoryTabPanel.vue'].patch.includes('DataTable'))

  assert.equal(Object.keys(diffs['toast-icons-sort-report-feedback']).length, 8)
  assert.equal(Object.keys(diffs['toast-icons-eval-schedule']).length, 5)
  assert.equal(Object.keys(diffs['harden-css-containers']).length, 18)
  assert.equal(Object.keys(diffs['dark-theme-graphite']).length, 4)

  // จำลองการ build บน Vercel ที่ไม่มี git history เก่า (shallow clone) → ต้อง fallback ใช้ snapshot JSON ได้ครบ
  const shallowDiffs = collectChangelogDiffs(handoffChangelogSpecs, { repoRoot: '/tmp' })
  assert.equal(Object.keys(shallowDiffs['toast-icons-settings']).length, 9)
  assert.equal(Object.keys(shallowDiffs['dark-theme-graphite']).length, 4)
  assert.ok(shallowDiffs['harden-css-containers']['interpreter-settings/LunchSlotCard.vue'].patch.includes('section.settings-card'))
})
