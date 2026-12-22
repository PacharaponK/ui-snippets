<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import Accordion from 'primevue/accordion'
import AccordionContent from 'primevue/accordioncontent'
import AccordionHeader from 'primevue/accordionheader'
import AccordionPanel from 'primevue/accordionpanel'
import { extractFileApi } from '../../utils/sourceInspector'
import { parseUnifiedDiff } from '../../utils/unifiedDiff'
import { tokenizeFileLines } from '../../utils/vueHighlight'
import {
  buildArchitectureLayers,
  buildWorkspaceSetup,
  ROLE_META,
  summarizeWorkspaceAnatomy,
} from '../../utils/workspaceAnatomy'

const props = defineProps({
  example: { type: Object, required: true },
  activeFilePath: { type: String, default: '' },
})

const emit = defineEmits(['inspect-file'])

const hoveredPath = ref('')
const copiedKey = ref('')
const usageMode = ref('basic')
let copyTimer

onUnmounted(() => clearTimeout(copyTimer))

watch(() => props.example.id, () => {
  usageMode.value = 'basic'
  hoveredPath.value = ''
})

const anatomy = computed(() => summarizeWorkspaceAnatomy(props.example))
const apiDocs = computed(() => props.example.apiDocs || {})
const handoff = computed(() => props.example.handoff || null)
const checkedChecklist = ref({})
const openDiffFiles = ref({})

const workspacePathSet = computed(() => new Set((props.example.workspaceFiles || []).map(file => file.path)))

watch(() => props.example.id, () => {
  checkedChecklist.value = {}
  openDiffFiles.value = {}
})

function diffKey(entryId, filePath) {
  return `${entryId}::${filePath}`
}

function getFileDiff(entry, filePath) {
  return entry.fileDiffs?.[filePath] || null
}

function entryDiffFiles(entry) {
  return (entry.files || []).filter(filePath => Boolean(getFileDiff(entry, filePath)?.patch))
}

function entryDiffTotals(entry) {
  let additions = 0
  let deletions = 0
  for (const filePath of entryDiffFiles(entry)) {
    const info = getFileDiff(entry, filePath)
    additions += info?.additions || 0
    deletions += info?.deletions || 0
  }
  return { additions, deletions }
}

function isDiffOpen(entryId, filePath) {
  return Boolean(openDiffFiles.value[diffKey(entryId, filePath)])
}

function toggleFileDiff(entryId, filePath) {
  const key = diffKey(entryId, filePath)
  openDiffFiles.value = {
    ...openDiffFiles.value,
    [key]: !openDiffFiles.value[key],
  }
}

function areAllEntryDiffsOpen(entry) {
  const files = entryDiffFiles(entry)
  return files.length > 0 && files.every(filePath => isDiffOpen(entry.id, filePath))
}

function toggleAllEntryDiffs(entry) {
  const files = entryDiffFiles(entry)
  if (!files.length) return
  const shouldOpen = !areAllEntryDiffsOpen(entry)
  const next = { ...openDiffFiles.value }
  for (const filePath of files) {
    next[diffKey(entry.id, filePath)] = shouldOpen
  }
  openDiffFiles.value = next
}

const parsedDiffCache = new Map()
function parsedFileDiff(entry, filePath) {
  const raw = getFileDiff(entry, filePath)?.patch
  if (!raw) return null
  const key = diffKey(entry.id, filePath)
  if (!parsedDiffCache.has(key)) {
    parsedDiffCache.set(key, parseUnifiedDiff(raw))
  }
  return parsedDiffCache.get(key)
}
const setup = computed(() => buildWorkspaceSetup({
  entryPath: anatomy.value.entryPath,
  files: props.example.workspaceFiles || [],
  externalDependencies: props.example.externalDependencies || [],
}))
const architectureLayers = computed(() => buildArchitectureLayers(props.example.workspaceFiles || []))
const allLayerNodes = computed(() => architectureLayers.value.flatMap(layer => layer.nodes))
const focusedNodePath = computed(() => hoveredPath.value || props.activeFilePath || anatomy.value.entryPath)
const focusedNode = computed(() => allLayerNodes.value.find(node => node.path === focusedNodePath.value))

const entryFile = computed(() =>
  (props.example.workspaceFiles || []).find(file => file.path === anatomy.value.entryPath)
  ?? props.example.workspaceFiles?.[0]
  ?? null,
)

const entryApi = computed(() => {
  if (!entryFile.value?.sourceCode) {
    return { props: [], models: [], emits: [], slots: [] }
  }
  return extractFileApi(entryFile.value.sourceCode, entryFile.value.language || 'vue')
})

const hasUsageWithProps = computed(() => Boolean(apiDocs.value.usageWithProps))
const activeUsageSnippet = computed(() =>
  usageMode.value === 'props' && hasUsageWithProps.value
    ? apiDocs.value.usageWithProps
    : setup.value.usageSnippet,
)

const modeMeta = computed(() => {
  const mode = apiDocs.value.mode
  if (mode === 'props') return { label: 'รับ Props & ข้อมูล', tone: 'props' }
  if (mode === 'hybrid') return { label: 'Props + Mock Data', tone: 'hybrid' }
  return { label: 'Mock Data ภายใน', tone: 'mock' }
})

const modeNote = computed(() => {
  if (apiDocs.value.modeNote) return apiDocs.value.modeNote
  if (apiRows.value.length) return `API ของ ${fileBasename(anatomy.value.entryPath)} — คลิกแถวเพื่อดูในโค้ด`
  return 'ไม่ต้องส่ง Props — วางแท็กใช้งานได้ทันทีด้วยข้อมูลตัวอย่างภายใน'
})

function formatDefault(raw) {
  if (!raw) return ''
  const compact = raw.replace(/\s+/g, ' ').trim()
  return compact.length > 36 ? `${compact.slice(0, 33)}…` : compact
}

const apiRows = computed(() => {
  const models = (entryApi.value.models || []).map(model => {
    const doc = apiDocs.value.models?.[model.name] || {}
    return {
      key: `model-${model.name}`,
      displayName: model.name === 'modelValue' ? 'v-model' : `v-model:${model.name}`,
      isModel: true,
      type: doc.type || model.type,
      required: model.required,
      defaultValue: doc.defaultLabel || formatDefault(model.defaultValue),
      description: doc.description || model.description || '',
      lineNumber: model.lineNumber,
    }
  })

  const propItems = (entryApi.value.props || []).map(prop => {
    const doc = apiDocs.value.props?.[prop.name] || {}
    return {
      key: `prop-${prop.name}`,
      displayName: prop.name,
      isModel: false,
      type: doc.type || prop.type,
      required: prop.required,
      defaultValue: doc.defaultLabel || formatDefault(prop.defaultValue),
      description: doc.description || prop.description || '',
      lineNumber: prop.lineNumber,
    }
  })

  return [...models, ...propItems]
})

const emitRows = computed(() =>
  (entryApi.value.emits || []).map(em => {
    const doc = apiDocs.value.emits?.[em.name] || {}
    return {
      name: em.name,
      payload: doc.payload || '',
      description: doc.description || em.description || '',
      lineNumber: em.lineNumber,
    }
  }),
)

const dataShapes = computed(() => apiDocs.value.dataShapes || [])
const apiNotes = computed(() => apiDocs.value.notes || [])

const subComponentApis = computed(() => {
  const entry = anatomy.value.entryPath
  const files = (props.example.workspaceFiles || []).filter(
    file => file.language === 'vue' && file.path !== entry,
  )
  return files
    .map(file => {
      const api = extractFileApi(file.sourceCode, 'vue')
      return {
        path: file.path,
        name: file.name,
        props: api.props,
        models: api.models,
        emits: api.emits,
        slots: api.slots,
      }
    })
    .filter(item => item.props.length || item.models.length || item.emits.length || item.slots.length)
    .sort((a, b) => a.name.localeCompare(b.name))
})

