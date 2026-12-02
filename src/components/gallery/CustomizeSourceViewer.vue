<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import { parseSfcBlocks, splitTokensForMatches, tokenizeFileLines } from '../../utils/vueHighlight'
import WorkspaceFileTree from './WorkspaceFileTree.vue'

const props = defineProps({
  source: { type: String, required: true },
  sections: { type: Array, default: () => [] },
  files: { type: Array, default: () => [] },
  externalDependencies: { type: Array, default: () => [] },
  open: { type: Boolean, required: true },
})

const emit = defineEmits(['select-file'])

const codeBlock = useTemplateRef('codeBlock')
const treeOpen = ref(true)
const selectedPath = ref('')
const activeTab = ref('all')
const wrap = ref(false)
const query = ref('')
const matchIndex = ref(0)

const effectiveFiles = computed(() => {
  if (props.files?.length) return props.files
  return [{
    path: 'Component.vue',
    name: 'Component.vue',
    language: 'vue',
    role: 'entry',
    lineCount: props.source.split(/\r?\n/).length,
    sourceCode: props.source,
    sourceSections: props.sections,
    imports: {},
  }]
})

const entryFile = computed(() => effectiveFiles.value.find(file => file.role === 'entry') ?? effectiveFiles.value[0])

const activeFile = computed(
  () => effectiveFiles.value.find(file => file.path === selectedPath.value) ?? entryFile.value,
)

const isMultiFile = computed(() => effectiveFiles.value.length > 1)

const dependencyChips = computed(() => {
  const chips = new Set()
  for (const dep of props.externalDependencies || []) {
    if (dep === 'vue') chips.add('Vue 3')
    else if (dep.startsWith('primevue/')) chips.add('PrimeVue')
    else chips.add(dep)
  }
  return Array.from(chips)
})

const blocks = computed(() =>
  activeFile.value.language === 'vue' ? parseSfcBlocks(activeFile.value.sourceCode) : [],
)

const allLines = computed(() =>
  tokenizeFileLines(activeFile.value.sourceCode, activeFile.value.language),
)

const visibleLines = computed(() => {
  if (activeTab.value === 'all' || activeFile.value.language !== 'vue') return allLines.value
  const block = blocks.value.find(item => item.id === activeTab.value)
  if (!block) return allLines.value
  return allLines.value.slice(block.startLine, block.endLine + 1)
})

const lineDigits = computed(() => {
  const maxNumber = visibleLines.value[visibleLines.value.length - 1]?.lineNumber ?? 1
  return String(maxNumber).length
})

const breadcrumbParts = computed(() => activeFile.value.path.split('/'))

