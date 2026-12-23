<script setup>
import { computed, onUnmounted, ref, watch } from 'vue'
import { parseUnifiedDiff } from '../../utils/unifiedDiff'

const props = defineProps({
  entries: { type: Array, default: () => [] },
  workspacePaths: { type: Array, default: () => [] },
  resetKey: { type: String, default: '' },
})

const emit = defineEmits(['inspect-file'])

const openDiffFiles = ref({})
const filterToWorkspace = ref({})
const copiedKey = ref('')
let copyTimer

onUnmounted(() => clearTimeout(copyTimer))

watch(() => props.resetKey, () => {
  openDiffFiles.value = {}
  filterToWorkspace.value = {}
})

const workspacePathSet = computed(() => new Set(props.workspacePaths || []))

function diffKey(entryId, filePath) {
  return `${entryId}::${filePath}`
}

function getFileDiff(entry, filePath) {
  return entry.fileDiffs?.[filePath] || null
}

function matchingWorkspaceFiles(entry) {
  return (entry.files || []).filter(fp => workspacePathSet.value.has(fp))
}

function visibleFiles(entry) {
  const all = entry.files || []
  if (filterToWorkspace.value[entry.id]) {
    const matched = matchingWorkspaceFiles(entry)
    if (matched.length) return matched
  }
  return all
}

function entryDiffFiles(entry) {
  return visibleFiles(entry).filter(filePath => Boolean(getFileDiff(entry, filePath)?.patch))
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

function toggleWorkspaceFilter(entryId) {
  filterToWorkspace.value = {
    ...filterToWorkspace.value,
    [entryId]: !filterToWorkspace.value[entryId],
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

async function copyText(key, text) {
  try {
    await navigator.clipboard?.writeText(text)
    clearTimeout(copyTimer)
    copiedKey.value = key
    copyTimer = setTimeout(() => { copiedKey.value = '' }, 2000)
  } catch {
    // Clipboard unavailable
  }
}
</script>

<template>
  <div class="d-grid gap-2">
    <div v-for="entry in entries" :key="entry.id || `${entry.date}-${entry.title}`" class="handoff-log-box">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
        <div class="d-flex flex-wrap align-items-center gap-2 min-w-0">
          <code class="shape-name">{{ entry.date }}</code>
          <code v-if="entry.baseCommit && entry.headCommit" class="diff-commit-pill">
            <i class="bi bi-git" aria-hidden="true"></i>
            {{ entry.baseCommit }}..{{ entry.headCommit }}
          </code>
          <span class="fw-semibold" style="font-size: 0.78rem">{{ entry.title }}</span>
        </div>

        <div v-if="entryDiffFiles(entry).length" class="d-flex flex-wrap align-items-center gap-2 flex-shrink-0">
          <button
            v-if="matchingWorkspaceFiles(entry).length && matchingWorkspaceFiles(entry).length < (entry.files || []).length"
            type="button"
            class="diff-filter-btn"
            :class="{ 'is-active': filterToWorkspace[entry.id] }"
            @click="toggleWorkspaceFilter(entry.id)"
          >
            <i class="bi bi-funnel" aria-hidden="true"></i>
            {{
              filterToWorkspace[entry.id]
                ? `แสดงทุกไฟล์ (${entry.files.length})`
                : `เฉพาะหน้านี้ (${matchingWorkspaceFiles(entry).length})`
            }}
          </button>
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
        <template v-for="filePath in visibleFiles(entry)" :key="filePath">
          <button
            v-if="getFileDiff(entry, filePath)?.patch"
            type="button"
            class="handoff-log-file handoff-log-file-btn"
            :class="{
              'is-open': isDiffOpen(entry.id, filePath),
              'is-in-workspace': workspacePathSet.has(filePath),
            }"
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
                @click="emit('inspect-file', filePath)"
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
</template>

<style scoped>
.shape-name {
  padding: 0.12rem 0.45rem;
  border: 1px solid #c7d2fe;
  border-radius: 0.35rem;
  background: #eef2ff;
  color: #4338ca;
  font-size: 0.7rem;
  font-weight: 600;
}

.api-notes-list {
  padding-left: 1.15rem;
  color: var(--muted, #475569);
  font-size: 0.74rem;
  line-height: 1.5;
}

.setup-note {
  color: var(--muted, #475569);
  font-size: 0.72rem;
  line-height: 1.45;
}

.handoff-log-box {
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--line, #e2e8f0);
  border-radius: 0.55rem;
  background: var(--surface, #f8fafc);
}

.handoff-log-file {
  padding: 0.12rem 0.42rem;
  border: 1px solid var(--line, #e2e8f0);
  border-radius: 0.35rem;
  background: var(--white, #ffffff);
  font-size: 0.68rem;
}

.handoff-log-file-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  color: var(--ink, #0f172a);
  font-family: var(--font-code);
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}

.handoff-log-file-btn.is-in-workspace {
  border-color: #c7d2fe;
}

.handoff-log-file-btn:hover {
  border-color: var(--accent, #4f46e5);
  background: #f5f3ff;
}

.handoff-log-file-btn.is-open {
  border-color: var(--accent, #4f46e5);
  background: #eef2ff;
  color: var(--accent-strong, #4338ca);
}

.diff-commit-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.1rem 0.42rem;
  border: 1px solid var(--line, #e2e8f0);
  border-radius: 0.35rem;
  background: var(--white, #ffffff);
  color: var(--muted, #64748b);
  font-size: 0.66rem;
}

.diff-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  padding: 0.2rem 0.5rem;
  border: 1px solid var(--line, #e2e8f0);
  border-radius: 0.4rem;
  background: var(--white, #ffffff);
  color: var(--muted, #475569);
  font-size: 0.67rem;
  font-weight: 600;
  cursor: pointer;
}

.diff-filter-btn:hover,
.diff-filter-btn.is-active {
  border-color: #818cf8;
  background: #f5f3ff;
  color: #4338ca;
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
  border: 1px solid var(--line, #e2e8f0);
  border-radius: 0.5rem;
  background: var(--white, #ffffff);
}

.git-diff-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.42rem 0.65rem;
  border-bottom: 1px solid var(--line, #e2e8f0);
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
  color: var(--ink, #0f172a);
  font-size: 0.72rem;
  font-weight: 650;
}

.git-diff-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.16rem 0.46rem;
  border: 1px solid var(--line, #e2e8f0);
  border-radius: 0.35rem;
  background: var(--white, #ffffff);
  color: var(--muted, #475569);
  font-size: 0.66rem;
  font-weight: 600;
  cursor: pointer;
}

.git-diff-action-btn:hover {
  border-color: var(--accent, #4f46e5);
  color: var(--accent-strong, #4338ca);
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
