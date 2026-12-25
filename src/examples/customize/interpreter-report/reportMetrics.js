// === Pure helpers สำหรับคำนวณรายงานชั่วโมงปฏิบัติงานล่าม (ไม่มี state, ทดสอบได้ตรงๆ) ===
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { addDays, dateKey, parseDateKey } from '../shared/dateUtils.js'
import { getLocalizedLeaveLabel, toClock, toMinutes } from '../shared/scheduleHelpers.js'
import { defaultThresholds, niceAxis, normalizeReportData } from './reportHelpers.js'
import {
  dateRangeLabel,
  dayLabels,
  isoWeekNumber,
  longDateRangeLabel,
  monthLabels,
  monthRangeLabel,
  weekdayRangeLabel,
  weekLabels,
} from './reportLabels.js'

// === คำแปล 3 ภาษา (TH / EN / JA) อยู่ใน shared/locales/*.json → namespace "reportMetrics" ===
const t = createTranslator('reportMetrics')

// ตัวเลขเกณฑ์ที่แทนลงในข้อความ ({min}, {max}, {wlMax}, {dayBase})
function limitParams(thresholds) {
  return {
    min: thresholds.dailyLow,
    max: thresholds.dailyHigh,
    wlMax: thresholds.wlHigh,
    dayBase: thresholds.hoursPerDay,
  }
}

// === เกณฑ์สี: high = แดงอ่อน · normal = เขียวอ่อน · low = เหลืองอ่อน ===
export function dailyTone(hours, thresholds = defaultThresholds) {
  if (hours >= thresholds.dailyHigh) return 'high'
  if (hours >= thresholds.dailyLow) return 'normal'
  return 'low'
}

export function wlTone(percent, thresholds = defaultThresholds) {
  return percent >= thresholds.wlHigh ? 'high' : 'low'
}

// รายเดือน/ทั้งหมด: WL ถึงเกณฑ์สูงมาก่อน ถ้าไม่ถึงจึงดูค่าเฉลี่ยชั่วโมงต่อวัน
export function loadTone({ wl, avgPerDay }, thresholds = defaultThresholds) {
  return wl >= thresholds.wlHigh ? 'high' : dailyTone(avgPerDay, thresholds)
}

export function workloadPercent(hours, baseHours) {
  return baseHours > 0 ? (hours / baseHours) * 100 : 0
}

// คลาสสีของแต่ละโทน (CSS variables อยู่ใน shared/tokens.css)
export const toneMeta = {
  high: { className: 'tone-load-high' },
  normal: { className: 'tone-load-normal' },
  low: { className: 'tone-load-low' },
  primary: { className: 'tone-primary' },
  info: { className: 'tone-info' },
}

/** คลาสสีพร้อมชื่อระดับและช่วงชั่วโมงตามภาษาและเกณฑ์ที่ใช้ */
export function getToneMeta(locale = customizeLocale.value, thresholds = defaultThresholds) {
  const params = limitParams(thresholds)
  const withLabel = (tone) => ({
    ...toneMeta[tone],
    label: t(`tone_${tone}`, params, locale),
    range: t(`toneRange_${tone}`, params, locale),
  })
  return { ...toneMeta, high: withLabel('high'), normal: withLabel('normal'), low: withLabel('low') }
}

// === Formatters ===
const numberFormat = (digits) => new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export function formatNumber(value, digits = 1) {
  return numberFormat(digits).format(value)
}

export function formatHours(value, digits = 1, locale = customizeLocale.value) {
  return t('hoursVal', { val: formatNumber(value, digits) }, locale)
}

export function formatPercent(value, digits = 1) {
  return `${formatNumber(value, digits)}%`
}

