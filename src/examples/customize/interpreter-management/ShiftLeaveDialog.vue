<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import DatePicker from 'primevue/datepicker'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { dateKey, parseDateKey } from '../shared/dateUtils'
import { toClock } from '../shared/scheduleHelpers.js'
import { getShiftRangeOptions, getShiftSettingTypes, hoursBetween, rangeLabelFor } from './managementHelpers.js'

const t = createTranslator('ShiftLeaveDialog')

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  interpreters: { type: Array, required: true },
  /** ล่ามที่เลือกไว้ตอนเปิดฟอร์ม */
  staffId: { type: [String, Number], default: null },
  /** รายการเดิมที่กำลังแก้ไข (null = เพิ่มใหม่) */
  record: { type: Object, default: null },
  /** วันที่ตั้งต้นของรายการใหม่ ('YYYY-MM-DD') */
  today: { type: String, required: true },
  /** กำลังรอผลบันทึกจาก API */
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible', 'save'])
const uid = useId()

const DEFAULT_RANGE = { ot: 'ot-1h', flex: 'flex-late', leave: 'full' }

const selectedStaffId = ref(null)
const settingType = ref('ot')
const dates = ref(null) // OT = Date · Flex / ลา = [เริ่ม, สิ้นสุด]
const rangeValue = ref(DEFAULT_RANGE.ot)
const reason = ref('')

const isEditing = computed(() => props.record?.id != null)
const isMultiDay = computed(() => settingType.value !== 'ot')
const settingTypes = computed(() => getShiftSettingTypes())

// รายการเดิมที่เวลาไม่ตรงกับตัวเลือกมาตรฐาน จะมีตัวเลือกของตัวเองเพิ่มขึ้นมา
const rangeOptions = computed(() => {
  const options = getShiftRangeOptions(settingType.value)
  const record = props.record
  if (!isEditing.value || settingType.value === 'leave' || record.start == null) return options
  const start = toClock(record.start)
  const end = toClock(record.end)
  if (options.some(item => item.start === start && item.end === end)) return options
  const hours = settingType.value === 'ot' ? hoursBetween(start, end) : 0
  return [{ value: 'current', start, end, hours, label: rangeLabelFor(settingType.value, { start, end }) }, ...options]
})

function toDates(startKey, endKey) {
  const start = parseDateKey(startKey)
  if (!isMultiDay.value) return start
  return [start, endKey && endKey !== startKey ? parseDateKey(endKey) : null]
}

function changeType(nextType) {
  const current = Array.isArray(dates.value) ? dates.value[0] : dates.value
  settingType.value = nextType
  rangeValue.value = DEFAULT_RANGE[nextType]
  dates.value = toDates(current ? dateKey(current) : props.today)
}

watch(
  () => [props.visible, props.record, props.staffId],
  ([isOpen, record]) => {
    if (!isOpen) return
    selectedStaffId.value = record?.staffId ?? props.staffId ?? props.interpreters[0]?.id ?? null
    settingType.value = record ? (record.kind ?? 'leave') : 'ot'
    dates.value = toDates(record?.dateKey ?? props.today, record?.endDateKey)
    reason.value = record?.note ?? ''
    if (!record) {
      rangeValue.value = DEFAULT_RANGE.ot
    } else if (settingType.value === 'leave') {
      rangeValue.value = record.period
    } else {
      const start = toClock(record.start)
      const end = toClock(record.end)
      rangeValue.value = rangeOptions.value.find(item => item.start === start && item.end === end)?.value
    }
  },
  { immediate: true },
)

const startDate = computed(() => (Array.isArray(dates.value) ? dates.value[0] : dates.value))
const endDate = computed(() => (Array.isArray(dates.value) ? dates.value[1] : null) ?? startDate.value)
const canSave = computed(() => selectedStaffId.value != null && startDate.value instanceof Date)

function submit() {
  if (!canSave.value || props.saving) return
  const range = rangeOptions.value.find(item => item.value === rangeValue.value) ?? rangeOptions.value[0]
  emit('save', {
    id: props.record?.id ?? null,
    type: settingType.value,
    staffId: selectedStaffId.value,
    dateKey: dateKey(startDate.value),
    endDateKey: dateKey(endDate.value),
    startTime: range.start,
    endTime: range.end,
    hours: range.hours,
    period: settingType.value === 'leave' ? range.value : null,
    reason: reason.value,
  })
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :class="['sched-dialog', 'sched-dialog--lg', overlayThemeClass()]"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div>
        <div class="dialog-title">{{ t('title') }}</div>
        <div class="dialog-subtitle mt-1">{{ t('subtitle') }}</div>
      </div>
    </template>

    <form :id="`${uid}-form`" class="d-grid gap-3" @submit.prevent="submit">
      <div>
        <label class="form-label" :for="`${uid}-staff`">{{ t('labelStaff') }}</label>
        <Select
          v-model="selectedStaffId"
          :input-id="`${uid}-staff`"
          :options="interpreters"
          option-label="name"
          option-value="id"
          :disabled="isEditing"
          :overlay-class="overlayThemeClass()"
          fluid
        />
      </div>

      <div>
        <span class="form-label d-block">{{ t('labelType') }}</span>
        <SelectButton
          :model-value="settingType"
          :options="settingTypes"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          :disabled="isEditing"
          class="choice-pills choice-pills-fluid"
          :aria-label="t('labelType')"
          @update:model-value="changeType"
        >
          <template #option="{ option }">
            <span class="choice-option" :data-tone="option.id" data-dot="selected">{{ option.label }}</span>
          </template>
        </SelectButton>
      </div>

      <div class="row g-3">
        <div class="col-6">
          <label class="form-label" :for="`${uid}-date`">{{ isMultiDay ? t('labelDateRange') : t('date') }}</label>
          <DatePicker
            :key="isMultiDay ? 'range' : 'single'"
            v-model="dates"
            :input-id="`${uid}-date`"
            :selection-mode="isMultiDay ? 'range' : 'single'"
            :hide-on-range-selection="true"
            :date-format="isMultiDay ? 'dd/mm/y' : 'dd/mm/yy'"
            :manual-input="false"
            show-icon
            icon-display="input"
            :panel-class="overlayThemeClass()"
            fluid
          />
        </div>
        <div class="col-6">
          <label class="form-label" :for="`${uid}-range`">{{ t('timeSlot') }}</label>
          <Select
            v-model="rangeValue"
            :input-id="`${uid}-range`"
            :options="rangeOptions"
            option-label="label"
            option-value="value"
            :overlay-class="overlayThemeClass()"
            fluid
          />
        </div>
      </div>

      <div>
        <label class="form-label" :for="`${uid}-reason`">{{ t('labelReason') }}</label>
        <InputText :id="`${uid}-reason`" v-model="reason" fluid :placeholder="t(`reasonPlaceholder_${settingType}`)" />
      </div>
    </form>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" :label="t('cancel')" :disabled="saving" @click="emit('update:visible', false)" />
      <Button type="submit" size="small" :form="`${uid}-form`" :label="t('btnSave')" :loading="saving" :disabled="!canSave" />
    </template>
  </Dialog>
</template>
