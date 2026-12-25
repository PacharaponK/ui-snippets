<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import { useCopyTracker } from '../../utils/copyTracker'
import { annotateLineForIde, buildWorkspaceIndex, createFileNavigator } from '../../utils/ideNavigation'
import { extractFileApi, extractFileOutline, findFocusRange } from '../../utils/sourceInspector'
import { buildFileGraph, ROLE_META } from '../../utils/workspaceAnatomy'
import {
  buildLineGuides,
  computeIndentLevels,
  detectIndentUnit,
  findActiveGuide,
  indentGuidesEnabled,
  setIndentGuidesEnabled,
} from '../../utils/indentGuides'
import { parseSfcBlocks, splitTokensForMatches, tokenizeFileLines } from '../../utils/vueHighlight'
import WorkspaceFileTree from './WorkspaceFileTree.vue'
import { customizeLocale, SUPPORTED_LOCALES } from '../../examples/customize/shared/customizeLocale'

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

const viewerRoot = useTemplateRef('viewerRoot')
const codeBlock = useTemplateRef('codeBlock')
const searchInput = useTemplateRef('searchInput')
const quickOpenInput = useTemplateRef('quickOpenInput')

const treeOpen = ref(true)
const selectedPath = ref('')
const openTabs = ref([])
const scrollPositions = new Map()
const history = ref([]) // Array<{ path: string, lineNumber: number }>
const historyIndex = ref(-1)
const activeTab = ref('all')
const wrap = ref(false)
const query = ref('')
const matchIndex = ref(0)
const focusContext = ref(null)
const inspectorMode = ref('')
const flashLine = ref(null)
const activeLineNumber = ref(1)
const activeSymbol = ref('')
const activePropKey = ref('') // `${ownerPath}#${prop}` — highlights every place this prop appears
const ctrlHeld = ref(false)
const copiedFile = ref(false)
const copiedToken = ref('')
const { mark: markCopied } = useCopyTracker()

// Hover / Peek definition card state
const peekState = ref(null) // { target, x, y, pinned }
let peekShowTimer
let peekHideTimer

// Quick Open palette (Ctrl+P)
const quickOpenVisible = ref(false)
const quickOpenQuery = ref('')
const quickOpenIndex = ref(0)

let flashTimer
let copyFileTimer
let copyTokenTimer

function onGlobalKeydown(event) {
  if (event.key === 'Control' || event.key === 'Meta') {
    ctrlHeld.value = true
  }
}

function onGlobalKeyup(event) {
  if (event.key === 'Control' || event.key === 'Meta') {
    ctrlHeld.value = false
  }
}