function inferSnippetLanguage(title = '', source = '') {
  const lower = title.toLowerCase()
  if (lower.includes('.vue')) return 'vue'
  if (lower.includes('.css')) return 'css'
  if (lower.includes('.json')) return 'json'
  if (lower.includes('.md')) return 'md'
  if (lower.includes('.js') || lower.includes('.ts')) return 'js'
  if (/^\s*<(script|template|style)\b/m.test(source)) return 'vue'
  return 'js'
}

function tokenizeMarkdownLines(source) {
  return source.split(/\r?\n/).map((text, index) => {
    let tokens
    if (/^\s*#{1,6}\s/.test(text)) {
      tokens = [{ type: 'keyword', text }]
    } else if (/^\s*[-*]\s/.test(text)) {
      const m = text.match(/^(\s*[-*]\s)(.*)$/)
      tokens = [{ type: 'directive', text: m[1] }, { type: 'plain', text: m[2] }]
    } else {
      tokens = [{ type: 'plain', text }]
    }
    return { lineNumber: index + 1, tokens }
  })
}

function tokenizeShellLines(source) {
  return source.split(/\r?\n/).map((text, index) => {
    const parts = text.split(/(\s+)/)
    let cmdSeen = false
    const tokens = parts.filter(Boolean).map(part => {
      if (/^\s+$/.test(part)) return { type: 'plain', text: part }
      if (!cmdSeen) {
        cmdSeen = true
        return { type: 'keyword', text: part }
      }
      if (part.startsWith('-')) return { type: 'directive', text: part }
      if (part === 'install' || part === 'i' || part === 'run' || part === 'add') return { type: 'tag', text: part }
      return { type: 'string', text: part }
    })
    return { lineNumber: index + 1, tokens }
  })
}

function highlightSnippet(source, language = 'js', title = '') {
  if (!source) return []
  const lang = language === 'auto' ? inferSnippetLanguage(title, source) : language
  if (lang === 'md') return tokenizeMarkdownLines(source)
  if (lang === 'sh') return tokenizeShellLines(source)
  return tokenizeFileLines(source, lang)
}

function fileBasename(path) {
  const parts = (path || '').split('/')
  return parts[parts.length - 1] || path
}

function fileNoteFor(file) {
  return props.example.fileNotes?.[file.path] || ROLE_META[file.role]?.description || ''
}

function inspect(path, query = '', goal = '', hint = '', lineNumber = null) {
  emit('inspect-file', { path, query, goal, hint, lineNumber })
}

async function copyText(key, text) {
  try {
    await navigator.clipboard?.writeText(text)
    clearTimeout(copyTimer)
    copiedKey.value = key
    copyTimer = setTimeout(() => { copiedKey.value = '' }, 2000)
  } catch {
    // Clipboard unavailable; user can select manually inside <pre>
  }
}

function nodeStateClass(node) {
  const hover = hoveredPath.value
  const active = props.activeFilePath === node.path
  if (!hover) {
    return { 'is-active': active }
  }
  const hoveredNode = allLayerNodes.value.find(item => item.path === hover)
  const isUses = hoveredNode?.uses.includes(node.path) ?? false
  const isUsedBy = hoveredNode?.usedBy.includes(node.path) ?? false
  return {
    'is-active': active,
    'is-hovered': hover === node.path,
    'is-uses': isUses,
    'is-used-by': isUsedBy,
    'is-dimmed': hover !== node.path && !isUses && !isUsedBy,
  }
}
</script>

