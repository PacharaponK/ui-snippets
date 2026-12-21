<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  files: { type: Array, required: true },
  selectedPath: { type: String, required: true },
  matchCountsByPath: { type: Object, default: () => ({}) },
  fileNotes: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['select'])

const collapsedFolders = ref(new Set())

const ROLE_SORT_ORDER = {
  entry: 0,
  component: 1,
  composable: 2,
  module: 3,
  mock: 4,
  tokens: 5,
  shared: 6,
}

const treeNodes = computed(() => {
  const root = { folders: new Map(), files: [] }

  for (const file of props.files) {
    const parts = file.path.split('/')
    let cursor = root
    for (let i = 0; i < parts.length - 1; i += 1) {
      const folderName = parts[i]
      const folderPath = parts.slice(0, i + 1).join('/')
      if (!cursor.folders.has(folderName)) {
        cursor.folders.set(folderName, {
          type: 'folder',
          name: folderName,
          path: folderPath,
          folders: new Map(),
          files: [],
        })
      }
      cursor = cursor.folders.get(folderName)
    }
    cursor.files.push({ type: 'file', ...file })
  }

  function flatten(node, depth = 0) {
    const folderList = Array.from(node.folders.values()).sort((a, b) => {
      if (a.name === 'shared' && b.name !== 'shared') return 1
      if (b.name === 'shared' && a.name !== 'shared') return -1
      return a.name.localeCompare(b.name)
    })

    const fileList = [...node.files].sort((a, b) => {
      const rankA = ROLE_SORT_ORDER[a.role] ?? 9
      const rankB = ROLE_SORT_ORDER[b.role] ?? 9
      if (rankA !== rankB) return rankA - rankB
      return a.name.localeCompare(b.name)
    })

    const rows = []
    for (const folder of folderList) {
      const isExpanded = !collapsedFolders.value.has(folder.path)
      rows.push({
        type: 'folder',
        name: folder.name,
        path: folder.path,
        depth,
        expanded: isExpanded,
      })
      if (isExpanded) {
        rows.push(...flatten(folder, depth + 1))
      }
    }
    for (const file of fileList) {
      rows.push({ ...file, depth })
    }
    return rows
  }

  return flatten(root)
})

watch(
  () => props.selectedPath,
  path => {
    if (!path) return
    const parts = path.split('/')
    let changed = false
    const next = new Set(collapsedFolders.value)
    for (let i = 0; i < parts.length - 1; i += 1) {
      const folderPath = parts.slice(0, i + 1).join('/')
      if (next.has(folderPath)) {
        next.delete(folderPath)
        changed = true
      }
    }
    if (changed) collapsedFolders.value = next
  },
)

function toggleFolder(folderPath) {
  const next = new Set(collapsedFolders.value)
  if (next.has(folderPath)) next.delete(folderPath)
  else next.add(folderPath)
  collapsedFolders.value = next
}

function fileIconClass(file) {
  if (file.language === 'vue') return 'bi-file-earmark-code tree-icon-vue'
  if (file.language === 'css') return 'bi-filetype-css tree-icon-css'
  if (file.language === 'json') return 'bi-translate tree-icon-json'
  if (file.role === 'mock') return 'bi-database tree-icon-mock'
  return 'bi-filetype-js tree-icon-js'
}

// Highlight only high-signal roles so the tree stays calm and scannable
const roleBadges = {
  entry: 'entry',
  mock: 'seed',
  tokens: 'theme',
  locale: 'i18n',
}
</script>

<template>
  <aside class="workspace-tree" aria-label="Workspace files">
    <div class="workspace-tree-header d-none d-lg-flex">
      <span class="workspace-tree-title">Explorer</span>
      <span class="workspace-tree-total">{{ files.length }} ไฟล์</span>
    </div>

    <div class="workspace-tree-mobile d-lg-none">
      <label class="visually-hidden" for="workspace-file-select">เลือกไฟล์</label>
      <select
        id="workspace-file-select"
        class="form-select form-select-sm workspace-mobile-select"
        :value="selectedPath"
        @change="emit('select', $event.target.value)"
      >
        <option v-for="file in files" :key="file.path" :value="file.path">
          {{ file.path }}{{ matchCountsByPath[file.path] ? ` (${matchCountsByPath[file.path]})` : '' }}
        </option>
      </select>
    </div>

    <ul class="workspace-tree-list d-none d-lg-block" role="tree" aria-label="Project files">
      <li v-for="node in treeNodes" :key="node.path" role="none">
        <button
          v-if="node.type === 'folder'"
          type="button"
          class="tree-row tree-folder"
          :class="{ 'is-nested': node.depth > 0 }"
          role="treeitem"
          :aria-expanded="node.expanded"
          :style="{ '--tree-depth': node.depth }"
          @click="toggleFolder(node.path)"
        >
          <i class="bi" :class="node.expanded ? 'bi-chevron-down' : 'bi-chevron-right'" aria-hidden="true"></i>
          <i class="bi" :class="node.expanded ? 'bi-folder2-open' : 'bi-folder2'" aria-hidden="true"></i>
          <span class="tree-name">{{ node.name }}</span>
        </button>

        <button
          v-else
          type="button"
          class="tree-row tree-file"
          role="treeitem"
          :aria-selected="selectedPath === node.path"
          :class="{ 'is-selected': selectedPath === node.path, 'is-nested': node.depth > 0 }"
          :style="{ '--tree-depth': node.depth }"
          :title="fileNotes[node.path] || node.path"
          @click="emit('select', node.path)"
        >
          <i class="bi" :class="fileIconClass(node)" aria-hidden="true"></i>
          <span class="tree-name">{{ node.name }}</span>
          <span v-if="matchCountsByPath[node.path]" class="tree-match-badge">
            {{ matchCountsByPath[node.path] }}
          </span>
          <span v-else-if="roleBadges[node.role]" class="tree-role-badge" :data-role="node.role">
            {{ roleBadges[node.role] }}
          </span>
        </button>
      </li>
    </ul>
  </aside>
</template>
