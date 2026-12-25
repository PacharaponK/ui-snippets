<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { useCopyTracker } from '../../utils/copyTracker'

// ตารางไฟล์ที่ต้องก็อปไปเว็บจริง: กดคัดลอกได้จากแถวเลย และจำว่าไฟล์ไหนก็อปแล้ว
const props = defineProps({
  /** รายการไฟล์ ({ sourcePath, destPath }[]) */
  files: { type: Array, required: true },
  /** ไฟล์ทั้งหมดของ workspace ({ path, sourceCode }[]) */
  workspaceFiles: { type: Array, default: () => [] },
})

const emit = defineEmits(['inspect'])

const { stateOf, mark, unmark } = useCopyTracker()

const STATE_META = {
  todo: { label: 'ยังไม่ก็อป', icon: 'bi-circle' },
  copied: { label: 'ก็อปแล้ว', icon: 'bi-check-circle-fill' },
  outdated: { label: 'มีเวอร์ชันใหม่', icon: 'bi-arrow-repeat' },
}

const sources = computed(() => new Map(props.workspaceFiles.map(file => [file.path, file.sourceCode])))
const rows = computed(() => props.files.map(file => {
  const source = sources.value.get(file.sourcePath) ?? ''
  const state = stateOf(file.sourcePath, source)
  return { ...file, source, state, ...STATE_META[state], isShared: file.sourcePath.startsWith('shared/') }
}))

const countOf = state => rows.value.filter(row => row.state === state).length
const copiedCount = computed(() => countOf('copied'))
const outdatedCount = computed(() => countOf('outdated'))
const onlyPending = ref(false)
const visibleRows = computed(() => (onlyPending.value ? rows.value.filter(row => row.state !== 'copied') : rows.value))

const justCopied = ref('')
const copyFailed = ref(false)
let resetTimer
onUnmounted(() => clearTimeout(resetTimer))

async function copyRow(row) {
  try {
    await navigator.clipboard.writeText(row.source)
    copyFailed.value = false
    mark(row.sourcePath, row.source)
    clearTimeout(resetTimer)
    justCopied.value = row.sourcePath
    resetTimer = setTimeout(() => { justCopied.value = '' }, 2000)
  } catch {
    copyFailed.value = true
  }
}

function toggleRow(row) {
  if (row.state === 'copied') unmark([row.sourcePath])
  else mark(row.sourcePath, row.source)
}
</script>

