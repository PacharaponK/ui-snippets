<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import { createTranslator, customizeLocale, overlayThemeClass, pickLocale } from '../shared/customizeLocale'
import { parseDateKey, shortThaiDate } from '../shared/dateUtils'
import { getShiftSettingTypes } from './managementSeedData'

const t = createTranslator({
  title: { th: 'จัดการเวลาทำงาน / OT / วันลา', en: 'Manage Shift / OT / Leave', ja: '勤務時間・残業・休暇設定' },
  subtitle: {
    th: 'กำหนดสิทธิ์ OT, Flex Time หรือบันทึกวันลาของล่าม',
    en: 'Assign OT, Flex Time, or log interpreter leave',
    ja: '残業・フレックス勤務の設定や休暇登録を行います',
  },
  labelStaff: { th: 'เลือกล่าม', en: 'Select Interpreter', ja: '通訳を選択' },
  labelType: { th: 'ประเภทการตั้งค่า', en: 'Setting Type', ja: '設定タイプ' },
  labelDate: { th: 'วันที่', en: 'Date', ja: '日付' },
  labelRange: { th: 'ช่วงเวลา', en: 'Time Slot', ja: '時間帯' },
  labelReason: { th: 'เหตุผล / หมายเหตุ', en: 'Reason / Note', ja: '理由・備考' },
  btnCancel: { th: 'ยกเลิก', en: 'Cancel', ja: 'キャンセル' },
  btnSave: { th: 'บันทึกการตั้งค่า', en: 'Save Settings', ja: '設定を保存' },
})

const DEFAULT_REASONS = {
  ot: {
    th: 'ประชุมคู่ค้าต่างประเทศรอบเย็น (OT)',
    en: 'Evening meeting with international partners (OT)',
    ja: '夕方の海外パートナー商談（OT）',
  },
  flex: {
    th: 'ปรับเวลาเข้า-ออกงานแบบ Flex Shift',
    en: 'Adjusted start/end hours (Flex Shift)',
    ja: 'フレックスシフトによる勤務時間調整',
  },
  leave: {
    th: 'ลากิจ / ลาพักร้อน',
    en: 'Personal / Annual Leave',
    ja: '私用休暇・年次有給休暇',
  },
}

const TIME_RANGE_DEFS = {
  ot: [
    {
      value: 'ot-1h',
      hours: 1,
      label: { th: '17:00 – 18:00 (+1 ชม.)', en: '17:00 – 18:00 (+1 hr)', ja: '17:00 – 18:00 (+1時間)' },
    },
    {
      value: 'ot-2h',
      hours: 2,
      label: { th: '17:00 – 19:00 (+2 ชม.)', en: '17:00 – 19:00 (+2 hrs)', ja: '17:00 – 19:00 (+2時間)' },
    },
  ],
  flex: [
    { value: 'flex-early', hours: 0, label: { th: '07:00 – 16:00', en: '07:00 – 16:00', ja: '07:00 – 16:00' } },
    { value: 'flex-late', hours: 0, label: { th: '09:00 – 18:00', en: '09:00 – 18:00', ja: '09:00 – 18:00' } },
  ],
  leave: [
    {
      value: 'leave-full',
      hours: 0,
      label: { th: 'เต็มวัน (08:00–17:00)', en: 'Full day (08:00–17:00)', ja: '終日 (08:00–17:00)' },
    },
    {
      value: 'leave-am',
      hours: 0,
      label: { th: 'ครึ่งเช้า (08:00–12:00)', en: 'Morning half (08:00–12:00)', ja: '午前半休 (08:00–12:00)' },
    },
    {
      value: 'leave-pm',
      hours: 0,
      label: { th: 'ครึ่งบ่าย (13:00–17:00)', en: 'Afternoon half (13:00–17:00)', ja: '午後半休 (13:00–17:00)' },
    },
  ],
}

const DATE_KEYS = ['2026-11-24', '2026-11-25', '2026-11-27']

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  interpreters: { type: Array, required: true },
  initialStaffId: { type: String, default: 'kai' },
})

const emit = defineEmits(['update:visible', 'save'])
const uid = useId()

const staffId = ref(props.initialStaffId || 'kai')
const settingType = ref('ot')
const dateKey = ref('2026-11-24')
const timeRange = ref('ot-1h')
const reason = ref(pickLocale(DEFAULT_REASONS.ot))
const reasonDirty = ref(false)

