// === Pure helpers สำหรับคำนวณรายงานชั่วโมงปฏิบัติงานล่าม (ไม่มี state, ทดสอบได้ตรงๆ) ===
import {
  allTimeReport,
  monthlyReport,
  reportStaffOrder,
  thresholds,
  weeklyReport,
} from './reportSeedData.js'

// === เกณฑ์สี: high = แดงอ่อน · normal = เขียวอ่อน · low = เหลืองอ่อน ===
export function dailyTone(hours) {
  if (hours >= thresholds.dailyHigh) return 'high'
  if (hours >= thresholds.dailyLow) return 'normal'
  return 'low'
}

export function wlTone(percent) {
  return percent >= thresholds.wlHigh ? 'high' : 'low'
}

// รายเดือน/ทั้งหมด: WL ≥ 80% มาก่อน ถ้าไม่ถึงจึงดูค่าเฉลี่ยชั่วโมงต่อวัน
export function loadTone({ wl, avgPerDay }) {
  return wl >= thresholds.wlHigh ? 'high' : dailyTone(avgPerDay)
}

export function workloadPercent(hours, baseHours) {
  return baseHours > 0 ? (hours / baseHours) * 100 : 0
}

export const toneMeta = {
  high: { label: 'ภาระงานสูง', className: 'tone-load-high', range: '≥ 7 ชม.' },
  normal: { label: 'เกณฑ์ปกติ', className: 'tone-load-normal', range: 'เกณฑ์ 5–<7 ชม.' },
  low: { label: 'ต่ำกว่าเกณฑ์', className: 'tone-load-low', range: '< 5 ชม.' },
  primary: { label: '', className: 'tone-primary' },
  info: { label: '', className: 'tone-info' },
}

// === Formatters ===
const numberFormat = (digits) => new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export function formatNumber(value, digits = 1) {
  return numberFormat(digits).format(value)
}

