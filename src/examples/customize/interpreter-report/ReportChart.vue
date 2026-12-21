<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { use, init } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, MarkLineComponent, TooltipComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import { customizeLocale, customizeTheme } from '../shared/customizeLocale.js'
import { resolveChartPalette } from './reportChartOptions.js'

// === ลงทะเบียนเฉพาะส่วนที่ใช้ (tree-shaking) ===
use([BarChart, GridComponent, MarkLineComponent, TooltipComponent, SVGRenderer])

// === Props ===
// buildOption รับ palette ที่อ่านจาก Design Token แล้วคืน ECharts option
const props = defineProps({
  buildOption: { type: Function, required: true },
  height: { type: String, default: '18rem' },
  ariaLabel: { type: String, required: true },
})

const chartEl = ref(null)
let chart = null
let resizeObserver = null

function render() {
  if (!chart || !chartEl.value) return
  chart.setOption(props.buildOption(resolveChartPalette(chartEl.value)), { notMerge: true })
}

onMounted(() => {
  chart = init(chartEl.value, null, { renderer: 'svg' })
  render()
  resizeObserver = new ResizeObserver(() => chart?.resize())
  resizeObserver.observe(chartEl.value)
})

watch([() => props.buildOption, customizeTheme, customizeLocale], async () => {
  await nextTick()
  render()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div ref="chartEl" class="w-100" :style="{ height }" role="img" :aria-label="ariaLabel"></div>
</template>
