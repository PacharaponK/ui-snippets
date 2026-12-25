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
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale'
import { addDays, dateKey, formatDurationCompact, formatTime, longThaiDate, parseDateKey, shortThaiDate } from '../shared/dateUtils'
import {
  bookingStatuses,
  getLocalizedMeetingService,
  getLocalizedRoleLabel,
  getStatusLabel,
} from '../shared/scheduleHelpers.js'
import { lastMinute, times } from './scheduleConstants'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  initialDraft: { type: Object, default: null },
  /** async (draft) => ({ ok, error }) — Dialog ปิดเมื่อ ok เท่านั้น */
  onSave: { type: Function, required: true },
  roleMode: { type: String, default: 'manager' },
  staffList: { type: Array, default: () => [] },
  topics: { type: Array, default: () => [] },
  departments: { type: Array, default: () => [] },
  lunch: { type: Object, required: true },
})

const emit = defineEmits(['update:visible'])

const t = createTranslator('AppointmentEditorDialog')

// === สถานะฟอร์มและข้อความหัวข้อ ===
const uid = useId()
const formId = `${uid}-editor-form`
const draft = ref(null)
const error = ref('')
const saving = ref(false)

const selectOverlayPt = computed(() => ({ overlay: { class: overlayThemeClass() } }))
const statusOptions = computed(() =>
  bookingStatuses.map(value => ({ label: getStatusLabel(value), value })),
)
const staffOptions = computed(() =>
  props.staffList.map(person => ({
    ...person,
    customerLabel: [person.name, getLocalizedRoleLabel(person.roleLabel)].filter(Boolean).join(' · '),
  })),
)

// ค่าเดิมของรายการที่ไม่มีในตัวเลือกแล้วยังต้องแสดงและบันทึกต่อได้
const withCurrentText = (values, current) => [...new Set([...values, current].filter(Boolean))]

const topicOptions = computed(() =>
  withCurrentText(props.topics.map(item => item.service), draft.value?.service).map(value => ({
    value,
    label: getLocalizedMeetingService(value, customizeLocale.value),
  })),
)
const departmentOptions = computed(() =>
  withCurrentText(props.departments.map(item => item?.name ?? item), draft.value?.department),
)

watch(
  () => [props.visible, props.initialDraft],
  ([isOpen, nextDraft]) => {
    if (!isOpen || !nextDraft) return
    const isBlockedDraft = nextDraft.status === 'blocked'
    draft.value = {
      department: '',
      location: '',
      phone: '',
      note: '',
      isPrivate: false,
      ...nextDraft,
      status: isBlockedDraft ? 'blocked' : (nextDraft.status === 'pending' ? 'pending' : 'confirmed'),
      service: isBlockedDraft ? '' : nextDraft.service || props.topics[0]?.service || '',
    }
    error.value = ''
  },
  { immediate: true },
)

const isBlock = computed(() => draft.value?.status === 'blocked')
const isCustomerForm = computed(() => props.roleMode === 'customer' && !isBlock.value)

const editorTitle = computed(() => {
  if (isBlock.value) return draft.value?.id ? t('titleEditBlock') : t('titleNewBlock')
  return draft.value?.id ? t('titleEditBooking') : t('titleNewBooking')
})
const editorSubtitle = computed(() => {
  if (isBlock.value) return t('subtitleBlock')
  if (isCustomerForm.value) return t('subtitleCustomer')
  return draft.value?.id ? t('subtitleEdit', { code: draft.value.code }) : t('subtitleNew')
})
const saveLabel = computed(() => {
  if (isCustomerForm.value) return t('saveCustomer')
  if (draft.value?.id) return t('saveChanges')
  return isBlock.value ? t('saveBlock') : t('saveBooking')
})

// === ตัวเลือกวันที่แบบ 3 ภาษา ±30 วันรอบวันที่ของรายการ ===
const dateOptions = computed(() => {
  const locale = customizeLocale.value
  if (!draft.value?.dateKey) return []
  const center = parseDateKey(draft.value.dateKey)
  const format = isCustomerForm.value ? longThaiDate : shortThaiDate
  return Array.from({ length: 61 }, (_, index) => {
    const date = addDays(center, index - 30)
    return { label: format(date, locale), value: dateKey(date) }
  })
})

// === เวลาเริ่ม / เวลาสิ้นสุด (เวลาสิ้นสุดอยู่หลังเวลาเริ่มเสมอ และไม่คร่อมพักเที่ยง) ===
const latestEndFor = start => (start < props.lunch.start ? props.lunch.start : lastMinute)

