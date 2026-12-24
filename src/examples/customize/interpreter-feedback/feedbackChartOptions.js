import { excellentScore, scoreTone } from './feedbackMetrics.js'

// === สร้าง ECharts option ของกราฟแนวโน้มผลประเมิน (pure function, สีพื้นฐานอ่านจาก Design Token) ===

// ด้านประเมิน: เรียงจากล่างขึ้นบนใน Stacked Bar
// toneClass ใช้กับป้าย Legend ส่วน color ใช้กับแท่ง/เส้นในกราฟ (primary อ่านจากธีม)
export const aspectStyles = {
  terminology: { color: '#e11d48', toneClass: 'tone-load-high' },
  fluency: { color: '#d97706', toneClass: 'tone-load-low' },
  accuracy: { color: '#0d9488', toneClass: 'tone-ot' },
  punctuality: { color: 'var(--p-primary-600, #4f46e5)', toneClass: 'tone-primary' },
}

export const stackOrder = ['terminology', 'fluency', 'accuracy', 'punctuality']
export const legendOrder = ['punctuality', 'accuracy', 'fluency', 'terminology']

const aspectColor = (key, palette) => (key === 'punctuality' ? palette.primary.solid : aspectStyles[key].color)

// คะแนนยิ่งสูง เขียวยิ่งเข้ม · ต่ำกว่าเกณฑ์ดีมากเป็นเหลืองอำพัน · ต่ำกว่า 4.0 เป็นแดง
function scoreBarColor(score) {
  if (score >= 4.65) return '#059669'
  if (score >= 4.6) return '#10b981'
  if (score >= excellentScore) return '#34d399'
  return scoreTone(score) === 'mid' ? '#f59e0b' : '#ef4444'
}

const toneTextKey = { high: 'normal', mid: 'low', low: 'high' }
const scoreTextColor = (score, palette) => palette[toneTextKey[scoreTone(score)]].text

const fixed = (value, digits) => (value == null ? '–' : value.toFixed(digits))

// จุดเริ่มแกน Y ตามดีไซน์ แต่ลดลงทีละ 0.5 ถ้ามีคะแนนต่ำกว่านั้น
const axisMin = (values, preferred) =>
  Math.min(preferred, ...values.filter(value => value != null).map(value => Math.floor(value * 2) / 2))

function baseOption(labels, palette) {
  return {
    animationDuration: 400,
    textStyle: { fontFamily: palette.fontFamily, fontSize: 11, color: palette.labelText },
    grid: { left: 2, right: 8, top: 20, bottom: 6, containLabel: true },
    xAxis: {
      type: 'category',
      data: labels.map((value, index) => (
        index === labels.length - 1
          ? { value, textStyle: { fontWeight: 700, color: palette.labelText } }
          : value
      )),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: palette.grid } },
      axisLabel: { interval: 0, color: palette.axisText, fontSize: 11 },
    },
  }
}

function valueAxis(palette, min, max, interval, digits) {
  return {
    type: 'value',
    min,
    max,
    interval,
    axisLabel: { color: palette.axisText, fontSize: 10, formatter: value => value.toFixed(digits) },
    splitLine: { lineStyle: { color: palette.grid } },
  }
}

function tooltip(palette, formatter, pointer = 'shadow') {
  return {
    trigger: 'axis',
    axisPointer: { type: pointer },
    backgroundColor: palette.tooltipBg,
    borderColor: palette.tooltipBorder,
    borderWidth: 1,
    textStyle: { color: palette.tooltipText, fontFamily: palette.fontFamily, fontSize: 12 },
    formatter,
  }
}

// เส้นอ้างอิงอยู่หลังแท่ง/เส้นและตัวเลข (ป้ายชื่อเส้นแสดงเหนือกราฟ)
const markLine = marks => ({
  z: 1,
  symbol: 'none',
  silent: true,
  animation: false,
  data: marks.map(mark => ({
    yAxis: mark.value,
    label: { show: false },
    lineStyle: { color: mark.color, width: 1.5, type: 'dashed' },
  })),
})

const tooltipRow = (marker, name, value) =>
  `<div style="display:flex;gap:12px;justify-content:space-between"><span>${marker}${name}</span><b>${value}</b></div>`