<template>
  <section class="setup-guide" aria-label="Setup and customization guide">
    <!-- คู่มือย้ายไปเว็บจริง (แสดงเมื่อหน้านั้นพร้อมย้ายแล้ว) -->
    <div v-if="handoff" class="setup-card handoff-card">
      <div class="setup-card-head">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div class="d-flex flex-wrap align-items-center gap-2">
            <h2 class="setup-title">คู่มือย้ายไปเว็บจริง (Copy-Paste Handoff)</h2>
            <span class="handoff-ready-badge">
              <i class="bi bi-check-circle-fill" aria-hidden="true"></i>
              <span>พร้อมย้าย · อัปเดต {{ handoff.updatedAt }}</span>
            </span>
          </div>
          <span class="handoff-file-pill">{{ handoff.files.length }} ไฟล์ที่ต้องก็อป</span>
        </div>
        <p class="setup-lead">{{ handoff.summary }}</p>
      </div>

      <Accordion :value="['files']" multiple class="setup-nested-accordion">
        <!-- 1. รายการไฟล์ที่ต้องก็อป -->
        <AccordionPanel value="files">
          <AccordionHeader>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <i class="bi bi-files text-primary" aria-hidden="true"></i>
              <span class="fw-semibold">1. ไฟล์ที่ต้องก็อปทั้งหมด ({{ handoff.files.length }} ไฟล์)</span>
              <span class="shape-summary">คลิก "เปิดโค้ด" เพื่อกระโดดไปก็อปทีละไฟล์</span>
            </div>
          </AccordionHeader>
          <AccordionContent>
            <div class="table-responsive">
              <table class="setup-api-table handoff-files-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>ปลายทางในโปรเจกต์เว็บ</th>
                    <th class="text-end">โค้ดต้นฉบับ</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(item, idx) in handoff.files"
                    :key="item.sourcePath"
                    @click="inspect(item.sourcePath)"
                  >
                    <td class="text-muted text-nowrap">{{ idx + 1 }}</td>
                    <td><code>{{ item.destPath }}</code></td>
                    <td class="text-end text-nowrap">
                      <button
                        type="button"
                        class="setup-file-btn"
                        @click.stop="inspect(item.sourcePath)"
                      >
                        <span>เปิดโค้ด</span>
                        <i class="bi bi-arrow-right-short" aria-hidden="true"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </AccordionContent>
        </AccordionPanel>

        <!-- 2. ตั้งค่าครั้งแรกฝั่งเว็บ -->
        <AccordionPanel value="first-time">
          <AccordionHeader>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <i class="bi bi-gear text-primary" aria-hidden="true"></i>
              <span class="fw-semibold">2. ตั้งค่าครั้งแรกฝั่งเว็บ (ทำครั้งเดียว)</span>
              <span class="shape-summary">แพ็กเกจ, primevue.js, main.js, ซิงก์ภาษา/ธีมใน App.vue และกติกาการก็อป</span>
            </div>
          </AccordionHeader>
          <AccordionContent>
            <div class="d-grid gap-3">
              <div>
                <div class="api-subsection-title">แพ็กเกจที่ต้องติดตั้ง</div>
                <div class="table-responsive">
                  <table class="setup-api-table handoff-static-table">
                    <thead>
                      <tr>
                        <th>แพ็กเกจ</th>
                        <th>เวอร์ชัน</th>
                        <th>หมายเหตุ</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="pkg in handoff.firstTimeSetup.packages" :key="pkg.name">
                        <td><code>{{ pkg.name }}</code></td>
                        <td class="text-nowrap"><code>{{ pkg.version }}</code></td>
                        <td>{{ pkg.note || '—' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div v-for="snip in handoff.firstTimeSetup.snippets" :key="snip.id">
                <div class="d-flex flex-wrap align-items-baseline gap-2 mb-1">
                  <code class="shape-name">{{ snip.title }}</code>
                  <span class="shape-summary">{{ snip.summary }}</span>
                </div>
                <div class="setup-snippet">
                  <pre class="setup-code"><code><span v-for="line in highlightSnippet(snip.code, 'auto', snip.title)" :key="line.lineNumber" class="setup-code-line"><span v-for="(tok, tIdx) in line.tokens" :key="tIdx" :class="`tok-${tok.type}`">{{ tok.text }}</span>{{ '\n' }}</span></code></pre>
                  <button
                    type="button"
                    class="setup-copy-btn"
                    :class="{ 'is-copied': copiedKey === `handoff-${snip.id}` }"
                    @click="copyText(`handoff-${snip.id}`, snip.code)"
                  >
                    <i class="bi" :class="copiedKey === `handoff-${snip.id}` ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                    <span>{{ copiedKey === `handoff-${snip.id}` ? 'Copied' : 'Copy' }}</span>
                  </button>
                </div>
              </div>

              <div>
                <div class="api-subsection-title">กติกาการก็อป</div>
                <ul class="api-notes-list mb-0">
                  <li v-for="(rule, rIdx) in handoff.firstTimeSetup.copyRules" :key="rIdx">{{ rule }}</li>
                </ul>
              </div>
            </div>
          </AccordionContent>
        </AccordionPanel>

        <!-- 3. การเชื่อม actions (บันทึกผ่าน API) -->
        <AccordionPanel v-if="handoff.actions?.length" value="actions">
          <AccordionHeader>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <i class="bi bi-cloud-upload text-primary" aria-hidden="true"></i>
              <span class="fw-semibold">3. การเชื่อมต่อ actions (บันทึกผ่าน API แบบ async)</span>
              <span class="shape-summary">{{ handoff.actions.length }} ฟังก์ชัน พร้อม loading และ error handling</span>
            </div>
          </AccordionHeader>
          <AccordionContent>
            <div class="table-responsive">
              <table class="setup-api-table handoff-static-table">
                <thead>
                  <tr>
                    <th>ฟังก์ชันใน prop actions</th>
                    <th>ได้รับ (Payload)</th>
                    <th>ควรคืนค่า</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="act in handoff.actions" :key="act.name">
                    <td class="text-nowrap"><code>{{ act.name }}</code></td>
                    <td><code class="api-type-code">{{ act.receives }}</code></td>
                    <td>{{ act.returns }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ul v-if="handoff.actionNotes?.length" class="api-notes-list mt-3 mb-0">
              <li v-for="(note, nIdx) in handoff.actionNotes" :key="nIdx">{{ note }}</li>
            </ul>
          </AccordionContent>
        </AccordionPanel>

        <!-- 4. ตัวอย่างโค้ดฝั่งเว็บ -->
        <AccordionPanel v-if="handoff.webExamples?.length" value="examples">
          <AccordionHeader>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <i class="bi bi-code-square text-primary" aria-hidden="true"></i>
              <span class="fw-semibold">4. ตัวอย่างโค้ดฝั่งเว็บ (Mapper / Service / View / Router)</span>
              <span class="shape-summary">ก็อปไปแก้ชื่อ endpoint และฟิลด์ให้ตรงกับ API จริง</span>
            </div>
          </AccordionHeader>
          <AccordionContent>
            <div class="d-grid gap-3">
              <div v-for="ex in handoff.webExamples" :key="ex.id">
                <div class="d-flex flex-wrap align-items-baseline gap-2 mb-1">
                  <code class="shape-name">{{ ex.title }}</code>
                  <span class="shape-summary">{{ ex.summary }}</span>
                </div>
                <div class="setup-snippet">
                  <pre class="setup-code"><code><span v-for="line in highlightSnippet(ex.code, 'auto', ex.title)" :key="line.lineNumber" class="setup-code-line"><span v-for="(tok, tIdx) in line.tokens" :key="tIdx" :class="`tok-${tok.type}`">{{ tok.text }}</span>{{ '\n' }}</span></code></pre>
                  <button
                    type="button"
                    class="setup-copy-btn"
                    :class="{ 'is-copied': copiedKey === `ex-${ex.id}` }"
                    @click="copyText(`ex-${ex.id}`, ex.code)"
                  >
                    <i class="bi" :class="copiedKey === `ex-${ex.id}` ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                    <span>{{ copiedKey === `ex-${ex.id}` ? 'Copied' : 'Copy' }}</span>
                  </button>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionPanel>

        <!-- 5. เช็กลิสต์หลังก็อป & Changelog -->
        <AccordionPanel value="checklist">
          <AccordionHeader>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <i class="bi bi-list-check text-primary" aria-hidden="true"></i>
              <span class="fw-semibold">5. เช็กลิสต์หลังก็อป · Changelog · สถานะทุกหน้า</span>
              <span class="shape-summary">อัปเดตล่าสุด {{ handoff.changelog?.[0]?.date }}</span>
            </div>
          </AccordionHeader>
          <AccordionContent>
            <div class="d-grid gap-3">
              <div v-if="handoff.checklist?.length">
                <div class="api-subsection-title">เช็กลิสต์หลังก็อปไปวางในเว็บ</div>
                <div class="d-grid gap-2">
                  <label
                    v-for="(item, idx) in handoff.checklist"
                    :key="idx"
                    class="handoff-check-row d-flex align-items-start gap-2 mb-0"
                  >
                    <input
                      v-model="checkedChecklist[idx]"
                      type="checkbox"
                      class="form-check-input mt-1 flex-shrink-0"
                    />
                    <span :class="{ 'text-decoration-line-through text-muted': checkedChecklist[idx] }">{{ item }}</span>
                  </label>
                </div>
              </div>

              <div v-if="handoff.changelog?.length">
                <div class="api-subsection-title">Changelog (ไฟล์ที่เปลี่ยนล่าสุด · คลิกชื่อไฟล์เพื่อดู Git Diff)</div>
                <div class="d-grid gap-2">
                  <div v-for="entry in handoff.changelog" :key="entry.id || `${entry.date}-${entry.title}`" class="handoff-log-box">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                      <div class="d-flex flex-wrap align-items-center gap-2 min-w-0">
                        <code class="shape-name">{{ entry.date }}</code>
                        <code v-if="entry.baseCommit && entry.headCommit" class="diff-commit-pill">
                          <i class="bi bi-git" aria-hidden="true"></i>
                          {{ entry.baseCommit }}..{{ entry.headCommit }}
                        </code>
                        <span class="fw-semibold" style="font-size: 0.78rem">{{ entry.title }}</span>
                      </div>
                      <div v-if="entryDiffFiles(entry).length" class="d-flex align-items-center gap-2 flex-shrink-0">
                        <span class="diff-stat-pair">
                          <span class="diff-stat-add">+{{ entryDiffTotals(entry).additions }}</span>
                          <span class="diff-stat-del">-{{ entryDiffTotals(entry).deletions }}</span>
                        </span>
                        <button
                          type="button"
                          class="diff-toggle-all-btn"
                          @click="toggleAllEntryDiffs(entry)"
                        >
                          <i class="bi" :class="areAllEntryDiffsOpen(entry) ? 'bi-chevron-up' : 'bi-file-diff'" aria-hidden="true"></i>
                          {{ areAllEntryDiffsOpen(entry) ? 'ซ่อน Diff ทั้งหมด' : `ดู Diff (${entryDiffFiles(entry).length} ไฟล์)` }}
                        </button>
                      </div>
                    </div>

                    <ul class="api-notes-list mb-2">
                      <li v-for="(hl, hIdx) in entry.highlights" :key="hIdx">{{ hl }}</li>
                    </ul>

                    <div class="d-flex flex-wrap gap-1 mb-2">
                      <template v-for="filePath in entry.files" :key="filePath">
                        <button
                          v-if="getFileDiff(entry, filePath)?.patch"
                          type="button"
                          class="handoff-log-file handoff-log-file-btn"
                          :class="{ 'is-open': isDiffOpen(entry.id, filePath) }"
                          :aria-expanded="isDiffOpen(entry.id, filePath)"
                          @click="toggleFileDiff(entry.id, filePath)"
                        >
                          <i class="bi" :class="isDiffOpen(entry.id, filePath) ? 'bi-chevron-down' : 'bi-chevron-right'" aria-hidden="true"></i>
                          <span>{{ filePath }}</span>
                          <span class="diff-stat-add">+{{ getFileDiff(entry, filePath).additions }}</span>
                          <span class="diff-stat-del">-{{ getFileDiff(entry, filePath).deletions }}</span>
                        </button>
                        <code v-else class="handoff-log-file">{{ filePath }}</code>
                      </template>
                    </div>

                    <!-- GitHub-style per-file unified diff viewer -->
                    <div v-if="entryDiffFiles(entry).some(fp => isDiffOpen(entry.id, fp))" class="d-grid gap-2 mb-2">
                      <div
                        v-for="filePath in entryDiffFiles(entry).filter(fp => isDiffOpen(entry.id, fp))"
                        :key="filePath"
                        class="git-diff-card"
                      >
                        <div class="git-diff-head">
                          <div class="d-flex flex-wrap align-items-center gap-2 min-w-0">
                            <span class="git-diff-status" :data-status="getFileDiff(entry, filePath).status">
                              {{ getFileDiff(entry, filePath).status === 'added' ? 'NEW' : getFileDiff(entry, filePath).status === 'deleted' ? 'DEL' : 'MOD' }}
                            </span>
                            <code class="git-diff-path text-truncate">{{ filePath }}</code>
                            <span class="diff-stat-pair">
                              <span class="diff-stat-add">+{{ getFileDiff(entry, filePath).additions }}</span>
                              <span class="diff-stat-del">-{{ getFileDiff(entry, filePath).deletions }}</span>
                            </span>
                          </div>
                          <div class="d-flex align-items-center gap-1 flex-shrink-0">
                            <button
                              v-if="workspacePathSet.has(filePath)"
                              type="button"
                              class="git-diff-action-btn"
                              @click="inspect(filePath)"
                            >
                              <i class="bi bi-code-square" aria-hidden="true"></i>
                              เปิดโค้ด
                            </button>
                            <button
                              type="button"
                              class="git-diff-action-btn"
                              @click="copyText(diffKey(entry.id, filePath), getFileDiff(entry, filePath).patch)"
                            >
                              <i class="bi" :class="copiedKey === diffKey(entry.id, filePath) ? 'bi-check2 text-success' : 'bi-clipboard'" aria-hidden="true"></i>
                              {{ copiedKey === diffKey(entry.id, filePath) ? 'คัดลอกแล้ว' : 'Copy Diff' }}
                            </button>
                            <button
                              type="button"
                              class="git-diff-action-btn"
                              aria-label="ปิด Diff"
                              @click="toggleFileDiff(entry.id, filePath)"
                            >
                              <i class="bi bi-x-lg" aria-hidden="true"></i>
                            </button>
                          </div>
                        </div>

                        <div class="git-diff-scroll">
                          <table class="git-diff-table">
                            <tbody>
                              <template v-for="(hunk, hIndex) in parsedFileDiff(entry, filePath)?.hunks || []" :key="hIndex">
                                <tr class="git-diff-hunk-row">
                                  <td class="git-diff-num">…</td>
                                  <td class="git-diff-num">…</td>
                                  <td class="git-diff-sign"></td>
                                  <td class="git-diff-code">{{ hunk.header }}</td>
                                </tr>
                                <tr
                                  v-for="(line, lIndex) in hunk.lines"
                                  :key="`${hIndex}-${lIndex}`"
                                  :class="`git-diff-line is-${line.type}`"
                                >
                                  <td class="git-diff-num">{{ line.oldLine ?? '' }}</td>
                                  <td class="git-diff-num">{{ line.newLine ?? '' }}</td>
                                  <td class="git-diff-sign">
                                    {{ line.type === 'add' ? '+' : line.type === 'del' ? '-' : '' }}
                                  </td>
                                  <td class="git-diff-code">{{ line.text }}</td>
                                </tr>
                              </template>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    <div class="setup-note mt-0 mb-0"><strong>ต้องแก้ฝั่งเว็บ:</strong> {{ entry.webChanges }}</div>
                  </div>
                </div>
              </div>

              <div v-if="handoff.pageStatus?.length">
                <div class="api-subsection-title">ลำดับความพร้อมของแต่ละหน้า</div>
                <div class="table-responsive">
                  <table class="setup-api-table handoff-static-table">
                    <thead>
                      <tr>
                        <th>ลำดับ</th>
                        <th>หน้า</th>
                        <th>โฟลเดอร์</th>
                        <th>สถานะ</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in handoff.pageStatus" :key="row.name">
                        <td class="text-nowrap">{{ row.order }}</td>
                        <td class="fw-semibold text-nowrap">{{ row.name }}</td>
                        <td><code>{{ row.folder }}</code></td>
                        <td>
                          <span :class="row.ready ? 'text-success fw-semibold' : 'text-muted'">
                            {{ row.ready ? '✅ ' : '⏳ ' }}{{ row.note }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionPanel>
      </Accordion>
    </div>

    <div class="setup-card">
      <div class="setup-card-head">
        <h2 class="setup-title">Quick Start</h2>
        <p class="setup-lead">3 ขั้นตอนสำหรับนำไฟล์จาก ZIP ไปวางและรันในโปรเจกต์ Vue 3 ของคุณ</p>
      </div>

      <ol class="setup-steps">
        <li class="setup-step">
          <span class="setup-step-num" aria-hidden="true">1</span>
          <div class="setup-step-body">
            <div class="setup-step-title">ติดตั้งแพ็กเกจที่ต้องใช้</div>
            <div class="setup-snippet">
              <pre class="setup-code"><code><span v-for="line in highlightSnippet(setup.installCommand, 'sh')" :key="line.lineNumber" class="setup-code-line"><span v-for="(tok, tIdx) in line.tokens" :key="tIdx" :class="`tok-${tok.type}`">{{ tok.text }}</span>{{ '\n' }}</span></code></pre>
              <button
                type="button"
                class="setup-copy-btn"
                :class="{ 'is-copied': copiedKey === 'install' }"
                @click="copyText('install', setup.installCommand)"
              >
                <i class="bi" :class="copiedKey === 'install' ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                <span>{{ copiedKey === 'install' ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>
            <p v-if="setup.primevueComponents.length" class="setup-note mb-0">
              PrimeVue: {{ setup.primevueComponents.join(', ') }}
            </p>
          </div>
        </li>

        <li class="setup-step">
          <span class="setup-step-num" aria-hidden="true">2</span>
          <div class="setup-step-body">
            <div class="setup-step-title">แตกไฟล์ ZIP และนำเข้า CSS</div>
            <p class="setup-note mt-0 mb-2">
              <template v-if="setup.sharedFiles.length">
                แตกไฟล์ลงใน <code>src/components/</code> โดยคงโฟลเดอร์ <code>shared/</code> ไว้ข้างกัน และตรวจว่า <code>main.js</code> โหลด CSS เหล่านี้แล้ว
              </template>
              <template v-else>
                แตกไฟล์ลงใน <code>src/components/</code> และตรวจว่า <code>main.js</code> โหลด CSS เหล่านี้แล้ว
              </template>
            </p>
            <div class="setup-snippet">
              <pre class="setup-code"><code><span v-for="line in highlightSnippet(setup.cssImportsSnippet, 'js')" :key="line.lineNumber" class="setup-code-line"><span v-for="(tok, tIdx) in line.tokens" :key="tIdx" :class="`tok-${tok.type}`">{{ tok.text }}</span>{{ '\n' }}</span></code></pre>
              <button
                type="button"
                class="setup-copy-btn"
                :class="{ 'is-copied': copiedKey === 'css' }"
                @click="copyText('css', setup.cssImportsSnippet)"
              >
                <i class="bi" :class="copiedKey === 'css' ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                <span>{{ copiedKey === 'css' ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>
            <p v-if="setup.requiresPrimeVueTheme || setup.tokensFile" class="setup-note mb-0">
              <span v-if="setup.requiresPrimeVueTheme">ลงทะเบียน PrimeVue v4 plugin และธีม (เช่น Aura) ใน <code>main.js</code></span>
              <template v-if="setup.tokensFile">
                <span v-if="setup.requiresPrimeVueTheme"> · </span>
                ปรับสีธีมได้ที่
                <button type="button" class="setup-inline-link" @click="inspect(setup.tokensFile.path)">
                  {{ setup.tokensFile.path }}
                </button>
              </template>
            </p>
          </div>
        </li>

        <li class="setup-step">
          <span class="setup-step-num" aria-hidden="true">3</span>
          <div class="setup-step-body">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
              <div class="setup-step-title mb-0">เรียกใช้งานในหน้าเว็บ</div>
              <div v-if="hasUsageWithProps" class="usage-mode-switch" role="group" aria-label="Usage snippet mode">
                <button
                  type="button"
                  class="usage-mode-btn"
                  :aria-pressed="usageMode === 'basic'"
                  @click="usageMode = 'basic'"
                >
                  Basic
                </button>
                <button
                  type="button"
                  class="usage-mode-btn"
                  :aria-pressed="usageMode === 'props'"
                  @click="usageMode = 'props'"
                >
                  With Props
                </button>
              </div>
            </div>
            <div class="setup-snippet">
              <pre class="setup-code"><code><span v-for="line in highlightSnippet(activeUsageSnippet, 'vue')" :key="line.lineNumber" class="setup-code-line"><span v-for="(tok, tIdx) in line.tokens" :key="tIdx" :class="`tok-${tok.type}`">{{ tok.text }}</span>{{ '\n' }}</span></code></pre>
              <button
                type="button"
                class="setup-copy-btn"
                :class="{ 'is-copied': copiedKey === 'usage' }"
                @click="copyText('usage', activeUsageSnippet)"
              >
                <i class="bi" :class="copiedKey === 'usage' ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                <span>{{ copiedKey === 'usage' ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>
          </div>
        </li>
      </ol>
    </div>

    <div class="setup-card">
      <div class="setup-card-head">
        <div class="d-flex flex-wrap align-items-center gap-2">
          <h2 class="setup-title">Data &amp; API</h2>
          <span class="api-mode-badge" :data-tone="modeMeta.tone">{{ modeMeta.label }}</span>
        </div>
        <p class="setup-lead">{{ modeNote }}</p>
      </div>

      <div v-if="apiRows.length" class="table-responsive">
        <table class="setup-api-table">
          <thead>
            <tr>
              <th>Prop / Model</th>
              <th>Type</th>
              <th>Default</th>
              <th>รายละเอียด</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in apiRows"
              :key="row.key"
              :title="`เปิด ${fileBasename(anatomy.entryPath)} บรรทัด ${row.lineNumber}`"
              @click="inspect(anatomy.entryPath, '', '', '', row.lineNumber)"
            >
              <td class="text-nowrap">
                <code>{{ row.displayName }}</code>
                <span v-if="row.isModel" class="api-model-tag ms-1">two-way</span>
                <span v-if="row.required" class="setup-req-mark"> *</span>
              </td>
              <td><code class="api-type-code">{{ row.type }}</code></td>
              <td class="text-nowrap">
                <code v-if="row.defaultValue">{{ row.defaultValue }}</code>
                <span v-else class="text-muted">—</span>
              </td>
              <td>{{ row.description || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="setup-note mt-0 mb-0">
        ไม่มี Props บังคับ — วาง <code>&lt;{{ setup.entryName }} /&gt;</code> เพื่อใช้งานได้ทันที
      </p>

      <div v-if="emitRows.length" class="api-subsection">
        <div class="api-subsection-title">Events</div>
        <div class="d-grid gap-2">
          <button
            v-for="em in emitRows"
            :key="em.name"
            type="button"
            class="api-emit-row"
            @click="inspect(anatomy.entryPath, '', '', '', em.lineNumber)"
          >
            <div class="d-flex flex-wrap align-items-baseline gap-2">
              <code class="api-emit-name">@{{ em.name }}</code>
              <code v-if="em.payload" class="api-emit-payload">{{ em.payload }}</code>
            </div>
            <span v-if="em.description" class="api-emit-desc">{{ em.description }}</span>
          </button>
        </div>
      </div>

      <div v-if="entryApi.slots?.length" class="api-subsection">
        <div class="api-subsection-title">Slots</div>
        <div class="d-flex flex-wrap gap-1">
          <button
            v-for="slot in entryApi.slots"
            :key="slot.name"
            type="button"
            class="setup-emit-chip"
            @click="inspect(anatomy.entryPath, '', '', '', slot.lineNumber)"
          >
            #{{ slot.name }}
          </button>
        </div>
      </div>

      <div v-if="apiNotes.length" class="api-subsection">
        <div class="api-subsection-title">สิ่งที่ต้องรู้</div>
        <ul class="api-notes-list mb-0">
          <li v-for="(note, idx) in apiNotes" :key="idx">{{ note }}</li>
        </ul>
      </div>

      <div v-if="dataShapes.length" class="api-subsection">
        <div class="api-subsection-title">ตัวอย่างโครงสร้างข้อมูล (Data Shapes)</div>
        <Accordion value="" class="setup-nested-accordion">
          <AccordionPanel v-for="shape in dataShapes" :key="shape.name" :value="shape.name">
            <AccordionHeader>
              <div class="d-flex flex-wrap align-items-baseline gap-2">
                <code class="shape-name">{{ shape.name }}</code>
                <span class="shape-summary">{{ shape.summary }}</span>
              </div>
            </AccordionHeader>
            <AccordionContent>
              <div class="setup-snippet">
                <pre class="setup-code"><code><span v-for="line in highlightSnippet(shape.example, 'js')" :key="line.lineNumber" class="setup-code-line"><span v-for="(tok, tIdx) in line.tokens" :key="tIdx" :class="`tok-${tok.type}`">{{ tok.text }}</span>{{ '\n' }}</span></code></pre>
                <button
                  type="button"
                  class="setup-copy-btn"
                  :class="{ 'is-copied': copiedKey === `shape-${shape.name}` }"
                  @click="copyText(`shape-${shape.name}`, shape.example)"
                >
                  <i class="bi" :class="copiedKey === `shape-${shape.name}` ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                  <span>{{ copiedKey === `shape-${shape.name}` ? 'Copied' : 'Copy' }}</span>
                </button>
              </div>
              <div v-if="shape.file" class="mt-2">
                <button type="button" class="setup-inline-link font-sans" @click="inspect(shape.file)">
                  เปิดไฟล์ต้นฉบับ <code>{{ fileBasename(shape.file) }}</code> →
                </button>
              </div>
            </AccordionContent>
          </AccordionPanel>
        </Accordion>
      </div>
    </div>

    <div v-if="setup.seedFiles.length || example.editGuide?.length" class="setup-card">
      <div class="setup-card-head">
        <h2 class="setup-title">จุดที่แก้ไขบ่อย</h2>
        <p class="setup-lead">คลิกชื่อไฟล์เพื่อกระโดดไปยังตำแหน่งโค้ดที่เกี่ยวข้องทันที</p>
      </div>

      <div v-if="setup.seedFiles.length" class="setup-seed-banner d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div class="d-flex align-items-center gap-2 min-w-0">
          <i class="bi bi-database setup-seed-icon" aria-hidden="true"></i>
          <span class="setup-seed-text">ข้อมูลตัวอย่างสำหรับเปลี่ยนเป็น API จริง</span>
        </div>
        <div class="d-flex flex-wrap gap-1">
          <button
            v-for="seed in setup.seedFiles"
            :key="seed.path"
            type="button"
            class="setup-file-btn"
            :title="`เปิด ${seed.path}`"
            @click="inspect(seed.path)"
          >
            <span>{{ seed.name }}</span>
            <i class="bi bi-arrow-right-short" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <div v-if="example.editGuide?.length" class="setup-guide-list">
        <div
          v-for="(item, index) in example.editGuide"
          :key="index"
          class="setup-guide-row d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2"
        >
          <div class="min-w-0">
            <div class="setup-guide-goal">{{ item.goal }}</div>
            <div class="setup-guide-hint">{{ item.hint }}</div>
          </div>
          <button
            type="button"
            class="setup-file-btn flex-shrink-0 align-self-start align-self-sm-center"
            :title="`เปิด ${item.file}`"
            @click="inspect(item.file, item.query, item.goal, item.hint)"
          >
            <span>{{ fileBasename(item.file) }}</span>
            <i class="bi bi-arrow-right-short" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>

    <Accordion v-if="subComponentApis.length" value="" class="setup-arch-accordion">
      <AccordionPanel value="sub-apis">
        <AccordionHeader>
          <div class="d-flex flex-wrap align-items-center gap-2">
            <i class="bi bi-sliders" aria-hidden="true"></i>
            <span>API ของ component ย่อย</span>
            <span class="setup-arch-count">{{ subComponentApis.length }} ไฟล์</span>
          </div>
        </AccordionHeader>
        <AccordionContent>
          <div class="d-grid gap-2 pt-1">
            <div v-for="sub in subComponentApis" :key="sub.path" class="sub-api-card">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                <button type="button" class="setup-inline-link" @click="inspect(sub.path)">
                  {{ sub.name }}
                </button>
                <span class="setup-arch-count">
                  {{ sub.props.length + sub.models.length }} props · {{ sub.emits.length }} events<template v-if="sub.slots.length"> · {{ sub.slots.length }} slots</template>
                </span>
              </div>
              <div class="d-flex flex-wrap gap-1">
                <button
                  v-for="model in sub.models"
                  :key="`sm-${model.name}`"
                  type="button"
                  class="sub-api-pill is-model"
                  @click="inspect(sub.path, '', '', '', model.lineNumber)"
                >
                  {{ model.name === 'modelValue' ? 'v-model' : `v-model:${model.name}` }}
                </button>
                <button
                  v-for="prop in sub.props"
                  :key="`sp-${prop.name}`"
                  type="button"
                  class="sub-api-pill"
                  :title="`${prop.type}${prop.required ? ' (required)' : ''}`"
                  @click="inspect(sub.path, '', '', '', prop.lineNumber)"
                >
                  :{{ prop.name }}<span v-if="prop.required" class="setup-req-mark">*</span>
                </button>
                <button
                  v-for="em in sub.emits"
                  :key="`se-${em.name}`"
                  type="button"
                  class="sub-api-pill is-emit"
                  @click="inspect(sub.path, '', '', '', em.lineNumber)"
                >
                  @{{ em.name }}
                </button>
                <button
                  v-for="slot in sub.slots"
                  :key="`ss-${slot.name}`"
                  type="button"
                  class="sub-api-pill is-slot"
                  @click="inspect(sub.path, '', '', '', slot.lineNumber)"
                >
                  #{{ slot.name }}
                </button>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>

    <Accordion v-if="architectureLayers.length" value="" class="setup-arch-accordion">
      <AccordionPanel value="files">
        <AccordionHeader>
          <div class="d-flex flex-wrap align-items-center gap-2">
            <i class="bi bi-diagram-3" aria-hidden="true"></i>
            <span>โครงสร้างไฟล์และความเชื่อมโยง</span>
            <span class="setup-arch-count">{{ anatomy.totalFiles }} ไฟล์ · {{ anatomy.totalLines.toLocaleString() }} บรรทัด</span>
          </div>
        </AccordionHeader>
        <AccordionContent>
          <div class="d-grid gap-2 pt-1">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <span class="setup-note mt-0">วางเมาส์เพื่อดูความเชื่อมโยง หรือคลิกเพื่อเปิดโค้ด</span>
              <div class="d-flex flex-wrap align-items-center gap-2 arch-diagram-legend">
                <span class="legend-chip legend-active">กำลังเปิด</span>
                <span class="legend-chip legend-uses">เรียกใช้</span>
                <span class="legend-chip legend-used-by">ถูกใช้โดย</span>
              </div>
            </div>

            <div class="arch-diagram-flow">
              <template v-for="(layer, layerIdx) in architectureLayers" :key="layer.id">
                <div class="arch-layer-card">
                  <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 mb-2">
                    <span class="arch-layer-title">{{ layer.title }}</span>
                    <span class="arch-layer-sub">{{ layer.subtitle }}</span>
                  </div>
                  <div class="arch-layer-nodes">
                    <button
                      v-for="node in layer.nodes"
                      :key="node.path"
                      type="button"
                      class="arch-node-btn"
                      :class="nodeStateClass(node)"
                      @mouseenter="hoveredPath = node.path"
                      @mouseleave="hoveredPath = ''"
                      @focus="hoveredPath = node.path"
                      @blur="hoveredPath = ''"
                      @click="inspect(node.path)"
                    >
                      <div class="d-flex align-items-center justify-content-between gap-2 w-100">
                        <span class="arch-node-name">{{ node.name }}</span>
                        <span class="arch-node-lines">{{ node.lineCount }}</span>
                      </div>
                    </button>
                  </div>
                </div>

                <div v-if="layerIdx < architectureLayers.length - 1" class="arch-layer-connector" aria-hidden="true">
                  <i class="bi bi-arrow-down"></i>
                </div>
              </template>
            </div>

            <div v-if="focusedNode" class="arch-diagram-summary">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <code class="arch-diagram-summary-path">{{ focusedNode.path }}</code>
                <button type="button" class="setup-file-btn" @click="inspect(focusedNode.path)">
                  <span>เปิดไฟล์</span>
                  <i class="bi bi-arrow-right-short" aria-hidden="true"></i>
                </button>
              </div>
              <p class="arch-map-note mb-0 mt-1">{{ fileNoteFor(focusedNode) }}</p>
              <div v-if="focusedNode.uses.length || focusedNode.usedBy.length" class="d-flex flex-wrap gap-2 mt-1">
                <span v-if="focusedNode.uses.length" class="arch-edge-label">
                  เรียกใช้: {{ focusedNode.uses.map(fileBasename).join(', ') }}
                </span>
                <span v-if="focusedNode.usedBy.length" class="arch-edge-label">
                  ถูกใช้โดย: {{ focusedNode.usedBy.map(fileBasename).join(', ') }}
                </span>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionPanel>
    </Accordion>
  </section>
</template>

<style scoped>
.setup-guide {
  display: grid;
  gap: 1rem;
  width: 100%;
  min-width: 0;
}

.setup-card {
  min-width: 0;
  padding: 1.2rem 1.35rem;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--white);
}

.setup-card-head {
  margin-bottom: 0.9rem;
}

.setup-title {
  margin: 0;
  color: var(--ink);
  font-size: 0.95rem;
  font-weight: 720;
  letter-spacing: -0.015em;
}

.setup-lead {
  max-width: 72ch;
  margin: 0.25rem 0 0;
  color: var(--muted);
  font-size: 0.78rem;
  line-height: 1.5;
}

.setup-steps {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.setup-step {
  display: grid;
  grid-template-columns: 1.65rem minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}

.setup-step-num {
  display: grid;
  place-items: center;
  width: 1.65rem;
  height: 1.65rem;
  border-radius: 999px;
  background: var(--accent-light);
  color: var(--accent-strong);
  font-size: 0.74rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}

.setup-step-body {
  min-width: 0;
}

.setup-step-title {
  margin-bottom: 0.4rem;
  color: var(--ink);
  font-size: 0.84rem;
  font-weight: 680;
}

.usage-mode-switch {
  display: inline-flex;
  align-items: center;
  gap: 0.12rem;
  padding: 0.14rem;
  border: 1px solid var(--line);
  border-radius: 0.42rem;
  background: #f4f5fa;
}

.usage-mode-btn {
  height: 1.5rem;
  padding: 0 0.5rem;
  border: 1px solid transparent;
  border-radius: 0.3rem;
  background: transparent;
  color: var(--muted);
  font-size: 0.69rem;
  font-weight: 600;
  cursor: pointer;
}

.usage-mode-btn[aria-pressed='true'] {
  border-color: #dfdded;
  background: var(--white);
  color: var(--accent-strong);
  box-shadow: 0 1px 2px #25204b10;
}

.setup-snippet {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.65rem 0.75rem;
  border: 1px solid #2c2d50;
  border-radius: 0.55rem;
  background: #1c1d34;
}

.setup-snippet pre {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  overflow-x: auto;
  color: #ece9ff;
  font-family: var(--font-code);
  font-size: 0.79rem;
  line-height: 1.65;
  font-variant-ligatures: none;
}

.setup-code-line {
  display: inline;
}

.setup-copy-btn {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.3rem;
  height: 1.7rem;
  padding: 0 0.55rem;
  border: 1px solid #3c3e68;
  border-radius: 0.38rem;
  background: #27294a;
  color: #d7d2f1;
  font-size: 0.69rem;
  font-weight: 600;
  cursor: pointer;
}

.setup-copy-btn:hover {
  border-color: #6f66d8;
  background: #333560;
  color: #ffffff;
}

.setup-copy-btn.is-copied {
  border-color: #2f855a;
  background: #1e4631;
  color: #9ae6b4;
}

.setup-note {
  max-width: 72ch;
  margin-top: 0.4rem;
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.5;
}

.setup-note code,
.setup-lead code {
  padding: 0.05rem 0.32rem;
  border-radius: 0.28rem;
  background: #f1f2f8;
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.71rem;
}

.setup-inline-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent-strong);
  font-family: var(--font-code);
  font-size: 0.72rem;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}

.setup-inline-link.font-sans {
  font-family: var(--font-ui);
}

.api-mode-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.14rem 0.52rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #f4f5fa;
  color: var(--muted);
  font-size: 0.67rem;
  font-weight: 680;
}

.api-mode-badge[data-tone='props'] {
  border-color: #c8ebd9;
  background: #eaf8f0;
  color: #166534;
}

.api-mode-badge[data-tone='hybrid'] {
  border-color: #dbd6fb;
  background: var(--accent-light);
  color: var(--accent-strong);
}

.api-model-tag {
  display: inline-flex;
  padding: 0.02rem 0.32rem;
  border-radius: 999px;
  background: #f1eaff;
  color: #632db3;
  font-size: 0.6rem;
  font-weight: 700;
}

.api-type-code {
  color: #4338ca !important;
  font-size: 0.7rem !important;
  word-break: break-word;
}

.api-subsection {
  margin-top: 1rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--line);
}

.api-subsection-title {
  margin-bottom: 0.5rem;
  color: var(--subtle);
  font-size: 0.69rem;
  font-weight: 720;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.api-emit-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
  width: 100%;
  padding: 0.5rem 0.7rem;
  border: 1px solid var(--line);
  border-radius: 0.48rem;
  background: #fbfcfe;
  text-align: left;
  cursor: pointer;
}

.api-emit-row:hover {
  border-color: #d0c9fb;
  background: #f9f8ff;
}

.api-emit-name {
  color: #9a5b13;
  font-family: var(--font-code);
  font-size: 0.74rem;
  font-weight: 700;
}

.api-emit-payload {
  color: var(--muted);
  font-family: var(--font-code);
  font-size: 0.69rem;
}

.api-emit-desc {
  color: var(--muted);
  font-size: 0.74rem;
}

.api-notes-list {
  display: grid;
  gap: 0.32rem;
  max-width: 72ch;
  padding-left: 1.15rem;
  color: var(--muted);
  font-size: 0.76rem;
  line-height: 1.5;
}

.setup-nested-accordion :deep(.p-accordionpanel) {
  border: 1px solid var(--line);
  border-radius: 0.55rem;
  background: #fbfcfe;
  overflow: hidden;
}

.setup-nested-accordion :deep(.p-accordionpanel + .p-accordionpanel) {
  margin-top: 0.45rem;
}

.setup-nested-accordion :deep(.p-accordionheader) {
  padding: 0.58rem 0.85rem;
  background: #fbfcfe;
  font-size: 0.76rem;
}

.setup-nested-accordion :deep(.p-accordioncontent-content) {
  padding: 0 0.85rem 0.8rem;
  background: #fbfcfe;
}

.shape-name {
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.74rem;
  font-weight: 700;
}

.shape-summary {
  color: var(--muted);
  font-size: 0.73rem;
  font-weight: 500;
}

.setup-seed-banner {
  padding: 0.6rem 0.8rem;
  border: 1px solid #e2defc;
  border-radius: 0.55rem;
  background: #f7f6ff;
}

.setup-seed-icon {
  color: var(--accent-strong);
  font-size: 0.85rem;
}

.setup-seed-text {
  color: var(--ink);
  font-size: 0.78rem;
  font-weight: 600;
}

.setup-guide-list {
  display: grid;
  border: 1px solid var(--line);
  border-radius: 0.55rem;
  overflow: hidden;
}

.setup-guide-row {
  padding: 0.7rem 0.85rem;
  background: var(--white);
}

.setup-guide-row + .setup-guide-row {
  border-top: 1px solid var(--line);
}

.setup-guide-row:hover {
  background: #faf9ff;
}

.setup-guide-goal {
  color: var(--ink);
  font-size: 0.81rem;
  font-weight: 650;
}

.setup-guide-hint {
  max-width: 72ch;
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.45;
}

.setup-file-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  padding: 0.24rem 0.45rem 0.24rem 0.58rem;
  border: 1px solid #dedafc;
  border-radius: 0.42rem;
  background: var(--accent-light);
  color: var(--accent-strong);
  font-family: var(--font-code);
  font-size: 0.71rem;
  font-weight: 600;
  cursor: pointer;
}

.setup-file-btn:hover {
  border-color: #c5bdf8;
  background: #e3dfff;
}

.setup-api-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;
}

