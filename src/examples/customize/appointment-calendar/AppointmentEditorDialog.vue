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
import { addDays, dateKey, formatRange, formatTime, longThaiDate, parseDateKey, shortThaiDate } from '../shared/dateUtils'
import {
  bookingStatuses,
  departments,
  getLocalizedMeetingService,
  getLocalizedRoleLabel,
  getStatusLabel,
  meetingTopics,
  staff,
} from '../shared/scheduleData'
import { lastMinute, lunchEnd, lunchStart, times } from './calendarSeedData'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  initialDraft: { type: Object, default: null },
  onSave: { type: Function, required: true },
  roleMode: { type: String, default: 'manager' },
})

const emit = defineEmits(['update:visible'])

const t = createTranslator({
  titleEditBlock: { th: 'แก้ไขช่วงเวลาปิดรับจอง', en: 'Edit Blocked Time', ja: 'ブロック時間を編集' },
  titleNewBlock: { th: 'ปิดช่วงเวลา', en: 'Block Time', ja: '時間をブロック' },
  titleEditBooking: { th: 'แก้ไขการจองล่าม', en: 'Edit Booking', ja: '予約を編集' },
  titleNewBooking: { th: 'จองล่ามใหม่', en: 'New Booking', ja: '新規通訳予約' },
  subtitleBlock: {
    th: 'กันช่วงเวลาที่ล่ามไม่พร้อมปฏิบัติงานในตาราง',
    en: 'Reserve an unavailable slot on the interpreter’s schedule',
    ja: '通訳者が対応不可の時間帯をスケジュール上で確保します',
  },
  subtitleCustomer: {
    th: 'เลือกประเภทงาน ล่าม และช่วงเวลาที่สะดวก',
    en: 'Choose meeting topic, interpreter, and preferred time',
    ja: '会議内容・通訳者・ご希望の時間帯を選択してください',
  },
  subtitleEdit: {
    th: 'แก้ไขรายละเอียดรหัส {code}',
    en: 'Edit details for {code}',
    ja: '予約番号 {code} の詳細を編集',
  },
  subtitleNew: {
    th: 'เพิ่มรายการจองล่ามใหม่ลงในตาราง',
    en: 'Add a new interpreter booking to the schedule',
    ja: '新しい通訳予約をスケジュールに追加します',
  },
  saveCustomer: { th: 'ยืนยันการจอง', en: 'Confirm Booking', ja: '予約を確定' },
  saveChanges: { th: 'บันทึกการแก้ไข', en: 'Save Changes', ja: '変更を保存' },
  saveBlock: { th: 'บันทึกช่วงไม่ว่าง', en: 'Save Block', ja: 'ブロックを保存' },
  saveBooking: { th: 'บันทึกการจอง', en: 'Save Booking', ja: '予約を保存' },
  reasonLabel: { th: 'เหตุผล', en: 'Reason', ja: '理由' },
  reasonPlaceholder: {
    th: 'พักกลางวัน / เตรียมคำศัพท์ / แปลเอกสาร...',
    en: 'Lunch break / Glossary prep / Document translation...',
    ja: '昼休憩 / 用語準備 / 資料翻訳...',
  },
  topicLabel: { th: 'หัวข้อการประชุม / กิจกรรม', en: 'Meeting Topic / Activity', ja: '会議トピック・業務内容' },
  dateLabel: { th: 'วันที่', en: 'Date', ja: '日付' },
  timeRangeLabel: { th: 'ช่วงเวลา', en: 'Time Slot', ja: '時間帯' },
  preferredStaffLabel: { th: 'ล่ามที่ต้องการ', en: 'Preferred Interpreter', ja: '希望する通訳者' },
  customerNoteLabel: {
    th: 'หัวข้อประชุม / หมายเหตุถึงล่าม (ไม่บังคับ)',
    en: 'Meeting Notes for Interpreter (Optional)',
    ja: '通訳者への備考・会議メモ（任意）',
  },
  customerNotePlaceholder: {
    th: 'ระบุหัวข้อการประชุม ลิงก์ออนไลน์ หรือเอกสารอ้างอิง...',
    en: 'Add meeting agenda, online meeting link, or reference docs...',
    ja: '議題・オンライン会議リンク・参考資料などを記入...',
  },
  requesterNameLabel: { th: 'ชื่อผู้จอง', en: 'Requester Name', ja: '予約者名' },
  requesterNamePlaceholder: {
    th: 'กรอกชื่อผู้จองหรือเบอร์ภายใน...',
    en: 'Enter requester name or extension...',
    ja: '予約者名または内線番号を入力...',
  },
  staffLabel: { th: 'ล่าม', en: 'Interpreter', ja: '通訳者' },
  startTimeLabel: { th: 'เวลาเริ่ม', en: 'Start Time', ja: '開始時刻' },
  endTimeLabel: { th: 'เวลาสิ้นสุด', en: 'End Time', ja: '終了時刻' },
  departmentLabel: { th: 'แผนก', en: 'Department', ja: '部署' },
  locationLabel: { th: 'ห้อง / สถานที่', en: 'Room / Location', ja: '会議室・場所' },
  blockHelpNote: {
    th: 'ช่วงเวลาที่ปิดจะแสดงเป็นแถบสีเทาและไม่สามารถจองซ้อนได้',
    en: 'Blocked slots appear shaded and prevent overlapping bookings.',
    ja: 'ブロック時間は網掛けで表示され、重複予約を防ぎます。',
  },
  statusLabel: { th: 'สถานะการจอง', en: 'Booking Status', ja: '予約ステータス' },
  privacyTitle: {
    th: 'ซ่อนรายละเอียดของงานในตาราง',
    en: 'Hide booking details on schedule',
    ja: 'スケジュール上の詳細を非表示にする',
  },
  privacyDesc: {
    th: 'ผู้ใช้อื่นจะเห็นเพียงสถานะ "ไม่ว่าง" (ผู้จัดการและล่ามยังเห็นรายละเอียดเต็ม)',
    en: 'Other users only see “Busy” (managers and the interpreter still see full details).',
    ja: '他のユーザーには「予定あり」のみ表示されます（管理者と担当通訳者は全詳細を閲覧可能）。',
  },
  cancel: { th: 'ยกเลิก', en: 'Cancel', ja: 'キャンセル' },
})

