// === สร้าง ECharts option จาก view model ของรายงาน (pure function, สีอ่านจาก Design Token) ===

// ชื่อ CSS variable → ค่า fallback (ตรงกับ shared/tokens.css และ PrimeVue Aura โหมดสว่าง)
const tokenFallbacks = {
  '--load-high-fill': '#fef2f2',
  '--load-high-bar': '#fca5a5',
  '--load-high-solid': '#dc2626',
  '--load-high-text': '#b91c1c',
  '--load-normal-fill': '#ecfdf5',
  '--load-normal-bar': '#6ee7b7',
  '--load-normal-solid': '#059669',
  '--load-normal-text': '#047857',
  '--load-low-fill': '#fffbeb',
  '--load-low-bar': '#fcd34d',
  '--load-low-solid': '#d97706',
  '--load-low-text': '#92400e',
  '--p-primary-50': '#eef2ff',
  '--p-primary-200': '#c7d2fe',
  '--p-primary-600': '#4f46e5',
  '--p-primary-700': '#4338ca',
  '--cz-chart-grid': '#e2e8f0',
  '--cz-chart-axis': '#64748b',
  '--cz-chart-label': '#334155',
  '--cz-chart-backing': 'rgba(255, 255, 255, 0.92)',
  '--cz-chart-neutral-fill': '#f1f5f9',
  '--cz-chart-neutral-bar': '#cbd5e1',
  '--cz-chart-neutral-solid': '#94a3b8',
  '--cz-chart-neutral-text': '#64748b',
  '--cz-bg': '#ffffff',
  '--cz-border': '#e2e8f0',
  '--cz-text': '#0f172a',
}

/**
 * อ่านค่าสีจาก CSS variables ของ element (รองรับทั้ง Light และ Dark mode; ใช้ fallback เมื่อรันนอกเบราว์เซอร์)
 */
export function resolveChartPalette(element) {
  const style = element && typeof getComputedStyle === 'function' ? getComputedStyle(element) : null
  const read = (name) => style?.getPropertyValue(name).trim() || tokenFallbacks[name]
  const tone = (key) => ({
    fill: read(`--load-${key}-fill`),
    bar: read(`--load-${key}-bar`),
    solid: read(`--load-${key}-solid`),
    text: read(`--load-${key}-text`),
  })

  const primary = {
    fill: read('--p-primary-50'),
    bar: read('--p-primary-600'),
    solid: read('--p-primary-600'),
    text: read('--p-primary-700'),
  }

  return {
    high: tone('high'),
    normal: tone('normal'),
    low: tone('low'),
    primary,
    primaryStrong: { ...primary, fill: read('--p-primary-200') },
    neutral: {
      fill: read('--cz-chart-neutral-fill'),
      bar: read('--cz-chart-neutral-bar'),
      solid: read('--cz-chart-neutral-solid'),
      text: read('--cz-chart-neutral-text'),
    },
    grid: read('--cz-chart-grid'),
    axisText: read('--cz-chart-axis'),
    labelText: read('--cz-chart-label'),
    labelBacking: read('--cz-chart-backing'),
    tooltipBg: read('--cz-bg'),
    tooltipBorder: read('--cz-border'),
    tooltipText: read('--cz-text'),
    fontFamily: style?.fontFamily || 'system-ui, sans-serif',
  }
}

const baseTextStyle = (palette) => ({ fontFamily: palette.fontFamily, fontSize: 11, color: palette.labelText })

// ชื่อล่ามมาจาก API จึงต้อง escape ก่อนใส่ใน tooltip ที่เป็น HTML
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

// พื้นหลังใต้ตัวเลข (ปรับสีตาม Light/Dark ผ่าน palette.labelBacking) เพื่อให้อ่านได้แม้เส้นเกณฑ์ลากผ่าน
const getLabelBacking = (palette) => ({
  backgroundColor: palette.labelBacking || tokenFallbacks['--cz-chart-backing'],
  padding: [1, 3],
  borderRadius: 3,
})

const getTooltipStyle = (palette) => ({
  backgroundColor: palette.tooltipBg || tokenFallbacks['--cz-bg'],
  borderColor: palette.tooltipBorder || tokenFallbacks['--cz-border'],
  borderWidth: 1,
  textStyle: {
    color: palette.tooltipText || tokenFallbacks['--cz-text'],
    fontFamily: palette.fontFamily,
    fontSize: 12,
  },
})

