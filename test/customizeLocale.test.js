import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  createTranslator,
  customizeLocale,
  customizeTheme,
  formatMessage,
  isCustomizeDark,
  pickLocale,
  setCustomizeLocale,
  setCustomizeTheme,
} from '../src/examples/customize/shared/customizeLocale.js'
import {
  formatDurationCompact,
  formatYearLabel,
  getMonWeekdays,
  getShortMonths,
  shortThaiDate,
} from '../src/examples/customize/shared/dateUtils.js'
import '../src/examples/customize/shared/scheduleSeedData.js' // ลงทะเบียนคำแปลหัวข้อประชุมของข้อมูลตัวอย่าง
import { getLocalizedMeetingService, getStatusLabel } from '../src/examples/customize/shared/scheduleHelpers.js'

test('customizeLocale and customizeTheme update reactively and reject invalid values', () => {
  setCustomizeTheme('dark')
  assert.equal(customizeTheme.value, 'dark')
  assert.equal(isCustomizeDark.value, true)
  setCustomizeTheme('invalid')
  assert.equal(customizeTheme.value, 'dark')

  setCustomizeLocale('ja')
  assert.equal(customizeLocale.value, 'ja')
  setCustomizeLocale('fr')
  assert.equal(customizeLocale.value, 'ja')

  // Reset to defaults
  setCustomizeTheme('light')
  setCustomizeLocale('th')
  assert.equal(isCustomizeDark.value, false)
  assert.equal(customizeLocale.value, 'th')
})

test('createTranslator and pickLocale format TH / EN / JA strings cleanly', () => {
  const t = createTranslator({
    greeting: { th: 'ทั้งหมด {n} รายการ', en: 'Total {n} items', ja: '合計 {n} 件' },
  })
  assert.equal(t('greeting', { n: 5 }, 'th'), 'ทั้งหมด 5 รายการ')
  assert.equal(t('greeting', { n: 5 }, 'en'), 'Total 5 items')
  assert.equal(t('greeting', { n: 5 }, 'ja'), '合計 5 件')
  assert.equal(pickLocale({ th: 'ไทย', en: 'EN', ja: '日本語' }, 'ja'), '日本語')
  assert.equal(formatMessage('Hello {name}', { name: 'Kai' }), 'Hello Kai')
})

test('dateUtils and scheduleHelpers localize dates, durations, statuses, and meetings in TH / EN / JA', () => {
  const sample = new Date(2026, 10, 24) // Tue, Nov 24, 2026
  assert.equal(shortThaiDate(sample, 'th'), 'อ. 24 พ.ย. 2569')
  assert.equal(shortThaiDate(sample, 'en'), 'Tue, Nov 24, 2026')
  assert.equal(shortThaiDate(sample, 'ja'), '2026年11月24日(火)')

  assert.equal(formatYearLabel(2026, 'th'), 'พ.ศ. 2569')
  assert.equal(formatYearLabel(2026, 'en'), '2026')
  assert.equal(formatYearLabel(2026, 'ja'), '2026年')

  assert.equal(formatDurationCompact(90, 'th'), '1 ชม. 30 น.')
  assert.equal(formatDurationCompact(90, 'en'), '1h 30m')
  assert.equal(formatDurationCompact(90, 'ja'), '1時間30分')

  assert.equal(getMonWeekdays('ja')[0], '月')
  assert.equal(getShortMonths('en')[0], 'Jan')

  assert.equal(getStatusLabel('confirmed', { locale: 'en' }), 'Confirmed')
  assert.equal(getStatusLabel('confirmed', { locale: 'ja' }), '確定済み')
  assert.equal(getLocalizedMeetingService('ประชุมแผนการตลาด', 'en'), 'Marketing Strategy Meeting')
  assert.equal(getLocalizedMeetingService('ประชุมแผนการตลาด', 'ja'), 'マーケティング戦略会議')
})