// === สถานะฟอร์มและข้อความหัวข้อ ===
const uid = useId()
const formId = `${uid}-editor-form`
const draft = ref(null)
const error = ref('')

const selectOverlayPt = computed(() => ({ overlay: { class: overlayThemeClass() } }))
const startTimeOptions = times.slice(0, -1).map(value => ({ label: formatTime(value), value }))
const endTimeOptions = times.slice(1).map(value => ({ label: formatTime(value), value }))
const statusOptions = computed(() =>
  bookingStatuses.map(value => ({ label: getStatusLabel(value), value })),
)
const staffOptions = computed(() =>
  staff.map(person => ({
    ...person,
    customerLabel: `${person.name} · ${getLocalizedRoleLabel(person.roleLabel)}`,
  })),
)
const localizedMeetingTopics = computed(() => {
  const locale = customizeLocale.value
  const unit = locale === 'en' ? 'min' : locale === 'ja' ? '分' : 'นาที'
  return meetingTopics.map(item => ({
    ...item,
    label: `${getLocalizedMeetingService(item.service, locale)} · ${item.duration} ${unit}`,
  }))
})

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
  if (!draft.value?.date) return []
  const center = parseDateKey(draft.value.date)
  const format = isCustomerForm.value ? longThaiDate : shortThaiDate
  return Array.from({ length: 61 }, (_, index) => {
    const date = addDays(center, index - 30)
    return { label: format(date, locale), value: dateKey(date) }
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
    :class="['sched-dialog', { 'sched-dialog--customer': isCustomerForm }, overlayThemeClass()]"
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
        <Select
          :input-id="`${uid}-topic`"
          :model-value="draft.service"
          :options="localizedMeetingTopics"
          option-label="label"
          option-value="service"
          :pt="selectOverlayPt"
          fluid
          @update:model-value="onTopicChange"
        />
      </div>

      <!-- ฟอร์มลูกค้า: วันที่ + ช่วงเวลา, ล่ามที่ต้องการ, หมายเหตุ -->
      <template v-if="isCustomerForm">
        <div class="row g-3">
          <div class="col-6">
            <label class="form-label" :for="`${uid}-date`">{{ t('dateLabel') }}</label>
            <Select
              :input-id="`${uid}-date`"
              v-model="draft.date"
              :options="dateOptions"
              option-label="label"
              option-value="value"
              :pt="selectOverlayPt"
              fluid
            />
          </div>
          <div class="col-6">
            <label class="form-label" :for="`${uid}-range`">{{ t('timeRangeLabel') }}</label>
            <Select
              :input-id="`${uid}-range`"
              :model-value="draft.start"
              :options="timeRangeOptions"
              option-label="label"
              option-value="value"
              :pt="selectOverlayPt"
              fluid
              @update:model-value="onTimeRangeChange"
            />
          </div>
        </div>

        <div>
          <label class="form-label" :for="`${uid}-staff`">{{ t('preferredStaffLabel') }}</label>
          <Select
            :input-id="`${uid}-staff`"
            v-model="draft.staffId"
            :options="staffOptions"
            option-label="customerLabel"
            option-value="id"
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
        <div v-if="!isBlock">
          <label class="form-label" :for="`${uid}-name`">{{ t('requesterNameLabel') }}</label>
          <InputText
            :id="`${uid}-name`"
            v-model="draft.name"
            fluid
            :placeholder="t('requesterNamePlaceholder')"
            required
          />
        </div>

        <div class="row g-3">
          <div class="col-6">
            <label class="form-label" :for="`${uid}-date`">{{ t('dateLabel') }}</label>
            <Select
              :input-id="`${uid}-date`"
              v-model="draft.date"
              :options="dateOptions"
              option-label="label"
              option-value="value"
              :pt="selectOverlayPt"
              fluid
            />
          </div>
          <div class="col-6">
            <label class="form-label" :for="`${uid}-staff`">{{ t('staffLabel') }}</label>
            <Select
              :input-id="`${uid}-staff`"
              v-model="draft.staffId"
              :options="staff"
              option-label="name"
              option-value="id"
              :pt="selectOverlayPt"
              fluid
            />
          </div>
          <div class="col-6">
            <label class="form-label" :for="`${uid}-start`">{{ t('startTimeLabel') }}</label>
            <Select
              :input-id="`${uid}-start`"
              v-model="draft.start"
              :options="startTimeOptions"
              option-label="label"
              option-value="value"
              :pt="selectOverlayPt"
              fluid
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
            />
          </div>

          <template v-if="!isBlock">
            <div class="col-6">
              <label class="form-label" :for="`${uid}-department`">{{ t('departmentLabel') }}</label>
              <Select
                :input-id="`${uid}-department`"
                v-model="draft.department"
                :options="departments"
                :pt="selectOverlayPt"
                fluid
              />
            </div>
            <div class="col-6">
              <label class="form-label" :for="`${uid}-location`">{{ t('locationLabel') }}</label>
              <InputText :id="`${uid}-location`" v-model="draft.location" fluid placeholder="ROOM101" />
            </div>
          </template>
        </div>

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
      <Button type="button" size="small" class="btn-plain" :label="t('cancel')" @click="emit('update:visible', false)" />
      <Button type="submit" size="small" :form="formId" :label="saveLabel" />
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
