<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import Textarea from 'primevue/textarea'
import ToggleSwitch from 'primevue/toggleswitch'
import { addDays, dateKey, formatRange, formatTime, longThaiDate, parseDateKey, shortThaiDate } from '../shared/dateUtils'
import { bookingStatuses, departments, meetingTopics, staff, statuses } from '../shared/scheduleData'
import { lastMinute, lunchEnd, lunchStart, times } from './calendarSeedData'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  initialDraft: { type: Object, default: null },
  onSave: { type: Function, required: true },
  roleMode: { type: String, default: 'manager' },
})

const emit = defineEmits(['update:visible'])

// === สถานะฟอร์มและข้อความหัวข้อ ===
const uid = useId()
const formId = `${uid}-editor-form`
const draft = ref(null)
const error = ref('')

const startTimeOptions = times.slice(0, -1).map(value => ({ label: formatTime(value), value }))
const endTimeOptions = times.slice(1).map(value => ({ label: formatTime(value), value }))
const statusOptions = bookingStatuses.map(value => ({ label: statuses[value], value }))
const staffOptions = staff.map(person => ({
  ...person,
  customerLabel: `${person.name} · ${person.roleLabel}`,
}))

watch(
  () => [props.visible, props.initialDraft],
  ([isOpen, nextDraft]) => {
    if (!isOpen || !nextDraft) return
    const isBlockedDraft = nextDraft.status === 'blocked'
    draft.value = {
      department: isBlockedDraft ? '' : 'Marketing',
      location: isBlockedDraft ? '' : 'ROOM101',
      phone: '',
      note: '',
      isPrivate: false,
      ...nextDraft,
      service: isBlockedDraft ? '' : nextDraft.service || meetingTopics[0].service,
    }
    error.value = ''
  },
  { immediate: true },
)

const isBlock = computed(() => draft.value?.status === 'blocked')
const isCustomerForm = computed(() => props.roleMode === 'customer' && !isBlock.value)

const editorTitle = computed(() => {
  if (isBlock.value) return draft.value?.id ? 'แก้ไขช่วงเวลาปิดรับจอง' : 'ปิดช่วงเวลา'
  return draft.value?.id ? 'แก้ไขการจองล่าม' : 'จองล่ามใหม่'
})
const editorSubtitle = computed(() => {
  if (isBlock.value) return 'กันช่วงเวลาที่ล่ามไม่พร้อมปฏิบัติงานในตาราง'
  if (isCustomerForm.value) return 'เลือกประเภทงาน ล่าม และช่วงเวลาที่สะดวก'
  return draft.value?.id ? `แก้ไขรายละเอียดรหัส ${draft.value.code}` : 'เพิ่มรายการจองล่ามใหม่ลงในตาราง'
})
const saveLabel = computed(() => {
  if (isCustomerForm.value) return 'ยืนยันการจอง'
  if (draft.value?.id) return 'บันทึกการแก้ไข'
  return isBlock.value ? 'บันทึกช่วงไม่ว่าง' : 'บันทึกการจอง'
})

// === ตัวเลือกวันที่แบบภาษาไทย (พ.ศ.) ±30 วันรอบวันที่ของรายการ ===
const dateOptions = computed(() => {
  if (!draft.value?.date) return []
  const center = parseDateKey(draft.value.date)
  const format = isCustomerForm.value ? longThaiDate : shortThaiDate
  return Array.from({ length: 61 }, (_, index) => {
    const date = addDays(center, index - 30)
    return { label: format(date), value: dateKey(date) }
  })
})

// === ช่วงเวลาสำหรับฟอร์มลูกค้า (ตามระยะเวลาของหัวข้อ ไม่คร่อมพักเที่ยง) ===
const topicDuration = computed(() =>
  meetingTopics.find(item => item.service === draft.value?.service)?.duration ?? 60,
)

const timeRangeOptions = computed(() => {
  const duration = topicDuration.value
  return times
    .filter(start => start % 30 === 0 && start + duration <= lastMinute)
    .filter(start => start + duration <= lunchStart || start >= lunchEnd)
    .map(start => ({ label: formatRange(start, start + duration), value: start }))
})

