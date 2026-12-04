<script setup>
import { computed } from 'vue'
import Button from 'primevue/button'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import TabPanel from 'primevue/tabpanel'
import TabPanels from 'primevue/tabpanels'
import Tabs from 'primevue/tabs'
import Tag from 'primevue/tag'
import {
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

const anatomy = computed(() => summarizeWorkspaceAnatomy(props.example))
const groupedFiles = computed(() => groupWorkspaceFiles(props.example.workspaceFiles || []))
const fileGraph = computed(() => buildFileGraph(props.example.workspaceFiles || []))

const entryImportSnippet = computed(() => {
  const entryPath = anatomy.value.entryPath || 'Component.vue'
  const baseName = fileBasename(entryPath).replace(/\.vue$/i, '')
  return `import ${baseName} from './${entryPath}'`
})

const externalPackageList = computed(() => {
  const deps = props.example.externalDependencies || []
  const items = []
  if (deps.includes('vue')) {
    items.push({ name: 'vue', detail: 'Vue 3 runtime (ref, computed, watch)' })
  }
  const primevueDeps = deps.filter(dep => dep.startsWith('primevue/')).sort()
  if (primevueDeps.length) {
    items.push({ name: 'primevue', detail: primevueDeps.join(', ') })
  }
  if (props.example.tags?.includes('bootstrap')) {
    items.push({ name: 'bootstrap', detail: 'Bootstrap 5 CSS utilities (d-flex, gap-*, grid helpers)' })
  }
  if (anatomy.value.requirements.some(req => req.id === 'primeicons')) {
    items.push({ name: 'primeicons', detail: 'Icon font classes (pi pi-*)' })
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

function inspect(path, query = '') {
  emit('inspect-file', { path, query })
}

function requirementSeverity(kind) {
  if (kind === 'tokens') return 'warn'
  if (kind === 'ui') return 'info'
  return 'secondary'
}
</script>

<template>
  <section class="detail-panel architecture-panel" aria-labelledby="detail-architecture">
    <header class="flex-wrap">
      <div class="d-flex align-items-center gap-2">
        <h2 id="detail-architecture">
          <i class="pi pi-sitemap" aria-hidden="true"></i>
          Code Overview &amp; Edit Guide
        </h2>
        <Tag
          v-if="example.moduleGroup"
          :value="example.moduleGroup"
          severity="secondary"
          class="arch-group-tag"
        />
      </div>
      <div class="d-flex align-items-center gap-2 arch-stats">
        <span>{{ anatomy.totalFiles }} files</span>
        <span aria-hidden="true">·</span>
        <span>{{ anatomy.totalLines.toLocaleString() }} lines</span>
      </div>
    </header>

    <Tabs value="guide" class="arch-tabs">
      <TabList>
        <Tab value="guide">
          <i class="pi pi-compass me-1" aria-hidden="true"></i>
          Overview &amp; Where to Edit
        </Tab>
        <Tab value="structure">
          <i class="pi pi-folder-open me-1" aria-hidden="true"></i>
          File Map ({{ anatomy.totalFiles }})
        </Tab>
        <Tab value="dependencies">
          <i class="pi pi-box me-1" aria-hidden="true"></i>
          Dependencies &amp; Setup
        </Tab>
      </TabList>

      <TabPanels>
        <TabPanel value="guide">
          <div class="d-grid gap-3 pt-2">
            <div v-if="example.howItWorks" class="arch-callout">
              <div class="arch-section-label mb-1">How it works</div>
              <p class="mb-0 arch-callout-text">{{ example.howItWorks }}</p>
            </div>

            <div>
              <div class="arch-section-label mb-2">What this component needs</div>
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
              <div class="arch-section-label mb-2">Where to edit</div>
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
                      :title="`Open ${item.file}`"
                      @click="inspect(item.file, item.query)"
                    >
                      <i class="pi pi-file-edit" aria-hidden="true"></i>
                      <span>{{ fileBasename(item.file) }}</span>
                    </button>
                    <Button
                      size="small"
                      outlined
                      label="Inspect"
                      icon="pi pi-arrow-right"
                      icon-pos="right"
                      class="arch-inspect-btn"
                      @click="inspect(item.file, item.query)"
                    />
                  </div>
                </div>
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
                    <span class="arch-map-lines">{{ file.lineCount }} lines</span>
                  </div>

                  <p v-if="fileNoteFor(file)" class="arch-map-note mb-0 mt-1">
                    {{ fileNoteFor(file) }}
                  </p>

                  <div
                    v-if="fileGraph[file.path]?.uses.length || fileGraph[file.path]?.usedBy.length"
                    class="d-flex flex-wrap align-items-center gap-2 mt-2"
                  >
                    <div v-if="fileGraph[file.path]?.uses.length" class="d-flex flex-wrap align-items-center gap-1">
                      <span class="arch-edge-label">Uses:</span>
                      <button
                        v-for="target in fileGraph[file.path].uses"
                        :key="`u-${target}`"
                        type="button"
                        class="arch-edge-pill"
                        :title="`Inspect ${target}`"
                        @click="inspect(target)"
                      >
                        {{ fileBasename(target) }}
                      </button>
                    </div>
                    <div v-if="fileGraph[file.path]?.usedBy.length" class="d-flex flex-wrap align-items-center gap-1">
                      <span class="arch-edge-label">Used by:</span>
                      <button
                        v-for="source in fileGraph[file.path].usedBy"
                        :key="`ub-${source}`"
                        type="button"
                        class="arch-edge-pill"
                        :title="`Inspect ${source}`"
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
              <div class="arch-section-label mb-2">External packages &amp; plugins</div>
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
              <div class="arch-section-label mb-2">Shared files bundled with this snippet</div>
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
                    label="Open file"
                    icon="pi pi-code"
                    @click="inspect(shared.path)"
                  />
                </div>
              </div>
            </div>

            <div>
              <div class="arch-section-label mb-2">Entry import</div>
              <pre class="arch-import-box mb-1"><code>{{ entryImportSnippet }}</code></pre>
              <p class="arch-guide-hint mb-0">
                Use <strong>Download ZIP</strong> to export this entry file alongside all traced dependencies and an auto-generated README.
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
  letter-spacing: 0.06em;
  text-transform: uppercase;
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
