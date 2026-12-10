<script setup>
import { computed, ref } from 'vue'
import { categories, findFramework } from '../../data/componentRegistry'
import { customizeCategoryId } from '../../data/libraryAccess'
import { summarizeWorkspaceAnatomy } from '../../utils/workspaceAnatomy'
import { downloadWorkspaceZip } from '../../utils/workspaceDownload'
import ComponentPreview from './ComponentPreview.vue'
import CodeViewer from './CodeViewer.vue'
import CopyCodeButton from './CopyCodeButton.vue'

const props = defineProps({
  example: { type: Object, required: true },
})

const showSource = ref(false)
const framework = computed(() => findFramework(props.example.framework))
const category = computed(() => categories.find(item => item.id === props.example.category))
const isCustomize = computed(() => props.example.category === customizeCategoryId)
const workspaceCount = computed(() => props.example.workspaceFiles?.length ?? 0)
const isWorkspace = computed(() => workspaceCount.value > 1)
const anatomy = computed(() => (isWorkspace.value ? summarizeWorkspaceAnatomy(props.example) : null))
const stackLabel = computed(() => {
  if (!anatomy.value) return ''
  const hasBootstrap = anatomy.value.requirements.some(req => req.id === 'bootstrap')
  return hasBootstrap ? `${framework.value.name} + Bootstrap` : framework.value.name
})
</script>

<template>
  <article class="gallery-card" :class="{ 'gallery-card-wide': example.widePreview }" :aria-labelledby="`${example.id}-title`">
    <header class="gallery-card-header">
      <div class="card-heading">
        <span class="component-icon"><i class="pi" :class="category.icon" aria-hidden="true"></i></span>
        <h3 :id="`${example.id}-title`">
          <RouterLink :to="{ name: 'component', params: { id: example.id } }">{{ example.name }}</RouterLink>
        </h3>
        <span class="framework-badge" :data-framework="framework.id">{{ framework.name }}</span>
      </div>
      <p>{{ example.description }}</p>
    </header>

    <div v-if="anatomy" class="card-anatomy-strip">
      <span v-for="chip in anatomy.chips" :key="chip" class="anatomy-chip">{{ chip }}</span>
      <span class="anatomy-chip anatomy-chip-stack">{{ stackLabel }}</span>
    </div>

    <div class="card-demo" :class="{ 'is-source': showSource }">
      <ComponentPreview :example="example" :aria-hidden="showSource" :inert="showSource" />
      <CodeViewer v-if="showSource" :source="example.sourceCode" />
    </div>

    <footer class="gallery-card-footer">
      <div class="card-tabs" role="group" :aria-label="isCustomize ? `การแสดงผล ${example.name}` : `${example.name} display`">
        <button class="text-button" type="button" :aria-pressed="!showSource" @click="showSource = false">
          <i class="pi pi-eye" aria-hidden="true"></i>
          {{ isCustomize ? 'ตัวอย่าง' : 'Preview' }}
        </button>
        <button class="text-button" type="button" :aria-pressed="showSource" @click="showSource = true">
          <i class="pi pi-code" aria-hidden="true"></i>
          {{ isCustomize ? 'โค้ด' : 'Source' }}
        </button>
      </div>
      <div class="card-actions">
        <template v-if="isWorkspace">
          <RouterLink
            class="text-button workspace-files-pill"
            :to="{ name: 'component', params: { id: example.id } }"
            :title="isCustomize ? 'ดูภาพรวม คู่มือแก้ไข และไฟล์ทั้งหมด' : 'Inspect overview, edit guide, and workspace files'"
          >
            <i class="pi pi-folder-open" aria-hidden="true"></i>
            {{ isCustomize ? `คู่มือ & ${workspaceCount} ไฟล์` : `Guide & ${workspaceCount} files` }}
          </RouterLink>
          <button
            type="button"
            class="text-button copy-button card-zip-button"
            @click="downloadWorkspaceZip(example)"
          >
            <i class="pi pi-download" aria-hidden="true"></i>
            {{ isCustomize ? 'ดาวน์โหลด ZIP' : 'Download ZIP' }}
          </button>
        </template>
        <CopyCodeButton
          v-else
          :source="example.sourceCode"
          :label="isCustomize ? 'คัดลอกโค้ด' : 'Copy code'"
          :copied-label="isCustomize ? 'คัดลอกแล้ว!' : 'Copied!'"
          @failed="showSource = true"
        />
        <a
          v-if="example.documentationUrl"
          class="icon-button docs-button"
          :href="example.documentationUrl"
          :aria-label="isCustomize ? `เอกสารอ้างอิง ${example.name}` : `${framework.name} ${example.name} documentation`"
          :title="isCustomize ? 'เอกสารอ้างอิง' : 'Official documentation'"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i class="pi pi-arrow-up-right" aria-hidden="true"></i>
        </a>
      </div>
    </footer>
  </article>
</template>
