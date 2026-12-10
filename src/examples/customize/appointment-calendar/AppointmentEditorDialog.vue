<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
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
const draft = ref(null)
const error = ref('')

const startTimeOptions = times.slice(0, -1).map(value => ({ label: formatTime(value), value }))
const endTimeOptions = times.slice(1).map(value => ({ label: formatTime(value), value }))
const statusOptions = bookingStatuses.map(value => ({ label: statuses[value], value }))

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
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div>
        <div class="fw-bold fs-6">{{ editorTitle }}</div>
        <div class="small text-body-secondary">{{ editorSubtitle }}</div>
      </div>
    </template>

    <form v-if="draft" class="d-grid gap-3" @submit.prevent="submit">
      <template v-if="isBlock">
        <div>
          <label class="form-label small fw-semibold" :for="`${uid}-reason`">เหตุผล</label>
          <InputText
            :id="`${uid}-reason`"
            v-model="draft.name"
            size="small"
            fluid
            placeholder="พักกลางวัน / เตรียมคำศัพท์ / แปลเอกสาร..."
            required
            autofocus
          />
        </div>
      </template>

      <template v-else>
        <div>
          <label class="form-label small fw-semibold" :for="`${uid}-topic`">หัวข้อการประชุม / กิจกรรม</label>
          <Select
            :input-id="`${uid}-topic`"
            :model-value="draft.service"
            :options="meetingTopics"
            option-label="label"
            option-value="service"
            size="small"
            fluid
            @update:model-value="onTopicChange"
          />
        </div>
        <div>
          <label class="form-label small fw-semibold" :for="`${uid}-name`">ชื่อผู้จอง</label>
          <InputText
            :id="`${uid}-name`"
            v-model="draft.name"
            size="small"
            fluid
            placeholder="กรอกชื่อผู้จองหรือเบอร์ภายใน..."
            required
          />
        </div>
      </template>

      <div class="row g-2">
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-date`">วันที่</label>
          <InputText :id="`${uid}-date`" v-model="draft.date" type="date" size="small" fluid required />
        </div>
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-staff`">ล่าม</label>
          <Select
            :input-id="`${uid}-staff`"
            v-model="draft.staffId"
            :options="staff"
            option-label="name"
            option-value="id"
            size="small"
            fluid
          />
        </div>
      </div>

      <div class="row g-2">
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-start`">เวลาเริ่ม</label>
          <Select
            :input-id="`${uid}-start`"
            v-model="draft.start"
            :options="startTimeOptions"
            option-label="label"
            option-value="value"
            size="small"
            fluid
          />
        </div>
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-end`">เวลาสิ้นสุด</label>
          <Select
            :input-id="`${uid}-end`"
            v-model="draft.end"
            :options="endTimeOptions"
            option-label="label"
            option-value="value"
            size="small"
            fluid
          />
        </div>
      </div>

      <template v-if="!isBlock">
        <div class="row g-2">
          <div class="col">
            <label class="form-label small fw-semibold" :for="`${uid}-department`">แผนก</label>
            <Select
              :input-id="`${uid}-department`"
              v-model="draft.department"
              :options="departments"
              size="small"
              fluid
            />
          </div>
          <div class="col">
            <label class="form-label small fw-semibold" :for="`${uid}-location`">ห้อง / สถานที่</label>
            <InputText :id="`${uid}-location`" v-model="draft.location" size="small" fluid placeholder="ROOM101" />
          </div>
        </div>

        <div>
          <span class="form-label small fw-semibold d-block">สถานะการจอง</span>
          <SelectButton
            v-model="draft.status"
            :options="statusOptions"
            option-label="label"
            option-value="value"
            :allow-empty="false"
            size="small"
            aria-label="สถานะการจอง"
          />
        </div>
      </template>

      <p v-else class="small text-body-secondary mb-0">
        ช่วงเวลาที่ปิดจะแสดงเป็นแถบสีเทาและไม่สามารถจองซ้อนได้
      </p>

      <Message v-if="error" severity="error" size="small" :closable="false">{{ error }}</Message>

      <div class="d-flex justify-content-end flex-wrap gap-2 border-top pt-3">
        <Button type="button" severity="secondary" outlined size="small" label="ยกเลิก" @click="emit('update:visible', false)" />
        <Button type="submit" size="small" :label="saveLabel" />
      </div>
    </form>
  </Dialog>
</template>
