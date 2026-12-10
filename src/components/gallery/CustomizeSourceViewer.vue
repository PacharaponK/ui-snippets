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
  externalDependencies: { type: Array, default: () => [] },
  fileNotes: { type: Object, default: () => ({}) },
  open: { type: Boolean, required: true },
})

const emit = defineEmits(['select-file'])

const codeBlock = useTemplateRef('codeBlock')
const searchInput = useTemplateRef('searchInput')
const treeOpen = ref(true)
const selectedPath = ref('')
const openTabs = ref([])
const history = ref([])
const historyIndex = ref(-1)
const activeTab = ref('all')
const wrap = ref(false)
const query = ref('')
const matchIndex = ref(0)
const focusContext = ref(null)
const inspectorMode = ref('')
const flashLine = ref(null)
const copiedToken = ref('')

let flashTimer
let copyTokenTimer
onUnmounted(() => {
  clearTimeout(flashTimer)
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

const openTabFiles = computed(() =>
  openTabs.value
    .map(path => effectiveFiles.value.find(file => file.path === path))
    .filter(Boolean),
)

const canGoBack = computed(() => historyIndex.value > 0)
const canGoForward = computed(() => historyIndex.value >= 0 && historyIndex.value < history.value.length - 1)

const outlineItems = computed(() =>
  extractFileOutline(activeFile.value.sourceCode, activeFile.value.language),
)

const fileApi = computed(() =>
  extractFileApi(activeFile.value.sourceCode, activeFile.value.language),
)

const apiButtonLabel = computed(() => {
  if (fileApi.value.tokens.length && !fileApi.value.props.length && !fileApi.value.exports.length) {
    return `Tokens (${fileApi.value.tokens.length})`
  }
  if (fileApi.value.props.length || fileApi.value.emits.length) {
    return `Props / Emits (${fileApi.value.props.length + fileApi.value.emits.length})`
  }
  if (fileApi.value.exports.length) {
    return `Exports (${fileApi.value.exports.length})`
  }
  return 'API / Tokens'
})

const hasApiItems = computed(() =>
  fileApi.value.props.length > 0
  || fileApi.value.emits.length > 0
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
  if (file.language === 'vue') return 'pi-code tree-icon-vue'
  if (file.language === 'css') return 'pi-palette tree-icon-css'
  if (file.role === 'mock') return 'pi-database tree-icon-mock'
  return 'pi-file tree-icon-js'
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
  if (!openTabs.value.includes(path)) {
    openTabs.value = [...openTabs.value, path]
  }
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

function closeTab(path) {
  if (openTabs.value.length <= 1) return
  const idx = openTabs.value.indexOf(path)
  if (idx === -1) return
  const nextTabs = openTabs.value.filter(item => item !== path)
  openTabs.value = nextTabs
  if (selectedPath.value === path) {
    const fallbackPath = nextTabs[Math.min(idx, nextTabs.length - 1)]
    openFile(fallbackPath)
  }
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

let skipNextQueryWatch = false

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

defineExpose({ openFileAndSearch, openFileAtFocus })

watch(
  [() => props.source, () => props.files],
  () => {
    const initial = entryFile.value?.path ?? ''
    selectedPath.value = initial
    openTabs.value = initial ? [initial] : []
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

function onViewerKeydown(event) {
  if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'f') {
    event.preventDefault()
    searchInput.value?.focus()
    searchInput.value?.select()
    return
  }
  if (event.key === 'Escape' && event.target !== searchInput.value && activeFocus.value) {
    event.stopPropagation()
    focusContext.value = null
  }
}
</script>

<template>
  <div v-show="open" id="detail-source-code" class="customize-source-viewer" @keydown="onViewerKeydown">
    <div class="workspace-toolbar">
      <div class="workspace-toolbar-meta">
        <button
          v-if="isMultiFile"
          type="button"
          class="workspace-tree-toggle"
          :class="{ 'is-open': treeOpen }"
          :aria-expanded="treeOpen"
          @click="treeOpen = !treeOpen"
        >
          <i class="pi" :class="treeOpen ? 'pi-folder-open' : 'pi-folder'" aria-hidden="true"></i>
          <span>Files</span>
          <span class="workspace-count-pill">{{ effectiveFiles.length }}</span>
        </button>

        <div v-if="dependencyChips.length" class="workspace-dep-list" aria-label="แพ็กเกจภายนอกที่ใช้">
          <span v-for="dep in dependencyChips" :key="dep" class="workspace-dep-chip">{{ dep }}</span>
        </div>
      </div>

      <form role="search" aria-label="ค้นหาในซอร์สโค้ด Vue" class="workspace-search-group" @submit.prevent="moveMatch(1)">
        <div class="workspace-search-field">
          <i class="pi pi-search" aria-hidden="true"></i>
          <label class="visually-hidden" for="source-search">ค้นหาในไฟล์</label>
          <input
            id="source-search"
            ref="searchInput"
            v-model="query"
            type="search"
            :placeholder="isMultiFile ? 'ค้นหาในทุกไฟล์…' : 'ค้นหาในไฟล์นี้…'"
            autocomplete="off"
            @keydown.shift.enter.prevent="moveMatch(-1)"
            @keydown.esc.stop="clearQuery"
          >
          <span v-if="query" role="status" class="workspace-match-status">
            {{ allMatches.length ? `${matchIndex + 1} / ${allMatches.length}` : '0' }}
          </span>
          <button
            v-if="query"
            type="button"
            class="search-clear"
            aria-label="ล้างคำค้นหา"
            @click="clearQuery"
          >
            <i class="pi pi-times" aria-hidden="true"></i>
          </button>
        </div>

        <div class="workspace-search-nav" role="group" aria-label="เลื่อนดูผลการค้นหา">
          <button
            type="button"
            class="workspace-nav-btn"
            aria-label="ผลลัพธ์ก่อนหน้า"
            title="ผลลัพธ์ก่อนหน้า (Shift+Enter)"
            :disabled="!allMatches.length"
            @click="moveMatch(-1)"
          >
            <i class="pi pi-chevron-up" aria-hidden="true"></i>
          </button>
          <button
            type="submit"
            class="workspace-nav-btn"
            aria-label="ผลลัพธ์ถัดไป"
            title="ผลลัพธ์ถัดไป (Enter)"
            :disabled="!allMatches.length"
          >
            <i class="pi pi-chevron-down" aria-hidden="true"></i>
          </button>
        </div>
      </form>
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
        @select="openFile($event)"
      />

      <div class="code-viewer workspace-code-pane">
        <div v-if="isMultiFile && openTabFiles.length" class="workspace-open-tabs" role="tablist" aria-label="แท็บไฟล์ที่เปิดอยู่">
          <div class="workspace-history-nav" role="group" aria-label="ประวัติการเปิดไฟล์">
            <button
              type="button"
              class="workspace-history-btn"
              title="ย้อนกลับไฟล์ก่อนหน้า"
              aria-label="ย้อนกลับไฟล์ก่อนหน้า"
              :disabled="!canGoBack"
              @click="goHistory(-1)"
            >
              <i class="pi pi-arrow-left" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              class="workspace-history-btn"
              title="ไปไฟล์ถัดไป"
              aria-label="ไปไฟล์ถัดไป"
              :disabled="!canGoForward"
              @click="goHistory(1)"
            >
              <i class="pi pi-arrow-right" aria-hidden="true"></i>
            </button>
          </div>

          <div class="workspace-tab-strip">
            <div
              v-for="tabFile in openTabFiles"
              :key="tabFile.path"
              class="workspace-open-tab"
              :class="{ 'is-active': tabFile.path === activeFile.path }"
            >
              <button
                type="button"
                role="tab"
                class="workspace-open-tab-btn"
                :aria-selected="tabFile.path === activeFile.path"
                :title="tabFile.path"
                @click="openFile(tabFile.path)"
              >
                <i class="pi" :class="activeFileIconClass(tabFile)" aria-hidden="true"></i>
                <span>{{ tabFile.name }}</span>
              </button>
              <button
                v-if="openTabFiles.length > 1"
                type="button"
                class="workspace-tab-close"
                :aria-label="`ปิดแท็บ ${tabFile.name}`"
                @click.stop="closeTab(tabFile.path)"
              >
                <i class="pi pi-times" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="code-viewer-bar workspace-file-bar">
          <div class="d-flex align-items-center gap-2 min-w-0">
            <i class="pi workspace-file-icon" :class="activeFileIconClass(activeFile)" aria-hidden="true"></i>
            <nav class="workspace-breadcrumb" aria-label="เส้นทางไฟล์ปัจจุบัน">
              <template v-for="(part, index) in breadcrumbParts" :key="index">
                <span v-if="index > 0" class="breadcrumb-sep" aria-hidden="true">/</span>
                <span :class="{ 'breadcrumb-file': index === breadcrumbParts.length - 1 }">{{ part }}</span>
              </template>
            </nav>
            <span class="workspace-line-count">{{ activeFile.lineCount }} บรรทัด</span>
          </div>

          <div class="d-flex flex-wrap align-items-center gap-1">
            <button
              v-if="outlineItems.length"
              type="button"
              class="code-tab code-wrap-toggle"
              :aria-pressed="inspectorMode === 'outline'"
              title="เปิด/ปิด Outline ของไฟล์นี้"
              @click="toggleInspector('outline')"
            >
              <i class="pi pi-list" aria-hidden="true"></i>
              <span>Outline ({{ outlineItems.length }})</span>
            </button>
            <button
              v-if="hasApiItems"
              type="button"
              class="code-tab code-wrap-toggle"
              :aria-pressed="inspectorMode === 'api'"
              title="ดู Props, Emits, Exports หรือ CSS Tokens"
              @click="toggleInspector('api')"
            >
              <i class="pi pi-sliders-h" aria-hidden="true"></i>
              <span>{{ apiButtonLabel }}</span>
            </button>
            <button
              type="button"
              class="code-tab code-wrap-toggle"
              :aria-pressed="wrap"
              title="สลับการตัดบรรทัด (Word wrap)"
              @click="wrap = !wrap"
            >
              <i class="pi pi-align-left" aria-hidden="true"></i>
              <span>Wrap</span>
            </button>
          </div>
        </div>

        <div v-if="isMultiFile || activeFileNote" class="workspace-file-context">
          <div class="d-flex flex-wrap align-items-center gap-2">
            <span class="tree-role-badge" :data-role="activeFile.role">{{ activeFileRoleMeta.shortLabel }}</span>
            <span class="workspace-file-note">{{ activeFileNote }}</span>
          </div>
          <div
            v-if="activeFileRelation.uses.length || activeFileRelation.usedBy.length"
            class="d-flex flex-wrap align-items-center gap-2 mt-1"
          >
            <div v-if="activeFileRelation.uses.length" class="context-dep-group">
              <span class="context-dep-label">เรียกใช้:</span>
              <button
                v-for="targetPath in activeFileRelation.uses"
                :key="`uses-${targetPath}`"
                type="button"
                class="context-dep-pill"
                :title="`เปิด ${targetPath}`"
                @click="openFile(targetPath)"
              >
                {{ fileBasename(targetPath) }}
              </button>
            </div>
            <div v-if="activeFileRelation.usedBy.length" class="context-dep-group">
              <span class="context-dep-label">ถูกใช้โดย:</span>
              <button
                v-for="sourcePath in activeFileRelation.usedBy"
                :key="`used-by-${sourcePath}`"
                type="button"
                class="context-dep-pill"
                :title="`เปิด ${sourcePath}`"
                @click="openFile(sourcePath)"
              >
                {{ fileBasename(sourcePath) }}
              </button>
            </div>
          </div>
        </div>

        <div v-if="activeFocus" class="workspace-focus-banner">
          <div class="d-flex flex-wrap align-items-start justify-content-between gap-2">
            <div class="min-w-0">
              <div class="workspace-focus-title">
                <i class="pi pi-bullseye" aria-hidden="true"></i>
                <span>{{ activeFocus.goal || 'จุดแก้ไขที่แนะนำ' }}</span>
                <span class="workspace-focus-lines">
                  {{ activeFocus.startLine === activeFocus.endLine ? `บรรทัด ${activeFocus.startLine}` : `บรรทัด ${activeFocus.startLine}–${activeFocus.endLine}` }}
                </span>
              </div>
              <div v-if="activeFocus.hint" class="workspace-focus-hint">{{ activeFocus.hint }}</div>
            </div>
            <button type="button" class="workspace-focus-close" @click="focusContext = null">
              <i class="pi pi-times" aria-hidden="true"></i>
              <span>ปิดไฮไลต์</span>
            </button>
          </div>
        </div>

        <div v-if="blocks.length > 1" class="workspace-tabs-bar">
          <div class="code-viewer-tabs" role="tablist" aria-label="ส่วนของไฟล์ Vue">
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
        </div>

        <pre
          id="customize-source-lines"
          ref="codeBlock"
          class="source-code position-relative"
          :class="{ 'is-wrapped': wrap }"
          :style="{ '--source-line-digits': lineDigits }"
          tabindex="0"
          :aria-label="`ซอร์สโค้ด ${activeFile.name}`"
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

      <aside v-if="inspectorMode" class="workspace-inspector-pane" aria-label="ตัวช่วยอ่านโค้ด">
        <div class="workspace-inspector-header">
          <div class="d-flex align-items-center gap-1">
            <button
              type="button"
              class="inspector-mode-tab"
              :class="{ 'is-active': inspectorMode === 'outline' }"
              @click="inspectorMode = 'outline'"
            >
              Outline
            </button>
            <button
              type="button"
              class="inspector-mode-tab"
              :class="{ 'is-active': inspectorMode === 'api' }"
              @click="inspectorMode = 'api'"
            >
              API / Tokens
            </button>
          </div>
          <button type="button" class="workspace-inspector-close" aria-label="ปิดแผงตัวช่วย" @click="inspectorMode = ''">
            <i class="pi pi-times" aria-hidden="true"></i>
          </button>
        </div>

        <div v-if="inspectorMode === 'outline'" class="workspace-inspector-body">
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
              <div class="inspector-section-title">Events / Emits ({{ fileApi.emits.length }})</div>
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
                  :title="`คลิกเพื่อ copy var(${token.name}) และกระโดดไปบรรทัด ${token.lineNumber}`"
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
.customize-source-viewer {
  min-width: 0;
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
</style>
