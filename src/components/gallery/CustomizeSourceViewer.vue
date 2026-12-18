<script setup>
import { computed, nextTick, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { extractFileApi, extractFileOutline, findFocusRange } from '../../utils/sourceInspector'
import { buildFileGraph, ROLE_META } from '../../utils/workspaceAnatomy'
import { parseSfcBlocks, splitTokensForMatches, tokenizeFileLines } from '../../utils/vueHighlight'
import WorkspaceFileTree from './WorkspaceFileTree.vue'

const props = defineProps({
  source: { type: String, required: true },
  sections: { type: Array, default: () => [] },
  files: { type: Array, default: () => [] },
  fileNotes: { type: Object, default: () => ({}) },
  componentName: { type: String, default: '' },
  fullscreen: { type: Boolean, default: false },
  split: { type: Boolean, default: false },
  canDownload: { type: Boolean, default: false },
})

const emit = defineEmits(['select-file', 'toggle-fullscreen', 'toggle-split', 'download-zip'])

const codeBlock = useTemplateRef('codeBlock')
const searchInput = useTemplateRef('searchInput')
const treeOpen = ref(true)
const selectedPath = ref('')
const history = ref([])
const historyIndex = ref(-1)
const activeTab = ref('all')
const wrap = ref(false)
const query = ref('')
const matchIndex = ref(0)
const focusContext = ref(null)
const inspectorMode = ref('')
const flashLine = ref(null)
const copiedFile = ref(false)
const copiedToken = ref('')

let flashTimer
let copyFileTimer
let copyTokenTimer
onUnmounted(() => {
  clearTimeout(flashTimer)
  clearTimeout(copyFileTimer)
  clearTimeout(copyTokenTimer)
})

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
const fileGraph = computed(() => buildFileGraph(effectiveFiles.value))
const activeFileRelation = computed(() => fileGraph.value[activeFile.value.path] ?? { uses: [], usedBy: [] })
const activeFileRoleMeta = computed(() => ROLE_META[activeFile.value.role] ?? ROLE_META.module)
const activeFileNote = computed(
  () => props.fileNotes?.[activeFile.value.path] || activeFileRoleMeta.value.description,
)

const canGoBack = computed(() => historyIndex.value > 0)
const canGoForward = computed(() => historyIndex.value >= 0 && historyIndex.value < history.value.length - 1)
const showHistoryNav = computed(() => isMultiFile.value && history.value.length > 1)

const outlineItems = computed(() =>
  extractFileOutline(activeFile.value.sourceCode, activeFile.value.language),
)

const fileApi = computed(() =>
  extractFileApi(activeFile.value.sourceCode, activeFile.value.language),
)

const hasApiItems = computed(() =>
  fileApi.value.props.length > 0
  || (fileApi.value.models?.length ?? 0) > 0
  || fileApi.value.emits.length > 0
  || (fileApi.value.slots?.length ?? 0) > 0
  || fileApi.value.exports.length > 0
  || fileApi.value.tokens.length > 0,
)

const outlineKindLabels = {
  section: 'หมวด',
  api: 'API',
  export: 'export',
  function: 'fn',
  computed: 'computed',
  state: 'state',
  style: 'CSS',
}

function fileBasename(filePath) {
  const parts = filePath.split('/')
  return parts[parts.length - 1] || filePath
}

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

const activeFocus = computed(() => (
  focusContext.value?.path === activeFile.value.path ? focusContext.value : null
))

function isFocusedLine(lineNumber) {
  const focus = activeFocus.value
  if (!focus) return false
  return lineNumber >= focus.startLine && lineNumber <= focus.endLine
}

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

function activeFileIconClass(file) {
  if (file.language === 'vue') return 'bi-file-earmark-code tree-icon-vue'
  if (file.language === 'css') return 'bi-filetype-css tree-icon-css'
  if (file.role === 'mock') return 'bi-database tree-icon-mock'
  return 'bi-filetype-js tree-icon-js'
}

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

function openFile(path, { recordHistory = true, preserveFocus = false } = {}) {
  if (!path || !effectiveFiles.value.some(file => file.path === path)) return
  if (recordHistory && history.value[historyIndex.value] !== path) {
    const nextHistory = history.value.slice(0, historyIndex.value + 1)
    nextHistory.push(path)
    history.value = nextHistory
    historyIndex.value = nextHistory.length - 1
  }
  if (!preserveFocus || focusContext.value?.path !== path) {
    focusContext.value = null
  }
  if (path === selectedPath.value) return
  selectedPath.value = path
  activeTab.value = 'all'
  if (codeBlock.value) codeBlock.value.scrollTop = 0
}

function goHistory(step) {
  const nextIdx = historyIndex.value + step
  if (nextIdx < 0 || nextIdx >= history.value.length) return
  historyIndex.value = nextIdx
  openFile(history.value[nextIdx], { recordHistory: false })
}

function clearQuery() {
  query.value = ''
  searchInput.value?.focus()
}

function scrollToLine(lineNumber, smooth = false) {
  const block = codeBlock.value
  const row = block?.querySelector(`.source-line[data-line="${lineNumber}"]`)
  const firstRow = block?.querySelector('.source-line')
  if (!block || !row || !firstRow) return
  const top = Math.max(0, row.offsetTop - firstRow.offsetTop - 28)
  block.scrollTo({ top, left: 0, behavior: smooth ? 'smooth' : 'auto' })
}

async function jumpToLine(lineNumber) {
  if (activeTab.value !== 'all') {
    activeTab.value = 'all'
    await nextTick()
  }
  scrollToLine(lineNumber, true)
  clearTimeout(flashTimer)
  flashLine.value = lineNumber
  flashTimer = setTimeout(() => { flashLine.value = null }, 1600)
}

function toggleInspector(mode) {
  inspectorMode.value = inspectorMode.value === mode ? '' : mode
}

async function copyActiveFile() {
  try {
    await navigator.clipboard?.writeText(activeFile.value.sourceCode || '')
    clearTimeout(copyFileTimer)
    copiedFile.value = true
    copyFileTimer = setTimeout(() => { copiedFile.value = false }, 2000)
  } catch {
    // Clipboard unavailable
  }
}

async function copyTokenVar(token) {
  await jumpToLine(token.lineNumber)
  try {
    await navigator.clipboard?.writeText(`var(${token.name})`)
    clearTimeout(copyTokenTimer)
    copiedToken.value = token.name
    copyTokenTimer = setTimeout(() => { copiedToken.value = '' }, 1500)
  } catch {
    // Clipboard unavailable; line jump still guides the user
  }
}

async function revealMatch() {
  const target = activeMatch.value
  if (!target) return

  if (target.filePath !== selectedPath.value) {
    openFile(target.filePath)
  } else if (activeTab.value !== 'all') {
    const block = blocks.value.find(item => item.id === activeTab.value)
    if (block && (target.lineNumber - 1 < block.startLine || target.lineNumber - 1 > block.endLine)) {
      activeTab.value = 'all'
    }
  }

  await nextTick()
  if (!activeMatch.value) return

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

let skipNextQueryWatch = false

async function openFileAtLine(targetPath, lineNumber) {
  if (!effectiveFiles.value.some(file => file.path === targetPath)) return
  openFile(targetPath, { recordHistory: true })
  activeTab.value = 'all'
  await nextTick()
  await jumpToLine(lineNumber)
}

async function openFileAtFocus({ path: targetPath, query: focusQuery = '', goal = '', hint = '' }) {
  const targetFile = effectiveFiles.value.find(file => file.path === targetPath)
  if (!targetFile) return

  const range = focusQuery ? findFocusRange(targetFile.sourceCode, focusQuery) : null
  focusContext.value = range
    ? { path: targetPath, ...range, goal, hint }
    : (goal || hint ? { path: targetPath, startLine: 1, endLine: 1, matchedLine: 1, goal, hint } : null)

  openFile(targetPath, { recordHistory: true, preserveFocus: true })
  activeTab.value = 'all'
  await nextTick()

  if (range) {
    scrollToLine(range.startLine, true)
  } else if (codeBlock.value) {
    codeBlock.value.scrollTop = 0
  }
}

async function openFileAndSearch(targetPath, searchText = '') {
  if (!effectiveFiles.value.some(file => file.path === targetPath)) return
  openFile(targetPath, { recordHistory: true })
  activeTab.value = 'all'

  if (searchText) {
    if (query.value !== searchText) {
      skipNextQueryWatch = true
      query.value = searchText
    }
    const targetIdx = allMatches.value.findIndex(match => match.filePath === targetPath)
    matchIndex.value = targetIdx >= 0 ? targetIdx : 0
    await nextTick()
    await revealMatch()
    return
  }

  if (query.value) {
    skipNextQueryWatch = true
    query.value = ''
  }
  await nextTick()
  if (codeBlock.value) codeBlock.value.scrollTop = 0
}

defineExpose({ openFileAndSearch, openFileAtFocus, openFileAtLine })

watch(
  [() => props.source, () => props.files],
  () => {
    const initial = entryFile.value?.path ?? ''
    selectedPath.value = initial
    history.value = initial ? [initial] : []
    historyIndex.value = initial ? 0 : -1
    focusContext.value = null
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
  if (skipNextQueryWatch) {
    skipNextQueryWatch = false
    return
  }
  matchIndex.value = 0
  revealMatch()
})

watch(() => props.split, isSplit => {
  treeOpen.value = !isSplit
})

function onViewerKeydown(event) {
  if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'f') {
    event.preventDefault()
    searchInput.value?.focus()
    searchInput.value?.select()
    return
  }
  if (event.key === 'Escape' && event.target !== searchInput.value && activeFocus.value && !props.fullscreen) {
    event.stopPropagation()
    focusContext.value = null
  }
}
</script>

<template>
  <div id="detail-source-code" class="customize-source-viewer viewer-frame" @keydown="onViewerKeydown">
    <div class="viewer-top-bar">
      <div class="viewer-top-left min-w-0">
        <button
          v-if="isMultiFile"
          type="button"
          class="viewer-icon-btn"
          :class="{ 'is-active': treeOpen }"
          :aria-expanded="treeOpen"
          :title="treeOpen ? 'ซ่อนรายการไฟล์' : 'แสดงรายการไฟล์'"
          aria-label="Toggle file tree"
          @click="treeOpen = !treeOpen"
        >
          <i class="bi" :class="treeOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'" aria-hidden="true"></i>
        </button>

        <div v-if="showHistoryNav" class="viewer-history-group" role="group" aria-label="File history">
          <button
            type="button"
            class="viewer-icon-btn"
            title="ไฟล์ก่อนหน้า"
            aria-label="Previous file"
            :disabled="!canGoBack"
            @click="goHistory(-1)"
          >
            <i class="bi bi-arrow-left" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            class="viewer-icon-btn"
            title="ไฟล์ถัดไป"
            aria-label="Next file"
            :disabled="!canGoForward"
            @click="goHistory(1)"
          >
            <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </button>
        </div>

        <span v-if="fullscreen && componentName" class="viewer-fs-title d-none d-md-inline">{{ componentName }}</span>

        <nav class="workspace-breadcrumb min-w-0" aria-label="Current file path">
          <i class="bi workspace-file-icon" :class="activeFileIconClass(activeFile)" aria-hidden="true"></i>
          <template v-for="(part, index) in breadcrumbParts" :key="index">
            <span v-if="index > 0" class="breadcrumb-sep" aria-hidden="true">/</span>
            <span :class="{ 'breadcrumb-file': index === breadcrumbParts.length - 1, 'd-none d-sm-inline': index < breadcrumbParts.length - 1 }">
              {{ part }}
            </span>
          </template>
        </nav>

        <span class="workspace-line-count d-none d-sm-inline">{{ activeFile.lineCount }} lines</span>
      </div>

      <div class="viewer-top-right">
        <form role="search" aria-label="Search source code" class="viewer-search" @submit.prevent="moveMatch(1)">
          <i class="bi bi-search viewer-search-icon" aria-hidden="true"></i>
          <label class="visually-hidden" for="source-search">ค้นหาในโค้ด</label>
          <input
            id="source-search"
            ref="searchInput"
            v-model="query"
            type="search"
            :placeholder="isMultiFile ? 'ค้นหา…' : 'ค้นหา…'"
            autocomplete="off"
            @keydown.shift.enter.prevent="moveMatch(-1)"
            @keydown.esc.stop="clearQuery"
          >
          <template v-if="query">
            <span role="status" class="viewer-match-count">
              {{ allMatches.length ? `${matchIndex + 1}/${allMatches.length}` : '0' }}
            </span>
            <button
              type="button"
              class="viewer-search-btn"
              aria-label="Previous match"
              :disabled="!allMatches.length"
              @click="moveMatch(-1)"
            >
              <i class="bi bi-chevron-up" aria-hidden="true"></i>
            </button>
            <button
              type="submit"
              class="viewer-search-btn"
              aria-label="Next match"
              :disabled="!allMatches.length"
            >
              <i class="bi bi-chevron-down" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              class="viewer-search-btn"
              aria-label="Clear search"
              @click="clearQuery"
            >
              <i class="bi bi-x" aria-hidden="true"></i>
            </button>
          </template>
        </form>

        <button
          type="button"
          class="viewer-action-btn"
          :class="{ 'is-copied': copiedFile }"
          :title="`Copy ${activeFile.name}`"
          @click="copyActiveFile"
        >
          <i class="bi" :class="copiedFile ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
          <span class="d-none d-sm-inline">{{ copiedFile ? 'Copied' : 'Copy' }}</span>
        </button>

        <button
          type="button"
          class="viewer-action-btn d-none d-lg-inline-flex"
          :class="{ 'is-active': split }"
          :aria-pressed="split"
          title="แสดง Preview คู่กับ Code"
          @click="emit('toggle-split')"
        >
          <i class="bi bi-layout-split" aria-hidden="true"></i>
          <span>Split</span>
        </button>

        <button
          v-if="fullscreen && canDownload"
          type="button"
          class="viewer-action-btn viewer-action-primary"
          @click="emit('download-zip')"
        >
          <i class="bi bi-download" aria-hidden="true"></i>
          <span class="d-none d-sm-inline">ZIP</span>
        </button>

        <button
          type="button"
          class="viewer-icon-btn"
          :aria-pressed="fullscreen"
          :title="fullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'"
          :aria-label="fullscreen ? 'Exit fullscreen' : 'Fullscreen'"
          @click="emit('toggle-fullscreen')"
        >
          <i class="bi" :class="fullscreen ? 'bi-fullscreen-exit' : 'bi-arrows-fullscreen'" aria-hidden="true"></i>
        </button>
      </div>
    </div>

    <div
      class="workspace-shell"
      :class="{ 'has-tree': isMultiFile && treeOpen, 'has-inspector': Boolean(inspectorMode) }"
    >
      <WorkspaceFileTree
        v-if="isMultiFile && treeOpen"
        :files="effectiveFiles"
        :selected-path="activeFile.path"
        :match-counts-by-path="matchCountsByPath"
        :file-notes="fileNotes"
        @select="openFile($event)"
      />

      <div class="code-viewer workspace-code-pane">
        <div class="viewer-sub-bar">
          <div class="viewer-sub-left min-w-0">
            <div v-if="blocks.length > 1" class="code-viewer-tabs" role="tablist" aria-label="Vue file sections">
              <button
                type="button"
                role="tab"
                class="code-tab"
                :aria-selected="activeTab === 'all'"
                @click="selectTab('all')"
              >
                <span>All</span>
                <span class="code-tab-count">{{ activeFile.lineCount }}</span>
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
                <span>{{ block.label }}</span>
                <span class="code-tab-count">{{ blockLineCount(block) }}</span>
              </button>
            </div>
            <div v-else class="viewer-inline-note min-w-0">
              <span class="tree-role-badge" :data-role="activeFile.role">{{ activeFileRoleMeta.shortLabel }}</span>
              <span class="viewer-inline-note-text">{{ activeFileNote }}</span>
            </div>
          </div>

          <div class="viewer-sub-right">
            <button
              type="button"
              class="code-tab"
              :aria-pressed="inspectorMode === 'info'"
              title="รายละเอียดไฟล์และความเชื่อมโยง"
              @click="toggleInspector('info')"
            >
              <i class="bi bi-info-circle" aria-hidden="true"></i>
              <span>Info</span>
            </button>
            <button
              v-if="outlineItems.length"
              type="button"
              class="code-tab"
              :aria-pressed="inspectorMode === 'outline'"
              title="สารบัญฟังก์ชันในไฟล์"
              @click="toggleInspector('outline')"
            >
              <i class="bi bi-list-ul" aria-hidden="true"></i>
              <span>Outline</span>
            </button>
            <button
              v-if="hasApiItems"
              type="button"
              class="code-tab"
              :aria-pressed="inspectorMode === 'api'"
              title="Props, Emits, Exports หรือ CSS Tokens"
              @click="toggleInspector('api')"
            >
              <i class="bi bi-sliders" aria-hidden="true"></i>
              <span>API</span>
            </button>
            <button
              type="button"
              class="code-tab"
              :aria-pressed="wrap"
              title="Word wrap"
              @click="wrap = !wrap"
            >
              <i class="bi bi-text-wrap" aria-hidden="true"></i>
              <span>Wrap</span>
            </button>
          </div>
        </div>

        <div v-if="activeFocus" class="workspace-focus-banner">
          <div class="d-flex flex-nowrap align-items-start justify-content-between gap-2">
            <div class="min-w-0">
              <div class="workspace-focus-title">
                <i class="bi bi-bullseye" aria-hidden="true"></i>
                <span>{{ activeFocus.goal || 'จุดแก้ไขที่แนะนำ' }}</span>
                <span class="workspace-focus-lines">
                  {{ activeFocus.startLine === activeFocus.endLine ? `L${activeFocus.startLine}` : `L${activeFocus.startLine}–${activeFocus.endLine}` }}
                </span>
              </div>
              <div v-if="activeFocus.hint" class="workspace-focus-hint">{{ activeFocus.hint }}</div>
            </div>
            <button type="button" class="workspace-focus-close flex-shrink-0" aria-label="Dismiss focus" @click="focusContext = null">
              <i class="bi bi-x" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <pre
          id="customize-source-lines"
          ref="codeBlock"
          class="source-code position-relative"
          :class="{ 'is-wrapped': wrap }"
          :style="{ '--source-line-digits': lineDigits }"
          tabindex="0"
          :aria-label="`Source code of ${activeFile.name}`"
        ><code><template v-for="(line, idx) in visibleLines" :key="line.lineNumber"><span class="source-line" :class="{ 'is-focused': isFocusedLine(line.lineNumber), 'is-flash': flashLine === line.lineNumber }" :data-line="line.lineNumber"><span aria-hidden="true" class="source-line-number" :data-number="line.lineNumber"></span><template v-for="(token, tIdx) in tokensForLine(line)" :key="tIdx"><button
          v-if="importTargetFor(token)"
          type="button"
          class="source-import-link"
          :class="'tok-' + token.type"
          :title="`เปิด ${importTargetFor(token)}`"
          @click="openFile(importTargetFor(token))"
        ><mark v-if="token.matched" :class="{ 'is-active-match': token.matched === 'active' }">{{ token.text }}</mark><template v-else>{{ token.text }}</template></button><mark
          v-else-if="token.matched"
          :class="['tok-' + token.type, { 'is-active-match': token.matched === 'active' }]"
        >{{ token.text }}</mark><span v-else :class="'tok-' + token.type">{{ token.text }}</span></template></span>{{ idx < visibleLines.length - 1 ? '\n' : '' }}</template></code></pre>
      </div>

      <aside v-if="inspectorMode" class="workspace-inspector-pane" aria-label="Code inspector">
        <div class="workspace-inspector-header">
          <div class="d-flex align-items-center gap-1">
            <button
              type="button"
              class="inspector-mode-tab"
              :class="{ 'is-active': inspectorMode === 'info' }"
              @click="inspectorMode = 'info'"
            >
              Info
            </button>
            <button
              v-if="outlineItems.length"
              type="button"
              class="inspector-mode-tab"
              :class="{ 'is-active': inspectorMode === 'outline' }"
              @click="inspectorMode = 'outline'"
            >
              Outline
            </button>
            <button
              v-if="hasApiItems"
              type="button"
              class="inspector-mode-tab"
              :class="{ 'is-active': inspectorMode === 'api' }"
              @click="inspectorMode = 'api'"
            >
              API
            </button>
          </div>
          <button type="button" class="workspace-inspector-close" aria-label="Close inspector" @click="inspectorMode = ''">
            <i class="bi bi-x" aria-hidden="true"></i>
          </button>
        </div>

        <div v-if="inspectorMode === 'info'" class="workspace-inspector-body">
          <div class="d-grid gap-3">
            <div>
              <span class="tree-role-badge mb-2 d-inline-block" :data-role="activeFile.role">
                {{ activeFileRoleMeta.label }}
              </span>
              <p class="workspace-file-note mb-0">{{ activeFileNote }}</p>
            </div>

            <div v-if="activeFileRelation.uses.length">
              <div class="inspector-section-title">เรียกใช้ ({{ activeFileRelation.uses.length }})</div>
              <div class="d-flex flex-wrap gap-1">
                <button
                  v-for="targetPath in activeFileRelation.uses"
                  :key="`uses-${targetPath}`"
                  type="button"
                  class="context-dep-pill"
                  :title="targetPath"
                  @click="openFile(targetPath)"
                >
                  {{ fileBasename(targetPath) }}
                </button>
              </div>
            </div>

            <div v-if="activeFileRelation.usedBy.length">
              <div class="inspector-section-title">ถูกใช้โดย ({{ activeFileRelation.usedBy.length }})</div>
              <div class="d-flex flex-wrap gap-1">
                <button
                  v-for="sourcePath in activeFileRelation.usedBy"
                  :key="`used-by-${sourcePath}`"
                  type="button"
                  class="context-dep-pill"
                  :title="sourcePath"
                  @click="openFile(sourcePath)"
                >
                  {{ fileBasename(sourcePath) }}
                </button>
              </div>
            </div>

            <p v-if="!activeFileRelation.uses.length && !activeFileRelation.usedBy.length" class="inspector-empty mb-0">
              ไม่มีการเชื่อมโยงกับไฟล์อื่นในชุดนี้
            </p>
          </div>
        </div>

        <div v-else-if="inspectorMode === 'outline'" class="workspace-inspector-body">
          <div v-if="outlineItems.length" class="d-grid gap-1">
            <button
              v-for="item in outlineItems"
              :key="item.id"
              type="button"
              class="outline-item"
              :class="`kind-${item.kind}`"
              @click="jumpToLine(item.lineNumber)"
            >
              <span class="outline-kind-badge">{{ outlineKindLabels[item.kind] || item.kind }}</span>
              <span class="outline-label">{{ item.label }}</span>
              <span class="outline-line">:{{ item.lineNumber }}</span>
            </button>
          </div>
          <p v-else class="inspector-empty mb-0">ไม่พบหัวข้อหรือฟังก์ชันในไฟล์นี้</p>
        </div>

        <div v-else class="workspace-inspector-body">
          <div v-if="!hasApiItems" class="inspector-empty">
            ไฟล์นี้ไม่มี Props, Exports หรือตัวแปร CSS ที่ประกาศไว้
          </div>

          <div v-else class="d-grid gap-3">
            <div v-if="fileApi.models?.length">
              <div class="inspector-section-title">v-model ({{ fileApi.models.length }})</div>
              <div class="d-grid gap-1">
                <button
                  v-for="model in fileApi.models"
                  :key="model.name"
                  type="button"
                  class="api-item-row"
                  @click="jumpToLine(model.lineNumber)"
                >
                  <div class="d-flex align-items-center justify-content-between gap-2">
                    <code class="api-item-name">{{ model.name === 'modelValue' ? 'v-model' : `v-model:${model.name}` }}</code>
                    <span class="api-item-type">{{ model.type }}</span>
                  </div>
                  <div v-if="model.description" class="api-item-sub">{{ model.description }}</div>
                </button>
              </div>
            </div>

            <div v-if="fileApi.props.length">
              <div class="inspector-section-title">Props ({{ fileApi.props.length }})</div>
              <div class="d-grid gap-1">
                <button
                  v-for="prop in fileApi.props"
                  :key="prop.name"
                  type="button"
                  class="api-item-row"
                  @click="jumpToLine(prop.lineNumber)"
                >
                  <div class="d-flex align-items-center justify-content-between gap-2">
                    <code class="api-item-name">{{ prop.name }}</code>
                    <span class="api-item-type">{{ prop.type }}{{ prop.required ? ' · required' : '' }}</span>
                  </div>
                  <div v-if="prop.defaultValue" class="api-item-sub">default: {{ prop.defaultValue }}</div>
                </button>
              </div>
            </div>

            <div v-if="fileApi.emits.length">
              <div class="inspector-section-title">Events ({{ fileApi.emits.length }})</div>
              <div class="d-flex flex-wrap gap-1">
                <button
                  v-for="em in fileApi.emits"
                  :key="em.name"
                  type="button"
                  class="api-emit-pill"
                  @click="jumpToLine(em.lineNumber)"
                >
                  @{{ em.name }}
                </button>
              </div>
            </div>

            <div v-if="fileApi.slots?.length">
              <div class="inspector-section-title">Slots ({{ fileApi.slots.length }})</div>
              <div class="d-flex flex-wrap gap-1">
                <button
                  v-for="slot in fileApi.slots"
                  :key="slot.name"
                  type="button"
                  class="api-emit-pill"
                  @click="jumpToLine(slot.lineNumber)"
                >
                  #{{ slot.name }}
                </button>
              </div>
            </div>

            <div v-if="fileApi.exports.length">
              <div class="inspector-section-title">Exports ({{ fileApi.exports.length }})</div>
              <div class="d-grid gap-1">
                <button
                  v-for="exp in fileApi.exports"
                  :key="exp.name"
                  type="button"
                  class="api-item-row"
                  @click="jumpToLine(exp.lineNumber)"
                >
                  <div class="d-flex align-items-center justify-content-between gap-2">
                    <code class="api-item-name">{{ exp.name }}</code>
                    <span class="api-item-type">{{ exp.kind }} :{{ exp.lineNumber }}</span>
                  </div>
                </button>
              </div>
            </div>

            <div v-if="fileApi.tokens.length">
              <div class="inspector-section-title">CSS Tokens ({{ fileApi.tokens.length }})</div>
              <div class="d-grid gap-1">
                <button
                  v-for="(token, tIdx) in fileApi.tokens"
                  :key="`${token.name}-${tIdx}`"
                  type="button"
                  class="token-swatch-row"
                  :title="`คลิกเพื่อ copy var(${token.name})`"
                  @click="copyTokenVar(token)"
                >
                  <span
                    class="token-swatch-dot"
                    :style="token.swatchColor ? { background: token.swatchColor } : undefined"
                    :class="{ 'is-non-color': !token.swatchColor }"
                    aria-hidden="true"
                  ></span>
                  <span class="token-swatch-meta">
                    <span class="token-swatch-name">{{ token.name }}</span>
                    <span class="token-swatch-scope">
                      {{ copiedToken === token.name ? 'Copied var(...)!' : token.scope }}
                    </span>
                  </span>
                  <span class="outline-line">:{{ token.lineNumber }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.viewer-frame {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid #2d2c52;
  border-radius: 0.7rem;
  background: #1c1d34;
  box-shadow: 0 4px 18px #19173914;
}

.viewer-frame :deep(.workspace-shell) {
  border: 0;
  border-radius: 0;
  box-shadow: none;
}

.viewer-top-bar {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.38rem 0.65rem;
  border-bottom: 1px solid #2e2f52;
  background: #232440;
}

.viewer-top-left,
.viewer-top-right {
  display: flex;
  align-items: center;
  gap: 0.38rem;
}

.viewer-top-left {
  flex: 1 1 12rem;
}

.viewer-top-right {
  flex-wrap: wrap;
  justify-content: flex-end;
}

.viewer-history-group {
  display: inline-flex;
  align-items: center;
  gap: 0.12rem;
}

.viewer-fs-title {
  padding-right: 0.45rem;
  border-right: 1px solid #393b63;
  color: #e4ddff;
  font-size: 0.74rem;
  font-weight: 650;
  white-space: nowrap;
}

.viewer-icon-btn,
.viewer-action-btn {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: 0.32rem;
  height: 1.85rem;
  border: 1px solid transparent;
  border-radius: 0.4rem;
  background: transparent;
  color: #b8b3d6;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
}

.viewer-icon-btn {
  width: 1.85rem;
  padding: 0;
}

.viewer-action-btn {
  padding: 0 0.56rem;
  border-color: #383a62;
  background: #2a2c4d;
  color: #ded9f5;
}

.viewer-icon-btn:hover:not(:disabled),
.viewer-action-btn:hover:not(:disabled) {
  border-color: #4f5285;
  background: #33355c;
  color: #ffffff;
}

.viewer-icon-btn.is-active,
.viewer-action-btn.is-active {
  border-color: #6b63d1;
  background: #36326b;
  color: #ffffff;
}

.viewer-action-btn.is-copied {
  border-color: #2f855a;
  background: #1e4631;
  color: #9ae6b4;
}

.viewer-action-primary {
  border-color: #5b52c7;
  background: var(--accent);
  color: #ffffff;
}

.viewer-action-primary:hover:not(:disabled) {
  background: var(--accent-strong);
}

.viewer-icon-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.viewer-search {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  width: 10.5rem;
  height: 1.85rem;
  padding: 0 0.4rem 0 0.55rem;
  border: 1px solid #383a62;
  border-radius: 0.4rem;
  background: #191a30;
  color: #8f95bc;
  transition: width 150ms ease, border-color 150ms ease;
}

.viewer-search:focus-within {
  width: 14.5rem;
  border-color: #7b70e8;
}

.viewer-search-icon {
  flex: 0 0 auto;
  font-size: 0.7rem;
}

.viewer-search input {
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: #f4f1ff;
  font-size: 0.72rem;
}

.viewer-search input::placeholder {
  color: #7c82a8;
}

.viewer-search input::-webkit-search-cancel-button {
  display: none;
}

.viewer-match-count {
  flex: 0 0 auto;
  color: #a9add1;
  font-size: 0.65rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.viewer-search-btn {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 1.25rem;
  height: 1.25rem;
  padding: 0;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  color: #a9add1;
  font-size: 0.66rem;
  cursor: pointer;
}

.viewer-search-btn:hover:not(:disabled) {
  background: #2f3159;
  color: #ffffff;
}

.viewer-search-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.viewer-sub-bar {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  min-height: 2.2rem;
  padding: 0.28rem 0.65rem;
  border-bottom: 1px solid #2b2c4e;
  background: #1d1e37;
}

.viewer-sub-left {
  display: flex;
  flex: 1 1 10rem;
  align-items: center;
}

.viewer-sub-right {
  display: flex;
  align-items: center;
  gap: 0.2rem;
}

.viewer-inline-note {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.viewer-inline-note-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #a7acd0;
  font-size: 0.71rem;
}

.source-line mark {
  background: #ffe18a59;
  color: #fff6d6;
  border-radius: 2px;
}

.source-line mark.is-active-match {
  background: #ffe18a;
  color: #211b09;
  outline: 1px solid #ffd147;
}

@media (max-width: 575px) {
  .viewer-search {
    width: 7.5rem;
  }

  .viewer-search:focus-within {
    width: 10.5rem;
  }
}
</style>
