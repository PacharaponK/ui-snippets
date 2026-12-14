<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import { workPatternOptions } from './managementSeedData'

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
      note.value = target.note || ''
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
  const match = workPatternOptions.find(item => item.value === nextPattern)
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
    class="rounded-4 overflow-hidden"
    :style="{ width: 'min(30rem, 94vw)' }"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div>
        <div class="fw-bold fs-6">{{ isEditing ? 'แก้ไขข้อมูลล่าม' : 'เพิ่มล่ามใหม่' }}</div>
        <div class="small text-body-secondary">สร้างโปรไฟล์ล่ามและกำหนดเวลาปฏิบัติงานในระบบ</div>
      </div>
    </template>

    <form class="d-grid gap-3" @submit.prevent="submit">
      <div>
        <label class="form-label small fw-semibold" :for="`${uid}-name`">ชื่อ-นามสกุล</label>
        <InputText
          :id="`${uid}-name`"
          v-model="name"
          size="small"
          fluid
          placeholder="Hannah Sato"
          required
          autofocus
        />
      </div>

      <div>
        <label class="form-label small fw-semibold" :for="`${uid}-pattern`">รูปแบบเวลาทำงาน</label>
        <Select
          :input-id="`${uid}-pattern`"
          :model-value="pattern"
          :options="workPatternOptions"
          option-label="label"
          option-value="value"
          size="small"
          fluid
          @update:model-value="onPatternChange"
        />
      </div>

      <div class="row g-2">
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-start`">เวลาเริ่มงาน</label>
          <Select :input-id="`${uid}-start`" v-model="startTime" :options="timeOptions" size="small" fluid />
        </div>
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-end`">เวลาเลิกงาน</label>
          <Select :input-id="`${uid}-end`" v-model="endTime" :options="timeOptions" size="small" fluid />
        </div>
      </div>

      <div>
        <label class="form-label small fw-semibold" :for="`${uid}-note`">หมายเหตุเพิ่มเติม</label>
        <InputText
          :id="`${uid}-note`"
          v-model="note"
          size="small"
          fluid
          placeholder="พร้อมรับงานแปลเอกสารและประชุมโรงงาน..."
        />
      </div>

      <div class="d-flex justify-content-end gap-2 border-top pt-3">
        <Button type="button" severity="secondary" outlined size="small" label="ยกเลิก" @click="emit('update:visible', false)" />
        <Button type="submit" size="small" :label="isEditing ? 'บันทึกการแก้ไข' : 'เพิ่มล่ามใหม่'" />
      </div>
    </form>
  </Dialog>
</template>