const allMatches = computed(() => {
  if (!query.value) return []

  const escaped = query.value.replace(/[$.*+?^{}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(escaped, 'gi')
  const results = []

  for (const file of effectiveFiles.value) {
    const lines = file.sourceCode.split(/\r?\n/)
    for (let idx = 0; idx < lines.length; idx += 1) {
      const text = lines[idx]
      for (const match of text.matchAll(pattern)) {
        results.push({
          filePath: file.path,
          lineNumber: idx + 1,
          start: match.index,
          end: match.index + match[0].length,
        })
      }
    }
  }
  return results
})

const matchCountsByPath = computed(() => {
  const counts = {}
  for (const match of allMatches.value) {
    counts[match.filePath] = (counts[match.filePath] || 0) + 1
  }
  return counts
})

const activeMatch = computed(() => allMatches.value[matchIndex.value])

const lineMatchMap = computed(() => {
  const map = new Map()
  const targetPath = activeFile.value.path
  for (const match of allMatches.value) {
    if (match.filePath !== targetPath) continue
    if (!map.has(match.lineNumber)) map.set(match.lineNumber, [])
    map.get(match.lineNumber).push({ start: match.start, end: match.end })
  }
  return map
})

function tokensForLine(line) {
  const ranges = lineMatchMap.value.get(line.lineNumber)
  if (!ranges?.length) return line.tokens
  const isCurrentFileAndLine = activeMatch.value?.filePath === activeFile.value.path
    && activeMatch.value?.lineNumber === line.lineNumber
  const activeRange = isCurrentFileAndLine
    ? { start: activeMatch.value.start, end: activeMatch.value.end }
    : null
  return splitTokensForMatches(line.tokens, ranges, activeRange)
}

function importTargetFor(token) {
  if (token.type !== 'string' || !activeFile.value.imports) return null
  const unquoted = token.text.replace(/^['"`]|['"`]$/g, '')
  return activeFile.value.imports[unquoted] ?? null
}

function openFile(path) {
  if (!path || path === selectedPath.value) return
  selectedPath.value = path
  activeTab.value = 'all'
  if (codeBlock.value) codeBlock.value.scrollTop = 0
}

function scrollToLine(lineNumber) {
  const block = codeBlock.value
  const row = block?.querySelector(`.source-line[data-line="${lineNumber}"]`)
  const firstRow = block?.querySelector('.source-line')
  if (!block || !row || !firstRow) return
  block.scrollTo({ top: row.offsetTop - firstRow.offsetTop, left: 0 })
}

async function revealMatch() {
  const target = activeMatch.value
  if (!target) return

  if (target.filePath !== selectedPath.value) {
    selectedPath.value = target.filePath
    activeTab.value = 'all'
  } else if (activeTab.value !== 'all') {
    const block = blocks.value.find(item => item.id === activeTab.value)
    if (block && (target.lineNumber - 1 < block.startLine || target.lineNumber - 1 > block.endLine)) {
      activeTab.value = 'all'
    }
  }

  await nextTick()
  if (!props.open || !activeMatch.value) return

  scrollToLine(activeMatch.value.lineNumber)
  const block = codeBlock.value
  const mark = block?.querySelector('mark.is-active-match') ?? block?.querySelector('mark')
  if (!mark) return
  const left = mark.getBoundingClientRect().left - block.getBoundingClientRect().left
  if (left + mark.offsetWidth > block.clientWidth) {
    block.scrollLeft = Math.max(0, left - 24)
  }
}

function moveMatch(direction) {
  const count = allMatches.value.length
  if (!count) return

  matchIndex.value = (matchIndex.value + direction + count) % count
  revealMatch()
}

function selectTab(tabId) {
  activeTab.value = tabId
  if (codeBlock.value) codeBlock.value.scrollTop = 0
}

function blockLineCount(block) {
  return block.endLine - block.startLine + 1
}

watch(
  [() => props.source, () => props.files],
  () => {
    selectedPath.value = entryFile.value?.path ?? ''
    activeTab.value = 'all'
    matchIndex.value = 0
  },
  { immediate: true },
)

watch(
  activeFile,
  file => {
    if (file) {
      emit('select-file', {
        path: file.path,
        name: file.name,
        sourceCode: file.sourceCode,
      })
    }
  },
  { immediate: true },
)

watch(query, () => {
  matchIndex.value = 0
  revealMatch()
})
</script>

<template>
  <div v-show="open" id="detail-source-code" class="customize-source-viewer">
    <div class="workspace-toolbar d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
      <div class="d-flex flex-wrap align-items-center gap-2">
        <button
          v-if="isMultiFile"
          type="button"
          class="workspace-tree-toggle"
          :aria-expanded="treeOpen"
          @click="treeOpen = !treeOpen"
        >
          <i class="pi pi-bars" aria-hidden="true"></i>
          <span>{{ treeOpen ? 'Hide files' : 'Show files' }}</span>
          <span class="workspace-count-pill">{{ effectiveFiles.length }}</span>
        </button>

        <div v-if="dependencyChips.length" class="d-flex flex-wrap align-items-center gap-1" aria-label="External dependencies">
          <span v-for="dep in dependencyChips" :key="dep" class="workspace-dep-chip">{{ dep }}</span>
        </div>
      </div>

      <form role="search" aria-label="Vue workspace source" class="d-flex flex-wrap align-items-center gap-2" @submit.prevent="moveMatch(1)">
        <label class="visually-hidden" for="source-search">Search workspace</label>
        <InputText
          id="source-search"
          v-model="query"
          type="search"
          size="small"
          :placeholder="isMultiFile ? 'Search all files...' : 'Search source...'"
          autocomplete="off"
          @keydown.shift.enter.prevent="moveMatch(-1)"
        />
        <Button type="button" label="Previous" size="small" text :disabled="!allMatches.length" @click="moveMatch(-1)" />
        <Button type="submit" label="Next" size="small" text :disabled="!allMatches.length" />
        <span v-if="query" role="status" class="small text-body-secondary">
          {{ allMatches.length ? `${matchIndex + 1} of ${allMatches.length}` : 'No matches' }}
        </span>
      </form>
    </div>

    <div class="workspace-shell" :class="{ 'has-tree': isMultiFile && treeOpen }">
      <WorkspaceFileTree
        v-if="isMultiFile && treeOpen"
        :files="effectiveFiles"
        :selected-path="activeFile.path"
        :match-counts-by-path="matchCountsByPath"
        @select="openFile"
      />

      <div class="code-viewer workspace-code-pane">
        <div class="code-viewer-bar">
          <div class="d-flex flex-wrap align-items-center gap-2 min-w-0">
            <nav class="workspace-breadcrumb" aria-label="Current file path">
              <template v-for="(part, index) in breadcrumbParts" :key="index">
                <span v-if="index > 0" class="breadcrumb-sep" aria-hidden="true">/</span>
                <span :class="{ 'breadcrumb-file': index === breadcrumbParts.length - 1 }">{{ part }}</span>
              </template>
              <span class="workspace-line-count">{{ activeFile.lineCount }} lines</span>
            </nav>

            <div v-if="blocks.length > 1" class="code-viewer-tabs" role="tablist" aria-label="Source sections">
              <button
                type="button"
                role="tab"
                class="code-tab"
                :aria-selected="activeTab === 'all'"
                @click="selectTab('all')"
              >
                All ({{ activeFile.lineCount }})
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
                {{ block.label }} ({{ blockLineCount(block) }})
              </button>
            </div>
          </div>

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
          :aria-label="`${activeFile.name} source`"
        ><code><template v-for="(line, idx) in visibleLines" :key="line.lineNumber"><span class="source-line" :data-line="line.lineNumber"><span aria-hidden="true" class="source-line-number" :data-number="line.lineNumber"></span><template v-for="(token, tIdx) in tokensForLine(line)" :key="tIdx"><button
          v-if="importTargetFor(token)"
          type="button"
          class="source-import-link"
          :class="'tok-' + token.type"
          :title="`Open ${importTargetFor(token)}`"
          @click="openFile(importTargetFor(token))"
        ><mark v-if="token.matched" :class="{ 'is-active-match': token.matched === 'active' }">{{ token.text }}</mark><template v-else>{{ token.text }}</template></button><mark
          v-else-if="token.matched"
          :class="['tok-' + token.type, { 'is-active-match': token.matched === 'active' }]"
        >{{ token.text }}</mark><span v-else :class="'tok-' + token.type">{{ token.text }}</span></template></span>{{ idx < visibleLines.length - 1 ? '\n' : '' }}</template></code></pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.customize-source-viewer {
  min-width: 0;
}

.source-line mark {
  background: #ffe18a66;
  color: #fff6d6;
  border-radius: 2px;
}

.source-line mark.is-active-match {
  background: #ffe18a;
  color: #211b09;
  outline: 1px solid #ffd147;
}
</style>
