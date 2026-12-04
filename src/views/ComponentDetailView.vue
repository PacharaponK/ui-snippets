<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue'
import Button from 'primevue/button'
import { useRoute } from 'vue-router'
import CodeViewer from '../components/gallery/CodeViewer.vue'
import ComponentPreview from '../components/gallery/ComponentPreview.vue'
import CopyCodeButton from '../components/gallery/CopyCodeButton.vue'
import CustomizeArchitecturePanel from '../components/gallery/CustomizeArchitecturePanel.vue'
import CustomizeSourceViewer from '../components/gallery/CustomizeSourceViewer.vue'
import { categories, componentRegistry, findFramework } from '../data/componentRegistry'
import { customizeCategoryId } from '../data/libraryAccess'
import { galleryLocation } from '../router/galleryLocation'
import { summarizeWorkspaceAnatomy } from '../utils/workspaceAnatomy'
import { downloadWorkspaceZip } from '../utils/workspaceDownload'

const route = useRoute()
const example = computed(() => componentRegistry.value.find(entry => entry.id === route.params.id))
const framework = computed(() => findFramework(example.value?.framework))
const category = computed(() => categories.find(item => item.id === example.value?.category))
const isCustomize = computed(() => example.value?.category === customizeCategoryId)
const hasWorkspace = computed(() => (example.value?.workspaceFiles?.length ?? 0) > 1)
const anatomy = computed(() => (isCustomize.value ? summarizeWorkspaceAnatomy(example.value) : null))

const sourceOpen = ref(isCustomize.value)
const sourceExpanded = ref(false)
const sourceFullscreen = ref(false)
const activeCustomizeFile = ref(null)
const previewViewport = ref('full')

const customizeViewer = useTemplateRef('customizeViewer')
const sourceSection = useTemplateRef('sourceSection')

const viewportOptions = [
  { id: 'full', label: 'Full', icon: 'pi-desktop' },
  { id: 'tablet', label: 'Tablet', icon: 'pi-tablet' },
  { id: 'mobile', label: 'Mobile', icon: 'pi-mobile' },
]

const copySource = computed(() => activeCustomizeFile.value?.sourceCode ?? example.value?.sourceCode ?? '')
const copyLabel = computed(() => {
  if (!hasWorkspace.value) return 'Copy code'
  return sourceOpen.value && activeCustomizeFile.value
    ? `Copy ${activeCustomizeFile.value.name}`
    : 'Copy entry'
})

function toggleFullscreen() {
  sourceFullscreen.value = !sourceFullscreen.value
  if (sourceFullscreen.value) sourceOpen.value = true
}

