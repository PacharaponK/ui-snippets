<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale'
import { getWorkPatternOptions, resolveText } from './managementSeedData'

const t = createTranslator({
  titleEdit: { th: 'แก้ไขข้อมูลล่าม', en: 'Edit Interpreter', ja: '通訳情報を編集' },
  titleAdd: { th: 'เพิ่มล่ามใหม่', en: 'Add New Interpreter', ja: '新しい通訳を追加' },
  subtitleEdit: {
    th: 'อัปเดตโปรไฟล์และเวลาปฏิบัติงานของล่ามในระบบ',
    en: 'Update interpreter profile and working hours',
    ja: '通訳のプロフィールと勤務時間を更新します',
  },
  subtitleAdd: {
    th: 'สร้างโปรไฟล์ล่ามและกำหนดเวลาปฏิบัติงานในระบบ',
    en: 'Create an interpreter profile and assign working hours',
    ja: '通訳プロフィールを作成し、勤務時間を設定します',
  },
  labelName: { th: 'ชื่อ-นามสกุล', en: 'Full Name', ja: '氏名' },
  labelPattern: { th: 'รูปแบบเวลาทำงาน', en: 'Work Shift Pattern', ja: '勤務パターン' },
  labelStart: { th: 'เวลาเริ่มงาน', en: 'Start Time', ja: '始業時間' },
  labelEnd: { th: 'เวลาเลิกงาน', en: 'End Time', ja: '終業時間' },
  labelNote: { th: 'หมายเหตุเพิ่มเติม', en: 'Additional Notes', ja: '補足メモ' },
  notePlaceholder: {
    th: 'พร้อมรับงานแปลเอกสารและประชุมโรงงาน...',
    en: 'Available for document translation and factory meetings...',
    ja: '書類翻訳・工場会議の通訳対応可能...',
  },
  btnCancel: { th: 'ยกเลิก', en: 'Cancel', ja: 'キャンセル' },
  btnSaveEdit: { th: 'บันทึกการแก้ไข', en: 'Save Changes', ja: '変更を保存' },
  btnSaveAdd: { th: 'เพิ่มล่ามใหม่', en: 'Add Interpreter', ja: '通訳を追加' },
})

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  initialInterpreter: { type: Object, default: null },
})

const emit = defineEmits(['update:visible', 'save'])
const uid = useId()

const timeOptions = ['07:00', '08:00', '09:00', '16:00', '17:00', '18:00']
const name = ref('')
const pattern = ref('regular')
const startTime = ref('08:00')
const endTime = ref('17:00')
const note = ref('')

const isEditing = computed(() => Boolean(props.initialInterpreter?.id))
const workPatternOptions = computed(() => getWorkPatternOptions(customizeLocale.value))

watch(
  () => [props.visible, props.initialInterpreter],
  ([isOpen, target]) => {
    if (!isOpen) return
    if (target?.id) {
      name.value = target.name
      const [s, e] = (target.shiftLabel || '08:00 – 17:00').split('–').map(part => part.trim())
      startTime.value = s || '08:00'
      endTime.value = e || '17:00'
      pattern.value = target.shiftType === 'flex' ? (startTime.value === '07:00' ? 'flex-early' : 'flex-late') : 'regular'
      note.value = resolveText(target.note) || ''
    } else {
      name.value = ''
      pattern.value = 'regular'
      startTime.value = '08:00'
      endTime.value = '17:00'
      note.value = ''
    }
  },
  { immediate: true },
)

function onPatternChange(nextPattern) {
  pattern.value = nextPattern
  const match = workPatternOptions.value.find(item => item.value === nextPattern)
  if (match) {
    startTime.value = match.start
    endTime.value = match.end
  }
}

function submit() {
  if (!name.value.trim()) return
  emit('save', {
    id: props.initialInterpreter?.id || null,
    name: name.value,
    pattern: pattern.value,
    startTime: startTime.value,
    endTime: endTime.value,
    note: note.value,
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
        <div class="dialog-title">{{ isEditing ? t('titleEdit') : t('titleAdd') }}</div>
        <div class="dialog-subtitle mt-1">{{ isEditing ? t('subtitleEdit') : t('subtitleAdd') }}</div>
      </div>
    </template>

    <form :id="`${uid}-form`" class="d-grid gap-3" @submit.prevent="submit">
      <div>
        <label class="form-label" :for="`${uid}-name`">{{ t('labelName') }}</label>
        <InputText :id="`${uid}-name`" v-model="name" fluid placeholder="Hannah Sato" required autofocus />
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
          <Select :input-id="`${uid}-start`" v-model="startTime" :options="timeOptions" :overlay-class="overlayThemeClass()" fluid />
        </div>
        <div class="col-6">
          <label class="form-label" :for="`${uid}-end`">{{ t('labelEnd') }}</label>
          <Select :input-id="`${uid}-end`" v-model="endTime" :options="timeOptions" :overlay-class="overlayThemeClass()" fluid />
        </div>
      </div>

      <div>
        <label class="form-label" :for="`${uid}-note`">{{ t('labelNote') }}</label>
        <InputText :id="`${uid}-note`" v-model="note" fluid :placeholder="t('notePlaceholder')" />
      </div>
    </form>

    <template #footer>
      <Button type="button" size="small" class="btn-plain" :label="t('btnCancel')" @click="emit('update:visible', false)" />
      <Button type="submit" size="small" :form="`${uid}-form`" :label="isEditing ? t('btnSaveEdit') : t('btnSaveAdd')" />
    </template>
  </Dialog>
</template>
