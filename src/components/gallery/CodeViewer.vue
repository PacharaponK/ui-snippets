<script setup>
import { computed, ref, watch } from 'vue'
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
    </div>

    <pre
      class="source-code position-relative"
      :class="{ 'is-wrapped': wrap }"
      :style="{ '--source-line-digits': lineDigits }"
      tabindex="0"
      aria-label="Vue single-file component source"
    ><code><template v-for="(line, idx) in visibleLines" :key="line.lineNumber"><span class="source-line"><span aria-hidden="true" class="source-line-number" :data-number="line.lineNumber"></span><span v-for="(token, tIdx) in line.tokens" :key="tIdx" :class="'tok-' + token.type">{{ token.text }}</span></span>{{ idx < visibleLines.length - 1 ? '\n' : '' }}</template></code></pre>
  </div>
</template>
