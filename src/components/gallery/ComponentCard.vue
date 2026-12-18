<script setup>
import { computed, ref } from 'vue'
import { categories, findFramework } from '../../data/componentRegistry'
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
const workspaceCount = computed(() => props.example.workspaceFiles?.length ?? 0)
const isWorkspace = computed(() => workspaceCount.value > 1)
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
        <span v-if="isWorkspace" class="card-file-count">{{ workspaceCount }} ไฟล์</span>
      </div>
      <p>{{ example.description }}</p>
    </header>

    <div class="card-demo" :class="{ 'is-source': !isWorkspace && showSource }">
      <ComponentPreview :example="example" :aria-hidden="!isWorkspace && showSource" :inert="!isWorkspace && showSource" />
      <CodeViewer v-if="!isWorkspace && showSource" :source="example.sourceCode" />
    </div>

    <footer class="gallery-card-footer">
      <template v-if="isWorkspace">
        <div class="card-tabs">
          <RouterLink
            class="text-button"
            :to="{ name: 'component', params: { id: example.id }, query: { tab: 'code' } }"
          >
            <i class="bi bi-code-slash" aria-hidden="true"></i>
            <span>Code</span>
          </RouterLink>
          <RouterLink
            class="text-button"
            :to="{ name: 'component', params: { id: example.id }, query: { tab: 'setup' } }"
          >
            <i class="bi bi-book" aria-hidden="true"></i>
            <span>Setup</span>
          </RouterLink>
        </div>
        <div class="card-actions">
          <button
            type="button"
            class="text-button copy-button card-zip-button"
            @click="downloadWorkspaceZip(example)"
          >
            <i class="bi bi-download" aria-hidden="true"></i>
            <span>Download ZIP</span>
          </button>
        </div>
      </template>

      <template v-else>
        <div class="card-tabs" role="group" :aria-label="`${example.name} display`">
          <button class="text-button" type="button" :aria-pressed="!showSource" @click="showSource = false">
            <i class="pi pi-eye" aria-hidden="true"></i>
            Preview
          </button>
          <button class="text-button" type="button" :aria-pressed="showSource" @click="showSource = true">
            <i class="pi pi-code" aria-hidden="true"></i>
            Source
          </button>
        </div>
        <div class="card-actions">
          <CopyCodeButton
            :source="example.sourceCode"
            @failed="showSource = true"
          />
          <a
            v-if="example.documentationUrl"
            class="icon-button docs-button"
            :href="example.documentationUrl"
            :aria-label="`${framework.name} ${example.name} documentation`"
            title="Official documentation"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i class="pi pi-arrow-up-right" aria-hidden="true"></i>
          </a>
        </div>
      </template>
    </footer>
  </article>
</template>