/** กราฟแท่งคะแนนเฉลี่ยรายเดือน พร้อมเส้นอ้างอิง (marks: { value, color }[]) */
export function buildScoreBarOption({ labels, values, marks }, palette) {
  return {
    ...baseOption(labels, palette),
    tooltip: tooltip(palette, params => `${params[0].name}<br/><b>★ ${fixed(values[params[0].dataIndex], 2)}</b>`),
    yAxis: valueAxis(palette, axisMin(values, 3), 5, 0.5, 1),
    series: [
      {
        type: 'bar',
        z: 3,
        barMaxWidth: 44,
        data: values.map(value => ({
          value,
          itemStyle: { color: scoreBarColor(value ?? 0), borderRadius: [4, 4, 0, 0] },
          label: {
            show: value != null,
            position: 'top',
            formatter: fixed(value, 2),
            color: scoreTextColor(value ?? 0, palette),
            fontSize: 11,
            fontWeight: 700,
            backgroundColor: palette.labelBacking,
            padding: [1, 3],
            borderRadius: 3,
          },
        })),
        markLine: markLine(marks),
      },
    ],
  }
}

/** กราฟแท่งซ้อนคะแนน 4 ด้านต่อเดือน (เต็ม 20) aspects: { key, name, values }[] */
export function buildAspectStackOption({ labels, aspects, unitLabel, totalLabel }, palette) {
  const totals = labels.map((_, index) => aspects.reduce((sum, item) => sum + (item.values[index] ?? 0), 0))
  const byKey = Object.fromEntries(aspects.map(item => [item.key, item]))
  const base = baseOption(labels, palette)

  return {
    ...base,
    grid: { ...base.grid, top: 26 },
    tooltip: tooltip(palette, (params) => {
      const rows = params.filter(item => item.seriesName !== totalLabel).reverse()
      return [
        params[0].name,
        ...rows.map(item => tooltipRow(item.marker, item.seriesName, fixed(item.value, 1))),
        tooltipRow('', totalLabel, `${totals[params[0].dataIndex].toFixed(1)} / 20`),
      ].join('')
    }),
    yAxis: {
      ...valueAxis(palette, 0, 20, 5, 0),
      name: unitLabel,
      nameGap: 10,
      nameTextStyle: { color: palette.axisText, fontSize: 9, align: 'right' },
    },
    series: [
      ...stackOrder.map((key, index) => ({
        name: byKey[key].name,
        type: 'bar',
        stack: 'aspects',
        barMaxWidth: 44,
        data: byKey[key].values,
        itemStyle: {
          color: aspectColor(key, palette),
          borderColor: palette.tooltipBg,
          borderWidth: 1,
          borderRadius: index === stackOrder.length - 1 ? [4, 4, 0, 0] : 0,
        },
        label: { show: true, color: '#ffffff', fontSize: 10, fontWeight: 600, formatter: item => fixed(item.value, 1) },
      })),
      // ชุดข้อมูลความสูง 0 สำหรับวางป้ายคะแนนรวมเหนือแท่ง
      {
        name: totalLabel,
        type: 'bar',
        stack: 'aspects',
        data: totals.map(() => 0),
        label: {
          show: true,
          position: 'top',
          color: palette.labelText,
          fontSize: 11,
          fontWeight: 700,
          formatter: item => totals[item.dataIndex].toFixed(1),
        },
      },
    ],
  }
}

/** กราฟเส้นเปรียบเทียบ 4 ด้านรายเดือน พร้อมป้ายคะแนนเดือนล่าสุดที่ปลายเส้น */
export function buildAspectLineOption({ labels, aspects, marks }, palette) {
  const base = baseOption(labels, palette)
  const allValues = aspects.flatMap(item => item.values)

  return {
    ...base,
    tooltip: tooltip(palette, params => [
      params[0].name,
      ...params.map(item => tooltipRow(item.marker, item.seriesName, fixed(item.value, 1))),
    ].join(''), 'line'),
    yAxis: valueAxis(palette, axisMin(allValues, 3.5), 5, 0.5, 1),
    series: aspects.map((item, index) => ({
      name: item.name,
      type: 'line',
      z: 3,
      data: item.values,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 2 },
      itemStyle: { color: aspectColor(item.key, palette), borderColor: palette.tooltipBg, borderWidth: 1.5 },
      endLabel: {
        show: true,
        distance: 6,
        color: palette.labelText,
        fontSize: 10,
        fontWeight: 700,
        formatter: point => fixed(point.value, 1),
      },
      labelLayout: { moveOverlap: 'shiftY' },
      markLine: index === 0 ? markLine(marks) : undefined,
    })),
  }
}