const shiftSettingTypes = computed(() => getShiftSettingTypes(customizeLocale.value))

const dateOptions = computed(() => {
  const locale = customizeLocale.value
  return DATE_KEYS.map(key => ({
    value: key,
    label: shortThaiDate(parseDateKey(key), locale),
  }))
})

const timeRangeOptions = computed(() => {
  const locale = customizeLocale.value
  return (TIME_RANGE_DEFS[settingType.value] || TIME_RANGE_DEFS.ot).map(item => ({
    value: item.value,
    hours: item.hours,
    labelMap: item.label,
    label: pickLocale(item.label, locale),
  }))
})

function setDefaultForType(nextType) {
  if (nextType === 'ot') {
    timeRange.value = 'ot-1h'
  } else if (nextType === 'flex') {
    timeRange.value = 'flex-late'
  } else {
    timeRange.value = 'leave-full'
  }
  reason.value = pickLocale(DEFAULT_REASONS[nextType] || DEFAULT_REASONS.ot)
  reasonDirty.value = false
}

watch(
  () => [props.visible, props.initialStaffId],
  ([isOpen, nextId]) => {
    if (!isOpen) return
    staffId.value = nextId || props.interpreters[0]?.id || ''
    settingType.value = 'ot'
    dateKey.value = '2026-11-24'
    setDefaultForType('ot')
  },
  { immediate: true },
)

watch(settingType, nextType => {
  setDefaultForType(nextType)
})

watch(customizeLocale, () => {
  if (!reasonDirty.value) {
    reason.value = pickLocale(DEFAULT_REASONS[settingType.value] || DEFAULT_REASONS.ot)
  }
})

function onReasonInput(val) {
  reason.value = val
  reasonDirty.value = true
}

function submit() {
  const selectedRange = timeRangeOptions.value.find(item => item.value === timeRange.value) || timeRangeOptions.value[0]
  const selectedDate = dateOptions.value.find(item => item.value === dateKey.value) || dateOptions.value[0]
  const trimmedReason = reason.value.trim()
  emit('save', {
    staffId: staffId.value,
    type: settingType.value,
    dateKey: selectedDate?.value || '2026-11-24',
    dateLabel: selectedDate?.label || '',
    timeRange: selectedRange?.label || '',
    timeRangeMap: selectedRange?.labelMap || null,
    hours: selectedRange?.hours ?? 0,
    reason: trimmedReason,
    reasonMap: !reasonDirty.value && trimmedReason ? DEFAULT_REASONS[settingType.value] : null,
  })
  emit('update:visible', false)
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
          :input-id="`${uid}-staff`"
          v-model="staffId"
          :options="interpreters"
          option-label="name"
          option-value="id"
          :overlay-class="overlayThemeClass()"
          fluid
        />
      </div>

      <div>
        <span class="form-label d-block">{{ t('labelType') }}</span>
        <SelectButton
          v-model="settingType"
          :options="shiftSettingTypes"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          class="choice-pills choice-pills-fluid"
          :aria-label="t('labelType')"
        >
          <template #option="{ option }">
            <span class="choice-option" :data-tone="option.id" data-dot="selected">{{ option.label }}</span>
          </template>
        </SelectButton>
      </div>

      <div class="row g-3">
        <div class="col-6">
          <label class="form-label" :for="`${uid}-date`">{{ t('labelDate') }}</label>
          <Select
            :input-id="`${uid}-date`"
            v-model="dateKey"
            :options="dateOptions"
            option-label="label"
            option-value="value"
            :overlay-class="overlayThemeClass()"
            fluid
          />
        </div>
        <div class="col-6">
          <label class="form-label" :for="`${uid}-range`">{{ t('labelRange') }}</label>
          <Select
            :input-id="`${uid}-range`"
            v-model="timeRange"
            :options="timeRangeOptions"
            option-label="label"
            option-value="value"
            :overlay-class="overlayThemeClass()"
            fluid
          />
        </div>
      </div>

      <div>
        <label class="form-label" :for="`${uid}-reason`">{{ t('labelReason') }}</label>
        <InputText :id="`${uid}-reason`" :model-value="reason" fluid @update:model-value="onReasonInput" />
      </div>
    </form>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" :label="t('btnCancel')" @click="emit('update:visible', false)" />
      <Button type="submit" size="small" :form="`${uid}-form`" :label="t('btnSave')" />
    </template>
  </Dialog>
</template>
