<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
import { toClock } from '../shared/scheduleHelpers.js'
import { getWorkPatternOptions, resolveText, workPatternFor } from './managementHelpers.js'

const t = createTranslator('InterpreterFormDialog')

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  initialInterpreter: { type: Object, default: null },
  /** กำลังรอผลบันทึกจาก API */
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['update:visible', 'save'])
const uid = useId()

// เวลาเข้า-ออกงานที่เลือกได้ 06:00 – 20:00
const FORM_TIMES = Array.from({ length: 29 }, (_, index) => toClock(6 * 60 + index * 30))

const name = ref('')
const startTime = ref('08:00')
const endTime = ref('17:00')
const note = ref('')

const isEditing = computed(() => props.initialInterpreter?.id != null)
const pattern = computed(() => workPatternFor(startTime.value, endTime.value))
const workPatternOptions = computed(() => {
  const options = getWorkPatternOptions()
  return pattern.value === 'custom' ? [...options, { value: 'custom', label: t('patternCustom') }] : options
})
const startOptions = computed(() => timeOptionsWith(startTime.value))
const endOptions = computed(() => timeOptionsWith(endTime.value).filter(time => time > startTime.value))
const canSave = computed(() => Boolean(name.value.trim()) && endTime.value > startTime.value)

function timeOptionsWith(current) {
  return FORM_TIMES.includes(current) ? FORM_TIMES : [...FORM_TIMES, current].sort()
}

watch(
  () => [props.visible, props.initialInterpreter],
  ([isOpen, target]) => {
    if (!isOpen) return
    name.value = target?.name ?? ''
    startTime.value = target ? toClock(target.baseShift.start) : '08:00'
    endTime.value = target ? toClock(target.baseShift.end) : '17:00'
    note.value = resolveText(target?.note)
  },
  { immediate: true },
)

function onPatternChange(nextPattern) {
  const match = workPatternOptions.value.find(item => item.value === nextPattern)
  if (!match?.start) return
  startTime.value = match.start
  endTime.value = match.end
}

function submit() {
  if (!canSave.value || props.saving) return
  emit('save', {
    id: props.initialInterpreter?.id ?? null,
    name: name.value,
    pattern: pattern.value,
    startTime: startTime.value,
    endTime: endTime.value,
    note: note.value,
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
        <div class="dialog-title">{{ isEditing ? t('editInterpreter') : t('titleAdd') }}</div>
        <div class="dialog-subtitle mt-1">{{ isEditing ? t('subtitleEdit') : t('subtitleAdd') }}</div>
      </div>
    </template>

    <form :id="`${uid}-form`" class="d-grid gap-3" @submit.prevent="submit">
      <div>
        <label class="form-label" :for="`${uid}-name`">{{ t('labelName') }}</label>
        <InputText :id="`${uid}-name`" v-model="name" fluid :placeholder="t('namePlaceholder')" required autofocus />
      </div>

      <div>
        <label class="form-label" :for="`${uid}-pattern`">{{ t('labelPattern') }}</label>
        <Select
          :input-id="`${uid}-pattern`"
          :model-value="pattern"
          :options="workPatternOptions"
          option-label="label"
          option-value="value"
          :overlay-class="overlayThemeClass()"
          fluid
          @update:model-value="onPatternChange"
        />
      </div>

      <div class="row g-3">
        <div class="col-6">
          <label class="form-label" :for="`${uid}-start`">{{ t('labelStart') }}</label>
          <Select :input-id="`${uid}-start`" v-model="startTime" :options="startOptions" :overlay-class="overlayThemeClass()" fluid />
        </div>
        <div class="col-6">
          <label class="form-label" :for="`${uid}-end`">{{ t('labelEnd') }}</label>
          <Select :input-id="`${uid}-end`" v-model="endTime" :options="endOptions" :overlay-class="overlayThemeClass()" fluid />
        </div>
      </div>

      <div>
        <label class="form-label" :for="`${uid}-note`">{{ t('labelNote') }}</label>
        <InputText :id="`${uid}-note`" v-model="note" fluid :placeholder="t('notePlaceholder')" />
      </div>
    </form>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" :label="t('cancel')" :disabled="saving" @click="emit('update:visible', false)" />
      <Button type="submit" size="small" :form="`${uid}-form`" :label="isEditing ? t('saveChanges') : t('btnSaveAdd')" :loading="saving" :disabled="!canSave" />
    </template>
  </Dialog>
</template>