// เวลาเดิมของรายการที่ไม่ลงช่องพอดียังต้องเลือกค้างไว้ได้ จึงรวมเข้าไปในตัวเลือกด้วย
const withCurrent = (values, current) =>
  [...new Set([...values, current])].filter(Number.isFinite).sort((a, b) => a - b)

const startTimeOptions = computed(() => {
  const values = times.filter(value => value < lastMinute && (value < props.lunch.start || value >= props.lunch.end))
  return withCurrent(values, draft.value?.start).map(value => ({ label: formatTime(value), value }))
})

const endTimeOptions = computed(() => {
  if (!draft.value) return []
  const { start, end } = draft.value
  const values = times.filter(value => value > start && value <= latestEndFor(start))
  return withCurrent(values, end).map(value => ({
    label: formatTime(value),
    duration: formatDurationCompact(value - start, customizeLocale.value),
    value,
  }))
})

// เลื่อนเวลาเริ่มแล้วคงระยะเวลาเดิมไว้ (ไม่เกินพักเที่ยงหรือเวลาปิดให้บริการ)
function onStartChange(start) {
  const duration = draft.value.end - draft.value.start
  draft.value.start = start
  draft.value.end = Math.min(latestEndFor(start), start + duration)
}

// === การส่งข้อมูล ===
async function submit() {
  if (!draft.value || saving.value) return
  saving.value = true
  error.value = ''
  const result = await props.onSave({
    ...draft.value,
    name: draft.value.name.trim(),
    service: (draft.value.service ?? '').trim(),
    department: (draft.value.department ?? '').trim(),
    location: (draft.value.location ?? '').trim(),
    note: (draft.value.note ?? '').trim(),
  })
  saving.value = false
  if (result.ok) emit('update:visible', false)
  else error.value = result.error
}