function clearCtrlHeld() {
  ctrlHeld.value = false
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
  window.addEventListener('keyup', onGlobalKeyup)
  window.addEventListener('blur', clearCtrlHeld)
  document.addEventListener('visibilitychange', clearCtrlHeld)

  if (window.matchMedia?.('(min-width: 1200px)').matches && !props.split) {
    inspectorMode.value = 'info'
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  window.removeEventListener('keyup', onGlobalKeyup)
  window.removeEventListener('blur', clearCtrlHeld)
  document.removeEventListener('visibilitychange', clearCtrlHeld)
  clearTimeout(flashTimer)
  clearTimeout(copyFileTimer)
  clearTimeout(copyTokenTimer)
  clearTimeout(peekShowTimer)
  clearTimeout(peekHideTimer)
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
const workspaceIndex = computed(() => buildWorkspaceIndex(effectiveFiles.value))
const fileNavigator = computed(() => createFileNavigator(activeFile.value, workspaceIndex.value))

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
const showHistoryNav = computed(() => isMultiFile.value || history.value.length > 1)

const languageLabel = computed(() => {
  if (activeFile.value.language === 'vue') return 'Vue SFC'
  if (activeFile.value.language === 'js') return 'JavaScript'
  if (activeFile.value.language === 'css') return 'CSS'
  if (activeFile.value.language === 'json') return 'JSON'
  return 'Plain Text'
})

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

const navKindLabels = {
  'import-path': 'ไฟล์',
  'component-tag': 'Component',
  'import-symbol': 'Import',
  'local-symbol': 'Local',
  'css-var': 'CSS Token',
  'css-class': 'CSS Class',
  prop: 'Prop',
  'i18n-key': 'i18n · 3 ภาษา',
}

const peekLocation = computed(() => {
  const target = peekState.value?.target
  if (!target) return { targetPath: '', lineNumber: 1 }
  return target.kind === 'i18n-key' ? resolveI18nLocation(target) : target
})

const propRoleLabels = {
  script: 'script',
  template: 'template',
  'parent-attr': 'ส่งจาก parent',
}

/** Splits a translation string so `{param}` placeholders can be highlighted. */
function splitPlaceholders(text = '') {
  return String(text).split(/(\{\w+\})/).filter(Boolean).map(part => ({
    text: part,
    isParam: /^\{\w+\}$/.test(part),
  }))
}

function fileBasename(filePath) {
  const parts = filePath.split('/')
  return parts[parts.length - 1] || filePath
}

function noteForPath(filePath) {
  if (props.fileNotes?.[filePath]) return props.fileNotes[filePath]
  const file = effectiveFiles.value.find(item => item.path === filePath)
  const meta = ROLE_META[file?.role] ?? ROLE_META.module
  return meta.description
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
  if (file.language === 'json') return 'bi-translate tree-icon-json'
  if (file.role === 'mock') return 'bi-database tree-icon-mock'
  return 'bi-filetype-js tree-icon-js'
}

// Indent guides + rainbow indentation (levels depend only on the visible lines)
const indentLayout = computed(() => {
  const texts = visibleLines.value.map(line => line.text ?? '')
  const unit = detectIndentUnit(texts)
  return { texts, unit, levels: computeIndentLevels(texts, unit) }
})

// Highlighted guide for the block around the active line (kept separate so clicks don't re-tokenize)
const activeGuide = computed(() => {
  if (!indentGuidesEnabled.value) return null
  const { texts, levels } = indentLayout.value
  const index = visibleLines.value.findIndex(line => line.lineNumber === activeLineNumber.value)
  return findActiveGuide(levels, texts, index)
})

function isGuideActive(guide, lineIndex) {
  const active = activeGuide.value
  return Boolean(active && guide.depth === active.depth && lineIndex >= active.start && lineIndex <= active.end)
}

const annotatedLines = computed(() => {
  const resolve = fileNavigator.value
  const matchMap = lineMatchMap.value
  const active = activeMatch.value
  const currentPath = activeFile.value.path
  const showGuides = indentGuidesEnabled.value
  const { unit, levels } = indentLayout.value

  return visibleLines.value.map((line, lineIndex) => {
    const ranges = matchMap.get(line.lineNumber)
    let baseTokens = line.tokens
    if (ranges?.length) {
      const isCurrentFileAndLine = active?.filePath === currentPath && active?.lineNumber === line.lineNumber
      const activeRange = isCurrentFileAndLine ? { start: active.start, end: active.end } : null
      baseTokens = splitTokensForMatches(line.tokens, ranges, activeRange)
    }
    const tokens = annotateLineForIde(baseTokens, line, resolve)
    if (!showGuides) return { ...line, tokens, guides: [] }
    return { ...line, ...buildLineGuides(line.text ?? '', tokens, levels[lineIndex], unit) }
  })
})

function isSymbolHighlighted(token) {
  if (!activeSymbol.value || !token?.text) return false
  if (token.type !== 'plain' && token.type !== 'tag' && token.type !== 'var') return false
  return token.text === activeSymbol.value
}

// === Quick Open (Ctrl+P) Results ===
const quickOpenResults = computed(() => {
  const raw = quickOpenQuery.value.trim().toLowerCase()
  const symbolMode = raw.startsWith('@')
  const needle = symbolMode ? raw.slice(1).trim() : raw

  const items = []

  if (!symbolMode) {
    for (const file of effectiveFiles.value) {
      const note = noteForPath(file.path)
      const haystack = `${file.name} ${file.path} ${note}`.toLowerCase()
      if (!needle || haystack.includes(needle)) {
        items.push({
          key: `file:${file.path}`,
          type: 'file',
          label: file.name,
          sub: file.path,
          note,
          path: file.path,
          lineNumber: 1,
          iconClass: activeFileIconClass(file),
        })
      }
    }
  }

  if (symbolMode || needle.length >= 2) {
    for (const sym of workspaceIndex.value.allSymbols) {
      const haystack = `${sym.name} ${sym.fileName}`.toLowerCase()
      if (!needle || haystack.includes(needle)) {
        items.push({
          key: `sym:${sym.path}:${sym.lineNumber}:${sym.name}`,
          type: 'symbol',
          label: sym.name,
          badge: sym.kind,
          sub: `${sym.path}:${sym.lineNumber}`,
          note: '',
          path: sym.path,
          lineNumber: sym.lineNumber,
          iconClass: 'bi-braces tree-icon-js',
        })
      }
    }
  }

  return items.slice(0, 18)
})

function recordScrollPosition() {
  if (activeFile.value?.path && codeBlock.value) {
    scrollPositions.set(activeFile.value.path, codeBlock.value.scrollTop)
  }
}

function pushHistoryEntry(path, lineNumber = 1) {
  const current = history.value[historyIndex.value]
  if (current && current.path === path && current.lineNumber === lineNumber) return
  const nextHistory = history.value.slice(0, historyIndex.value + 1)
  nextHistory.push({ path, lineNumber })
  history.value = nextHistory
  historyIndex.value = nextHistory.length - 1
}

function ensureTabOpen(path) {
  if (!openTabs.value.includes(path)) {
    openTabs.value = [...openTabs.value, path]
  }
}

function openFile(path, { recordHistory = true, preserveFocus = false, lineNumber = null, fromLine = null } = {}) {
  if (!path || !effectiveFiles.value.some(file => file.path === path)) return

  clearPeek(true)
  recordScrollPosition()

  if (recordHistory) {
    if (fromLine && selectedPath.value) {
      const cur = history.value[historyIndex.value]
      if (cur && cur.path === selectedPath.value) {
        history.value[historyIndex.value] = { path: selectedPath.value, lineNumber: fromLine }
      }
    }
    pushHistoryEntry(path, lineNumber || 1)
  }

  ensureTabOpen(path)

  if (!preserveFocus || focusContext.value?.path !== path) {
    focusContext.value = null
  }

  const changedFile = path !== selectedPath.value
  if (changedFile) {
    selectedPath.value = path
    activeTab.value = 'all'
    activeSymbol.value = ''
  }

  if (lineNumber && lineNumber > 0) {
    activeLineNumber.value = lineNumber
    nextTick(() => jumpToLine(lineNumber))
  } else if (changedFile) {
    activeLineNumber.value = 1
    nextTick(() => {
      if (codeBlock.value) {
        codeBlock.value.scrollTop = scrollPositions.get(path) ?? 0
      }
    })
  }
}

function closeTab(path) {
  if (openTabs.value.length <= 1) return
  const idx = openTabs.value.indexOf(path)
  if (idx === -1) return

  const nextTabs = openTabs.value.filter(item => item !== path)
  openTabs.value = nextTabs

  if (selectedPath.value === path) {
    const fallback = nextTabs[Math.min(idx, nextTabs.length - 1)]
    if (fallback) openFile(fallback, { recordHistory: true })
  }
}

function goHistory(step) {
  const nextIdx = historyIndex.value + step
  if (nextIdx < 0 || nextIdx >= history.value.length) return
  historyIndex.value = nextIdx
  const entry = history.value[nextIdx]
  openFile(entry.path, {
    recordHistory: false,
    lineNumber: entry.lineNumber > 1 ? entry.lineNumber : null,
  })
}

/** i18n targets jump to the JSON file of the requested (or active preview) language. */
function resolveI18nLocation(target, locale = customizeLocale.value) {
  const loc = target?.locations?.[locale]
  return loc ? { ...target, targetPath: loc.path, lineNumber: loc.lineNumber } : target
}

function navigateToTarget(rawTarget, fromLineNumber = activeLineNumber.value) {
  const target = rawTarget?.kind === 'i18n-key' ? resolveI18nLocation(rawTarget) : rawTarget
  if (!target?.targetPath) return
  clearPeek(true)
  if (target.targetPath === activeFile.value.path && target.lineNumber) {
    pushHistoryEntry(activeFile.value.path, fromLineNumber)
    pushHistoryEntry(target.targetPath, target.lineNumber)
    activeLineNumber.value = target.lineNumber
    activeSymbol.value = target.symbol || ''
    jumpToLine(target.lineNumber)
    return
  }
  openFile(target.targetPath, {
    recordHistory: true,
    lineNumber: target.lineNumber || 1,
    fromLine: fromLineNumber,
  })
}

function onTokenClick(event, token, lineNumber) {
  activeLineNumber.value = lineNumber
  const target = token.navTarget
  const isModifierClick = event.ctrlKey || event.metaKey

  if (target?.kind === 'prop' && !isModifierClick) {
    activePropKey.value = activePropKey.value === target.propKey ? '' : target.propKey
    activeSymbol.value = ''
    showPeekAtElement(event.currentTarget, target, lineNumber, { pinned: true })
    return
  }

  if (target && (isModifierClick || target.kind === 'import-path')) {
    event.preventDefault()
    event.stopPropagation()
    navigateToTarget(target, lineNumber)
    return
  }

  if (token.type === 'plain' || token.type === 'tag' || token.type === 'var') {
    const trimmed = token.text.trim()
    if (/^(?:--)?[A-Za-z_$][\w$-]*$/.test(trimmed)) {
      activeSymbol.value = activeSymbol.value === trimmed ? '' : trimmed
    }
  }

  if (target) {
    showPeekAtElement(event.currentTarget, target, lineNumber, { pinned: true })
  } else {
    clearPeek(true)
  }
}

function showPeekAtElement(el, target, fromLine, { pinned = false } = {}) {
  const root = viewerRoot.value
  if (!el || !root) return
  const rootRect = root.getBoundingClientRect()
  const elRect = el.getBoundingClientRect()
  const isI18n = target?.kind === 'i18n-key'
  const cardWidth = isI18n ? 384 : (target?.kind === 'css-class' || target?.kind === 'prop' ? 448 : 340)
  const classRows = target?.kind === 'css-class' && target.matches?.length > 1
    ? Math.min(target.matches.length, 8)
    : (target?.kind === 'prop' ? Math.min(target.usages?.length ?? 0, 10) + 3 : 0)
  const cardHeight = isI18n ? 200 : 196 + classRows * 24
  const maxLeft = Math.max(8, rootRect.width - cardWidth - 12)
  const left = Math.min(Math.max(8, elRect.left - rootRect.left), maxLeft)
  const spaceBelow = rootRect.bottom - elRect.bottom
  const top = spaceBelow > cardHeight + 18
    ? elRect.bottom - rootRect.top + 6
    : Math.max(44, elRect.top - rootRect.top - cardHeight)

  peekState.value = { target, fromLine, left, top, pinned }
}

function onTokenEnter(event, token, lineNumber) {
  if (!token.navTarget) return
  clearTimeout(peekHideTimer)
  clearTimeout(peekShowTimer)
  const targetEl = event.currentTarget
  const delay = ctrlHeld.value ? 40 : 260
  peekShowTimer = setTimeout(() => {
    showPeekAtElement(targetEl, token.navTarget, lineNumber, { pinned: false })
  }, delay)
}

function onTokenLeave() {
  clearTimeout(peekShowTimer)
  if (peekState.value?.pinned) return
  clearTimeout(peekHideTimer)
  peekHideTimer = setTimeout(() => {
    if (!peekState.value?.pinned) peekState.value = null
  }, 160)
}

function keepPeekOpen() {
  clearTimeout(peekHideTimer)
}

function clearPeek(force = false) {
  clearTimeout(peekShowTimer)
  clearTimeout(peekHideTimer)
  if (force || !peekState.value?.pinned) {
    peekState.value = null
  }
}

function openQuickOpen() {
  clearPeek(true)
  quickOpenVisible.value = true
  quickOpenQuery.value = ''
  quickOpenIndex.value = 0
  nextTick(() => quickOpenInput.value?.focus())
}

function closeQuickOpen() {
  quickOpenVisible.value = false
}

function selectQuickOpenItem(item) {
  if (!item) return
  closeQuickOpen()
  openFile(item.path, {
    recordHistory: true,
    lineNumber: item.lineNumber > 1 ? item.lineNumber : null,
  })
}

function onQuickOpenKeydown(event) {
  const count = quickOpenResults.value.length
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    closeQuickOpen()
  } else if (event.key === 'ArrowDown' && count) {
    event.preventDefault()
    quickOpenIndex.value = (quickOpenIndex.value + 1) % count
  } else if (event.key === 'ArrowUp' && count) {
    event.preventDefault()
    quickOpenIndex.value = (quickOpenIndex.value - 1 + count) % count
  } else if (event.key === 'Enter' && count) {
    event.preventDefault()
    selectQuickOpenItem(quickOpenResults.value[quickOpenIndex.value] ?? quickOpenResults.value[0])
  }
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
  const top = Math.max(0, row.offsetTop - firstRow.offsetTop - 44)
  block.scrollTo({ top, left: 0, behavior: smooth ? 'smooth' : 'auto' })
}

async function jumpToLine(lineNumber) {
  if (activeTab.value !== 'all') {
    activeTab.value = 'all'
    await nextTick()
  }
  activeLineNumber.value = lineNumber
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
    markCopied(activeFile.value.path, activeFile.value.sourceCode || '')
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

  activeLineNumber.value = activeMatch.value.lineNumber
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
  openFile(targetPath, { recordHistory: true, lineNumber })
}

async function openFileAtFocus({ path: targetPath, query: focusQuery = '', goal = '', hint = '' }) {
  const targetFile = effectiveFiles.value.find(file => file.path === targetPath)
  if (!targetFile) return

  const range = focusQuery ? findFocusRange(targetFile.sourceCode, focusQuery) : null
  focusContext.value = range
    ? { path: targetPath, ...range, goal, hint }
    : (goal || hint ? { path: targetPath, startLine: 1, endLine: 1, matchedLine: 1, goal, hint } : null)

  openFile(targetPath, {
    recordHistory: true,
    preserveFocus: true,
    lineNumber: range?.startLine ?? null,
  })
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
    openTabs.value = initial ? [initial] : []
    scrollPositions.clear()
    history.value = initial ? [{ path: initial, lineNumber: 1 }] : []
    historyIndex.value = initial ? 0 : -1
    focusContext.value = null
    activeTab.value = 'all'
    activeLineNumber.value = 1
    activeSymbol.value = ''
    matchIndex.value = 0
    clearPeek(true)
    quickOpenVisible.value = false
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
      nextTick(() => {
        viewerRoot.value?.querySelector('.workspace-open-tab.is-active')?.scrollIntoView({
          block: 'nearest',
          inline: 'nearest',
        })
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

watch(quickOpenQuery, () => {
  quickOpenIndex.value = 0
})

watch(() => props.split, isSplit => {
  treeOpen.value = !isSplit
  if (isSplit) inspectorMode.value = ''
})

function onViewerKeydown(event) {
  const mod = event.ctrlKey || event.metaKey
  if (mod && !event.altKey && event.key.toLowerCase() === 'f') {
    event.preventDefault()
    searchInput.value?.focus()
    searchInput.value?.select()
    return
  }
  if (mod && !event.altKey && event.key.toLowerCase() === 'p') {
    event.preventDefault()
    if (quickOpenVisible.value) closeQuickOpen()
    else openQuickOpen()
    return
  }
  if (event.altKey && !mod && event.key === 'ArrowLeft' && canGoBack.value) {
    event.preventDefault()
    goHistory(-1)
    return
  }
  if (event.altKey && !mod && event.key === 'ArrowRight' && canGoForward.value) {
    event.preventDefault()
    goHistory(1)
    return
  }
  if (event.key === 'Escape') {
    if (quickOpenVisible.value) {
      event.stopPropagation()
      closeQuickOpen()
      return
    }
    if (peekState.value) {
      event.stopPropagation()
      clearPeek(true)
      return
    }
    if (event.target !== searchInput.value && activeFocus.value && !props.fullscreen) {
      event.stopPropagation()
      focusContext.value = null
    }
  }
}
</script>

<template>
  <div
    id="detail-source-code"
    ref="viewerRoot"
    class="customize-source-viewer viewer-frame position-relative"
    :class="{ 'is-ctrl-held': ctrlHeld }"
    @keydown="onViewerKeydown"
    @click="clearPeek(true)"
  >
    <div class="viewer-top-bar">
      <div class="viewer-top-left min-w-0">
        <button
          v-if="isMultiFile"
          type="button"
          class="viewer-icon-btn"
          :class="{ 'is-active': treeOpen }"
          :aria-expanded="treeOpen"
          :title="treeOpen ? 'ซ่อน Explorer' : 'แสดง Explorer'"
          aria-label="Toggle file tree"
          @click="treeOpen = !treeOpen"
        >
          <i class="bi" :class="treeOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'" aria-hidden="true"></i>
        </button>

        <div v-if="showHistoryNav" class="viewer-history-group" role="group" aria-label="Navigation history">
          <button
            type="button"
            class="viewer-icon-btn"
            title="ย้อนกลับ (Alt+←)"
            aria-label="Go back"
            :disabled="!canGoBack"
            @click="goHistory(-1)"
          >
            <i class="bi bi-arrow-left" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            class="viewer-icon-btn"
            title="ไปข้างหน้า (Alt+→)"
            aria-label="Go forward"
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

        <span class="workspace-line-count d-none d-md-inline">{{ activeFile.lineCount }} lines</span>
      </div>

      <div class="viewer-top-right">
        <button
          v-if="isMultiFile"
          type="button"
          class="viewer-action-btn viewer-quick-open-btn d-none d-sm-inline-flex"
          title="เปิดไฟล์หรือฟังก์ชันอย่างรวดเร็ว (Ctrl+P)"
          @click.stop="openQuickOpen"
        >
          <i class="bi bi-command" aria-hidden="true"></i>
          <span class="d-none d-xl-inline">เปิดไฟล์</span>
          <kbd class="viewer-kbd">Ctrl+P</kbd>
        </button>

        <form role="search" aria-label="Search source code" class="viewer-search" @submit.prevent="moveMatch(1)">
          <i class="bi bi-search viewer-search-icon" aria-hidden="true"></i>
          <label class="visually-hidden" for="source-search">ค้นหาในโค้ด</label>
          <input
            id="source-search"
            ref="searchInput"
            v-model="query"
            type="search"
            placeholder="ค้นหา (Ctrl+F)…"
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
        <!-- IDE Open File Tabs -->
        <div v-if="isMultiFile && openTabFiles.length" class="workspace-open-tabs" role="tablist" aria-label="Open files">
          <div class="workspace-tab-strip">
            <div
              v-for="tabFile in openTabFiles"
              :key="tabFile.path"
              class="workspace-open-tab"
              :class="{ 'is-active': tabFile.path === activeFile.path }"
              @auxclick.middle.prevent="closeTab(tabFile.path)"
            >
              <button
                type="button"
                role="tab"
                class="workspace-open-tab-btn"
                :aria-selected="tabFile.path === activeFile.path"
                :title="tabFile.path"
                @click="openFile(tabFile.path)"
              >
                <i class="bi" :class="activeFileIconClass(tabFile)" aria-hidden="true"></i>
                <span>{{ tabFile.name }}</span>
              </button>
              <button
                v-if="openTabFiles.length > 1"
                type="button"
                class="workspace-tab-close"
                :aria-label="`ปิด ${tabFile.name}`"
                @click.stop="closeTab(tabFile.path)"
              >
                <i class="bi bi-x" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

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
            <button
              type="button"
              class="code-tab"
              :aria-pressed="indentGuidesEnabled"
              title="เส้นแนว indent + สีรุ้งตามระดับ (Rainbow indent)"
              @click="setIndentGuidesEnabled(!indentGuidesEnabled)"
            >
              <i class="bi bi-text-indent-left" aria-hidden="true"></i>
              <span>Indent</span>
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
          :class="{ 'is-wrapped': wrap, 'has-indent-guides': indentGuidesEnabled }"
          :style="{ '--source-line-digits': lineDigits, '--indent-unit': indentLayout.unit }"
          tabindex="0"
          :aria-label="`Source code of ${activeFile.name}`"
          @scroll="clearPeek(true)"
        ><code><template v-for="(line, idx) in annotatedLines" :key="line.lineNumber"><span
          class="source-line"
          :class="{
            'is-active-line': activeLineNumber === line.lineNumber,
            'is-focused': isFocusedLine(line.lineNumber),
            'is-flash': flashLine === line.lineNumber,
          }"
          :data-line="line.lineNumber"
          @click="activeLineNumber = line.lineNumber"
        ><span aria-hidden="true" class="source-line-number" :data-number="line.lineNumber"></span><span
          v-for="guide in line.guides"
          :key="'g' + guide.depth"
          class="indent-guide"
          :class="{ 'is-active': isGuideActive(guide, idx) }"
          :data-rainbow="guide.color"
        >{{ guide.text }}</span><template v-for="(token, tIdx) in line.tokens" :key="tIdx"><span
          v-if="token.navTarget"
          role="link"
          tabindex="-1"
          class="ide-nav-token"
          :class="[
            'tok-' + token.type,
            `is-nav-${token.navTarget.kind}`,
            token.navTarget.role ? `is-prop-${token.navTarget.role}` : '',
            {
              'is-symbol-match': isSymbolHighlighted(token),
              'is-prop-active': token.navTarget.kind === 'prop' && token.navTarget.propKey === activePropKey,
            },
          ]"
          :data-nav-target="token.navTarget.targetPath"
          :data-nav-line="token.navTarget.lineNumber"
          @mouseenter="onTokenEnter($event, token, line.lineNumber)"
          @mouseleave="onTokenLeave"
          @click.stop="onTokenClick($event, token, line.lineNumber)"
        ><mark v-if="token.matched" :class="{ 'is-active-match': token.matched === 'active' }">{{ token.text }}</mark><template v-else>{{ token.text }}</template></span><mark
          v-else-if="token.matched"
          :class="['tok-' + token.type, { 'is-active-match': token.matched === 'active' }]"
        >{{ token.text }}</mark><span
          v-else
          :class="['tok-' + token.type, { 'is-symbol-match': isSymbolHighlighted(token) }]"
          @click="onTokenClick($event, token, line.lineNumber)"
        >{{ token.text }}</span></template></span>{{ idx < annotatedLines.length - 1 ? '\n' : '' }}</template></code></pre>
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

            <div class="ide-tips-box">
              <div class="inspector-section-title mb-1">คีย์ลัดแบบ IDE</div>
              <ul class="ide-tips-list list-unstyled mb-0">
                <li><kbd>Ctrl</kbd> + คลิก ชื่อไฟล์, Tag, ฟังก์ชัน, class หรือ CSS var เพื่อกระโดดไปนิยาม</li>
                <li><span class="ide-tip-prop-sample">prop</span> ขีดเส้นคู่สีชมพู = props · คลิกเพื่อไฮไลต์ทุกจุดที่ใช้</li>
                <li><kbd>Ctrl</kbd> + <kbd>P</kbd> เปิดไฟล์หรือค้นหาฟังก์ชันเร็ว</li>
                <li><kbd>Alt</kbd> + <kbd>←</kbd> / <kbd>→</kbd> ย้อนกลับจุดที่เพิ่งกระโดดมา</li>
              </ul>
            </div>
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

    <!-- IDE Status Bar -->
    <footer class="viewer-status-bar">
      <div class="viewer-status-left min-w-0">
        <span class="viewer-status-role" :data-role="activeFile.role">{{ activeFileRoleMeta.shortLabel }}</span>
        <span class="viewer-status-note text-truncate">{{ activeFileNote }}</span>
        <button
          v-if="isMultiFile && activeFileRelation.uses.length"
          type="button"
          class="viewer-status-chip d-none d-md-inline-flex"
          @click.stop="inspectorMode = 'info'"
        >
          <i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>
          <span>ใช้ {{ activeFileRelation.uses.length }} ไฟล์</span>
        </button>
        <button
          v-if="isMultiFile && activeFileRelation.usedBy.length"
          type="button"
          class="viewer-status-chip d-none d-md-inline-flex"
          @click.stop="inspectorMode = 'info'"
        >
          <i class="bi bi-diagram-2" aria-hidden="true"></i>
          <span>ถูกใช้ {{ activeFileRelation.usedBy.length }} ที่</span>
        </button>
      </div>

      <div class="viewer-status-right">
        <span class="viewer-status-hint d-none d-sm-inline-flex" :class="{ 'is-active': ctrlHeld }">
          <i class="bi bi-cursor" aria-hidden="true"></i>
          <span>Ctrl + Click ไปที่นิยาม</span>
        </span>
        <span class="viewer-status-item">Ln {{ activeLineNumber }} / {{ activeFile.lineCount }}</span>
        <span class="viewer-status-item d-none d-sm-inline">{{ languageLabel }}</span>
      </div>
    </footer>

    <!-- IDE Hover / Click Peek Definition Popover -->
    <div
      v-if="peekState"
      class="ide-peek-card"
      :style="{ left: `${peekState.left}px`, top: `${peekState.top}px` }"
      role="dialog"
      :aria-label="peekState.target.kind === 'i18n-key' ? 'Translation preview' : 'Definition preview'"
      :class="{ 'is-i18n': peekState.target.kind === 'i18n-key', 'is-css-class': peekState.target.kind === 'css-class' || peekState.target.kind === 'prop' }"
      @mouseenter="keepPeekOpen"
      @mouseleave="onTokenLeave"
      @click.stop
    >
      <div class="ide-peek-header">
        <div class="d-flex align-items-center gap-2 min-w-0">
          <span class="ide-peek-kind">{{ navKindLabels[peekState.target.kind] || 'นิยาม' }}</span>
          <span class="ide-peek-path text-truncate">
            {{ peekLocation.targetPath }}<template v-if="peekLocation.lineNumber > 1">:{{ peekLocation.lineNumber }}</template>
          </span>
        </div>
        <button
          type="button"
          class="ide-peek-go-btn"
          @click="navigateToTarget(peekState.target, peekState.fromLine)"
        >
          <span>เปิด</span>
          <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </button>
      </div>

      <template v-if="peekState.target.kind === 'i18n-key'">
        <div class="ide-peek-note">
          <code class="ide-peek-i18n-call"><template v-if="peekState.target.translator">{{ peekState.target.translator }}('{{ peekState.target.symbol }}')</template><template v-else>{{ peekState.target.namespace }}.{{ peekState.target.symbol }}</template></code>
          <span v-if="peekState.target.translator && peekState.target.namespace" class="ide-peek-i18n-ns">
            → {{ peekState.target.namespace }}.{{ peekState.target.symbol }}
          </span>
          <span v-if="peekState.target.namespace === 'common'" class="ide-peek-i18n-shared">ใช้ร่วมกัน</span>
        </div>
        <dl class="ide-peek-i18n-list">
          <div
            v-for="lang in SUPPORTED_LOCALES"
            :key="lang.id"
            class="ide-peek-i18n-row"
            :class="{ 'is-current': customizeLocale === lang.id, 'is-jumpable': peekState.target.locations?.[lang.id] }"
            :lang="lang.id"
            :title="peekState.target.locations?.[lang.id] ? `เปิด ${peekState.target.locations[lang.id].path}:${peekState.target.locations[lang.id].lineNumber}` : undefined"
            @click="peekState.target.locations?.[lang.id] && navigateToTarget(resolveI18nLocation(peekState.target, lang.id), peekState.fromLine)"
          >
            <dt class="ide-peek-i18n-lang" :title="lang.label">{{ lang.shortLabel }}</dt>
            <dd class="ide-peek-i18n-text">
              <template v-if="peekState.target.translations[lang.id]">
                <template v-for="(part, pIdx) in splitPlaceholders(peekState.target.translations[lang.id])" :key="pIdx"><span
                  v-if="part.isParam"
                  class="ide-peek-i18n-param"
                >{{ part.text }}</span><template v-else>{{ part.text }}</template></template>
              </template>
              <span v-else class="ide-peek-i18n-missing">— ยังไม่มีคำแปล —</span>
            </dd>
            <span v-if="customizeLocale === lang.id" class="ide-peek-i18n-badge">ใช้อยู่</span>
          </div>
        </dl>
      </template>

      <template v-else-if="peekState.target.kind === 'prop'">
        <div class="ide-peek-note ide-peek-prop">
          <div class="d-flex flex-wrap align-items-center gap-1">
            <code class="ide-peek-prop-name">{{ peekState.target.symbol }}</code>
            <span class="ide-peek-prop-chip">{{ peekState.target.prop.type }}</span>
            <span v-if="peekState.target.prop.required" class="ide-peek-prop-chip is-required">required</span>
            <span v-if="peekState.target.prop.isModel" class="ide-peek-prop-chip is-model">v-model</span>
            <span v-if="peekState.target.prop.defaultValue" class="ide-peek-prop-chip">default: {{ peekState.target.prop.defaultValue }}</span>
          </div>
          <div class="ide-peek-prop-owner">
            prop ของ <strong>{{ peekState.target.ownerName }}</strong>
            <span v-if="peekState.target.role === 'parent-attr'"> · ค่านี้ส่งเข้าไปใน child component</span>
            <span v-else-if="peekState.target.role === 'definition'"> · จุดประกาศ</span>
          </div>
          <div v-if="peekState.target.prop.description" class="ide-peek-prop-desc">{{ peekState.target.prop.description }}</div>
        </div>
        <ul class="ide-peek-class-list list-unstyled">
          <li class="ide-peek-prop-group">ใช้ / ส่งค่า {{ peekState.target.usages.length }} ที่</li>
          <li v-for="usage in peekState.target.usages.slice(0, 10)" :key="`${usage.path}:${usage.lineNumber}:${usage.role}`">
            <button
              type="button"
              class="ide-peek-class-item"
              :title="`${usage.path}:${usage.lineNumber}`"
              @click="navigateToTarget({ ...peekState.target, targetPath: usage.path, lineNumber: usage.lineNumber }, peekState.fromLine)"
            >
              <span class="ide-peek-prop-role" :data-role="usage.role">{{ propRoleLabels[usage.role] }}</span>
              <span class="ide-peek-class-selector text-truncate">{{ usage.text }}</span>
              <span class="ide-peek-class-loc">{{ fileBasename(usage.path) }}:{{ usage.lineNumber }}</span>
            </button>
          </li>
          <li v-if="peekState.target.usages.length > 10" class="ide-peek-class-more">+{{ peekState.target.usages.length - 10 }} ที่</li>
        </ul>
      </template>

      <template v-else-if="peekState.target.kind === 'css-class'">
        <div class="ide-peek-note">
          <code class="ide-peek-class-name">.{{ peekState.target.symbol }}</code>
          <span class="ms-1">ใช้ใน {{ peekState.target.matches.length }} กฎ CSS</span>
        </div>
        <ul v-if="peekState.target.matches.length > 1" class="ide-peek-class-list list-unstyled">
          <li v-for="match in peekState.target.matches.slice(0, 8)" :key="`${match.path}:${match.lineNumber}:${match.selector}`">
            <button
              type="button"
              class="ide-peek-class-item"
              :class="{ 'is-primary': match.path === peekState.target.targetPath && match.lineNumber === peekState.target.lineNumber }"
              :title="`${match.path}:${match.lineNumber}`"
              @click="navigateToTarget({ ...peekState.target, targetPath: match.path, lineNumber: match.lineNumber }, peekState.fromLine)"
            >
              <span class="ide-peek-class-selector text-truncate">{{ match.selector }}</span>
              <span class="ide-peek-class-loc">{{ fileBasename(match.path) }}:{{ match.lineNumber }}</span>
            </button>
          </li>
          <li v-if="peekState.target.matches.length > 8" class="ide-peek-class-more">+{{ peekState.target.matches.length - 8 }} กฎ</li>
        </ul>
      </template>

      <div v-else-if="peekState.target.detail || noteForPath(peekState.target.targetPath)" class="ide-peek-note">
        {{ peekState.target.kind === 'css-var' ? `${peekState.target.symbol}: ${peekState.target.detail}` : noteForPath(peekState.target.targetPath) }}
      </div>

      <pre v-if="peekState.target.preview?.length" class="ide-peek-code"><code><div
        v-for="row in peekState.target.preview"
        :key="row.lineNumber"
        class="ide-peek-line"
        :class="{ 'is-target': row.lineNumber === peekState.target.lineNumber }"
      ><span class="ide-peek-ln">{{ row.lineNumber }}</span><span>{{ row.text || ' ' }}</span></div></code></pre>

      <div class="ide-peek-footer">
        <span v-if="peekState.target.kind === 'prop'">คลิก = ไฮไลต์ทุกจุดของ prop นี้ · <kbd>Ctrl</kbd> + คลิก = {{ peekState.target.role === 'definition' ? 'ไปจุดที่ใช้' : 'ไปจุดประกาศ' }}</span>
        <span v-else-if="peekState.target.kind === 'i18n-key'">คลิกแถวภาษาเพื่อเปิดไฟล์ JSON · <kbd>Ctrl</kbd> + คลิก = ภาษาที่เลือกอยู่</span>
        <span v-else>กด <kbd>Ctrl</kbd> + คลิกซ้าย เพื่อกระโดดทันที</span>
      </div>
    </div>

    <!-- IDE Quick Open Palette (Ctrl+P) -->
    <div
      v-if="quickOpenVisible"
      class="ide-quick-open-backdrop"
      @click.stop="closeQuickOpen"
    >
      <div
        class="ide-quick-open"
        role="dialog"
        aria-modal="true"
        aria-label="เปิดไฟล์หรือสัญลักษณ์อย่างรวดเร็ว"
        @click.stop
      >
        <div class="ide-quick-open-input-wrap">
          <i class="bi bi-search" aria-hidden="true"></i>
          <input
            ref="quickOpenInput"
            v-model="quickOpenQuery"
            type="text"
            placeholder="พิมพ์ชื่อไฟล์ หรือขึ้นต้นด้วย @ เพื่อหาฟังก์ชัน/export..."
            autocomplete="off"
            @keydown="onQuickOpenKeydown"
          >
          <kbd class="viewer-kbd">Esc</kbd>
        </div>

        <ul v-if="quickOpenResults.length" class="ide-quick-open-list" role="listbox">
          <li v-for="(item, idx) in quickOpenResults" :key="item.key" role="none">
            <button
              type="button"
              role="option"
              class="ide-quick-open-item"
              :class="{ 'is-selected': idx === quickOpenIndex }"
              :aria-selected="idx === quickOpenIndex"
              @mouseenter="quickOpenIndex = idx"
              @click="selectQuickOpenItem(item)"
            >
              <i class="bi" :class="item.iconClass" aria-hidden="true"></i>
              <div class="min-w-0 flex-grow-1">
                <div class="d-flex align-items-center gap-2">
                  <span class="ide-quick-open-name text-truncate">{{ item.label }}</span>
                  <span v-if="item.badge" class="ide-peek-kind">{{ item.badge }}</span>
                </div>
                <div class="ide-quick-open-sub text-truncate">
                  {{ item.sub }}<template v-if="item.note"> · {{ item.note }}</template>
                </div>
              </div>
            </button>
          </li>
        </ul>
        <div v-else class="ide-quick-open-empty">ไม่พบไฟล์หรือสัญลักษณ์ที่ตรงกัน</div>
      </div>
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

.viewer-kbd {
  padding: 0.08rem 0.3rem;
  border: 1px solid #444775;
  border-radius: 0.25rem;
  background: #1b1c34;
  color: #b7b3da;
  font-family: var(--font-code);
  font-size: 0.6rem;
  line-height: 1.2;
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
  min-height: 2.15rem;
  padding: 0.26rem 0.65rem;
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

/* IDE Line & Navigable Token Highlights */
.source-line.is-active-line {
  background: #ffffff09;
}

.ide-nav-token {
  border-radius: 2px;
  text-decoration: underline;
  text-decoration-style: dotted;
  text-decoration-color: transparent;
  text-underline-offset: 2px;
  cursor: text;
  transition: background-color 110ms ease, text-decoration-color 110ms ease;
}

.ide-nav-token.is-nav-import-path {
  text-decoration-color: #7fdbca80;
  cursor: pointer;
}

.ide-nav-token.is-nav-import-path:hover {
  text-decoration-style: solid;
  text-decoration-color: currentColor;
  background: #7fdbca18;
}

.ide-nav-token:hover {
  background: #8a80f31e;
  text-decoration-color: #9e95f590;
}

.viewer-frame.is-ctrl-held .ide-nav-token {
  text-decoration-style: solid;
  text-decoration-color: #8a80f388;
  cursor: pointer;
}

.viewer-frame.is-ctrl-held .ide-nav-token:hover {
  background: #6c61e838;
  text-decoration-color: #c7bfff;
  color: #ffffff;
}

.is-symbol-match {
  background: #6c61e830;
  border-radius: 2px;
  box-shadow: inset 0 0 0 1px #8a80f350;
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

/* IDE Status Bar */
.viewer-status-bar {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 1.9rem;
  padding: 0.22rem 0.65rem;
  border-top: 1px solid #2e2f52;
  background: #17182d;
  color: #9aa0c4;
  font-size: 0.67rem;
}

.viewer-status-left,
.viewer-status-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.viewer-status-left {
  flex: 1 1 12rem;
}

.viewer-status-role {
  flex: 0 0 auto;
  padding: 0.05rem 0.38rem;
  border-radius: 0.25rem;
  background: #2f2c5d;
  color: #dcd5ff;
  font-weight: 700;
  font-size: 0.6rem;
  text-transform: uppercase;
}

.viewer-status-note {
  color: #b8b3d6;
}

.viewer-status-chip {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.26rem;
  padding: 0.08rem 0.42rem;
  border: 1px solid #303259;
  border-radius: 999px;
  background: #21223e;
  color: #c7c2e6;
  font-size: 0.64rem;
  cursor: pointer;
}

.viewer-status-chip:hover {
  border-color: #6b63d1;
  background: #2d2b57;
  color: #ffffff;
}

.viewer-status-hint {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  padding: 0.06rem 0.42rem;
  border-radius: 0.28rem;
  color: #9aa0c4;
  transition: background-color 120ms ease, color 120ms ease;
}

.viewer-status-hint.is-active {
  background: #4f46e5;
  color: #ffffff;
}

.viewer-status-item {
  font-family: var(--font-code);
  font-size: 0.65rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* IDE Tips inside Inspector */
.ide-tips-box {
  padding: 0.55rem 0.65rem;
  border: 1px solid #2b2d52;
  border-radius: 0.45rem;
  background: #1d1f3a;
}

.ide-tips-list {
  display: grid;
  gap: 0.38rem;
  color: #b4b0d6;
  font-size: 0.68rem;
  line-height: 1.45;
}

.ide-tips-list kbd,
.ide-peek-footer kbd {
  padding: 0.04rem 0.28rem;
  border: 1px solid #444775;
  border-radius: 0.22rem;
  background: #252748;
  color: #e4ddff;
  font-family: var(--font-code);
  font-size: 0.62rem;
}

/* IDE Hover / Click Peek Popover */
.ide-peek-card {
  position: absolute;
  z-index: 30;
  width: min(21.5rem, calc(100% - 1rem));
  overflow: hidden;
  border: 1px solid #4b4886;
  border-radius: 0.55rem;
  background: #191a32;
  box-shadow: 0 12px 32px rgb(9 8 24 / 0.62);
  color: #e4ddff;
}

.ide-peek-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.42rem 0.58rem;
  border-bottom: 1px solid #2d2e54;
  background: #222342;
}

.ide-peek-kind {
  flex: 0 0 auto;
  padding: 0.05rem 0.35rem;
  border-radius: 0.25rem;
  background: #373275;
  color: #ded6ff;
  font-size: 0.6rem;
  font-weight: 700;
}

.ide-peek-path {
  color: #c8c3e6;
  font-family: var(--font-code);
  font-size: 0.67rem;
}

.ide-peek-go-btn {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.24rem;
  padding: 0.14rem 0.46rem;
  border: 1px solid #6b63d1;
  border-radius: 0.32rem;
  background: #4f46e5;
  color: #ffffff;
  font-size: 0.65rem;
  font-weight: 650;
  cursor: pointer;
}

.ide-peek-go-btn:hover {
  background: #4338ca;
}

.ide-peek-note {
  padding: 0.38rem 0.58rem;
  border-bottom: 1px solid #262849;
  color: #b7b3da;
  font-size: 0.69rem;
  line-height: 1.4;
}

.ide-peek-code {
  margin: 0;
  padding: 0.42rem 0.5rem;
  overflow-x: auto;
  background: #141528;
  color: #e6e2ff;
  font: 0.72rem/1.55 var(--font-code);
}

.ide-peek-line {
  display: flex;
  gap: 0.5rem;
  white-space: pre;
}

.ide-peek-line.is-target {
  background: #6c61e82c;
  border-radius: 2px;
}

.ide-peek-ln {
  flex: 0 0 2rem;
  text-align: right;
  color: #71779e;
  user-select: none;
}

.ide-peek-footer {
  padding: 0.3rem 0.58rem;
  border-top: 1px solid #262849;
  background: #1d1e38;
  color: #8f95bc;
  font-size: 0.64rem;
}

/* i18n translation peek (t('key') → TH / EN / JA) */
.ide-nav-token.is-nav-i18n-key {
  text-decoration-style: dotted;
  text-decoration-color: #f5c27a90;
}

.ide-nav-token.is-nav-i18n-key:hover {
  background: #f5c27a1c;
  text-decoration-color: #f5c27a;
}

.ide-peek-card.is-i18n {
  width: min(24rem, calc(100% - 1rem));
}

.ide-peek-i18n-call {
  color: #f5c27a;
  font-family: var(--font-code);
  font-size: 0.68rem;
}

/* Props: unique pink double underline everywhere a prop appears */
.ide-nav-token.is-nav-prop {
  text-decoration-line: underline;
  text-decoration-style: double;
  text-decoration-color: #ff8fb1b3;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
  cursor: pointer;
}

.ide-nav-token.is-nav-prop.is-prop-definition {
  color: #ffb3c8;
  font-weight: 600;
}

.ide-nav-token.is-nav-prop.is-prop-parent-attr {
  text-decoration-color: #ff8fb1;
}

.ide-nav-token.is-nav-prop:hover {
  background: #ff8fb11f;
  text-decoration-color: #ff8fb1;
}

.ide-nav-token.is-nav-prop.is-prop-active {
  background: #ff8fb133;
  box-shadow: 0 0 0 1px #ff8fb166;
  text-decoration-color: #ffc2d4;
}

.ide-tip-prop-sample {
  color: #ffb3c8;
  font-family: var(--font-code);
  text-decoration: underline double #ff8fb1;
  text-underline-offset: 3px;
}

.ide-peek-prop {
  display: grid;
  gap: 0.3rem;
}

.ide-peek-prop-name {
  color: #ffb3c8;
  font-family: var(--font-code);
  font-size: 0.74rem;
  font-weight: 700;
}

.ide-peek-prop-chip {
  padding: 0.02rem 0.36rem;
  border-radius: 999px;
  background: #2d2e54;
  color: #c8c3e6;
  font-family: var(--font-code);
  font-size: 0.6rem;
}

.ide-peek-prop-chip.is-required {
  background: #5a2340;
  color: #ffb3c8;
}

.ide-peek-prop-chip.is-model {
  background: #1f4a3c;
  color: #9fe3c6;
}

.ide-peek-prop-owner,
.ide-peek-prop-desc {
  color: #b7b3da;
  font-size: 0.68rem;
}

.ide-peek-prop-desc {
  color: #e4ddff;
}

.ide-peek-prop-group {
  padding: 0.15rem 0.58rem 0.25rem;
  color: #8f95bc;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.ide-peek-prop-role {
  flex: 0 0 auto;
  padding: 0.02rem 0.32rem;
  border-radius: 0.25rem;
  background: #2d2e54;
  color: #c8c3e6;
  font-size: 0.56rem;
  font-weight: 700;
}

.ide-peek-prop-role[data-role='parent-attr'] {
  background: #5a2340;
  color: #ffb3c8;
}

.ide-peek-card.is-css-class {
  width: min(28rem, calc(100% - 1rem));
}

.ide-peek-class-name {
  color: #addb67;
  font-family: var(--font-code);
  font-size: 0.7rem;
}

.ide-peek-class-list {
  max-height: 11rem;
  margin: 0;
  padding: 0.25rem 0;
  overflow-y: auto;
  border-bottom: 1px solid #262849;
}

.ide-peek-class-item {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.22rem 0.58rem;
  border: 0;
  border-left: 2px solid transparent;
  background: transparent;
  color: #e4ddff;
  text-align: start;
  cursor: pointer;
}

.ide-peek-class-item:hover {
  background: #8a80f31a;
}

.ide-peek-class-item.is-primary {
  border-left-color: #addb67;
  background: #addb6712;
}

.ide-peek-class-selector {
  flex: 1 1 auto;
  min-width: 0;
  font-family: var(--font-code);
  font-size: 0.68rem;
}

.ide-peek-class-loc {
  flex: 0 0 auto;
  color: #8f95bc;
  font-family: var(--font-code);
  font-size: 0.62rem;
}

.ide-peek-class-more {
  padding: 0.15rem 0.58rem;
  color: #8f95bc;
  font-size: 0.64rem;
}

.ide-nav-token.is-nav-css-class:hover {
  background: #addb671c;
}

.ide-peek-i18n-ns {
  margin-left: 0.3rem;
  color: #8f95bc;
  font-family: var(--font-code);
  font-size: 0.64rem;
}

.ide-peek-i18n-shared {
  margin-left: 0.35rem;
  padding: 0.02rem 0.32rem;
  border-radius: 999px;
  background: #4a3a1f;
  color: #f5c27a;
  font-size: 0.58rem;
  font-weight: 700;
}

.ide-peek-i18n-row.is-jumpable {
  cursor: pointer;
}

.ide-peek-i18n-row.is-jumpable:hover {
  background: #8a80f31a;
}

.ide-peek-i18n-list {
  margin: 0;
  padding: 0.3rem 0;
  background: #141528;
}

.ide-peek-i18n-row {
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 0.3rem 0.58rem;
  border-left: 2px solid transparent;
}

.ide-peek-i18n-row.is-current {
  border-left-color: #8a80f3;
  background: #6c61e820;
}

.ide-peek-i18n-lang {
  flex: 0 0 1.75rem;
  margin: 0.05rem 0 0;
  padding: 0.04rem 0;
  border-radius: 0.25rem;
  background: #2a2b52;
  color: #c7bfff;
  font: 700 0.6rem/1.4 var(--font-code);
  text-align: center;
}

.ide-peek-i18n-text {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: #f1edff;
  font-size: 0.76rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.ide-peek-i18n-param {
  padding: 0 0.15rem;
  border-radius: 0.2rem;
  background: #f5c27a22;
  color: #f5c27a;
  font-family: var(--font-code);
  font-size: 0.7rem;
}

.ide-peek-i18n-missing {
  color: #8f95bc;
  font-style: italic;
}

.ide-peek-i18n-badge {
  flex: 0 0 auto;
  margin-top: 0.1rem;
  padding: 0.02rem 0.32rem;
  border-radius: 999px;
  background: #4f46e5;
  color: #ffffff;
  font-size: 0.56rem;
  font-weight: 700;
}

/* IDE Quick Open (Ctrl+P) */
.ide-quick-open-backdrop {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 2.8rem 0.75rem 1rem;
  background: rgb(11 10 26 / 0.56);
}

.ide-quick-open {
  width: min(32rem, 100%);
  max-height: min(24rem, 80%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #534d99;
  border-radius: 0.6rem;
  background: #1d1e37;
  box-shadow: 0 18px 42px rgb(8 7 22 / 0.72);
}

.ide-quick-open-input-wrap {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.7rem;
  border-bottom: 1px solid #2e2f54;
  background: #242544;
  color: #9fa4c4;
}

.ide-quick-open-input-wrap input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: #ffffff;
  font-size: 0.78rem;
}

.ide-quick-open-input-wrap input::placeholder {
  color: #848ab0;
}

.ide-quick-open-list {
  flex: 1 1 auto;
  margin: 0;
  padding: 0.35rem;
  list-style: none;
  overflow-y: auto;
  scrollbar-width: thin;
}

.ide-quick-open-item {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  width: 100%;
  padding: 0.42rem 0.55rem;
  border: 1px solid transparent;
  border-radius: 0.4rem;
  background: transparent;
  color: #dcd7f5;
  text-align: left;
  cursor: pointer;
}

.ide-quick-open-item.is-selected,
.ide-quick-open-item:hover {
  border-color: #534d99;
  background: #2f2c5d;
  color: #ffffff;
}

.ide-quick-open-name {
  font-family: var(--font-code);
  font-size: 0.74rem;
  font-weight: 600;
}

.ide-quick-open-sub {
  color: #959bc0;
  font-size: 0.66rem;
}

.ide-quick-open-empty {
  padding: 1.25rem;
  color: #8f95bc;
  font-size: 0.75rem;
  text-align: center;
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
