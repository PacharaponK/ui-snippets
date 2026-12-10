<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import TabPanel from 'primevue/tabpanel'
import TabPanels from 'primevue/tabpanels'
import Tabs from 'primevue/tabs'
import Tag from 'primevue/tag'
import {
  buildArchitectureLayers,
  buildFileGraph,
  groupWorkspaceFiles,
  ROLE_META,
  summarizeWorkspaceAnatomy,
} from '../../utils/workspaceAnatomy'

const props = defineProps({
  example: { type: Object, required: true },
  activeFilePath: { type: String, default: '' },
})

const emit = defineEmits(['inspect-file'])

const hoveredPath = ref('')

const anatomy = computed(() => summarizeWorkspaceAnatomy(props.example))
const groupedFiles = computed(() => groupWorkspaceFiles(props.example.workspaceFiles || []))
const fileGraph = computed(() => buildFileGraph(props.example.workspaceFiles || []))
const architectureLayers = computed(() => buildArchitectureLayers(props.example.workspaceFiles || []))

const allLayerNodes = computed(() => architectureLayers.value.flatMap(layer => layer.nodes))
const focusedNodePath = computed(() => hoveredPath.value || props.activeFilePath || anatomy.value.entryPath)
const focusedNode = computed(() => allLayerNodes.value.find(node => node.path === focusedNodePath.value))

const entryImportSnippet = computed(() => {
  const entryPath = anatomy.value.entryPath || 'Component.vue'
  const baseName = fileBasename(entryPath).replace(/\.vue$/i, '')
  return `import ${baseName} from './${entryPath}'`
})

const externalPackageList = computed(() => {
  const deps = props.example.externalDependencies || []
  const items = []
  if (deps.includes('vue')) {
    items.push({ name: 'vue', detail: 'รันไทม์ Vue 3 (ref, computed, watch)' })
  }
  const primevueDeps = deps.filter(dep => dep.startsWith('primevue/')).sort()
  if (primevueDeps.length) {
    items.push({ name: 'primevue', detail: primevueDeps.join(', ') })
  }
  if (props.example.tags?.includes('bootstrap')) {
    items.push({ name: 'bootstrap', detail: 'คลาสยูทิลิตี้ Bootstrap 5 (d-flex, gap-*, grid)' })
  }
  if (anatomy.value.requirements.some(req => req.id === 'bootstrap-icons')) {
    items.push({ name: 'bootstrap-icons', detail: 'ฟอนต์ไอคอน Bootstrap (bi bi-*)' })
  }
  if (anatomy.value.requirements.some(req => req.id === 'primeicons')) {
    items.push({ name: 'primeicons', detail: 'ฟอนต์ไอคอน (pi pi-*)' })
  }
  return items
})

function fileBasename(path) {
  const parts = (path || '').split('/')
  return parts[parts.length - 1] || path
}

function fileNoteFor(file) {
  return props.example.fileNotes?.[file.path] || ROLE_META[file.role]?.description || ''
}

function inspect(path, query = '', goal = '', hint = '') {
  emit('inspect-file', { path, query, goal, hint })
}