export function formatHours(value, digits = 1) {
  return `${formatNumber(value, digits)} ชม.`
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

// === โครง Legend ด้านขวาของ Toolbar (เรียงจากต่ำ → ปกติ → สูง ตาม Penpot) ===
const dailyLegend = [
  { tone: 'low', text: '< 5 ชม. · ต่ำกว่าเกณฑ์' },
  { tone: 'normal', text: '5–<7 ชม. · เกณฑ์ปกติ' },
  { tone: 'high', text: '≥ 7 ชม. · ภาระงานสูง' },
]
const weeklyLegend = [
  { tone: 'low', text: 'WL < 80% · ต่ำกว่าเกณฑ์' },
  { tone: 'high', text: 'WL ≥ 80% · ภาระงานสูง' },
]
const combinedLegend = [
  { tone: 'low', text: '< 5 ชม./วัน' },
  { tone: 'normal', text: '5–<7 ชม./วัน' },
  { tone: 'high', text: '≥ 7 ชม. / WL ≥ 80%' },
]

// ===================================================================
// รายวัน
// ===================================================================
function buildDailyReport(people, { dayIndex, adjustments = {} }) {
  const day = weeklyReport.days[dayIndex]
  const isDefaultDay = dayIndex === weeklyReport.defaultDayIndex

  const rows = people
    .map((person) => {
      const raw = weeklyReport.hours[person.id]?.[dayIndex]
      const onLeave = raw == null
      const delta = adjustments[person.id] ?? {}
      const hours = onLeave ? 0 : Math.max(0, raw + (delta.hoursDelta ?? 0))
      const tone = dailyTone(hours)
      const note = weeklyReport.shiftNotes[person.id]?.[dayIndex]
      let shift = { text: 'กะปกติ', className: 'bg-body-secondary text-body-secondary' }
      if (onLeave) shift = { text: weeklyReport.leaveLabel, className: 'tone-load-high' }
      else if (note?.kind === 'ot') shift = { text: note.label, className: 'tone-ot' }
      else if (person.shiftType === 'flex') shift = { text: 'Flex Shift', className: 'tone-info' }
      const baseQueues = weeklyReport.queues[person.id]?.[dayIndex] ?? 0
      const queues = onLeave ? 0 : Math.max(0, baseQueues + (delta.queuesDelta ?? 0))
      return { id: person.id, person, hours, onLeave, tone, queues, shift, hasOt: note?.kind === 'ot' }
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
  const hoursText = (row) => (row.onLeave ? 'ลา 0.0' : formatNumber(row.hours))

  const kpis = [
    {
      id: 'total',
      title: isDefaultDay ? 'ชั่วโมงปฏิบัติงานรวมวันนี้' : 'ชั่วโมงปฏิบัติงานรวมประจำวัน',
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(total),
      pill: { text: `เฉลี่ย ${formatNumber(avg)} ชม./คน`, tone: 'info' },
      sub: `ปฏิบัติงาน ${working.length}/${rows.length} คน · ลางาน ${rows.length - working.length} คน (${day.longLabel})`,
    },
    {
      id: 'low',
      title: 'ต่ำกว่าเกณฑ์ (< 5 ชม./วัน)',
      icon: 'bi-exclamation-lg',
      tone: 'low',
      value: `${groups.low.length} คน`,
      pill: { text: `${share(groups.low.length, rows.length)}% ของทีม`, tone: 'low' },
      sub: nameList(groups.low, hoursText),
    },
    {
      id: 'normal',
      title: 'อยู่ในเกณฑ์ปกติ (5 – <7 ชม./วัน)',
      icon: 'bi-check-lg',
      tone: 'normal',
      value: `${groups.normal.length} คน`,
      pill: { text: `${share(groups.normal.length, rows.length)}% ของทีม`, tone: 'normal' },
      sub: nameList(groups.normal, hoursText),
    },
    {
      id: 'high',
      title: 'ภาระงานสูง (≥ 7 ชม./วัน)',
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: `${groups.high.length} คน`,
      pill: { text: `${share(groups.high.length, rows.length)}% ของทีม`, tone: 'high' },
      sub: groups.high.length ? groups.high.map((row) => `${row.person.name} (${formatHours(row.hours)})`).join(', ') : '—',
    },
  ]

  const columns = [
    { field: 'person', header: 'ล่าม' },
    { field: 'shift', header: 'กะปฏิบัติงาน' },
    { field: 'queues', header: 'จำนวนคิว', align: 'end' },
    { field: 'hours', header: isDefaultDay ? 'ชั่วโมงวันนี้ (ชม.)' : 'ชั่วโมงทำงาน (ชม.)', align: 'center' },
    { field: 'ratio', header: 'สัดส่วน / 8 ชม.' },
    { field: 'status', header: 'สถานะเกณฑ์' },
    { field: 'action', header: 'จัดการ', align: 'center', exportable: false },
  ]

  const tableRows = rows.map((row) => {
    const ratio = Math.round(workloadPercent(row.hours, thresholds.hoursPerDay))
    return {
      id: row.id,
      cells: {
        person: personCell(row.person),
        shift: { kind: 'tag', text: row.shift.text, className: row.shift.className },
        queues: { kind: 'text', text: `${row.queues} คิว` },
        hours: { kind: 'chip', text: formatHours(row.hours), tone: row.tone },
        ratio: { kind: 'ratio', text: `${ratio}%`, value: Math.min(ratio, 100), tone: row.tone },
        status: {
          kind: 'status',
          text: row.onLeave ? `${toneMeta.low.label} (ลา)` : toneMeta[row.tone].label,
          tone: row.tone,
        },
        action: { kind: 'action', label: 'จัดการ', highlight: row.tone === 'high' },
      },
    }
  })

  return {
    titleSuffix: 'รายวัน',
    rangeLabel: day.longLabel,
    legend: dailyLegend,
    kpis,
    table: {
      title: 'ตารางชั่วโมงปฏิบัติงานรายบุคคล (รายวัน)',
      subtitle: `สรุปชั่วโมงและสถานะภาระงานของล่ามแต่ละคน ประจำวัน ${day.longLabel}`,
      tag: `${rows.length} รายการ`,
      columns,
      rows: tableRows,
      footer: {
        label: `รวมทั้งหมด (${rows.length} ล่าม) · เฉลี่ยผู้ปฏิบัติงาน ${formatNumber(avg, 2)} ชม./คน`,
        span: 2,
        cells: {
          queues: { kind: 'strong', text: `${sum(rows.map((row) => row.queues))} คิว` },
          hours: { kind: 'chip', text: formatHours(total), tone: 'primary' },
        },
      },
    },
    barChart: {
      title: 'ชั่วโมงปฏิบัติงานรายบุคคล',
      subtitle: 'เปรียบเทียบชั่วโมงทำงานรายบุคคลเทียบกับเกณฑ์มาตรฐาน 5 ชม. และ 7 ชม.',
      ariaLabel: `กราฟแท่งชั่วโมงปฏิบัติงานรายบุคคล ${day.longLabel}`,
      items: rows.map((row) => ({ name: firstName(row.person.name), value: row.hours, tone: row.tone, label: formatNumber(row.hours) })),
      axis: { max: 8, interval: 2, suffix: ' ชม.' },
      marks: [
        { value: thresholds.dailyLow, tone: 'normal', label: 'เกณฑ์ 5 ชม.' },
        { value: thresholds.dailyHigh, tone: 'high', label: 'เกณฑ์ 7 ชม.' },
      ],
    },
    insight: {
      kind: 'distribution',
      title: 'สรุปสัดส่วนภาระงานตามเกณฑ์รายวัน',
      subtitle: `จำนวนและสัดส่วนล่ามทั้ง ${rows.length} คน แยกตามระดับชั่วโมงปฏิบัติงาน`,
      groups: [
        { tone: 'low', title: '< 5 ชม./วัน', caption: 'ต่ำกว่าเกณฑ์มาตรฐาน', rows: groups.low, names: groups.low.map((r) => firstName(r.person.name)).join(', ') || '—' },
        { tone: 'normal', title: '5 – <7 ชม./วัน', caption: 'อยู่ในเกณฑ์ปกติ', rows: groups.normal, names: groups.normal.map((r) => firstName(r.person.name)).join(', ') || '—' },
        { tone: 'high', title: '≥ 7 ชม./วัน', caption: 'ภาระงานสูงกว่าเกณฑ์', rows: groups.high, names: nameList(groups.high, hoursText) },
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
function buildWeeklyReport(people) {
  const base = thresholds.hoursPerWeek
  const rows = people
    .map((person) => {
      const days = weeklyReport.hours[person.id] ?? []
      const total = sum(days)
      const wl = workloadPercent(total, base)
      return { id: person.id, person, days, total, wl, tone: wlTone(wl) }
    })
    .sort((a, b) => b.total - a.total)

  const total = sum(rows.map((row) => row.total))
  const avgHours = rows.length ? total / rows.length : 0
  const avgWl = workloadPercent(avgHours, base)
  const high = rows.filter((row) => row.tone === 'high')
  const low = rows.filter((row) => row.tone === 'low')
  const wlText = (row) => formatPercentShort(row.wl)
  const dayTotals = weeklyReport.days.map((_, index) => sum(rows.map((row) => row.days[index])))

  const kpis = [
    {
      id: 'total',
      title: 'ชั่วโมงรวมสัปดาห์นี้ (Hr/Week)',
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(total),
      pill: { text: `เฉลี่ย ${formatNumber(avgHours)} ชม./คน`, tone: 'info' },
      sub: `สัปดาห์ที่ ${weeklyReport.weekNumber} (${weeklyReport.longRangeLabel}) · ฐาน ${base} ชม./สัปดาห์`,
    },
    {
      id: 'wl',
      title: 'ภาระงานเฉลี่ยทั้งทีม (WL/Week)',
      icon: 'bi-percent',
      tone: 'primary',
      value: formatPercent(avgWl),
      pill: { text: `Hr/Week ${formatNumber(avgHours)}`, tone: 'primary' },
      progress: Math.min(avgWl, 100),
    },
    {
      id: 'high',
      title: 'ภาระงานสูง (WL/Week ≥ 80%)',
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: `${high.length} คน`,
      pill: { text: `${share(high.length, rows.length)}% ของทีม`, tone: 'high' },
      sub: nameList(high, wlText),
    },
    {
      id: 'low',
      title: 'ต่ำกว่า 80% (WL/Week < 80%)',
      icon: 'bi-exclamation-lg',
      tone: 'low',
      value: `${low.length} คน`,
      pill: { text: `${share(low.length, rows.length)}% ของทีม`, tone: 'low' },
      sub: nameList(low, wlText, 3),
    },
  ]

  const columns = [
    { field: 'person', header: 'ล่าม' },
    ...weeklyReport.days.map((day, index) => ({ field: `d${index}`, header: day.label, align: 'center' })),
    { field: 'total', header: 'Hr/Week', align: 'end' },
    { field: 'wl', header: 'WL/Week (%)', align: 'center' },
  ]

  const tableRows = rows.map((row) => {
    const cells = { person: personCell(row.person) }
    row.days.forEach((hours, index) => {
      cells[`d${index}`] = hours == null
        ? { kind: 'chip', text: 'ลา', tone: 'low', compact: true }
        : { kind: 'chip', text: formatNumber(hours), tone: dailyTone(hours), compact: true }
    })
    cells.total = { kind: 'strong', text: formatHours(row.total) }
    cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: row.tone, wide: true }
    return { id: row.id, cells }
  })

  const footerCells = {}
  dayTotals.forEach((value, index) => {
    footerCells[`d${index}`] = { kind: 'muted', text: formatNumber(value) }
  })
  footerCells.total = { kind: 'chip', text: formatHours(total), tone: 'primary' }
  footerCells.wl = { kind: 'chip', text: `เฉลี่ย ${formatPercent(avgWl)}`, tone: wlTone(avgWl), wide: true }

  const teamDailyTarget = thresholds.dailyLow * rows.length

  return {
    titleSuffix: 'รายสัปดาห์',
    rangeLabel: `สัปดาห์ ${weeklyReport.weekNumber} · ${weeklyReport.rangeLabel}`,
    legend: weeklyLegend,
    kpis,
    table: {
      title: 'ตารางชั่วโมงและภาระงานรายสัปดาห์ (Hr/Week & WL/Week)',
      subtitle: 'สรุปชั่วโมงปฏิบัติงานรายวัน (จ.–ศ.) พร้อมชั่วโมงรวม Hr/Week และอัตราภาระงาน WL/Week',
      tag: `ฐาน ${base} ชม./สัปดาห์`,
      columns,
      rows: tableRows,
      footer: { label: `รวม / เฉลี่ยทั้งทีม (${rows.length} ล่าม)`, span: 1, cells: footerCells },
    },
    barChart: {
      title: 'Hr/Week และ WL/Week รายบุคคล',
      subtitle: `เทียบชั่วโมงปฏิบัติงานรายบุคคลกับเกณฑ์ภาระงาน 80% (${(base * thresholds.wlHigh) / 100} ชม./สัปดาห์)`,
      ariaLabel: 'กราฟแท่ง WL/Week รายบุคคล',
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: Math.round(row.wl * 10) / 10,
        tone: row.tone,
        label: `${formatNumber(row.total, 0)} ชม. (${Math.round(row.wl)}%)`,
      })),
      axis: { max: 100, interval: 20, suffix: '%' },
      marks: [{ value: thresholds.wlHigh, tone: 'high', label: `เกณฑ์ 80% (${(base * thresholds.wlHigh) / 100} ชม.)` }],
    },
    insight: {
      kind: 'weekdays',
      title: 'ชั่วโมงรวมรายวัน (จ.–ศ.) และสรุปเกณฑ์ WL/Week',
      subtitle: 'ภาพรวมชั่วโมงปฏิบัติงานทั้งทีมในแต่ละวัน และสัดส่วนล่ามตามเกณฑ์ WL/Week',
      chart: {
        ariaLabel: 'กราฟชั่วโมงรวมทั้งทีมรายวัน',
        items: weeklyReport.days.map((day, index) => ({
          name: day.label,
          value: dayTotals[index],
          tone: dayTotals[index] < teamDailyTarget ? 'low' : 'primary',
          label: formatNumber(dayTotals[index]),
        })),
        ref: { value: teamDailyTarget, tone: 'neutral', label: `เกณฑ์ทีม 5 ชม./คน (${teamDailyTarget} ชม.)` },
      },
      groups: [
        { tone: 'high', title: 'WL/Week ≥ 80% · ภาระงานสูง', rows: high, names: nameList(high, wlText) },
        { tone: 'low', title: 'WL/Week < 80% · ต่ำกว่าเกณฑ์', rows: low, names: nameList(low, wlText, 3) },
      ].map((group) => ({ ...group, count: group.rows.length, percent: share(group.rows.length, rows.length) })),
    },
  }
}

// ===================================================================
// รายเดือน / ทั้งหมด (โครงเดียวกัน: ช่วงย่อย + รวม + เฉลี่ย/วัน + WL)
// ===================================================================
function buildPeriodRows(people, { hoursMap, workingDays, baseHours }) {
  return people
    .map((person) => {
      const parts = hoursMap[person.id] ?? []
      const total = sum(parts)
      const avgPerDay = total / workingDays
      const wl = workloadPercent(total, baseHours)
      return { id: person.id, person, parts, total, avgPerDay, wl, tone: loadTone({ wl, avgPerDay }) }
    })
    .sort((a, b) => b.total - a.total)
}

function periodTable(rows, { partHeaders, totalHeader, digits, footerLabel, workingDays, baseHours }) {
  const total = sum(rows.map((row) => row.total))
  const teamAvgDay = rows.length ? total / (rows.length * workingDays) : 0
  const teamWl = rows.length ? workloadPercent(total, rows.length * baseHours) : 0

  const columns = [
    { field: 'person', header: 'ล่าม' },
    ...partHeaders.map((header, index) => ({ field: `p${index}`, header, align: 'end' })),
    { field: 'total', header: totalHeader, align: 'end' },
    { field: 'avg', header: 'เฉลี่ย/วัน', align: 'center' },
    { field: 'wl', header: 'WL เฉลี่ย', align: 'center' },
  ]

  const tableRows = rows.map((row) => {
    const cells = { person: personCell(row.person) }
    row.parts.forEach((hours, index) => {
      cells[`p${index}`] = { kind: 'text', text: formatNumber(hours, digits) }
    })
    cells.total = { kind: 'strong', text: formatHours(row.total, digits) }
    cells.avg = { kind: 'chip', text: formatHours(row.avgPerDay, 2), tone: dailyTone(row.avgPerDay) }
    cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: wlTone(row.wl) }
    return { id: row.id, cells }
  })

  const footerCells = {}
  partHeaders.forEach((_, index) => {
    footerCells[`p${index}`] = { kind: 'muted', text: formatNumber(sum(rows.map((row) => row.parts[index])), digits) }
  })
  footerCells.total = { kind: 'chip', text: formatHours(total, digits), tone: 'primary' }
  footerCells.avg = { kind: 'chip', text: formatHours(teamAvgDay, 2), tone: dailyTone(teamAvgDay) }
  footerCells.wl = { kind: 'chip', text: formatPercent(teamWl), tone: wlTone(teamWl) }

  return { columns, rows: tableRows, footer: { label: footerLabel, span: 1, cells: footerCells }, total, teamAvgDay, teamWl }
}

function buildMonthlyReport(people, { isFiltered }) {
  const { workingDays } = monthlyReport
  const baseHours = monthlyReport.weeks.length * thresholds.hoursPerWeek
  const rows = buildPeriodRows(people, { hoursMap: monthlyReport.hours, workingDays, baseHours })
  const table = periodTable(rows, {
    partHeaders: monthlyReport.weeks.map((week) => `${week.short} (ชม.)`),
    totalHeader: 'รวมเดือน',
    digits: 1,
    footerLabel: `รวม / เฉลี่ยทั้งทีม (${monthlyReport.shortLabel})`,
    workingDays,
    baseHours,
  })
  const high = rows.filter((row) => row.wl >= thresholds.wlHigh)
  const top = rows[0]
  const teamTone = dailyTone(table.teamAvgDay)
  const months = allTimeReport.monthlyTotals
  const prev = months[months.length - 2]
  const change = ((months[months.length - 1].hours - prev.hours) / prev.hours) * 100
  const weekTotals = monthlyReport.weeks.map((_, index) => sum(rows.map((row) => row.parts[index])))
  const teamWeekBase = thresholds.hoursPerWeek * rows.length
  const dailyTarget = thresholds.dailyLow * workingDays
  const wlTarget = (baseHours * thresholds.wlHigh) / 100

  const kpis = [
    {
      id: 'total',
      title: 'ชั่วโมงปฏิบัติงานรวมเดือนนี้',
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(table.total),
      pill: isFiltered
        ? { text: `กรอง ${rows.length} ล่าม`, tone: 'info' }
        : { text: `${change >= 0 ? '+' : ''}${formatNumber(change)}% เทียบ ${prev.label}`, tone: change >= 0 ? 'normal' : 'low' },
      sub: `${monthlyReport.monthLabel} (${workingDays} วันทำการ) · เฉลี่ย ${formatNumber(rows.length ? table.total / rows.length : 0)} ชม./คน`,
    },
    {
      id: 'avg',
      title: 'เฉลี่ยชั่วโมง/วัน ทั้งทีม',
      icon: 'bi-check-lg',
      tone: teamTone,
      value: `${formatNumber(table.teamAvgDay, 2)} ชม./วัน`,
      pill: { text: toneMeta[teamTone].range, tone: teamTone },
      sub: `${teamTone === 'normal' ? 'อยู่ในเกณฑ์ปกติ' : toneMeta[teamTone].label} · อัตราภาระงานเฉลี่ย ${formatPercent(table.teamWl)}`,
    },
    {
      id: 'high',
      title: 'ล่ามที่ WL เฉลี่ย ≥ 80%',
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: `${high.length} คน`,
      pill: { text: `${share(high.length, rows.length)}% ของทีม`, tone: 'high' },
      sub: high.length ? high.map((row) => `${firstName(row.person.name)} (${formatPercent(row.wl)})`).join(', ') : '—',
    },
    {
      id: 'top',
      title: 'ชั่วโมงสูงสุดประจำเดือน',
      icon: 'bi-star-fill',
      tone: 'primary',
      value: top ? formatHours(top.total) : '—',
      pill: top ? { text: top.person.name, tone: 'primary' } : null,
      sub: top
        ? `เฉลี่ย ${formatNumber(top.avgPerDay, 2)} ชม./วัน · ${formatNumber(top.total / monthlyReport.weeks.length)} ชม./สัปดาห์ (WL ${formatPercent(top.wl)})`
        : '—',
    },
  ]

  return {
    titleSuffix: 'รายเดือน',
    rangeLabel: `${monthlyReport.monthLabel} (${monthlyReport.weeks.length} สัปดาห์)`,
    legend: combinedLegend,
    kpis,
    table: {
      title: `ตารางสรุปชั่วโมงปฏิบัติงานรายเดือน (${monthlyReport.monthLabel})`,
      subtitle: 'สรุปชั่วโมงรายสัปดาห์ (ส.1–ส.4), ชั่วโมงรวมทั้งเดือน, เฉลี่ยต่อวัน และ WL เฉลี่ย',
      tag: `${workingDays} วันทำการ`,
      columns: table.columns,
      rows: table.rows,
      footer: table.footer,
    },
    barChart: {
      title: 'ชั่วโมงปฏิบัติงานรวมรายเดือน',
      subtitle: `เปรียบเทียบชั่วโมงรวมรายบุคคลเทียบกับเกณฑ์ 5 ชม./วัน (${dailyTarget} ชม.) และ WL 80% (${wlTarget} ชม.)`,
      ariaLabel: `กราฟแท่งชั่วโมงรวมรายบุคคล ${monthlyReport.monthLabel}`,
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: row.total,
        tone: row.tone,
        label: `${formatNumber(row.total, 0)} ชม. (${Math.round(row.wl)}%)`,
      })),
      axis: { max: 160, interval: 40, suffix: ' ชม.' },
      marks: [
        { value: dailyTarget, tone: 'normal', label: `5 ชม./วัน (${dailyTarget})` },
        { value: wlTarget, tone: 'high', label: `WL 80% (${wlTarget})` },
      ],
    },
    insight: {
      kind: 'columns',
      title: `แนวโน้มชั่วโมงรวมรายสัปดาห์ (${monthlyReport.shortLabel})`,
      subtitle: `เปรียบเทียบ Hr/Week และ WL/Week เฉลี่ยทั้งทีม สัปดาห์ที่ 1 – ${monthlyReport.weeks.length}`,
      chart: {
        ariaLabel: 'กราฟแนวโน้มชั่วโมงรวมรายสัปดาห์',
        items: monthlyReport.weeks.map((week, index) => ({
          name: `${week.label}\n${week.rangeLabel} · ${formatPercent(workloadPercent(weekTotals[index], teamWeekBase))}`,
          value: weekTotals[index],
          tone: 'primary',
          label: formatHours(weekTotals[index]),
        })),
        ref: { value: (teamWeekBase * thresholds.wlHigh) / 100, tone: 'high', label: `เกณฑ์ทีม 80% (${(teamWeekBase * thresholds.wlHigh) / 100} ชม.)` },
      },
    },
  }
}