// 90 → "90%", 82.5 → "82.5%" สำหรับรายชื่อสั้นใน KPI
export function formatPercentShort(value) {
  const rounded = Math.round(value * 10) / 10
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}%`
}

export function firstName(name) {
  return name.split(/\s+/)[0]
}

const sum = (values) => values.reduce((total, value) => total + (value ?? 0), 0)
const share = (count, total) => (total ? Math.round((count / total) * 100) : 0)

// รายชื่อแบบย่อ: แสดงค่าของ 4 คนแรก ที่เหลือแสดงเฉพาะชื่อ
function nameList(rows, valueText, detailed = 4) {
  if (!rows.length) return '—'
  return rows
    .map((row, index) => (index < detailed ? `${firstName(row.person.name)} (${valueText(row)})` : firstName(row.person.name)))
    .join(', ')
}

function personCell(person) {
  return { kind: 'person', text: person.name, person }
}

// === ชั่วโมงและกะของล่าม 1 คนใน 1 วัน (ใช้ทั้งตารางรายวันและ Drawer จัดการคิว) ===
// null = ลางานทั้งวัน · ไม่มีข้อมูล = 0 ชม.
function hoursAt(values, index) {
  const value = values?.[index]
  return value === null ? null : Number(value) || 0
}

export function dailyLoad(person, { weekly, dayIndex, dayKey }) {
  const raw = hoursAt(weekly.hours[person.id], dayIndex)
  const onLeave = raw === null
  return {
    hours: raw ?? 0,
    onLeave,
    queues: onLeave ? 0 : hoursAt(weekly.queues[person.id], dayIndex) ?? 0,
    ot: weekly.ot[person.id]?.[dayKey] ?? null,
    leaveLabel: weekly.leaves[person.id]?.[dayKey] ?? '',
  }
}

export function shiftTagFor(person, load, locale = customizeLocale.value) {
  if (load.onLeave) {
    const text = load.leaveLabel ? getLocalizedLeaveLabel(load.leaveLabel, locale) : t('leaveFullDay', null, locale)
    return { text, className: 'tone-load-high' }
  }
  if (load.ot) {
    const range = [load.ot.start, load.ot.end].map((value) => toClock(toMinutes(value, 0))).join('–')
    return { text: `OT ${range}`, className: 'tone-ot' }
  }
  if (person.shiftType === 'flex') return { text: t('flexShift', null, locale), className: 'tone-info' }
  return { text: t('regularShift', null, locale), className: 'bg-body-secondary text-body-secondary', isRegular: true }
}

function previousMonthKey(monthKey) {
  return dateKey(addDays(parseDateKey(`${monthKey}-01`), -1)).slice(0, 7)
}

// Legend ของรายเดือน / ทั้งหมด (เรียงจากต่ำ → ปกติ → สูง ตาม Penpot)
function combinedLegend(tr) {
  return [
    { tone: 'low', text: tr('underMinPerDay') },
    { tone: 'normal', text: tr('legendCombinedNormal') },
    { tone: 'high', text: tr('legendCombinedHigh') },
  ]
}

// ===================================================================
// รายวัน
// ===================================================================
function buildDailyReport(people, { data, dayKey, todayKey, thresholds, locale, tr }) {
  const { weekly } = data
  const dayIndex = weekly.days.indexOf(dayKey)
  const day = dayKey ? dayLabels(dayKey, locale) : { label: '–', longLabel: '–' }
  const isToday = dayKey === todayKey
  const tones = getToneMeta(locale, thresholds)

  const rows = people
    .map((person) => {
      const load = dailyLoad(person, { weekly, dayIndex, dayKey })
      const tone = dailyTone(load.hours, thresholds)
      return { id: person.id, person, tone, ...load, shift: shiftTagFor(person, load, locale) }
    })
    .sort((a, b) => b.hours - a.hours)

  const working = rows.filter((row) => !row.onLeave)
  const total = sum(rows.map((row) => row.hours))
  const avg = working.length ? total / working.length : 0
  const groups = {
    low: rows.filter((row) => row.tone === 'low'),
    normal: rows.filter((row) => row.tone === 'normal'),
    high: rows.filter((row) => row.tone === 'high'),
  }
  const hoursText = (row) => (row.onLeave ? tr('leaveZero') : formatNumber(row.hours))

  const kpis = [
    {
      id: 'total',
      title: isToday ? tr('dailyKpiTotalToday') : tr('dailyKpiTotalDay'),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(total, 1, locale),
      pill: { text: tr('avgHoursPerPerson', { avg: formatNumber(avg) }), tone: 'info' },
      sub: tr('dailyKpiTotalSub', { working: working.length, total: rows.length, leave: rows.length - working.length, day: day.longLabel }),
    },
    {
      id: 'low',
      title: tr('dailyKpiLow'),
      icon: 'bi-exclamation-lg',
      tone: 'low',
      value: tr('peopleCount', { count: groups.low.length }),
      pill: { text: tr('teamShare', { pct: share(groups.low.length, rows.length) }), tone: 'low' },
      sub: nameList(groups.low, hoursText),
    },
    {
      id: 'normal',
      title: tr('dailyKpiNormal'),
      icon: 'bi-check-lg',
      tone: 'normal',
      value: tr('peopleCount', { count: groups.normal.length }),
      pill: { text: tr('teamShare', { pct: share(groups.normal.length, rows.length) }), tone: 'normal' },
      sub: nameList(groups.normal, hoursText),
    },
    {
      id: 'high',
      title: tr('dailyKpiHigh'),
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: tr('peopleCount', { count: groups.high.length }),
      pill: { text: tr('teamShare', { pct: share(groups.high.length, rows.length) }), tone: 'high' },
      sub: groups.high.length ? groups.high.map((row) => `${row.person.name} (${formatHours(row.hours, 1, locale)})`).join(', ') : '—',
    },
  ]

  const columns = [
    { field: 'person', header: tr('interpreter') },
    { field: 'shift', header: tr('colShift') },
    { field: 'queues', header: tr('colQueues'), align: 'end' },
    { field: 'hours', header: isToday ? tr('colHoursToday') : tr('colHoursWork'), align: 'center' },
    { field: 'ratio', header: tr('colRatio') },
    { field: 'status', header: tr('colStatus') },
    { field: 'action', header: tr('manage'), align: 'center', exportable: false, sortable: false },
  ]

  const tableRows = rows.map((row) => {
    const ratio = Math.round(workloadPercent(row.hours, thresholds.hoursPerDay))
    const statusRank = row.onLeave ? -1 : row.tone === 'high' ? 3 : row.tone === 'normal' ? 2 : 1
    return {
      id: row.id,
      sort: {
        person: row.person.name,
        shift: row.shift.text,
        queues: row.queues,
        hours: row.hours,
        ratio,
        status: statusRank,
      },
      cells: {
        person: personCell(row.person),
        shift: { kind: 'tag', text: row.shift.text, className: row.shift.className },
        queues: { kind: 'text', text: tr('queuesCount', { count: row.queues }) },
        hours: { kind: 'chip', text: formatHours(row.hours, 1, locale), tone: row.tone },
        ratio: { kind: 'ratio', text: `${ratio}%`, value: Math.min(ratio, 100), tone: row.tone },
        status: {
          kind: 'status',
          text: row.onLeave ? tr('statusLeave') : tones[row.tone].label,
          tone: row.tone,
        },
        action: { kind: 'action', label: tr('manage'), highlight: row.tone === 'high' },
      },
    }
  })

  return {
    titleSuffix: tr('dailySuffix'),
    rangeLabel: day.longLabel,
    legend: [
      { tone: 'low', text: tr('legendDailyLow') },
      { tone: 'normal', text: tr('legendDailyNormal') },
      { tone: 'high', text: tr('legendDailyHigh') },
    ],
    kpis,
    table: {
      title: tr('dailyTableTitle'),
      subtitle: tr('dailyTableSubtitle', { day: day.longLabel }),
      tag: tr('itemsCount', { count: rows.length }),
      columns,
      rows: tableRows,
      footer: {
        label: tr('dailyFooterLabel', { count: rows.length, avg: formatNumber(avg, 2) }),
        span: 2,
        cells: {
          queues: { kind: 'strong', text: tr('queuesCount', { count: sum(rows.map((row) => row.queues)) }) },
          hours: { kind: 'chip', text: formatHours(total, 1, locale), tone: 'primary' },
        },
      },
    },
    barChart: {
      title: tr('dailyBarTitle'),
      subtitle: tr('dailyBarSubtitle'),
      ariaLabel: tr('dailyBarAria', { day: day.longLabel }),
      items: rows.map((row) => ({ name: firstName(row.person.name), value: row.hours, tone: row.tone, label: formatNumber(row.hours) })),
      axis: { max: thresholds.hoursPerDay, interval: 2, suffix: tr('axisHoursSuffix') },
      marks: [
        { value: thresholds.dailyLow, tone: 'normal', label: tr('markMin') },
        { value: thresholds.dailyHigh, tone: 'high', label: tr('markMax') },
      ],
    },
    insight: {
      kind: 'distribution',
      title: tr('dailyInsightTitle'),
      subtitle: tr('dailyInsightSubtitle', { count: rows.length }),
      groups: [
        {
          tone: 'low',
          title: tr('underMinPerDay'),
          caption: tr('tierLowCaption'),
          rows: groups.low,
          names: groups.low.map((r) => firstName(r.person.name)).join(', ') || '—',
        },
        {
          tone: 'normal',
          title: tr('tierNormalTitle'),
          caption: tr('withinNormal'),
          rows: groups.normal,
          names: groups.normal.map((r) => firstName(r.person.name)).join(', ') || '—',
        },
        {
          tone: 'high',
          title: tr('tierHighTitle'),
          caption: tr('tierHighCaption'),
          rows: groups.high,
          names: nameList(groups.high, hoursText),
        },
      ].map((group) => ({
        ...group,
        count: group.rows.length,
        percent: share(group.rows.length, rows.length),
      })),
    },
  }
}

// ===================================================================
// รายสัปดาห์ (Hr/Week & WL/Week)
// ===================================================================
function buildWeeklyReport(people, { data, thresholds, locale, tr }) {
  const base = thresholds.hoursPerWeek
  const { weekly } = data
  const days = weekly.days.map((key) => dayLabels(key, locale))
  const [startKey, endKey] = [weekly.days[0], weekly.days.at(-1)]
  const hasDays = weekly.days.length > 0
  const week = hasDays ? isoWeekNumber(parseDateKey(startKey)) : '–'
  const dayRange = hasDays ? weekdayRangeLabel(startKey, endKey, locale) : '–'
  const rows = people
    .map((person) => {
      const dayHours = weekly.days.map((_, index) => hoursAt(weekly.hours[person.id], index))
      const total = sum(dayHours)
      const wl = workloadPercent(total, base)
      return { id: person.id, person, dayHours, total, wl, tone: wlTone(wl, thresholds) }
    })
    .sort((a, b) => b.total - a.total)

  const total = sum(rows.map((row) => row.total))
  const avgHours = rows.length ? total / rows.length : 0
  const avgWl = workloadPercent(avgHours, base)
  const high = rows.filter((row) => row.tone === 'high')
  const low = rows.filter((row) => row.tone === 'low')
  const wlText = (row) => formatPercentShort(row.wl)
  const dayTotals = days.map((_, index) => sum(rows.map((row) => row.dayHours[index])))
  const wlTargetHours = (base * thresholds.wlHigh) / 100

  const kpis = [
    {
      id: 'total',
      title: tr('weeklyKpiTotal'),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(total, 1, locale),
      pill: { text: tr('avgHoursPerPerson', { avg: formatNumber(avgHours) }), tone: 'info' },
      sub: tr('weeklyKpiTotalSub', { week, range: hasDays ? longDateRangeLabel(startKey, endKey, locale) : '–', base }),
    },
    {
      id: 'wl',
      title: tr('weeklyKpiWl'),
      icon: 'bi-percent',
      tone: 'primary',
      value: formatPercent(avgWl),
      pill: { text: `Hr/Week ${formatNumber(avgHours)}`, tone: 'primary' },
      progress: Math.min(avgWl, 100),
    },
    {
      id: 'high',
      title: tr('weeklyKpiHigh'),
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: tr('peopleCount', { count: high.length }),
      pill: { text: tr('teamShare', { pct: share(high.length, rows.length) }), tone: 'high' },
      sub: nameList(high, wlText),
    },
    {
      id: 'low',
      title: tr('weeklyKpiLow'),
      icon: 'bi-exclamation-lg',
      tone: 'low',
      value: tr('peopleCount', { count: low.length }),
      pill: { text: tr('teamShare', { pct: share(low.length, rows.length) }), tone: 'low' },
      sub: nameList(low, wlText, 3),
    },
  ]

  const columns = [
    { field: 'person', header: tr('interpreter') },
    ...days.map((day, index) => ({ field: `d${index}`, header: day.label, align: 'center' })),
    { field: 'total', header: 'Hr/Week', align: 'end' },
    { field: 'wl', header: 'WL/Week (%)', align: 'center' },
  ]

  const tableRows = rows.map((row) => {
    const cells = { person: personCell(row.person) }
    const sort = { person: row.person.name, total: row.total, wl: row.wl }
    row.dayHours.forEach((hours, index) => {
      sort[`d${index}`] = hours == null ? -1 : hours
      cells[`d${index}`] = hours == null
        ? { kind: 'chip', text: tr('leaveShort'), tone: 'low', compact: true }
        : { kind: 'chip', text: formatNumber(hours), tone: dailyTone(hours, thresholds), compact: true }
    })
    cells.total = { kind: 'strong', text: formatHours(row.total, 1, locale) }
    cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: row.tone, wide: true }
    return { id: row.id, sort, cells }
  })

  const footerCells = {}
  dayTotals.forEach((value, index) => {
    footerCells[`d${index}`] = { kind: 'muted', text: formatNumber(value) }
  })
  footerCells.total = { kind: 'chip', text: formatHours(total, 1, locale), tone: 'primary' }
  footerCells.wl = { kind: 'chip', text: tr('avgPrefix', { val: formatPercent(avgWl) }), tone: wlTone(avgWl, thresholds), wide: true }

  const teamDailyTarget = thresholds.dailyLow * rows.length

  return {
    titleSuffix: tr('weeklySuffix'),
    rangeLabel: hasDays ? tr('weeklyRangeLabel', { week, range: dateRangeLabel(startKey, endKey, locale) }) : '–',
    legend: [
      { tone: 'low', text: tr('legendWeeklyLow') },
      { tone: 'high', text: tr('legendWeeklyHigh') },
    ],
    kpis,
    table: {
      title: tr('weeklyTableTitle'),
      subtitle: tr('weeklyTableSubtitle', { dayRange }),
      tag: tr('weeklyTableTag', { base }),
      columns,
      rows: tableRows,
      footer: { label: tr('weeklyFooterLabel', { count: rows.length }), span: 1, cells: footerCells },
    },
    barChart: {
      title: tr('weeklyBarTitle'),
      subtitle: tr('weeklyBarSubtitle', { target: wlTargetHours }),
      ariaLabel: tr('weeklyBarAria'),
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: Math.round(row.wl * 10) / 10,
        tone: row.tone,
        label: tr('barHoursWithWl', { hours: formatNumber(row.total, 0), wl: Math.round(row.wl) }),
      })),
      axis: { max: 100, interval: 20, suffix: '%' },
      marks: [{ value: thresholds.wlHigh, tone: 'high', label: tr('markWlHours', { target: wlTargetHours }) }],
    },
    insight: {
      kind: 'weekdays',
      title: tr('weeklyInsightTitle', { dayRange }),
      subtitle: tr('weeklyInsightSubtitle'),
      chart: {
        ariaLabel: tr('weeklyInsightAria'),
        items: days.map((day, index) => ({
          name: day.label,
          value: dayTotals[index],
          tone: dayTotals[index] < teamDailyTarget ? 'low' : 'primary',
          label: formatNumber(dayTotals[index]),
        })),
        ref: { value: teamDailyTarget, tone: 'neutral', label: tr('weeklyInsightRef', { target: teamDailyTarget }) },
      },
      groups: [
        { tone: 'high', title: tr('weeklyGroupHigh'), rows: high, names: nameList(high, wlText) },
        { tone: 'low', title: tr('weeklyGroupLow'), rows: low, names: nameList(low, wlText, 3) },
      ].map((group) => ({ ...group, count: group.rows.length, percent: share(group.rows.length, rows.length) })),
    },
  }
}

// ===================================================================
// รายเดือน / ทั้งหมด (โครงเดียวกัน: ช่วงย่อย + รวม + เฉลี่ย/วัน + WL)
// ===================================================================
function buildPeriodRows(people, { hoursMap, partCount, workingDays, baseHours, thresholds }) {
  return people
    .map((person) => {
      const parts = Array.from({ length: partCount }, (_, index) => hoursAt(hoursMap[person.id], index) ?? 0)
      const total = sum(parts)
      const avgPerDay = workingDays > 0 ? total / workingDays : 0
      const wl = workloadPercent(total, baseHours)
      return { id: person.id, person, parts, total, avgPerDay, wl, tone: loadTone({ wl, avgPerDay }, thresholds) }
    })
    .sort((a, b) => b.total - a.total)
}

function periodTable(rows, { partHeaders, totalHeader, digits, footerLabel, workingDays, baseHours, thresholds, locale, tr }) {
  const total = sum(rows.map((row) => row.total))
  const teamAvgDay = rows.length && workingDays > 0 ? total / (rows.length * workingDays) : 0
  const teamWl = rows.length ? workloadPercent(total, rows.length * baseHours) : 0

  const columns = [
    { field: 'person', header: tr('interpreter') },
    ...partHeaders.map((header, index) => ({ field: `p${index}`, header, align: 'end' })),
    { field: 'total', header: totalHeader, align: 'end' },
    { field: 'avg', header: tr('colAvgDay'), align: 'center' },
    { field: 'wl', header: tr('colAvgWl'), align: 'center' },
  ]

  const tableRows = rows.map((row) => {
    const cells = { person: personCell(row.person) }
    const sort = { person: row.person.name, total: row.total, avg: row.avgPerDay, wl: row.wl }
    row.parts.forEach((hours, index) => {
      sort[`p${index}`] = hours
      cells[`p${index}`] = { kind: 'text', text: formatNumber(hours, digits) }
    })
    cells.total = { kind: 'strong', text: formatHours(row.total, digits, locale) }
    cells.avg = { kind: 'chip', text: formatHours(row.avgPerDay, 2, locale), tone: dailyTone(row.avgPerDay, thresholds) }
    cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: wlTone(row.wl, thresholds) }
    return { id: row.id, sort, cells }
  })

  const footerCells = {}
  partHeaders.forEach((_, index) => {
    footerCells[`p${index}`] = { kind: 'muted', text: formatNumber(sum(rows.map((row) => row.parts[index])), digits) }
  })
  footerCells.total = { kind: 'chip', text: formatHours(total, digits, locale), tone: 'primary' }
  footerCells.avg = { kind: 'chip', text: formatHours(teamAvgDay, 2, locale), tone: dailyTone(teamAvgDay, thresholds) }
  footerCells.wl = { kind: 'chip', text: formatPercent(teamWl), tone: wlTone(teamWl, thresholds) }

  return { columns, rows: tableRows, footer: { label: footerLabel, span: 1, cells: footerCells }, total, teamAvgDay, teamWl }
}

function buildMonthlyReport(people, { data, isFiltered, thresholds, locale, tr }) {
  const { monthKey, workingDays, previousMonthHours, hours: hoursMap } = data.monthly
  const { monthLabel, shortLabel } = monthKey ? monthLabels(monthKey, locale) : { monthLabel: '–', shortLabel: '–' }
  const weeks = data.monthly.weeks.map((week, index) => weekLabels(week, index, locale))
  const tones = getToneMeta(locale, thresholds)
  const baseHours = weeks.length * thresholds.hoursPerWeek
  const rows = buildPeriodRows(people, { hoursMap, partCount: weeks.length, workingDays, baseHours, thresholds })
  const table = periodTable(rows, {
    partHeaders: weeks.map((week) => tr('colPartHours', { label: week.short })),
    totalHeader: tr('colMonthlyTotal'),
    digits: 1,
    footerLabel: tr('monthlyFooterLabel', { short: shortLabel }),
    workingDays,
    baseHours,
    thresholds,
    locale,
    tr,
  })
  const high = rows.filter((row) => row.wl >= thresholds.wlHigh)
  const top = rows[0]
  const teamTone = dailyTone(table.teamAvgDay, thresholds)
  const change = previousMonthHours > 0 ? ((table.total - previousMonthHours) / previousMonthHours) * 100 : null
  const weekTotals = weeks.map((_, index) => sum(rows.map((row) => row.parts[index])))
  const teamWeekBase = thresholds.hoursPerWeek * rows.length
  const dailyTarget = thresholds.dailyLow * workingDays
  const wlTarget = (baseHours * thresholds.wlHigh) / 100
  const teamWeekTarget = (teamWeekBase * thresholds.wlHigh) / 100

  const kpis = [
    {
      id: 'total',
      title: tr('monthlyKpiTotal'),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(table.total, 1, locale),
      pill: isFiltered
        ? { text: tr('filteredStaff', { count: rows.length }), tone: 'info' }
        : change == null
          ? null
          : {
            text: tr('monthlyKpiChange', {
              sign: change >= 0 ? '+' : '',
              pct: formatNumber(change),
              prev: monthLabels(previousMonthKey(monthKey), locale).monthOnly,
            }),
            tone: change >= 0 ? 'normal' : 'low',
          },
      sub: tr('monthlyKpiTotalSub', {
        month: monthLabel,
        days: workingDays,
        avg: formatNumber(rows.length ? table.total / rows.length : 0),
      }),
    },
    {
      id: 'avg',
      title: tr('monthlyKpiAvg'),
      icon: 'bi-check-lg',
      tone: teamTone,
      value: tr('hoursPerDayVal', { val: formatNumber(table.teamAvgDay, 2) }),
      pill: { text: tones[teamTone].range, tone: teamTone },
      sub: tr('monthlyKpiAvgSub', {
        status: teamTone === 'normal' ? tr('withinNormal') : tones[teamTone].label,
        wl: formatPercent(table.teamWl),
      }),
    },
    {
      id: 'high',
      title: tr('monthlyKpiHigh'),
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: tr('peopleCount', { count: high.length }),
      pill: { text: tr('teamShare', { pct: share(high.length, rows.length) }), tone: 'high' },
      sub: high.length ? high.map((row) => `${firstName(row.person.name)} (${formatPercent(row.wl)})`).join(', ') : '—',
    },
    {
      id: 'top',
      title: tr('monthlyKpiTop'),
      icon: 'bi-star-fill',
      tone: 'primary',
      value: top ? formatHours(top.total, 1, locale) : '—',
      pill: top ? { text: top.person.name, tone: 'primary' } : null,
      sub: top
        ? tr('monthlyKpiTopSub', {
          avgDay: formatNumber(top.avgPerDay, 2),
          avgWeek: formatNumber(top.total / Math.max(weeks.length, 1)),
          wl: formatPercent(top.wl),
        })
        : '—',
    },
  ]

  return {
    titleSuffix: tr('monthlySuffix'),
    rangeLabel: tr('monthlyRangeLabel', { month: monthLabel, weeks: weeks.length }),
    legend: combinedLegend(tr),
    kpis,
    table: {
      title: tr('monthlyTableTitle', { month: monthLabel }),
      subtitle: tr('monthlyTableSubtitle', { weekRange: weeks.length ? `${weeks[0].short}–${weeks.at(-1).short}` : '–' }),
      tag: tr('workingDaysCount', { days: workingDays }),
      columns: table.columns,
      rows: table.rows,
      footer: table.footer,
    },
    barChart: {
      title: tr('monthlyBarTitle'),
      subtitle: tr('monthlyBarSubtitle', { daily: dailyTarget, wl: wlTarget }),
      ariaLabel: tr('monthlyBarAria', { month: monthLabel }),
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: row.total,
        tone: row.tone,
        label: tr('barHoursWithWl', { hours: formatNumber(row.total, 0), wl: Math.round(row.wl) }),
      })),
      axis: { ...niceAxis([...rows.map((row) => row.total), dailyTarget, wlTarget], thresholds.hoursPerWeek), suffix: tr('axisHoursSuffix') },
      marks: [
        { value: dailyTarget, tone: 'normal', label: tr('markMinDay', { val: dailyTarget }) },
        { value: wlTarget, tone: 'high', label: tr('markWlVal', { val: wlTarget }) },
      ],
    },
    insight: {
      kind: 'columns',
      title: tr('monthlyInsightTitle', { short: shortLabel }),
      subtitle: tr('monthlyInsightSubtitle', { weeks: weeks.length }),
      chart: {
        ariaLabel: tr('monthlyInsightAria'),
        items: weeks.map((week, index) => ({
          name: `${week.label}\n${week.rangeLabel} · ${formatPercent(workloadPercent(weekTotals[index], teamWeekBase))}`,
          value: weekTotals[index],
          tone: 'primary',
          label: formatHours(weekTotals[index], 1, locale),
        })),
        ref: { value: teamWeekTarget, tone: 'high', label: tr('monthlyInsightRef', { val: teamWeekTarget }) },
      },
    },
  }
}

function buildAllTimeReport(people, { data, staffCount, thresholds, locale, tr }) {
  const { workingDays, weeks, parts, hours: hoursMap } = data.allTime
  const months = data.allTime.monthlyTotals.map((month) => ({ ...month, label: monthLabels(month.monthKey, locale).monthOnly }))
  const range = months.length ? monthRangeLabel(months[0].monthKey, months.at(-1).monthKey, locale) : '–'
  const year = months.length ? months.at(-1).monthKey.slice(0, 4) : '–'
  const tones = getToneMeta(locale, thresholds)
  const baseHours = weeks * thresholds.hoursPerWeek
  const rows = buildPeriodRows(people, { hoursMap, partCount: parts.length, workingDays, baseHours, thresholds })
  const daysPerMonth = months.length ? Math.round(workingDays / months.length) : 0
  const teamMonthlyTarget = data.allTime.teamMonthlyTarget || thresholds.dailyLow * staffCount * daysPerMonth
  const table = periodTable(rows, {
    partHeaders: parts.map((label) => tr('colPartHours', { label })),
    totalHeader: tr('colAllTimeTotal'),
    digits: 0,
    footerLabel: tr('allFooterLabel', { range }),
    workingDays,
    baseHours,
    thresholds,
    locale,
    tr,
  })
  const top = rows[0]
  const teamTone = dailyTone(table.teamAvgDay, thresholds)
  const avgPerPerson = rows.length ? table.total / rows.length : 0
  const avgPerWeek = weeks > 0 ? avgPerPerson / weeks : 0
  const dailyTarget = thresholds.dailyLow * workingDays
  const wlTarget = (baseHours * thresholds.wlHigh) / 100
  const teamTotal = sum(months.map((month) => month.hours))

  const kpis = [
    {
      id: 'total',
      title: tr('allKpiTotal'),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(table.total, 0, locale),
      pill: { text: tr('allKpiMonthsPill', { months: months.length, year }), tone: 'info' },
      sub: tr('allKpiTotalSub', { range, days: workingDays, avg: formatNumber(avgPerPerson, 0) }),
    },
    {
      id: 'avg',
      title: tr('allKpiAvg'),
      icon: 'bi-check-lg',
      tone: teamTone,
      value: tr('hoursPerDayVal', { val: formatNumber(table.teamAvgDay, 2) }),
      pill: { text: tones[teamTone].range, tone: teamTone },
      sub: tr('allKpiAvgSub', {
        status: teamTone === 'normal' ? tr('withinNormal') : tones[teamTone].label,
        avgWeek: formatNumber(avgPerWeek),
      }),
    },
    {
      id: 'wl',
      title: tr('allKpiWl'),
      icon: 'bi-percent',
      tone: 'primary',
      value: formatPercent(table.teamWl),
      pill: { text: `Hr/Week ${formatNumber(avgPerWeek)}`, tone: 'primary' },
      progress: Math.min(table.teamWl, 100),
    },
    {
      id: 'top',
      title: tr('allKpiTop'),
      icon: 'bi-star-fill',
      tone: top ? wlTone(top.wl, thresholds) : 'primary',
      value: top ? formatHours(top.total, 0, locale) : '—',
      pill: top ? { text: top.person.name, tone: wlTone(top.wl, thresholds) } : null,
      sub: top
        ? tr('allKpiTopSub', {
          avgDay: formatNumber(top.avgPerDay, 2),
          wl: formatPercent(top.wl),
          cmp: top.wl >= thresholds.wlHigh ? '≥' : '<',
        })
        : '—',
    },
  ]

  return {
    titleSuffix: tr('allSuffix'),
    rangeLabel: tr('allRangeLabel', { range }),
    legend: combinedLegend(tr),
    kpis,
    table: {
      title: tr('allTableTitle', { range }),
      subtitle: tr('allTableSubtitle'),
      tag: tr('workingDaysCount', { days: workingDays }),
      columns: table.columns,
      rows: table.rows,
      footer: table.footer,
    },
    barChart: {
      title: tr('allBarTitle'),
      subtitle: tr('allBarSubtitle', { range, daily: formatNumber(dailyTarget, 0), wl: formatNumber(wlTarget, 0) }),
      ariaLabel: tr('allBarAria'),
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: row.total,
        tone: row.tone,
        label: `${row.total} (${Math.round(row.wl)}%)`,
      })),
      axis: { ...niceAxis([...rows.map((row) => row.total), dailyTarget, wlTarget], thresholds.hoursPerWeek), suffix: '' },
      marks: [
        { value: dailyTarget, tone: 'normal', label: tr('markMinDay', { val: formatNumber(dailyTarget, 0) }) },
        { value: wlTarget, tone: 'high', label: tr('markWlVal', { val: formatNumber(wlTarget, 0) }) },
      ],
    },
    insight: {
      kind: 'columns',
      title: tr('allInsightTitle', { year }),
      subtitle: tr('allInsightSubtitle', { count: staffCount, range, total: formatNumber(teamTotal, 0) }),
      chart: {
        ariaLabel: tr('allInsightAria'),
        compact: true,
        items: months.map((month, index) => ({
          name: month.label,
          value: month.hours,
          tone: index === months.length - 1 ? 'primaryStrong' : 'primary',
          label: String(month.hours),
        })),
        ref: {
          value: teamMonthlyTarget,
          tone: 'normal',
          label: tr('allInsightRef', { val: formatNumber(teamMonthlyTarget, 0) }),
        },
      },
    },
  }
}

// === จุดเข้าใช้งานหลัก ===
const builders = {
  daily: buildDailyReport,
  weekly: buildWeeklyReport,
  monthly: buildMonthlyReport,
  all: buildAllTimeReport,
}

/**
 * สร้าง view model ของรายงานตามช่วงเวลา
 * @param {'daily'|'weekly'|'monthly'|'all'} period
 * @param {object} options
 * @param {object} options.data       ข้อมูลชั่วโมงจาก API ({ weekly, monthly, allTime })
 * @param {object[]} options.staffList ล่ามทั้งหมด
 * @param {Array<string|number>} [options.selectedIds] ล่ามที่เลือกแสดง (ไม่ส่ง = ทุกคน)
 * @param {string} [options.dayKey]    วันที่ของรายงานรายวัน 'YYYY-MM-DD'
 * @param {string} [options.todayKey]
 * @param {object} [options.thresholds]
 * @param {string} [options.locale]
 */
export function buildReport(period, {
  data,
  staffList,
  selectedIds = null,
  dayKey = '',
  todayKey = '',
  thresholds: customThresholds = null,
  locale = customizeLocale.value,
}) {
  const thresholds = { ...defaultThresholds, ...customThresholds }
  const selected = selectedIds ? new Set(selectedIds) : null
  const people = selected ? staffList.filter((person) => selected.has(person.id)) : staffList
  const params = limitParams(thresholds)
  const build = builders[period] ?? builders.daily
  return build(people, {
    data: normalizeReportData(data),
    dayKey,
    todayKey,
    staffCount: staffList.length,
    isFiltered: people.length !== staffList.length,
    thresholds,
    locale,
    tr: (key, extra) => t(key, { ...params, ...extra }, locale),
  })
}

// === CSV (UTF-8 BOM เพื่อให้ Excel แสดงภาษาไทย/ญี่ปุ่นได้ถูกต้อง) ===
function csvEscape(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function buildCsv(table) {
  const exportColumns = table.columns.filter((column) => column.exportable !== false)
  const header = exportColumns.map((column) => column.header)
  const body = table.rows.map((row) => exportColumns.map((column) => row.cells[column.field]?.text ?? ''))
  const footerCells = exportColumns.map((column, index) => (index === 0 ? table.footer.label : table.footer.cells[column.field]?.text ?? ''))
  return `\uFEFF${[header, ...body, footerCells].map((line) => line.map(csvEscape).join(',')).join('\n')}`
}