.setup-api-table th {
  padding: 0.45rem 0.6rem;
  border-bottom: 1px solid var(--line);
  color: var(--subtle);
  font-size: 0.68rem;
  font-weight: 700;
  text-align: left;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.setup-api-table td {
  padding: 0.55rem 0.6rem;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  vertical-align: top;
}

.setup-api-table tbody tr:last-child td {
  border-bottom: 0;
}

.setup-api-table tbody tr {
  cursor: pointer;
}

.setup-api-table tbody tr:hover {
  background: #faf9ff;
}

.setup-api-table code {
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.72rem;
}

.setup-req-mark {
  color: #dc2626;
  font-weight: 700;
}

.setup-emit-chip {
  padding: 0.16rem 0.5rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #f6f7fb;
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.7rem;
  cursor: pointer;
}

.setup-emit-chip:hover {
  border-color: #c5bdf8;
  background: var(--accent-light);
  color: var(--accent-strong);
}

.sub-api-card {
  padding: 0.6rem 0.78rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: #fbfcfe;
}

.sub-api-pill {
  padding: 0.12rem 0.44rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--white);
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.67rem;
  cursor: pointer;
}

.sub-api-pill:hover {
  border-color: #c5bdf8;
  background: var(--accent-light);
  color: var(--accent-strong);
}