function onKeydown(event) {
  if (event.key === 'Escape' && sourceFullscreen.value) {
    event.preventDefault()
    sourceFullscreen.value = false
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

async function handleInspectFile({ path, query = '' }) {
  sourceOpen.value = true
  await nextTick()
  await customizeViewer.value?.openFileAndSearch(path, query)
  sourceSection.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}

watch(() => route.params.id, () => {
  sourceOpen.value = isCustomize.value
  sourceExpanded.value = false
  sourceFullscreen.value = false
  activeCustomizeFile.value = null
  previewViewport.value = 'full'
})
</script>

<template>
  <RouterLink class="back-link" :to="isCustomize ? galleryLocation({ category: customizeCategoryId }) : galleryLocation()">
    <i class="pi pi-arrow-left" aria-hidden="true"></i> {{ isCustomize ? 'Customize' : 'All components' }}
  </RouterLink>

  <template v-if="example">
    <div class="detail-heading">
      <div>
        <div class="detail-meta flex-wrap">
          <span class="framework-badge" :data-framework="framework.id">{{ framework.name }}</span>
          <RouterLink :to="galleryLocation({ category: category.id })">{{ category.name }}</RouterLink>
          <template v-if="isCustomize && anatomy">
            <span v-if="example.moduleGroup" class="detail-meta-pill">{{ example.moduleGroup }}</span>
            <span class="detail-meta-pill">{{ anatomy.totalFiles }} files · {{ anatomy.totalLines.toLocaleString() }} lines</span>
          </template>
        </div>
        <h1>{{ example.name }}</h1>
        <p>{{ example.description }}</p>
      </div>
      <div class="d-flex flex-wrap align-items-center gap-2">
        <Button
          v-if="isCustomize && hasWorkspace"
          unstyled
          type="button"
          class="text-button zip-download-button"
          @click="downloadWorkspaceZip(example)"
        >
          <i class="pi pi-download" aria-hidden="true"></i>
          <span>Download ZIP</span>
        </Button>
        <a
          v-if="example.documentationUrl"
          class="detail-docs text-button"
          :href="example.documentationUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          Official documentation <i class="pi pi-arrow-up-right" aria-hidden="true"></i>
        </a>
      </div>
    </div>

    <div v-if="isCustomize" :key="example.id" class="detail-customize-stack">
      <div :class="example.widePreview ? 'detail-customize-wide-top' : 'detail-customize-top'">
        <section class="detail-panel" aria-labelledby="detail-preview">
          <header class="flex-wrap">
            <h2 id="detail-preview"><i class="pi pi-eye" aria-hidden="true"></i> Live preview</h2>
            <div v-if="example.widePreview" class="preview-viewport-switch" role="group" aria-label="Preview width">
              <button
                v-for="mode in viewportOptions"
                :key="mode.id"
                type="button"
                class="viewport-btn"
                :aria-pressed="previewViewport === mode.id"
                @click="previewViewport = mode.id"
              >
                <i class="pi" :class="mode.icon" aria-hidden="true"></i>
                <span>{{ mode.label }}</span>
              </button>
            </div>
          </header>
          <div class="preview-viewport-frame" :data-viewport="example.widePreview ? previewViewport : 'full'">
            <ComponentPreview :example="example" />
          </div>
        </section>

        <CustomizeArchitecturePanel
          :example="example"
          :active-file-path="activeCustomizeFile?.path || ''"
          @inspect-file="handleInspectFile"
        />
      </div>

      <section
        id="detail-source-section"
        ref="sourceSection"
        class="detail-panel detail-source detail-source-customize"
        :class="{ 'detail-source-expanded': sourceExpanded, 'detail-source-fullscreen': sourceFullscreen }"
        :role="sourceFullscreen ? 'dialog' : undefined"
        :aria-modal="sourceFullscreen ? 'true' : undefined"
        aria-labelledby="detail-source"
      >
        <header class="flex-wrap">
          <div class="d-flex align-items-center gap-2">
            <h2 id="detail-source"><i class="pi pi-code" aria-hidden="true"></i> Vue source</h2>
            <span v-if="sourceFullscreen" class="detail-fullscreen-name">{{ example.name }}</span>
            <span v-if="hasWorkspace" class="detail-file-count">{{ example.workspaceFiles.length }} files</span>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-2">
            <Button
              v-if="!sourceFullscreen"
              unstyled
              type="button"
              :aria-expanded="sourceOpen"
              aria-controls="detail-source-code"
              class="text-button"
              @click="sourceOpen = !sourceOpen"
            >
              <i class="pi" :class="sourceOpen ? 'pi-eye-slash' : 'pi-eye'" aria-hidden="true"></i>
              <span>{{ sourceOpen ? 'Hide source' : 'Show source' }}</span>
            </Button>
            <Button
              v-if="sourceOpen && !sourceFullscreen"
              unstyled
              type="button"
              aria-controls="detail-source-code"
              class="text-button"
              @click="sourceExpanded = !sourceExpanded"
            >
              <i class="pi" :class="sourceExpanded ? 'pi-compress' : 'pi-expand'" aria-hidden="true"></i>
              <span>{{ sourceExpanded ? 'Collapse' : 'Expand' }}</span>
            </Button>
            <Button
              unstyled
              type="button"
              class="text-button"
              :aria-pressed="sourceFullscreen"
              :title="sourceFullscreen ? 'Exit fullscreen (Esc)' : 'View source fullscreen'"
              @click="toggleFullscreen"
            >
              <i class="pi" :class="sourceFullscreen ? 'pi-window-minimize' : 'pi-window-maximize'" aria-hidden="true"></i>
              <span>{{ sourceFullscreen ? 'Exit fullscreen' : 'Fullscreen' }}</span>
            </Button>
            <CopyCodeButton
              :source="copySource"
              :label="copyLabel"
              @failed="sourceOpen = true"
            />
            <Button
              v-if="hasWorkspace"
              unstyled
              type="button"
              class="text-button zip-download-button"
              @click="downloadWorkspaceZip(example)"
            >
              <i class="pi pi-download" aria-hidden="true"></i>
              <span>Download ZIP</span>
            </Button>
          </div>
        </header>
        <CustomizeSourceViewer
          ref="customizeViewer"
          :source="example.sourceCode"
          :sections="example.sourceSections"
          :files="example.workspaceFiles"
          :external-dependencies="example.externalDependencies"
          :file-notes="example.fileNotes"
          :open="sourceOpen"
          @select-file="activeCustomizeFile = $event"
        />
      </section>
    </div>

    <div v-else :key="example.id" class="detail-grid" :class="{ 'detail-grid-wide': example.widePreview }">
      <section class="detail-panel" aria-labelledby="detail-preview">
        <header><h2 id="detail-preview"><i class="pi pi-eye" aria-hidden="true"></i> Live preview</h2></header>
        <ComponentPreview :example="example" />
      </section>
      <section
        class="detail-panel detail-source"
        :class="{ 'detail-source-fullscreen': sourceFullscreen }"
        :role="sourceFullscreen ? 'dialog' : undefined"
        :aria-modal="sourceFullscreen ? 'true' : undefined"
        aria-labelledby="detail-source"
      >
        <header class="flex-wrap">
          <div class="d-flex align-items-center gap-2">
            <h2 id="detail-source"><i class="pi pi-code" aria-hidden="true"></i> Vue source</h2>
            <span v-if="sourceFullscreen" class="detail-fullscreen-name">{{ example.name }}</span>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-2">
            <Button
              unstyled
              type="button"
              class="text-button"
              :aria-pressed="sourceFullscreen"
              :title="sourceFullscreen ? 'Exit fullscreen (Esc)' : 'View source fullscreen'"
              @click="toggleFullscreen"
            >
              <i class="pi" :class="sourceFullscreen ? 'pi-window-minimize' : 'pi-window-maximize'" aria-hidden="true"></i>
              <span>{{ sourceFullscreen ? 'Exit fullscreen' : 'Fullscreen' }}</span>
            </Button>
            <CopyCodeButton
              :source="copySource"
              :label="copyLabel"
            />
          </div>
        </header>
        <CodeViewer :source="example.sourceCode" />
      </section>
    </div>
  </template>

  <section v-else class="empty-state detail-empty">
    <span class="empty-icon"><i class="pi pi-search" aria-hidden="true"></i></span>
    <h1>Component not found</h1>
    <p>This address doesn’t match a component in the library.</p>
    <RouterLink class="primary-action" :to="galleryLocation()">Browse components</RouterLink>
  </section>
</template>
