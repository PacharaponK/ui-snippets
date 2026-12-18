import assert from 'node:assert/strict'
import { test } from 'node:test'
import { staff } from '../src/examples/customize/shared/scheduleData.js'
import {
  buildFeedbackCsv,
  formatCommentContext,
  formatCommentMeta,
  scoreTone,
} from '../src/examples/customize/interpreter-feedback/feedbackMetrics.js'
import {
  defaultFeedbackMonthIndex,
  feedbackMonths,
} from '../src/examples/customize/interpreter-feedback/feedbackSeedData.js'

const staffById = Object.fromEntries(staff.map(person => [person.id, person]))

test('scoreTone follows 4.5 / 4.0 thresholds', () => {
  assert.equal(scoreTone(4.88), 'high')
  assert.equal(scoreTone(4.5), 'high')
  assert.equal(scoreTone(4.42), 'mid')
  assert.equal(scoreTone(4.0), 'mid')
  assert.equal(scoreTone(3.92), 'low')
})

test('anonymous feedback hides evaluator name and booking code', () => {
  const nov = feedbackMonths[defaultFeedbackMonthIndex]
  const anon = nov.comments.find(c => c.anonymous)
  const named = nov.comments.find(c => !c.anonymous)

  assert.match(formatCommentMeta(anon), /ไม่ระบุตัวตน/)
  assert.ok(!formatCommentContext(anon).includes('#INT-'))

  assert.match(formatCommentMeta(named), new RegExp(named.evaluator))
  assert.ok(formatCommentContext(named).includes(named.code))
})

test('feedback CSV includes UTF-8 BOM and November design figures', () => {
  const nov = feedbackMonths[defaultFeedbackMonthIndex]
  const csv = buildFeedbackCsv(nov, staffById)
  assert.ok(csv.startsWith('\uFEFFล่าม,จำนวนรีวิว,คะแนนเฉลี่ย'))
  assert.match(csv, /Maya Patel,18,4\.88/)
  assert.match(csv, /Iris Chen,15,4\.82,4\.9,4\.8,4\.8,4\.8,เข้าใจศัพท์เทคนิค \(11\),ไม่มีประเด็น/)
  assert.match(csv, /เฉลี่ยทั้งทีม \(10 ล่าม\),142,4\.68/)
})
