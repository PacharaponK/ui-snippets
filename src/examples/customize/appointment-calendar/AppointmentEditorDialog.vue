<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { formatTime } from '../shared/dateUtils'
import { bookingStatuses, departments, meetingTopics, staff, statuses } from '../shared/scheduleData'
import { lastMinute, lunchStart, times } from './calendarSeedData'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  initialDraft: { type: Object, default: null },
  onSave: { type: Function, required: true },
})

const emit = defineEmits(['update:visible'])

// === สถานะฟอร์มและข้อความหัวข้อ ===
const uid = useId()
const dialogPt = { root: { class: 'schedule-theme', style: { fontFamily: 'var(--sched-font)' } } }
const draft = ref(null)
const error = ref('')

watch(
  () => [props.visible, props.initialDraft],
  ([isOpen, nextDraft]) => {
    if (!isOpen || !nextDraft) return
    const isBlockedDraft = nextDraft.status === 'blocked'
    draft.value = {
      department: isBlockedDraft ? '' : 'Marketing',
      location: isBlockedDraft ? '' : 'ROOM101',
      langPair: 'EN ↔ TH',
      phone: '',
      note: '',
      ...nextDraft,
      service: isBlockedDraft ? '' : nextDraft.service || meetingTopics[0].service,
    }
    error.value = ''
  },
  { immediate: true },
)

const isBlock = computed(() => draft.value?.status === 'blocked')
const editorTitle = computed(() => {
  if (isBlock.value) return draft.value?.id ? 'แก้ไขช่วงเวลาปิดรับจอง' : 'ปิดช่วงเวลา'
  return draft.value?.id ? 'แก้ไขการจองล่าม' : 'จองล่ามใหม่'
})
const editorSubtitle = computed(() => {
  if (isBlock.value) return 'กันช่วงเวลาที่ล่ามไม่พร้อมปฏิบัติงานในตาราง'
  return draft.value?.id ? 'ปรับปรุงรายละเอียดการจองล่ามในตาราง' : 'เพิ่มรายการจองล่ามใหม่ลงในตาราง'
})
const saveLabel = computed(() => {
  if (draft.value?.id) return 'บันทึกการเปลี่ยนแปลง'
  return isBlock.value ? 'บันทึกช่วงไม่ว่าง' : 'บันทึกการจอง'
})

// === การส่งข้อมูลและปรับเวลาอัตโนมัติ ===
function onTopicChange(service) {
  if (!draft.value) return
  draft.value.service = service
  const match = meetingTopics.find(item => item.service === service)
  if (match) {
    const cap = draft.value.start < lunchStart ? lunchStart : lastMinute
    draft.value.end = Math.min(cap, draft.value.start + match.duration)
  }
}