function onTimeRangeChange(start) {
  draft.value.start = start
  draft.value.end = start + topicDuration.value
}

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
    note: (draft.value.note ?? '').trim(),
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
    class="sched-dialog"
    :class="{ 'sched-dialog--customer': isCustomerForm }"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div>
        <div class="dialog-title" :style="isCustomerForm ? { fontSize: '1.125rem' } : null">{{ editorTitle }}</div>
        <div class="dialog-subtitle mt-1">{{ editorSubtitle }}</div>
      </div>
    </template>

    <form v-if="draft" :id="formId" class="d-grid gap-3" @submit.prevent="submit">
      <!-- ฟอร์มปิดช่วงเวลา -->
      <div v-if="isBlock">
        <label class="form-label" :for="`${uid}-reason`">เหตุผล</label>
        <InputText
          :id="`${uid}-reason`"
          v-model="draft.name"
          fluid
          placeholder="พักกลางวัน / เตรียมคำศัพท์ / แปลเอกสาร..."
          required
          autofocus
        />
      </div>

      <!-- หัวข้อการประชุม (ทั้งผู้จัดการและลูกค้า) -->
      <div v-else>
        <label class="form-label" :for="`${uid}-topic`">หัวข้อการประชุม / กิจกรรม</label>
        <Select
          :input-id="`${uid}-topic`"
          :model-value="draft.service"
          :options="meetingTopics"
          option-label="label"
          option-value="service"
          fluid
          @update:model-value="onTopicChange"
        />
      </div>

      <!-- ฟอร์มลูกค้า: วันที่ + ช่วงเวลา, ล่ามที่ต้องการ, หมายเหตุ -->
      <template v-if="isCustomerForm">
        <div class="row g-3">
          <div class="col-6">
            <label class="form-label" :for="`${uid}-date`">วันที่</label>
            <Select :input-id="`${uid}-date`" v-model="draft.date" :options="dateOptions" option-label="label" option-value="value" fluid />
          </div>
          <div class="col-6">
            <label class="form-label" :for="`${uid}-range`">ช่วงเวลา</label>
            <Select
              :input-id="`${uid}-range`"
              :model-value="draft.start"
              :options="timeRangeOptions"
              option-label="label"
              option-value="value"
              fluid
              @update:model-value="onTimeRangeChange"
            />
          </div>
        </div>

        <div>
          <label class="form-label" :for="`${uid}-staff`">ล่ามที่ต้องการ</label>
          <Select
            :input-id="`${uid}-staff`"
            v-model="draft.staffId"
            :options="staffOptions"
            option-label="customerLabel"
            option-value="id"
            fluid
          />
        </div>

        <div>
          <label class="form-label" :for="`${uid}-note`">หัวข้อประชุม / หมายเหตุถึงล่าม (ไม่บังคับ)</label>
          <Textarea
            :id="`${uid}-note`"
            v-model="draft.note"
            rows="3"
            fluid
            placeholder="ระบุหัวข้อการประชุม ลิงก์ออนไลน์ หรือเอกสารอ้างอิง..."
          />
        </div>
      </template>

      <template v-else>
        <div v-if="!isBlock">
          <label class="form-label" :for="`${uid}-name`">ชื่อผู้จอง</label>
          <InputText
            :id="`${uid}-name`"
            v-model="draft.name"
            fluid
            placeholder="กรอกชื่อผู้จองหรือเบอร์ภายใน..."
            required
          />
        </div>

        <div class="row g-3">
          <div class="col-6">
            <label class="form-label" :for="`${uid}-date`">วันที่</label>
            <Select :input-id="`${uid}-date`" v-model="draft.date" :options="dateOptions" option-label="label" option-value="value" fluid />
          </div>
          <div class="col-6">
            <label class="form-label" :for="`${uid}-staff`">ล่าม</label>
            <Select :input-id="`${uid}-staff`" v-model="draft.staffId" :options="staff" option-label="name" option-value="id" fluid />
          </div>
          <div class="col-6">
            <label class="form-label" :for="`${uid}-start`">เวลาเริ่ม</label>
            <Select :input-id="`${uid}-start`" v-model="draft.start" :options="startTimeOptions" option-label="label" option-value="value" fluid />
          </div>
          <div class="col-6">
            <label class="form-label" :for="`${uid}-end`">เวลาสิ้นสุด</label>
            <Select :input-id="`${uid}-end`" v-model="draft.end" :options="endTimeOptions" option-label="label" option-value="value" fluid />
          </div>

          <template v-if="!isBlock">
            <div class="col-6">
              <label class="form-label" :for="`${uid}-department`">แผนก</label>
              <Select :input-id="`${uid}-department`" v-model="draft.department" :options="departments" fluid />
            </div>
            <div class="col-6">
              <label class="form-label" :for="`${uid}-location`">ห้อง / สถานที่</label>
              <InputText :id="`${uid}-location`" v-model="draft.location" fluid placeholder="ROOM101" />
            </div>
          </template>
        </div>

        <p v-if="isBlock" class="mb-0" style="color: #64748b; font-size: 0.69rem">
          ช่วงเวลาที่ปิดจะแสดงเป็นแถบสีเทาและไม่สามารถจองซ้อนได้
        </p>

        <template v-else>
          <div>
            <span class="form-label d-block">สถานะการจอง</span>
            <SelectButton
              v-model="draft.status"
              :options="statusOptions"
              option-label="label"
              option-value="value"
              :allow-empty="false"
              class="choice-pills"
              aria-label="สถานะการจอง"
            >
              <template #option="{ option }">
                <span class="choice-option" :data-tone="option.value" data-dot>{{ option.label }}</span>
              </template>
            </SelectButton>
          </div>

          <!-- ตัวเลือกซ่อนรายละเอียดงานสำหรับผู้ใช้ทั่วไป -->
          <label :for="`${uid}-privacy`" class="privacy-option d-flex align-items-center gap-3 rounded-3 px-3 py-3 mb-0">
            <span class="privacy-icon d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0" aria-hidden="true">
              <i class="bi bi-eye-slash"></i>
            </span>
            <span class="flex-fill">
              <span class="d-block fw-semibold" style="color: #0f172a; font-size: 0.78rem">ซ่อนรายละเอียดของงานในตาราง</span>
              <span class="d-block" style="color: #475569; font-size: 0.66rem">
                ผู้ใช้อื่นจะเห็นเพียงสถานะ "ไม่ว่าง" (ผู้จัดการและล่ามยังเห็นรายละเอียดเต็ม)
              </span>
            </span>
            <ToggleSwitch v-model="draft.isPrivate" :input-id="`${uid}-privacy`" />
          </label>
        </template>
      </template>

      <Message v-if="error" severity="error" size="small" :closable="false">{{ error }}</Message>
    </form>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" label="ยกเลิก" @click="emit('update:visible', false)" />
      <Button type="submit" size="small" :form="formId" :label="saveLabel" />
    </template>
  </Dialog>
</template>

<style scoped>
/* กล่องตัวเลือกความเป็นส่วนตัว: พื้น Indigo อ่อน + ไอคอนในกรอบ */
.privacy-option {
  border: 1px solid #c7d2fe;
  background: #f5f7ff;
  cursor: pointer;
}

.privacy-icon {
  width: 1.75rem;
  height: 1.75rem;
  background: #e0e7ff;
  color: #4f46e5;
}
</style>
