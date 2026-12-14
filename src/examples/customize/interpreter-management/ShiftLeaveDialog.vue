<script setup>
import { computed, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import { shiftSettingTypes } from './managementSeedData'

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
const dateLabel = ref('อ. 24 พ.ย. 2569')
const timeRange = ref('17:00 – 18:00 (+1 ชม.)')
const reason = ref('ประชุมคู่ค้าต่างประเทศรอบเย็น (OT)')

const dateOptions = ['อ. 24 พ.ย. 2569', 'พ. 25 พ.ย. 2569', 'ศ. 27 พ.ย. 2569']
const timeRangeOptions = computed(() => {
  if (settingType.value === 'ot') return ['17:00 – 18:00 (+1 ชม.)', '17:00 – 19:00 (+2 ชม.)']
  if (settingType.value === 'flex') return ['07:00 – 16:00', '09:00 – 18:00']
  return ['เต็มวัน (08:00–17:00)', 'ครึ่งเช้า (08:00–12:00)', 'ครึ่งบ่าย (13:00–17:00)']
})

watch(
  () => [props.visible, props.initialStaffId],
  ([isOpen, nextId]) => {
    if (!isOpen) return
    staffId.value = nextId || props.interpreters[0]?.id || ''
    settingType.value = 'ot'
    timeRange.value = '17:00 – 18:00 (+1 ชม.)'
    reason.value = 'ประชุมคู่ค้าต่างประเทศรอบเย็น (OT)'
  },
  { immediate: true },
)

watch(settingType, nextType => {
  if (nextType === 'ot') {
    timeRange.value = '17:00 – 18:00 (+1 ชม.)'
    reason.value = 'ประชุมคู่ค้าต่างประเทศรอบเย็น (OT)'
  } else if (nextType === 'flex') {
    timeRange.value = '09:00 – 18:00'
    reason.value = 'ปรับเวลาเข้า-ออกงานแบบ Flex Shift'
  } else {
    timeRange.value = 'เต็มวัน (08:00–17:00)'
    reason.value = 'ลากิจ / ลาพักร้อน'
  }
})

function submit() {
  emit('save', {
    staffId: staffId.value,
    type: settingType.value,
    dateLabel: dateLabel.value,
    timeRange: timeRange.value,
    reason: reason.value.trim(),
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
        <div class="fw-bold fs-6">จัดการเวลาทำงาน / OT / วันลา</div>
        <div class="small text-body-secondary">กำหนดสิทธิ์ OT, Flex Time หรือบันทึกวันลาของล่าม</div>
      </div>
    </template>

    <form class="d-grid gap-3" @submit.prevent="submit">
      <div>
        <label class="form-label small fw-semibold" :for="`${uid}-staff`">เลือกล่าม</label>
        <Select
          :input-id="`${uid}-staff`"
          v-model="staffId"
          :options="interpreters"
          option-label="name"
          option-value="id"
          size="small"
          fluid
        />
      </div>

      <div>
        <span class="form-label small fw-semibold d-block">ประเภทการตั้งค่า</span>
        <SelectButton
          v-model="settingType"
          :options="shiftSettingTypes"
          option-label="label"
          option-value="id"
          :allow-empty="false"
          size="small"
          fluid
          aria-label="ประเภทการตั้งค่า"
        />
      </div>

      <div class="row g-2">
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-date`">วันที่</label>
          <Select :input-id="`${uid}-date`" v-model="dateLabel" :options="dateOptions" size="small" fluid />
        </div>
        <div class="col">
          <label class="form-label small fw-semibold" :for="`${uid}-range`">ช่วงเวลา</label>
          <Select :input-id="`${uid}-range`" v-model="timeRange" :options="timeRangeOptions" size="small" fluid />
        </div>
      </div>

      <div>
        <label class="form-label small fw-semibold" :for="`${uid}-reason`">เหตุผล / หมายเหตุ</label>
        <InputText :id="`${uid}-reason`" v-model="reason" size="small" fluid />
      </div>

      <div class="d-flex justify-content-end gap-2 border-top pt-3">
        <Button type="button" severity="secondary" outlined size="small" label="ยกเลิก" @click="emit('update:visible', false)" />
        <Button type="submit" size="small" label="บันทึกการตั้งค่า" />
      </div>
    </form>
  </Dialog>
</template>