function setVisible(next) {
  if (!next && saving.value) return
  emit('update:visible', next)
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :class="['sched-dialog', { 'sched-dialog--customer': isCustomerForm }, overlayThemeClass()]"
    :closable="!saving"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="setVisible"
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
        <label class="form-label" :for="`${uid}-reason`">{{ t('reasonLabel') }}</label>
        <InputText
          :id="`${uid}-reason`"
          v-model="draft.name"
          fluid
          :placeholder="t('reasonPlaceholder')"
          required
          autofocus
        />
      </div>

      <!-- หัวข้อการประชุม (ทั้งผู้จัดการและลูกค้า) -->
      <div v-else>
        <label class="form-label" :for="`${uid}-topic`">{{ t('topicLabel') }}</label>
        <InputText
          v-if="!topics.length"
          :id="`${uid}-topic`"
          v-model="draft.service"
          fluid
          :placeholder="t('topicPlaceholder')"
          required
        />
        <Select
          v-else
          :input-id="`${uid}-topic`"
          v-model="draft.service"
          :options="topicOptions"
          option-label="label"
          option-value="value"
          :pt="selectOverlayPt"
          fluid
        />
      </div>

      <div v-if="!isBlock && !isCustomerForm">
        <label class="form-label" :for="`${uid}-name`">{{ t('requesterNameLabel') }}</label>
        <InputText
          :id="`${uid}-name`"
          v-model="draft.name"
          fluid
          :placeholder="t('requesterNamePlaceholder')"
          required
        />
      </div>

      <!-- วันที่ ล่าม และเวลา (ฟอร์มลูกค้า: วันที่เต็มแถว แล้วเลือกล่ามด้านล่าง) -->
      <div class="row g-3">
        <div :class="isCustomerForm ? 'col-12' : 'col-6'">
          <label class="form-label" :for="`${uid}-date`">{{ t('date') }}</label>
          <Select
            :input-id="`${uid}-date`"
            v-model="draft.dateKey"
            :options="dateOptions"
            option-label="label"
            option-value="value"
            :pt="selectOverlayPt"
            fluid
          />
        </div>
        <div v-if="!isCustomerForm" class="col-6">
          <label class="form-label" :for="`${uid}-staff`">{{ t('interpreter') }}</label>
          <Select
            :input-id="`${uid}-staff`"
            v-model="draft.staffId"
            :options="staffList"
            option-label="name"
            option-value="id"
            :placeholder="t('staffPlaceholder')"
            :pt="selectOverlayPt"
            fluid
          />
        </div>
        <div class="col-6">
          <label class="form-label" :for="`${uid}-start`">{{ t('startTimeLabel') }}</label>
          <Select
            :input-id="`${uid}-start`"
            :model-value="draft.start"
            :options="startTimeOptions"
            option-label="label"
            option-value="value"
            :pt="selectOverlayPt"
            fluid
            @update:model-value="onStartChange"
          />
        </div>
        <div class="col-6">
          <label class="form-label" :for="`${uid}-end`">{{ t('endTimeLabel') }}</label>
          <Select
            :input-id="`${uid}-end`"
            v-model="draft.end"
            :options="endTimeOptions"
            option-label="label"
            option-value="value"
            :pt="selectOverlayPt"
            fluid
          >
            <template #option="{ option, selected }">
              <span class="d-flex align-items-center justify-content-between gap-3 w-100">
                <span :class="{ 'fw-semibold': selected }">{{ option.label }}</span>
                <span class="small" :class="selected ? 'fw-semibold' : 'text-body-secondary'">
                  {{ option.duration }}
                  <i v-if="selected" class="bi bi-check-lg ms-1" aria-hidden="true"></i>
                </span>
              </span>
            </template>
          </Select>
        </div>

        <template v-if="!isBlock && !isCustomerForm">
          <div v-if="departmentOptions.length" class="col-6">
            <label class="form-label" :for="`${uid}-department`">{{ t('departmentLabel') }}</label>
            <Select
              :input-id="`${uid}-department`"
              v-model="draft.department"
              :options="departmentOptions"
              :placeholder="t('departmentPlaceholder')"
              :pt="selectOverlayPt"
              fluid
            />
          </div>
          <div :class="departmentOptions.length ? 'col-6' : 'col-12'">
            <label class="form-label" :for="`${uid}-location`">{{ t('locationLabel') }}</label>
            <InputText :id="`${uid}-location`" v-model="draft.location" fluid placeholder="ROOM101" />
          </div>
        </template>
      </div>

      <!-- ฟอร์มลูกค้า: ล่ามที่ต้องการ และหมายเหตุ -->
      <template v-if="isCustomerForm">
        <div>
          <label class="form-label" :for="`${uid}-staff`">{{ t('preferredStaffLabel') }}</label>
          <Select
            :input-id="`${uid}-staff`"
            v-model="draft.staffId"
            :options="staffOptions"
            option-label="customerLabel"
            option-value="id"
            :placeholder="t('staffPlaceholder')"
            :pt="selectOverlayPt"
            fluid
          />
        </div>

        <div>
          <label class="form-label" :for="`${uid}-note`">{{ t('customerNoteLabel') }}</label>
          <Textarea
            :id="`${uid}-note`"
            v-model="draft.note"
            rows="3"
            fluid
            :placeholder="t('customerNotePlaceholder')"
          />
        </div>
      </template>

      <template v-else>
        <p v-if="isBlock" class="mb-0" style="color: var(--cz-text-muted); font-size: 0.69rem">
          {{ t('blockHelpNote') }}
        </p>

        <template v-else>
          <div>
            <span class="form-label d-block">{{ t('statusLabel') }}</span>
            <SelectButton
              v-model="draft.status"
              :options="statusOptions"
              option-label="label"
              option-value="value"
              :allow-empty="false"
              class="choice-pills"
              :aria-label="t('statusLabel')"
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
              <span class="d-block fw-semibold" style="color: var(--cz-text); font-size: 0.78rem">{{ t('privacyTitle') }}</span>
              <span class="d-block" style="color: var(--cz-text-body); font-size: 0.66rem">
                {{ t('privacyDesc') }}
              </span>
            </span>
            <ToggleSwitch v-model="draft.isPrivate" :input-id="`${uid}-privacy`" />
          </label>
        </template>
      </template>

      <Message v-if="error" severity="error" size="small" :closable="false">{{ error }}</Message>
    </form>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" :label="t('cancel')" :disabled="saving" @click="setVisible(false)" />
      <Button type="submit" size="small" :form="formId" :label="saveLabel" :loading="saving" />
    </template>
  </Dialog>
</template>

<style scoped>
/* กล่องตัวเลือกความเป็นส่วนตัว: พื้น Indigo อ่อน + ไอคอนในกรอบ */
.privacy-option {
  border: 1px solid var(--cz-accent-border);
  background: var(--cz-accent-soft);
  cursor: pointer;
}

.privacy-icon {
  width: 1.75rem;
  height: 1.75rem;
  background: var(--p-primary-100, #e0e7ff);
  color: var(--cz-accent-text);
}
</style>