function buildAllTimeReport(people) {
  const { workingDays, weeks } = allTimeReport
  const baseHours = weeks * thresholds.hoursPerWeek
  const rows = buildPeriodRows(people, { hoursMap: allTimeReport.hours, workingDays, baseHours })
  const table = periodTable(rows, {
    partHeaders: allTimeReport.quarters.map((quarter) => `${quarter} (ชม.)`),
    totalHeader: 'ชั่วโมงสะสม',
    digits: 0,
    footerLabel: `รวมสะสมทั้งหมด (${allTimeReport.rangeLabel})`,
    workingDays,
    baseHours,
  })
  const top = rows[0]
  const teamTone = dailyTone(table.teamAvgDay)
  const avgPerPerson = rows.length ? table.total / rows.length : 0
  const dailyTarget = thresholds.dailyLow * workingDays
  const wlTarget = (baseHours * thresholds.wlHigh) / 100
  const months = allTimeReport.monthlyTotals
  const teamTotal = sum(months.map((month) => month.hours))

  const kpis = [
    {
      id: 'total',
      title: 'ชั่วโมงปฏิบัติงานสะสมทั้งหมด',
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(table.total, 0),
      pill: { text: `${months.length} เดือน · ${allTimeReport.yearLabel}`, tone: 'info' },
      sub: `${allTimeReport.rangeLabel} (${workingDays} วันทำการ) · เฉลี่ย ${formatNumber(avgPerPerson, 0)} ชม./คน`,
    },
    {
      id: 'avg',
      title: 'เฉลี่ยชั่วโมง/วัน สะสม',
      icon: 'bi-check-lg',
      tone: teamTone,
      value: `${formatNumber(table.teamAvgDay, 2)} ชม./วัน`,
      pill: { text: toneMeta[teamTone].range, tone: teamTone },
      sub: `${teamTone === 'normal' ? 'อยู่ในเกณฑ์ปกติ' : toneMeta[teamTone].label} · ${formatNumber(avgPerPerson / weeks)} ชม./สัปดาห์ต่อคน`,
    },
    {
      id: 'wl',
      title: 'อัตราภาระงานเฉลี่ยสะสม (WL)',
      icon: 'bi-percent',
      tone: 'primary',
      value: formatPercent(table.teamWl),
      pill: { text: `Hr/Week ${formatNumber(avgPerPerson / weeks)}`, tone: 'primary' },
      progress: Math.min(table.teamWl, 100),
    },
    {
      id: 'top',
      title: 'ชั่วโมงสะสมสูงสุดตลอดปี',
      icon: 'bi-star-fill',
      tone: top ? wlTone(top.wl) : 'primary',
      value: top ? formatHours(top.total, 0) : '—',
      pill: top ? { text: top.person.name, tone: wlTone(top.wl) } : null,
      sub: top
        ? `เฉลี่ย ${formatNumber(top.avgPerDay, 2)} ชม./วัน · WL/Week เฉลี่ย ${formatPercent(top.wl)} (${top.wl >= thresholds.wlHigh ? '≥' : '<'} 80%)`
        : '—',
    },
  ]

  return {
    titleSuffix: 'ทั้งหมด',
    rangeLabel: `ทั้งหมด · ${allTimeReport.rangeLabel}`,
    legend: combinedLegend,
    kpis,
    table: {
      title: `ตารางชั่วโมงปฏิบัติงานสะสมทั้งหมด (${allTimeReport.rangeLabel})`,
      subtitle: 'สรุปชั่วโมงปฏิบัติงานรายไตรมาส (Q1–Q4), ชั่วโมงสะสม, เฉลี่ยต่อวัน และ WL/Week เฉลี่ย',
      tag: `${workingDays} วันทำการ`,
      columns: table.columns,
      rows: table.rows,
      footer: table.footer,
    },
    barChart: {
      title: 'ชั่วโมงปฏิบัติงานสะสมรายบุคคล',
      subtitle: `เทียบชั่วโมงสะสม ${allTimeReport.rangeLabel} กับเกณฑ์ 5 ชม./วัน (${formatNumber(dailyTarget, 0)} ชม.) และ WL 80% (${formatNumber(wlTarget, 0)} ชม.)`,
      ariaLabel: 'กราฟแท่งชั่วโมงสะสมรายบุคคล',
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: row.total,
        tone: row.tone,
        label: `${row.total} (${Math.round(row.wl)}%)`,
      })),
      axis: { max: 1600, interval: 400, suffix: '' },
      marks: [
        { value: dailyTarget, tone: 'normal', label: `5 ชม./วัน (${formatNumber(dailyTarget, 0)})` },
        { value: wlTarget, tone: 'high', label: `WL 80% (${formatNumber(wlTarget, 0)})` },
      ],
    },
    insight: {
      kind: 'columns',
      title: `ชั่วโมงปฏิบัติงานรวมรายเดือนตลอดปี ${allTimeReport.yearLabel}`,
      subtitle: `เปรียบเทียบชั่วโมงรวมทั้งทีม ${reportStaffOrder.length} ล่าม ตั้งแต่ ${allTimeReport.rangeLabel} (รวม ${formatNumber(teamTotal, 0)} ชม.)`,
      chart: {
        ariaLabel: 'กราฟชั่วโมงรวมทั้งทีมรายเดือน',
        compact: true,
        items: months.map((month, index) => ({
          name: month.label,
          value: month.hours,
          tone: index === months.length - 1 ? 'primaryStrong' : 'primary',
          label: String(month.hours),
        })),
        ref: {
          value: allTimeReport.teamMonthlyTarget,
          tone: 'normal',
          label: `เกณฑ์ทีม 5 ชม./วัน (${formatNumber(allTimeReport.teamMonthlyTarget, 0)})`,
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
 * @param {{ staffById: Record<string, object>, selectedIds: string[], dayIndex?: number }} options
 */
export function buildReport(period, { staffById, selectedIds, dayIndex = weeklyReport.defaultDayIndex, adjustments = {} }) {
  const selected = new Set(selectedIds)
  const people = reportStaffOrder.filter((id) => selected.has(id) && staffById[id]).map((id) => staffById[id])
  const build = builders[period] ?? builders.daily
  return build(people, { dayIndex, isFiltered: people.length !== reportStaffOrder.length, adjustments })
}

// === CSV (UTF-8 BOM เพื่อให้ Excel แสดงภาษาไทยได้ถูกต้อง) ===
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