.sub-api-pill.is-emit {
  border-color: #f4d8a8;
  background: #fffaf0;
  color: #9a5b13;
}

.sub-api-pill.is-model {
  border-color: #e0cffc;
  background: #f6f0ff;
  color: #632db3;
}

.sub-api-pill.is-slot {
  border-color: #c8ebd9;
  background: #effaf3;
  color: #166534;
}

.setup-arch-accordion :deep(.p-accordionpanel) {
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--white);
  overflow: hidden;
}

.setup-arch-accordion :deep(.p-accordionheader) {
  padding: 0.85rem 1.15rem;
  background: var(--white);
  color: var(--ink);
  font-size: 0.84rem;
  font-weight: 680;
}

.setup-arch-accordion :deep(.p-accordioncontent-content) {
  padding: 0 1.15rem 1.1rem;
  background: var(--white);
}

.setup-arch-count {
  color: var(--muted);
  font-size: 0.74rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.arch-diagram-legend {
  font-size: 0.68rem;
  font-weight: 650;
}

.legend-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.12rem 0.45rem;
  border-radius: 999px;
}

.legend-chip::before {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  content: '';
}

.legend-active { background: #f0eeff; color: var(--accent-strong); }
.legend-active::before { background: var(--accent-strong); }
.legend-uses { background: #eef2ff; color: #4338ca; }
.legend-uses::before { background: #4f46e5; }
.legend-used-by { background: #ecfdf5; color: #047857; }
.legend-used-by::before { background: #10b981; }

.arch-diagram-flow {
  display: grid;
  gap: 0.3rem;
}

.arch-layer-card {
  padding: 0.55rem 0.7rem;
  border: 1px solid var(--line);
  border-radius: 0.55rem;
  background: #fbfcfe;
}

.arch-layer-title {
  color: var(--ink);
  font-size: 0.75rem;
  font-weight: 700;
}

.arch-layer-sub {
  color: var(--subtle);
  font-size: 0.68rem;
}

.arch-layer-nodes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(11.5rem, 1fr));
  gap: 0.4rem;
}

.arch-node-btn {
  display: flex;
  flex-direction: column;
  padding: 0.42rem 0.58rem;
  border: 1px solid var(--line);
  border-radius: 0.45rem;
  background: var(--white);
  text-align: left;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease, opacity 140ms ease;
}

.arch-node-btn:hover,
.arch-node-btn.is-hovered {
  border-color: var(--accent);
  background: #f5f3ff;
}

.arch-node-btn.is-active {
  border-color: #9e95f5;
  box-shadow: inset 3px 0 0 var(--accent);
}

.arch-node-btn.is-uses {
  border-color: #6366f1;
  background: #eef2ff;
}

.arch-node-btn.is-used-by {
  border-color: #10b981;
  background: #ecfdf5;
}

.arch-node-btn.is-dimmed {
  opacity: 0.42;
}

.arch-node-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.71rem;
  font-weight: 600;
}

.arch-node-lines {
  flex: 0 0 auto;
  color: var(--subtle);
  font-size: 0.65rem;
  font-variant-numeric: tabular-nums;
}

.arch-layer-connector {
  display: flex;
  justify-content: center;
  color: #b4b0d8;
  font-size: 0.72rem;
}

.arch-diagram-summary {
  padding: 0.6rem 0.78rem;
  border: 1px solid #e2defc;
  border-radius: 0.52rem;
  background: #f7f6ff;
}

.arch-diagram-summary-path {
  color: var(--accent-strong);
  font-family: var(--font-code);
  font-size: 0.73rem;
  font-weight: 650;
}

.arch-map-note {
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.45;
}

.arch-edge-label {
  color: var(--subtle);
  font-size: 0.68rem;
  font-weight: 600;
}

.handoff-card {
  border-color: #c7d2fe;
  box-shadow: 0 2px 12px rgb(79 70 229 / 0.06);
}

.handoff-ready-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.14rem 0.55rem;
  border: 1px solid #a7f3d0;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  font-size: 0.7rem;
  font-weight: 600;
}

.handoff-file-pill {
  padding: 0.14rem 0.55rem;
  border: 1px solid #c7d2fe;
  border-radius: 999px;
  background: #eef2ff;
  color: #4338ca;
  font-size: 0.7rem;
  font-weight: 600;
}

.handoff-static-table tbody tr {
  cursor: default;
}

.handoff-static-table tbody tr:hover {
  background: transparent;
}

.handoff-check-row {
  color: var(--ink);
  font-size: 0.78rem;
  line-height: 1.45;
  cursor: pointer;
}

.handoff-log-box {
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--line);
  border-radius: 0.55rem;
  background: var(--surface, #f8fafc);
}

.handoff-log-file {
  padding: 0.12rem 0.42rem;
  border: 1px solid var(--line);
  border-radius: 0.35rem;
  background: var(--white);
  font-size: 0.68rem;
}

.handoff-log-file-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  color: var(--ink);
  font-family: var(--font-code);
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.handoff-log-file-btn:hover {
  border-color: var(--accent);
  background: #f5f3ff;
}

.handoff-log-file-btn.is-open {
  border-color: var(--accent);
  background: #eef2ff;
  color: var(--accent-strong);
}

.diff-commit-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.1rem 0.42rem;
  border: 1px solid var(--line);
  border-radius: 0.35rem;
  background: var(--white);
  color: var(--muted);
  font-size: 0.66rem;
}