<template>
  <div class="copy-progress d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
    <div class="d-flex flex-wrap align-items-center gap-2" role="status">
      <span class="fw-semibold">ก็อปแล้ว {{ copiedCount }} / {{ rows.length }} ไฟล์</span>
      <span v-if="outdatedCount" class="copy-state" data-state="outdated">มีเวอร์ชันใหม่ {{ outdatedCount }} ไฟล์</span>
      <span v-if="copyFailed" class="text-danger">คัดลอกอัตโนมัติไม่ได้ กด "เปิดโค้ด" แล้วเลือกคัดลอกเอง</span>
    </div>
    <div class="d-flex flex-wrap align-items-center gap-3">
      <label class="d-inline-flex align-items-center gap-2 mb-0">
        <input v-model="onlyPending" type="checkbox" class="form-check-input mt-0" />
        <span>แสดงเฉพาะที่ต้องก็อป</span>
      </label>
      <button
        v-if="copiedCount || outdatedCount"
        type="button"
        class="btn btn-link btn-sm p-0 text-decoration-none"
        @click="unmark(files.map(file => file.sourcePath))"
      >
        ล้างเครื่องหมาย
      </button>
    </div>
  </div>

  <div class="table-responsive">
    <table class="copy-table">
      <thead>
        <tr>
          <th scope="col">สถานะ</th>
          <th scope="col">วางที่ (ในโปรเจกต์เว็บ)</th>
          <th scope="col" class="text-end">โค้ดต้นฉบับ</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in visibleRows" :key="row.sourcePath">
          <td class="text-nowrap">
            <button
              type="button"
              class="copy-state"
              :data-state="row.state"
              :aria-pressed="row.state === 'copied'"
              :title="row.state === 'copied' ? 'คลิกเพื่อเอาเครื่องหมายออก' : 'คลิกเพื่อทำเครื่องหมายว่าก็อปแล้ว'"
              @click="toggleRow(row)"
            >
              <i class="bi" :class="row.icon" aria-hidden="true"></i>
              <span>{{ row.label }}</span>
            </button>
          </td>
          <td>
            <code>{{ row.destPath }}</code>
            <span v-if="row.isShared" class="copy-shared ms-2">ใช้ร่วมกันหลายหน้า</span>
          </td>
          <td class="text-end text-nowrap">
            <div class="d-inline-flex gap-2">
              <button type="button" class="copy-btn is-primary" @click="copyRow(row)">
                <i class="bi" :class="justCopied === row.sourcePath ? 'bi-check2' : 'bi-copy'" aria-hidden="true"></i>
                <span>{{ justCopied === row.sourcePath ? 'คัดลอกแล้ว' : 'คัดลอก' }}</span>
              </button>
              <button type="button" class="copy-btn" @click="emit('inspect', row.sourcePath)">เปิดโค้ด</button>
            </div>
          </td>
        </tr>
        <tr v-if="!visibleRows.length">
          <td colspan="3" class="text-center py-3">ก็อปครบทุกไฟล์แล้ว</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="copy-hint mb-0 mt-2">
    เครื่องหมายเก็บไว้ในเบราว์เซอร์นี้ ไฟล์ใน <code>shared/</code> ที่ก็อปจากหน้าอื่นแล้วจะขึ้นว่าก็อปแล้วให้เอง
    และถ้าต้นฉบับเปลี่ยนภายหลังจะขึ้นว่า "มีเวอร์ชันใหม่"
  </p>
</template>

<style scoped>
.copy-progress,
.copy-hint {
  color: var(--muted);
  font-size: 0.78rem;
}

.copy-progress .fw-semibold {
  color: var(--ink);
}

.copy-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;
}

.copy-table th {
  padding: 0.45rem 0.6rem;
  border-bottom: 1px solid var(--line);
  color: var(--subtle);
  font-size: 0.7rem;
  font-weight: 700;
  white-space: nowrap;
}

.copy-table td {
  padding: 0.4rem 0.6rem;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  vertical-align: middle;
}

.copy-table code,
.copy-hint code {
  color: var(--ink);
  font-family: var(--font-code);
  font-size: 0.72rem;
}

.copy-shared {
  color: var(--subtle);
  font-size: 0.68rem;
  white-space: nowrap;
}

.copy-state,
.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--line);
  border-radius: 0.42rem;
  background: transparent;
  color: var(--muted);
  font-size: 0.72rem;
  font-weight: 600;
}

.copy-state {
  border-radius: 999px;
}

.copy-state[data-state='copied'] {
  border-color: #a7f3d0;
  background: #ecfdf5;
  color: #047857;
}

.copy-state[data-state='outdated'] {
  border-color: #fcd34d;
  background: #fffbeb;
  color: #92400e;
}

.copy-btn:hover {
  border-color: #c5bdf8;
  color: var(--accent-strong);
}

.copy-btn.is-primary {
  border-color: #dedafc;
  background: var(--accent-light);
  color: var(--accent-strong);
}

.copy-btn.is-primary:hover {
  background: #e3dfff;
}

/* จอแคบ: วางแต่ละไฟล์เป็นบล็อก ให้ปุ่มคัดลอกมองเห็นโดยไม่ต้องเลื่อนแนวนอน */
@media (max-width: 767.98px) {
  .copy-table,
  .copy-table tbody {
    display: block;
  }

  .copy-table thead {
    display: none;
  }

  .copy-table tr {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.4rem;
    padding: 0.6rem 0;
    border-bottom: 1px solid var(--line);
  }

  .copy-table td {
    padding: 0;
    border: 0;
  }

  .copy-table td:nth-child(2),
  .copy-table td[colspan] {
    grid-row: 1;
    grid-column: 1 / -1;
    overflow-wrap: anywhere;
  }
}
</style>
