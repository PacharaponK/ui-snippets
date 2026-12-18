<script setup>
import { computed, onUnmounted, ref } from 'vue'
import Accordion from 'primevue/accordion'
import AccordionContent from 'primevue/accordioncontent'
import AccordionHeader from 'primevue/accordionheader'
import AccordionPanel from 'primevue/accordionpanel'
import { extractFileApi } from '../../utils/sourceInspector'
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
let copyTimer

onUnmounted(() => clearTimeout(copyTimer))

const anatomy = computed(() => summarizeWorkspaceAnatomy(props.example))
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
  if (!entryFile.value?.sourceCode) return { props: [], emits: [] }
  return extractFileApi(entryFile.value.sourceCode, entryFile.value.language || 'vue')
})

const hasEntryApi = computed(() => entryApi.value.props.length > 0 || entryApi.value.emits.length > 0)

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
              <pre><code>{{ setup.installCommand }}</code></pre>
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
              <pre><code>{{ setup.cssImportsSnippet }}</code></pre>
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
            <div class="setup-step-title">เรียกใช้งานในหน้าเว็บ</div>
            <div class="setup-snippet">
              <pre><code>{{ setup.usageSnippet }}</code></pre>
              <button
                type="button"
                class="setup-copy-btn"
                :class="{ 'is-copied': copiedKey === 'usage' }"
                @click="copyText('usage', setup.usageSnippet)"
              >
                <i class="bi" :class="copiedKey === 'usage' ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                <span>{{ copiedKey === 'usage' ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>
          </div>
        </li>
      </ol>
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

    <div v-if="hasEntryApi" class="setup-card">
      <div class="setup-card-head">
        <h2 class="setup-title">Props &amp; Events</h2>
        <p class="setup-lead">API ของ <code>{{ fileBasename(anatomy.entryPath) }}</code> — คลิกเพื่อดูในโค้ด</p>
      </div>

      <div v-if="entryApi.props.length" class="table-responsive">
        <table class="setup-api-table">
          <thead>
            <tr>
              <th>Prop</th>
              <th>Type</th>
              <th>Default</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="prop in entryApi.props"
              :key="prop.name"
              @click="inspect(anatomy.entryPath, '', '', '', prop.lineNumber)"
            >
              <td><code>{{ prop.name }}</code></td>
              <td>{{ prop.type }}<span v-if="prop.required" class="setup-req-mark"> *</span></td>
              <td><code v-if="prop.defaultValue">{{ prop.defaultValue }}</code><span v-else class="text-muted">—</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="entryApi.emits.length" class="d-flex flex-wrap align-items-center gap-2 mt-3">
        <span class="setup-emit-label">Events:</span>
        <button
          v-for="em in entryApi.emits"
          :key="em.name"
          type="button"
          class="setup-emit-chip"
          @click="inspect(anatomy.entryPath, '', '', '', em.lineNumber)"
        >
          @{{ em.name }}
        </button>
      </div>
    </div>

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
  max-width: 60rem;
}

.setup-card {
  padding: 1.15rem 1.25rem;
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
  margin: 0.2rem 0 0;
  color: var(--muted);
  font-size: 0.78rem;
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
  font-size: 0.76rem;
  line-height: 1.6;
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
  font-size: 0.69rem;
  font-weight: 700;
  text-align: left;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.setup-api-table td {
  padding: 0.5rem 0.6rem;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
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

.setup-emit-label {
  color: var(--subtle);
  font-size: 0.72rem;
  font-weight: 650;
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
</style>