.diff-stat-pair {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-family: var(--font-code);
  font-size: 0.67rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.diff-stat-add {
  color: #15803d;
  font-weight: 700;
}

.diff-stat-del {
  color: #b91c1c;
  font-weight: 700;
}

.diff-toggle-all-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  padding: 0.22rem 0.56rem;
  border: 1px solid #c7d2fe;
  border-radius: 0.4rem;
  background: #eef2ff;
  color: #4338ca;
  font-size: 0.69rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.diff-toggle-all-btn:hover {
  border-color: #818cf8;
  background: #e0e7ff;
}

.git-diff-card {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: var(--white);
}

.git-diff-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.42rem 0.65rem;
  border-bottom: 1px solid var(--line);
  background: #f8fafc;
}

.git-diff-status {
  padding: 0.08rem 0.36rem;
  border-radius: 0.3rem;
  font-family: var(--font-code);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.git-diff-status[data-status='modified'] {
  background: #fef3c7;
  color: #92400e;
}

.git-diff-status[data-status='added'] {
  background: #dcfce7;
  color: #166534;
}

.git-diff-status[data-status='deleted'] {
  background: #fee2e2;
  color: #991b1b;
}

.git-diff-path {
  color: var(--ink);
  font-size: 0.72rem;
  font-weight: 650;
}

.git-diff-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.16rem 0.46rem;
  border: 1px solid var(--line);
  border-radius: 0.35rem;
  background: var(--white);
  color: var(--muted);
  font-size: 0.66rem;
  font-weight: 600;
  cursor: pointer;
}