function submit() {
  if (!draft.value) return
  const result = props.onSave({
    ...draft.value,
    name: draft.value.name.trim(),
    service: (draft.value.service ?? '').trim(),
    department: (draft.value.department ?? '').trim(),
    location: (draft.value.location ?? '').trim(),
  })
  if (!result.ok) {
    error.value = result.error
    return
  }
  emit('update:visible', false)
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :style="{ width: 'min(30rem, 94vw)' }"
    :pt="dialogPt"
    class="schedule-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div>
        <div class="dialog-title-text">{{ editorTitle }}</div>
        <div class="dialog-subtitle">{{ editorSubtitle }}</div>
      </div>
    </template>

    <form v-if="draft" class="d-grid gap-3" @submit.prevent="submit">
      <template v-if="isBlock">
        <div>
          <label class="form-label" :for="`${uid}-reason`">เหตุผล</label>
          <input
            :id="`${uid}-reason`"
            v-model="draft.name"
            class="form-control"
            placeholder="พักกลางวัน / เตรียมคำศัพท์ / แปลเอกสาร..."
            required
            autofocus
          >
        </div>
      </template>

      <template v-else>
        <div>
          <label class="form-label" :for="`${uid}-topic`">หัวข้อการประชุม / กิจกรรม</label>
          <select
            :id="`${uid}-topic`"
            :value="draft.service"
            class="form-select"
            @change="onTopicChange($event.target.value)"
          >
            <option v-for="topic in meetingTopics" :key="topic.service" :value="topic.service">
              {{ topic.label }}
            </option>
          </select>
        </div>
        <div>
          <label class="form-label" :for="`${uid}-name`">ชื่อผู้จอง</label>
          <input
            :id="`${uid}-name`"
            v-model="draft.name"
            class="form-control"
            placeholder="กรอกชื่อผู้จองหรือเบอร์ภายใน..."
            required
          >
        </div>
      </template>

      <div class="row g-2">
        <div class="col">
          <label class="form-label" :for="`${uid}-date`">วันที่</label>
          <input :id="`${uid}-date`" v-model="draft.date" type="date" class="form-control" required>
        </div>
        <div class="col">
          <label class="form-label" :for="`${uid}-staff`">ล่าม</label>
          <select :id="`${uid}-staff`" v-model="draft.staffId" class="form-select">
            <option v-for="person in staff" :key="person.id" :value="person.id">{{ person.name }}</option>
          </select>
        </div>
      </div>

      <div class="row g-2">
        <div class="col">
          <label class="form-label" :for="`${uid}-start`">เวลาเริ่ม</label>
          <select :id="`${uid}-start`" v-model="draft.start" class="form-select">
            <option v-for="time in times.slice(0, -1)" :key="time" :value="time">{{ formatTime(time) }}</option>
          </select>
        </div>
        <div class="col">
          <label class="form-label" :for="`${uid}-end`">เวลาสิ้นสุด</label>
          <select :id="`${uid}-end`" v-model="draft.end" class="form-select">
            <option v-for="time in times.slice(1)" :key="time" :value="time">{{ formatTime(time) }}</option>
          </select>
        </div>
      </div>

      <template v-if="!isBlock">
        <div class="row g-2">
          <div class="col">
            <label class="form-label" :for="`${uid}-department`">แผนก</label>
            <select :id="`${uid}-department`" v-model="draft.department" class="form-select">
              <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
            </select>
          </div>
          <div class="col">
            <label class="form-label" :for="`${uid}-location`">ห้อง / สถานที่</label>
            <input :id="`${uid}-location`" v-model="draft.location" class="form-control" placeholder="ROOM101">
          </div>
        </div>

        <div>
          <span class="form-label d-block">สถานะการจอง</span>
          <div class="d-flex flex-wrap gap-2">
            <button
              v-for="status in bookingStatuses"
              :key="status"
              type="button"
              class="status-toggle-pill"
              :class="{ 'is-selected': draft.status === status }"
              :data-status="status"
              @click="draft.status = status"
            >
              <span class="status-toggle-dot"></span>
              <span>{{ statuses[status] }}</span>
            </button>
          </div>
        </div>
      </template>

      <p v-else class="dialog-helper-text mb-0">
        ช่วงเวลาที่ปิดจะแสดงเป็นแถบสีเทาและไม่สามารถจองซ้อนได้
      </p>

      <p v-if="error" role="alert" class="text-danger small mb-0">{{ error }}</p>

      <div class="dialog-footer-bar d-flex justify-content-end flex-wrap gap-2">
        <Button unstyled type="button" class="schedule-button" label="ยกเลิก" @click="emit('update:visible', false)" />
        <Button unstyled type="submit" class="schedule-button schedule-primary" :label="saveLabel" />
      </div>
    </form>
  </Dialog>
</template>

<style scoped>
/* === ปุ่มเลือกสถานะและคำอธิบาย === */
.status-toggle-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.9rem;
  border: 1px solid var(--sched-control-border);
  border-radius: 999px;
  background: var(--sched-surface);
  color: var(--sched-text);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.status-toggle-pill.is-selected {
  border-color: var(--status-dot);
  background: var(--status-fill);
  color: var(--status-title);
}

.status-toggle-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: var(--status-dot);
}

.dialog-helper-text {
  color: var(--sched-muted);
  font-size: 0.74rem;
}
</style>
