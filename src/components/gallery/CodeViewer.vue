<script setup>
import { computed, ref, watch } from 'vue'
import {
  decorateLinesWithIndentGuides,
  detectIndentUnit,
  indentGuidesEnabled,
  setIndentGuidesEnabled,
} from '../../utils/indentGuides'
import { parseSfcBlocks, tokenizeSfcLines } from '../../utils/vueHighlight'

const props = defineProps({
  source: { type: String, required: true },
})

const activeTab = ref('all')
const wrap = ref(false)

watch(
  () => props.source,
  () => {
    activeTab.value = 'all'
  },
)

const blocks = computed(() => parseSfcBlocks(props.source))
const allLines = computed(() => tokenizeSfcLines(props.source))

const visibleLines = computed(() => {
  if (activeTab.value === 'all') return allLines.value
  const block = blocks.value.find(item => item.id === activeTab.value)
  if (!block) return allLines.value
  return allLines.value.slice(block.startLine, block.endLine + 1)
})

const indentUnit = computed(() => detectIndentUnit(visibleLines.value.map(line => line.text)))

const renderedLines = computed(() => (
  indentGuidesEnabled.value
    ? decorateLinesWithIndentGuides(visibleLines.value)
    : visibleLines.value.map(line => ({ ...line, guides: [] }))
))

const lineDigits = computed(() => {
  const maxNumber = visibleLines.value[visibleLines.value.length - 1]?.lineNumber ?? 1
  return String(maxNumber).length
})

function blockLineCount(block) {
  return block.endLine - block.startLine + 1
}
</script>

<template>
  <div class="code-viewer">
    <div class="code-viewer-bar">
      <div v-if="blocks.length > 1" class="code-viewer-tabs" role="tablist" aria-label="Source sections">
        <button
          type="button"
          role="tab"
          class="code-tab"
          :aria-selected="activeTab === 'all'"
          @click="activeTab = 'all'"
        >
          <span>All</span>
          <span class="code-tab-count">{{ allLines.length }}</span>
        </button>
        <button
          v-for="block in blocks"
          :key="block.id"
          type="button"
          role="tab"
          class="code-tab"
          :aria-selected="activeTab === block.id"
          @click="activeTab = block.id"
        >
          <span>{{ block.label }}</span>
          <span class="code-tab-count">{{ blockLineCount(block) }}</span>
        </button>
      </div>
      <span v-else class="code-viewer-lang">Vue SFC</span>

      <div class="d-flex align-items-center gap-1">
        <button
          type="button"
          class="code-tab code-wrap-toggle"
          :aria-pressed="wrap"
          title="Toggle word wrap"
          @click="wrap = !wrap"
        >
          <i class="pi pi-align-left" aria-hidden="true"></i>
          <span>Wrap</span>
        </button>
        <button
          type="button"
          class="code-tab code-indent-toggle"
          :aria-pressed="indentGuidesEnabled"
          title="เส้นแนว indent + สีรุ้งตามระดับ (Rainbow indent)"
          @click="setIndentGuidesEnabled(!indentGuidesEnabled)"
        >
          <i class="bi bi-text-indent-left" aria-hidden="true"></i>
          <span>Indent</span>
        </button>
      </div>
    </div>

    <pre
      class="source-code position-relative"
      :class="{ 'is-wrapped': wrap, 'has-indent-guides': indentGuidesEnabled }"
      :style="{ '--source-line-digits': lineDigits, '--indent-unit': indentUnit }"
      tabindex="0"
      aria-label="Vue single-file component source"
    ><code><template v-for="(line, idx) in renderedLines" :key="line.lineNumber"><span class="source-line"><span aria-hidden="true" class="source-line-number" :data-number="line.lineNumber"></span><span v-for="guide in line.guides" :key="'g' + guide.depth" class="indent-guide" :data-rainbow="guide.color">{{ guide.text }}</span><span v-for="(token, tIdx) in line.tokens" :key="tIdx" :class="'tok-' + token.type">{{ token.text }}</span></span>{{ idx < renderedLines.length - 1 ? '\n' : '' }}</template></code></pre>
  </div>
</template>
