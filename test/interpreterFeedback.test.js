import assert from 'node:assert/strict'
import { test } from 'node:test'
import { staff } from '../src/examples/customize/shared/scheduleSeedData.js'
import {
  buildAspectLineOption,
  buildAspectStackOption,
  buildScoreBarOption,
} from '../src/examples/customize/interpreter-feedback/feedbackChartOptions.js'
import {
  aspectKeys,
  buildFeedbackCsv,
  formatCommentContext,
  formatCommentMeta,
  formatPeriodRange,
  scoreTone,
} from '../src/examples/customize/interpreter-feedback/feedbackMetrics.js'
import { feedbackPeriods } from '../src/examples/customize/interpreter-feedback/feedbackSeedData.js'

const latest = feedbackPeriods.at(-1)
const staffById = Object.fromEntries(staff.map(person => [person.id, person]))

test('scoreTone follows 4.5 / 4.0 thresholds', () => {
  assert.equal(scoreTone(4.88), 'high')
  assert.equal(scoreTone(4.5), 'high')
  assert.equal(scoreTone(4.42), 'mid')
  assert.equal(scoreTone(4.0), 'mid')
  assert.equal(scoreTone(3.92), 'low')
})

test('anonymous feedback hides evaluator name and booking code', () => {
  const anon = latest.comments.find(c => c.anonymous)
  const named = latest.comments.find(c => !c.anonymous)

  assert.match(formatCommentMeta(anon), /ไม่ระบุตัวตน/)
  assert.ok(!formatCommentContext(anon).includes('#INT-'))

  assert.match(formatCommentMeta(named), new RegExp(named.evaluator))
  assert.ok(formatCommentContext(named).includes(named.code))
})

test('feedback CSV includes UTF-8 BOM and the 6-month design figures', () => {
  const csv = buildFeedbackCsv(latest, staffById, 'th')
  assert.ok(csv.startsWith('﻿ล่าม,จำนวนรีวิว,คะแนนเฉลี่ย'))
  assert.match(csv, /Maya Patel,108,4\.88/)
  assert.match(csv, /Iris Chen,92,4\.82,4\.9,4\.8,4\.8,4\.8,ไม่มีประเด็น/)
  assert.match(csv, /เฉลี่ยทั้งทีม \(10 ล่าม\),812,4\.68/)
})

test('formatPeriodRange labels a 6-month period in 3 languages', () => {
  assert.equal(formatPeriodRange(latest.months, 'en'), 'Jun – Nov 2026')
  assert.match(formatPeriodRange(latest.months, 'th'), /มิ\.ย\..*พ\.ย\./)
  assert.match(formatPeriodRange(latest.months, 'ja'), /6月.*11月/)
})

test('feedback seed stays consistent with its own totals', () => {
  for (const period of feedbackPeriods) {
    const months = period.months.length
    assert.equal(period.monthlyAvg.length, months)
    assert.equal(period.rows.reduce((sum, row) => sum + row.reviews, 0), period.totalReviews)

    for (const row of period.rows) {
      assert.ok(staffById[row.staffId], row.staffId)
      for (const key of ['avg', ...aspectKeys]) assert.equal(row.monthly[key].length, months, `${row.staffId} ${key}`)
    }

    for (const { label, count } of period.improvements) {
      const sum = period.rows
        .flatMap(row => row.improvements)
        .filter(item => item.label.th === label.th)
        .reduce((total, item) => total + item.count, 0)
      assert.equal(sum, count, label.th)
    }

    for (const comment of period.comments) assert.ok(staffById[comment.staffId], comment.id)
  }
})

test('feedback chart options plot every month and keep one series per criterion', () => {
  const color = { solid: '#111', soft: '#eee', text: '#222', border: '#ccc' }
  const palette = new Proxy({}, { get: (_, key) => (['grid', 'axisText', 'text', 'surface', 'muted'].includes(key) ? '#999' : color) })
  const leo = latest.rows.find(row => row.staffId === 'leo')
  const labels = latest.months
  const aspects = aspectKeys.map(key => ({ key, name: key, values: leo.monthly[key] }))
  const bars = option => option.series.filter(item => item.data?.length === labels.length)

  assert.equal(bars(buildScoreBarOption({ labels, values: leo.monthly.avg, marks: [] }, palette)).length, 1)
  for (const option of [
    buildAspectStackOption({ labels, aspects, unitLabel: '', totalLabel: '' }, palette),
    buildAspectLineOption({ labels, aspects, marks: [] }, palette),
  ]) {
    assert.equal(option.xAxis.data.length, labels.length)
    for (const { key } of aspects) assert.ok(option.series.some(item => item.name === key), key)
  }
})
