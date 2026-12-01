<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import { parseSfcBlocks, splitTokensForMatch, tokenizeSfcLines } from '../../utils/vueHighlight'

const props = defineProps({
  source: { type: String, required: true },
  sections: { type: Array, default: () => [] },
  open: { type: Boolean, required: true },
})

const codeBlock = useTemplateRef('codeBlock')
const activeTab = ref('all')
const wrap = ref(false)
const query = ref('')
const matchIndex = ref(0)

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

const matches = computed(() => {
  if (!query.value) return []

  const pattern = new RegExp(query.value.replace(/[$.*+?^{}()|[\]\\]/g, '\\$&'), 'gi')
  return visibleLines.value.flatMap((line, visibleIndex) =>
    Array.from(line.text.matchAll(pattern), match => ({
      visibleIndex,
      lineNumber: line.lineNumber,
      start: match.index,
      end: match.index + match[0].length,
    })),
  )
})

const activeMatch = computed(() => matches.value[matchIndex.value])

function tokensForLine(line) {
  if (activeMatch.value?.lineNumber !== line.lineNumber) {
    return line.tokens
  }
  return splitTokensForMatch(line.tokens, activeMatch.value.start, activeMatch.value.end)
}

function scrollToVisibleIndex(visibleIndex) {
  const block = codeBlock.value
  const rows = block?.firstElementChild?.children
  if (!block || !rows?.[visibleIndex]) return
  block.scrollTo({ top: rows[visibleIndex].offsetTop - rows[0].offsetTop, left: 0 })
}

async function revealMatch() {
  if (!activeMatch.value) return

  await nextTick()
  if (!props.open || !activeMatch.value) return

  scrollToVisibleIndex(activeMatch.value.visibleIndex)
  const block = codeBlock.value
  const mark = block?.querySelector('mark')
  if (!mark) return
  const left = mark.getBoundingClientRect().left - block.getBoundingClientRect().left
  if (left + mark.offsetWidth > block.clientWidth) {
    block.scrollLeft = Math.max(0, left - 24)
  }
}

function moveMatch(direction) {
  const count = matches.value.length
  if (!count) return

  matchIndex.value = (matchIndex.value + direction + count) % count
  revealMatch()
}

function selectTab(tabId) {
  activeTab.value = tabId
  matchIndex.value = 0
  if (codeBlock.value) codeBlock.value.scrollTop = 0
  revealMatch()
}

watch(
  () => props.source,
  () => {
    activeTab.value = 'all'
    matchIndex.value = 0
  },
)

watch(query, () => {
  matchIndex.value = 0
  revealMatch()
})
</script>

<template>
  <div v-show="open" id="detail-source-code" class="customize-source-viewer">
    <form role="search" aria-label="Vue source" class="d-flex flex-wrap align-items-center gap-2 mb-2" @submit.prevent="moveMatch(1)">
      <label class="visually-hidden" for="source-search">Search source</label>
      <InputText
        id="source-search"
        v-model="query"
        type="search"
        size="small"
        placeholder="Search source"
        autocomplete="off"
        @keydown.shift.enter.prevent="moveMatch(-1)"
      />
      <Button type="button" label="Previous" size="small" text :disabled="!matches.length" @click="moveMatch(-1)" />
      <Button type="submit" label="Next" size="small" text :disabled="!matches.length" />
      <span v-if="query" role="status" class="small text-body-secondary">
        {{ matches.length ? (matchIndex + 1) + ' of ' + matches.length : 'No matches' }}
      </span>
    </form>

    <div class="code-viewer">
      <div class="code-viewer-bar">
        <div v-if="blocks.length > 1" class="code-viewer-tabs" role="tablist" aria-label="Source sections">
          <button
            type="button"
            role="tab"
            class="code-tab"
            :aria-selected="activeTab === 'all'"
            @click="selectTab('all')"
          >
            All
          </button>
          <button
            v-for="block in blocks"
            :key="block.id"
            type="button"
            role="tab"
            class="code-tab"
            :aria-selected="activeTab === block.id"
            @click="selectTab(block.id)"
          >
            {{ block.label }}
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
        id="customize-source-lines"
        ref="codeBlock"
        class="source-code position-relative"
        :class="{ 'is-wrapped': wrap }"
        :style="{ '--source-line-digits': lineDigits }"
        tabindex="0"
        aria-label="Vue single-file component source"
      ><code><template v-for="(line, idx) in visibleLines" :key="line.lineNumber"><span class="source-line" :data-line="line.lineNumber"><span aria-hidden="true" class="source-line-number" :data-number="line.lineNumber"></span><template v-for="(token, tIdx) in tokensForLine(line)" :key="tIdx"><mark v-if="token.matched" :class="'tok-' + token.type">{{ token.text }}</mark><span v-else :class="'tok-' + token.type">{{ token.text }}</span></template></span>{{ idx < visibleLines.length - 1 ? '\n' : '' }}</template></code></pre>
    </div>
  </div>
</template>

<style scoped>
.customize-source-viewer {
  min-width: 0;
}

.source-line mark {
  background: #ffe18a;
  color: #211b09;
  border-radius: 2px;
}
</style>