.git-diff-action-btn:hover {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.git-diff-scroll {
  max-height: 24rem;
  overflow: auto;
  background: #ffffff;
}

.git-diff-table {
  width: 100%;
  border-collapse: collapse;
  font-family: var(--font-code);
  font-size: 0.71rem;
  line-height: 1.48;
  font-variant-numeric: tabular-nums;
}

.git-diff-num {
  width: 2.6rem;
  min-width: 2.6rem;
  padding: 0 0.42rem;
  border-right: 1px solid #eef2f6;
  color: #94a3b8;
  text-align: right;
  user-select: none;
  vertical-align: top;
}

.git-diff-sign {
  width: 1.25rem;
  min-width: 1.25rem;
  padding: 0 0.2rem;
  text-align: center;
  font-weight: 700;
  user-select: none;
  vertical-align: top;
}

.git-diff-code {
  padding: 0 0.65rem 0 0.2rem;
  white-space: pre;
  color: #1e293b;
  vertical-align: top;
}

.git-diff-hunk-row {
  background: #eef2ff;
}

.git-diff-hunk-row .git-diff-num,
.git-diff-hunk-row .git-diff-code {
  padding-block: 0.22rem;
  color: #4338ca;
  font-weight: 600;
}

.git-diff-line.is-add {
  background: #ecfdf5;
}

.git-diff-line.is-add .git-diff-num {
  background: #dcfce7;
  color: #15803d;
}

.git-diff-line.is-add .git-diff-sign,
.git-diff-line.is-add .git-diff-code {
  color: #14532d;
}

.git-diff-line.is-del {
  background: #fef2f2;
}

.git-diff-line.is-del .git-diff-num {
  background: #fee2e2;
  color: #b91c1c;
}

.git-diff-line.is-del .git-diff-sign,
.git-diff-line.is-del .git-diff-code {
  color: #7f1d1d;
}

.git-diff-line.is-meta .git-diff-code {
  color: #64748b;
  font-style: italic;
}
</style>
