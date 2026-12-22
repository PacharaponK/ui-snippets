import assert from 'node:assert/strict'
import { test } from 'node:test'
import { staff } from '../src/examples/customize/shared/scheduleData.js'
import {
  buildCsv,
  buildReport,
  dailyTone,
  loadTone,
  wlTone,
} from '../src/examples/customize/interpreter-report/reportMetrics.js'

const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
const allIds = staff.map(person => person.id)

test('daily tone follows the 5 / 7 hour thresholds', () => {
  assert.equal(dailyTone(0), 'low')
  assert.equal(dailyTone(4.99), 'low')
  assert.equal(dailyTone(5), 'normal')
  assert.equal(dailyTone(6.99), 'normal')
  assert.equal(dailyTone(7), 'high')
})

test('weekly workload is high from 80% and low below it', () => {
  assert.equal(wlTone(79.9), 'low')
  assert.equal(wlTone(80), 'high')
  assert.equal(loadTone({ wl: 80.2, avgPerDay: 6.35 }), 'high')
  assert.equal(loadTone({ wl: 77.6, avgPerDay: 6.14 }), 'normal')
  assert.equal(loadTone({ wl: 61, avgPerDay: 4.83 }), 'low')
})

test('daily report matches the Tue 24 Nov design totals', () => {
  const report = buildReport('daily', { staffById, selectedIds: allIds })
  assert.equal(report.kpis[0].value, '49.5 ชม.')
  assert.deepEqual(report.kpis.slice(1).map(kpi => kpi.value), ['4 คน', '4 คน', '2 คน'])
  assert.equal(report.table.rows[0].cells.person.text, 'Kai Morgan')
  assert.equal(report.table.footer.cells.queues.text, '37 คิว')
  const zara = report.table.rows.find(row => row.id === 'zara')
  assert.equal(zara.cells.status.text, 'ต่ำกว่าเกณฑ์ (ลา)')
  assert.equal(report.table.columns.at(-1).field, 'action')
  assert.equal(report.table.rows[0].cells.action.highlight, true)
  const csv = buildCsv(report.table)
  assert.ok(!csv.split('\n')[0].includes('จัดการ'))
})

test('weekly report computes Hr/Week and WL/Week against a 40 hour base', () => {
  const report = buildReport('weekly', { staffById, selectedIds: allIds })
  assert.equal(report.kpis[0].value, '286.0 ชม.')
  assert.equal(report.kpis[1].value, '71.5%')
  const kai = report.table.rows.find(row => row.id === 'kai')
  assert.equal(kai.cells.total.text, '36.0 ชม.')
  assert.deepEqual([kai.cells.wl.text, kai.cells.wl.tone], ['90.0%', 'high'])
  const iris = report.table.rows.find(row => row.id === 'iris')
  assert.deepEqual([iris.cells.wl.text, iris.cells.wl.tone], ['75.0%', 'low'])
})

test('monthly and all-time totals add up to the design figures', () => {
  const monthly = buildReport('monthly', { staffById, selectedIds: allIds })
  assert.equal(monthly.table.footer.cells.total.text, '1,134.0 ชม.')
  assert.equal(monthly.table.footer.cells.wl.text, '70.9%')

  const all = buildReport('all', { staffById, selectedIds: allIds })
  assert.equal(all.table.footer.cells.total.text, '12,240 ชม.')
  assert.equal(all.table.footer.cells.avg.text, '5.56 ชม.')
  assert.equal(all.table.footer.cells.wl.text, '70.3%')
})

test('interpreter filter narrows rows and CSV keeps Thai text with a BOM', () => {
  const report = buildReport('weekly', { staffById, selectedIds: ['kai', 'zara'] })
  assert.deepEqual(report.table.rows.map(row => row.id), ['kai', 'zara'])
  const csv = buildCsv(report.table)
  assert.ok(csv.startsWith('﻿ล่าม,จ. 23'))
  assert.match(csv, /Zara Singh,4\.0,ลา,5\.5/)
})

test('every report period exposes primitive sort values for sortable columns', () => {
  for (const period of ['daily', 'weekly', 'monthly', 'all']) {
    const report = buildReport(period, { staffById, selectedIds: allIds })
    const sortableCols = report.table.columns.filter(col => col.sortable !== false)
    assert.ok(sortableCols.length >= 5, `${period} should have sortable columns`)
    for (const row of report.table.rows) {
      for (const col of sortableCols) {
        const value = row.sort?.[col.field]
        assert.ok(
          typeof value === 'number' || typeof value === 'string',
          `${period}.${col.field} sort value should be string or number, got ${typeof value}`,
        )
      }
    }
  }
  const daily = buildReport('daily', { staffById, selectedIds: allIds })
  assert.equal(daily.table.columns.find(col => col.field === 'action')?.sortable, false)
})