function requirementSeverity(kind) {
  if (kind === 'tokens') return 'warn'
  if (kind === 'ui') return 'info'
  return 'secondary'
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
  <section class="detail-panel architecture-panel" aria-labelledby="detail-architecture">
    <header class="flex-wrap">
      <div class="d-flex align-items-center gap-2">
        <h2 id="detail-architecture">
          <i class="pi pi-sitemap" aria-hidden="true"></i>
          ภาพรวมโครงสร้างและคู่มือแก้ไข
        </h2>
        <Tag
          v-if="example.moduleGroup"
          :value="example.moduleGroup"
          severity="secondary"
          class="arch-group-tag"
        />
      </div>
      <div class="d-flex align-items-center gap-2 arch-stats">
        <span>{{ anatomy.totalFiles }} ไฟล์</span>
        <span aria-hidden="true">·</span>
        <span>{{ anatomy.totalLines.toLocaleString() }} บรรทัด</span>
      </div>
    </header>

    <Tabs value="guide" class="arch-tabs">
      <TabList>
        <Tab value="guide">
          <i class="pi pi-compass me-1" aria-hidden="true"></i>
          ภาพรวมและจุดแก้ไข
        </Tab>
        <Tab value="diagram">
          <i class="pi pi-share-alt me-1" aria-hidden="true"></i>
          แผนผังความสัมพันธ์
        </Tab>
        <Tab value="structure">
          <i class="pi pi-folder-open me-1" aria-hidden="true"></i>
          รายการไฟล์ ({{ anatomy.totalFiles }})
        </Tab>
        <Tab value="dependencies">
          <i class="pi pi-box me-1" aria-hidden="true"></i>
          แพ็กเกจและการติดตั้ง
        </Tab>
      </TabList>

      <TabPanels>
        <TabPanel value="guide">
          <div class="d-grid gap-3 pt-2">
            <div v-if="example.howItWorks" class="arch-callout">
              <div class="arch-section-label mb-1">หลักการทำงาน</div>
              <p class="mb-0 arch-callout-text">{{ example.howItWorks }}</p>
            </div>

            <div>
              <div class="arch-section-label mb-2">สิ่งที่คอมโพเนนต์นี้ต้องใช้</div>
              <div class="d-flex flex-wrap gap-2">
                <div
                  v-for="req in anatomy.requirements"
                  :key="req.id"
                  class="arch-req-pill d-inline-flex align-items-center gap-2"
                >
                  <Tag :value="req.label" :severity="requirementSeverity(req.kind)" />
                  <span class="arch-req-detail">{{ req.detail }}</span>
                </div>
              </div>
            </div>

            <div v-if="example.editGuide?.length">
              <div class="arch-section-label mb-2">จุดที่แก้ไขบ่อย</div>
              <div class="d-grid gap-2">
                <div
                  v-for="(item, index) in example.editGuide"
                  :key="index"
                  class="arch-guide-row d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2"
                >
                  <div class="min-w-0">
                    <div class="arch-guide-goal">{{ item.goal }}</div>
                    <div class="arch-guide-hint">{{ item.hint }}</div>
                  </div>
                  <div class="d-flex align-items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      class="arch-file-chip"
                      :title="`เปิดไฟล์ ${item.file}`"
                      @click="inspect(item.file, item.query, item.goal, item.hint)"
                    >
                      <i class="pi pi-file-edit" aria-hidden="true"></i>
                      <span>{{ fileBasename(item.file) }}</span>
                    </button>
                    <Button
                      size="small"
                      outlined
                      label="เปิดดูจุดนี้"
                      icon="pi pi-arrow-right"
                      icon-pos="right"
                      class="arch-inspect-btn"
                      @click="inspect(item.file, item.query, item.goal, item.hint)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="diagram">
          <div class="d-grid gap-2 pt-2">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <span class="arch-diagram-hint">วางเมาส์บนไฟล์เพื่อดูความเชื่อมโยง หรือคลิกเพื่อเปิดโค้ดทันที</span>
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
                        <span class="arch-node-role" :data-role="node.role">{{ node.shortLabel }}</span>
                      </div>
                      <div class="d-flex align-items-center justify-content-between gap-2 w-100 mt-1">
                        <span class="arch-node-lines">{{ node.lineCount }} บรรทัด</span>
                        <span v-if="node.uses.length || node.usedBy.length" class="arch-node-edges">
                          <span v-if="node.uses.length">ใช้ {{ node.uses.length }}</span>
                          <span v-if="node.uses.length && node.usedBy.length"> · </span>
                          <span v-if="node.usedBy.length">ถูกใช้ {{ node.usedBy.length }}</span>
                        </span>
                      </div>
                    </button>
                  </div>
                </div>

                <div v-if="layerIdx < architectureLayers.length - 1" class="arch-layer-connector" aria-hidden="true">
                  <i class="pi pi-arrow-down"></i>
                </div>
              </template>
            </div>

            <div v-if="focusedNode" class="arch-diagram-summary">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <code class="arch-diagram-summary-path">{{ focusedNode.path }}</code>
                <button type="button" class="arch-file-chip" @click="inspect(focusedNode.path)">
                  <i class="pi pi-code" aria-hidden="true"></i>
                  <span>เปิดไฟล์นี้</span>
                </button>
              </div>
              <p class="arch-map-note mb-0 mt-1">
                {{ fileNoteFor(focusedNode) }}
              </p>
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
        </TabPanel>

        <TabPanel value="structure">
          <div class="d-grid gap-3 pt-2">
            <div v-for="group in groupedFiles" :key="group.role" class="arch-role-group">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                <div class="d-flex align-items-center gap-2">
                  <i class="pi arch-role-icon" :class="group.icon" aria-hidden="true"></i>
                  <span class="arch-role-title">{{ group.label }}</span>
                </div>
                <span class="arch-role-count">{{ group.files.length }}</span>
              </div>

              <div class="d-grid gap-2">
                <div
                  v-for="file in group.files"
                  :key="file.path"
                  class="arch-map-row"
                  :class="{ 'is-active': activeFilePath === file.path }"
                >
                  <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <button
                      type="button"
                      class="arch-map-file-btn"
                      @click="inspect(file.path)"
                    >
                      <span class="arch-map-name">{{ file.name }}</span>
                      <span class="arch-map-path">{{ file.path }}</span>
                    </button>
                    <span class="arch-map-lines">{{ file.lineCount }} บรรทัด</span>
                  </div>

                  <p v-if="fileNoteFor(file)" class="arch-map-note mb-0 mt-1">
                    {{ fileNoteFor(file) }}
                  </p>

                  <div
                    v-if="fileGraph[file.path]?.uses.length || fileGraph[file.path]?.usedBy.length"
                    class="d-flex flex-wrap align-items-center gap-2 mt-2"
                  >
                    <div v-if="fileGraph[file.path]?.uses.length" class="d-flex flex-wrap align-items-center gap-1">
                      <span class="arch-edge-label">เรียกใช้:</span>
                      <button
                        v-for="target in fileGraph[file.path].uses"
                        :key="`u-${target}`"
                        type="button"
                        class="arch-edge-pill"
                        :title="`เปิดดู ${target}`"
                        @click="inspect(target)"
                      >
                        {{ fileBasename(target) }}
                      </button>
                    </div>
                    <div v-if="fileGraph[file.path]?.usedBy.length" class="d-flex flex-wrap align-items-center gap-1">
                      <span class="arch-edge-label">ถูกใช้โดย:</span>
                      <button
                        v-for="source in fileGraph[file.path].usedBy"
                        :key="`ub-${source}`"
                        type="button"
                        class="arch-edge-pill"
                        :title="`เปิดดู ${source}`"
                        @click="inspect(source)"
                      >
                        {{ fileBasename(source) }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabPanel>

        <TabPanel value="dependencies">
          <div class="d-grid gap-3 pt-2">
            <div>
              <div class="arch-section-label mb-2">แพ็กเกจและปลั๊กอินภายนอก</div>
              <div class="d-grid gap-2">
                <div
                  v-for="pkg in externalPackageList"
                  :key="pkg.name"
                  class="arch-dep-row d-flex flex-wrap align-items-center justify-content-between gap-2"
                >
                  <code class="arch-dep-pkg">{{ pkg.name }}</code>
                  <span class="arch-dep-detail">{{ pkg.detail }}</span>
                </div>
              </div>
            </div>

            <div v-if="anatomy.sharedFiles.length">
              <div class="arch-section-label mb-2">ไฟล์ใช้ร่วมกันที่รวมในชุดนี้</div>
              <div class="d-grid gap-2">
                <div
                  v-for="shared in anatomy.sharedFiles"
                  :key="shared.path"
                  class="arch-dep-row d-flex flex-wrap align-items-center justify-content-between gap-2"
                >
                  <div class="min-w-0">
                    <div class="arch-guide-goal">{{ shared.path }}</div>
                    <div class="arch-guide-hint">{{ fileNoteFor(shared) }}</div>
                  </div>
                  <Button
                    size="small"
                    text
                    label="เปิดไฟล์"
                    icon="pi pi-code"
                    @click="inspect(shared.path)"
                  />
                </div>
              </div>
            </div>

            <div>
              <div class="arch-section-label mb-2">การ import ไฟล์หลัก</div>
              <pre class="arch-import-box mb-1"><code>{{ entryImportSnippet }}</code></pre>
              <p class="arch-guide-hint mb-0">
                กดปุ่ม <strong>ดาวน์โหลด ZIP</strong> เพื่อส่งออกไฟล์หลักพร้อมไฟล์ที่เรียกใช้ทั้งหมดและคู่มือ README.md
              </p>
            </div>
          </div>
        </TabPanel>
      </TabPanels>
    </Tabs>
  </section>
</template>

<style scoped>
.architecture-panel {
  min-height: 0;
  align-content: start;
}

.arch-stats {
  color: var(--muted);
  font-size: 0.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.arch-group-tag {
  font-size: 0.68rem;
  font-weight: 650;
}

.arch-tabs :deep(.p-tablist-tab-list) {
  gap: 0.25rem;
  border-color: var(--line);
}

.arch-tabs :deep(.p-tab) {
  padding: 0.55rem 0.75rem;
  font-size: 0.78rem;
  font-weight: 650;
  color: var(--muted);
}

.arch-tabs :deep(.p-tab-active) {
  color: var(--accent-strong);
}

.arch-tabs :deep(.p-tabpanels) {
  padding: 0.5rem 0.25rem 0.25rem;
  background: transparent;
}

.arch-section-label {
  color: var(--subtle);
  font-size: 0.68rem;
  font-weight: 750;
  letter-spacing: 0.04em;
}

.arch-callout {
  padding: 0.75rem 0.9rem;
  border: 1px solid #e2defc;
  border-radius: 0.55rem;
  background: #f7f6ff;
}

.arch-callout-text {
  color: var(--ink);
  font-size: 0.81rem;
  line-height: 1.55;
}

.arch-req-pill {
  padding: 0.28rem 0.55rem 0.28rem 0.35rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: #fafbfe;
}

.arch-req-detail {
  color: var(--muted);
  font-size: 0.73rem;
}

.arch-guide-row,
.arch-dep-row {
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--line);
  border-radius: 0.55rem;
  background: #fbfcfe;
}

.arch-guide-row:hover {
  border-color: #d6d1fb;
  background: #faf9ff;
}

.arch-guide-goal {
  color: var(--ink);
  font-size: 0.8rem;
  font-weight: 680;
}

.arch-guide-hint {
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.45;
}

.arch-file-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.26rem 0.55rem;
  border: 1px solid #dedafc;
  border-radius: 0.42rem;
  background: var(--accent-light);
  color: var(--accent-strong);
  font-family: var(--font-code);
  font-size: 0.71rem;
  font-weight: 600;
  cursor: pointer;
}

.arch-file-chip:hover {
  background: #e3dfff;
}

.arch-inspect-btn {
  font-size: 0.74rem;
  padding: 0.3rem 0.6rem;
}

.arch-diagram-hint {
  color: var(--muted);
  font-size: 0.73rem;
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

.legend-active {
  background: #f0eeff;
  color: var(--accent-strong);
}

.legend-active::before { background: var(--accent-strong); }

.legend-uses {
  background: #eef2ff;
  color: #4338ca;
}

.legend-uses::before { background: #4f46e5; }

.legend-used-by {
  background: #ecfdf5;
  color: #047857;
}

.legend-used-by::before { background: #10b981; }

.arch-diagram-flow {
  display: grid;
  gap: 0.35rem;
}

.arch-layer-card {
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: 0.55rem;
  background: #fbfcfe;
}

.arch-layer-title {
  color: var(--ink);
  font-size: 0.76rem;
  font-weight: 700;
}

.arch-layer-sub {
  color: var(--subtle);
  font-size: 0.69rem;
}

.arch-layer-nodes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
  gap: 0.45rem;
}

.arch-node-btn {
  display: flex;
  flex-direction: column;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--line);
  border-radius: 0.48rem;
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
  opacity: 0.45;
}

.arch-node-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.71rem;
  font-weight: 650;
}

.arch-node-role {
  flex: 0 0 auto;
  padding: 0.05rem 0.36rem;
  border-radius: 999px;
  background: #f1f3f9;
  color: var(--muted);
  font-size: 0.61rem;
  font-weight: 700;
}

.arch-node-role[data-role='entry'] {
  background: var(--accent-light);
  color: var(--accent-strong);
}

.arch-node-role[data-role='tokens'] {
  background: #e8f1ff;
  color: #1d4ed8;
}

.arch-node-lines,
.arch-node-edges {
  color: var(--subtle);
  font-size: 0.65rem;
  font-variant-numeric: tabular-nums;
}

.arch-layer-connector {
  display: flex;
  justify-content: center;
  color: #b4b0d8;
  font-size: 0.7rem;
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

.arch-role-group {
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--line);
  border-radius: 0.55rem;
  background: #fbfcfe;
}

.arch-role-icon {
  color: var(--accent-strong);
  font-size: 0.82rem;
}

.arch-role-title {
  color: var(--ink);
  font-size: 0.78rem;
  font-weight: 700;
}

.arch-role-count {
  padding: 0.08rem 0.45rem;
  border-radius: 999px;
  background: var(--accent-light);
  color: var(--accent-strong);
  font-size: 0.68rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.arch-map-row {
  padding: 0.55rem 0.68rem;
  border: 1px solid var(--line);
  border-radius: 0.48rem;
  background: var(--white);
}

.arch-map-row.is-active {
  border-color: #9e95f5;
  background: #f8f7ff;
}

.arch-map-file-btn {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.45rem;
  padding: 0;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.arch-map-file-btn:hover .arch-map-name {
  color: var(--accent-strong);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.arch-map-name {
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.76rem;
  font-weight: 650;
}

.arch-map-path {
  color: var(--subtle);
  font-family: var(--font-code);
  font-size: 0.69rem;
}

.arch-map-lines {
  color: var(--muted);
  font-size: 0.69rem;
  font-variant-numeric: tabular-nums;
}

.arch-map-note {
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.45;
}

.arch-edge-label {
  color: var(--subtle);
  font-size: 0.68rem;
  font-weight: 650;
}

.arch-edge-pill {
  padding: 0.1rem 0.45rem;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: #f5f6fb;
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.67rem;
  cursor: pointer;
}

.arch-edge-pill:hover {
  border-color: #c5bdf8;
  background: var(--accent-light);
  color: var(--accent-strong);
}

.arch-dep-pkg {
  padding: 0.16rem 0.48rem;
  border-radius: 0.35rem;
  background: #eef0fa;
  color: var(--accent-strong);
  font-size: 0.74rem;
  font-weight: 650;
}

.arch-dep-detail {
  color: var(--muted);
  font-size: 0.75rem;
}

.arch-import-box {
  padding: 0.6rem 0.8rem;
  border: 1px solid #292949;
  border-radius: 0.48rem;
  background: #1c1d34;
  color: #ede9ff;
  font-family: var(--font-code);
  font-size: 0.74rem;
  overflow-x: auto;
}
</style>