// เส้นเกณฑ์แบบเส้นประพร้อมป้ายกำกับด้านบนเส้น (ตรงกับดีไซน์ Penpot)
function markLineSeries(marks, palette, axis) {
  const backing = getLabelBacking(palette)
  return {
    type: 'bar',
    data: [],
    z: 1,
    barGap: '-100%',
    silent: true,
    markLine: {
      z: 2,
      symbol: 'none',
      silent: true,
      animation: false,
      data: marks.map((mark) => ({
        [axis]: mark.value,
        lineStyle: {
          color: palette[mark.tone]?.solid ?? palette.neutral.solid,
          width: 1.5,
          type: 'dashed',
        },
        label: {
          show: Boolean(mark.label),
          position: axis === 'xAxis' ? 'end' : 'insideEndTop',
          formatter: mark.label || '',
          color: palette[mark.tone]?.solid ?? palette.neutral.text,
          fontSize: 10,
          fontWeight: 700,
          distance: 6,
          ...backing,
        },
      })),
    },
  }
}

function toneItemStyle(tone, palette, radius) {
  const colors = palette[tone] ?? palette.primary
  return {
    color: colors.fill,
    borderColor: colors.bar,
    borderWidth: 1,
    borderRadius: radius,
  }
}

/**
 * กราฟแท่งแนวนอนรายบุคคล (ชื่อบนแกน Y, ค่าบนแกน X) พร้อม markLine เกณฑ์
 */
export function buildPersonBarOption(chart, palette) {
  const items = [...chart.items].reverse() // ECharts วาดแกน category จากล่างขึ้นบน
  const maxValue = Math.max(chart.axis.max, ...items.map((item) => item.value))
  const axisMax = Math.ceil(maxValue / chart.axis.interval) * chart.axis.interval
  const backing = getLabelBacking(palette)

  return {
    animationDuration: 400,
    textStyle: baseTextStyle(palette),
    grid: { left: 8, right: 64, top: 26, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...getTooltipStyle(palette),
      formatter: (params) => {
        const point = params[0]
        return `${escapeHtml(point.name)}<br/><b>${escapeHtml(items[point.dataIndex].label)}</b>`
      },
    },
    xAxis: {
      type: 'value',
      min: 0,
      max: axisMax,
      interval: chart.axis.interval,
      axisLabel: { color: palette.axisText, fontSize: 10, formatter: `{value}${chart.axis.suffix}` },
      splitLine: { lineStyle: { color: palette.grid } },
    },
    yAxis: {
      type: 'category',
      data: items.map((item) => item.name),
      axisTick: { show: false },
      axisLine: { show: false },
      axisLabel: { color: palette.labelText, fontSize: 11, fontWeight: 500 },
    },
    series: [
      markLineSeries(chart.marks, palette, 'xAxis'),
      {
        type: 'bar',
        z: 3,
        barGap: '-100%',
        barWidth: 19,
        data: items.map((item) => ({
          value: item.value,
          itemStyle: toneItemStyle(item.tone, palette, 4),
          label: {
            show: true,
            position: 'right',
            formatter: item.label,
            color: palette[item.tone]?.text ?? palette.labelText,
            fontSize: 10,
            fontWeight: 700,
            ...backing,
          },
        })),
      },
    ],
  }
}

/**
 * กราฟแท่งแนวตั้งของทั้งทีม (รายวัน / รายสัปดาห์ / รายเดือน) พร้อมเส้นอ้างอิง
 */
export function buildColumnOption(chart, palette) {
  const maxValue = Math.max(chart.ref?.value ?? 0, ...chart.items.map((item) => item.value))
  const backing = getLabelBacking(palette)

  return {
    animationDuration: 400,
    textStyle: baseTextStyle(palette),
    grid: { left: 4, right: 4, top: 20, bottom: 4, containLabel: true },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      ...getTooltipStyle(palette),
      formatter: (params) => `${escapeHtml(params[0].name).replace('\n', '<br/>')}<br/><b>${escapeHtml(chart.items[params[0].dataIndex].label)}</b>`,
    },
    xAxis: {
      type: 'category',
      data: chart.items.map((item) => item.name),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: palette.grid } },
      axisLabel: {
        interval: 0,
        color: palette.axisText,
        fontSize: chart.compact ? 10 : 11,
        lineHeight: 14,
      },
    },
    yAxis: {
      type: 'value',
      show: false,
      min: 0,
      max: Math.ceil(maxValue * 1.3) || 1,
    },
    series: [
      ...(chart.ref ? [markLineSeries([chart.ref], palette, 'yAxis')] : []),
      {
        type: 'bar',
        z: 3,
        barGap: '-100%',
        barMaxWidth: chart.compact ? 34 : 72,
        data: chart.items.map((item) => ({
          value: item.value,
          itemStyle: toneItemStyle(item.tone, palette, chart.compact ? 4 : 6),
          label: {
            show: true,
            position: 'top',
            formatter: item.label,
            color: palette[item.tone]?.text ?? palette.labelText,
            fontSize: chart.compact ? 9 : 11,
            fontWeight: 700,
            ...backing,
          },
        })),
      },
    ],
  }
}
