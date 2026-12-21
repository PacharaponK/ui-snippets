<script setup>
import { computed, useId } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale'
import { formatTime } from '../shared/dateUtils'
import { getLocalizedLeaveLabel, getStatusLabel, staffAvatarStyle } from '../shared/scheduleData'
import { getShiftFilterOptions, getStatusFilterOptions, resolveText } from './managementSeedData'

const t = createTranslator({
  searchPlaceholder: {
    th: 'ค้นหาชื่อล่าม...',
    en: 'Search interpreter name...',
    ja: '通訳名で検索...',
  },
  searchAria: {
    th: 'ค้นหาชื่อล่าม',
    en: 'Search interpreter',
    ja: '通訳を検索',
  },
  shiftFilterAria: {
    th: 'กรองตามกะงาน',
    en: 'Filter by shift',
    ja: 'シフトで絞り込み',
  },
  statusFilterAria: {
    th: 'กรองตามสถานะ',
    en: 'Filter by status',
    ja: 'ステータスで絞り込み',
  },
  showingCount: {
    th: 'แสดง {shown} จาก {total} รายการ',
    en: 'Showing {shown} of {total}',
    ja: '{total}件中 {shown}件表示',
  },
  colInterpreter: {
    th: 'ล่าม',
    en: 'Interpreter',
    ja: '通訳',
  },
  colShift: {
    th: 'เวลาทำงาน / กะพิเศษ',
    en: 'Working Hours / Shift',
    ja: '勤務時間 / 特別シフト',
  },
  colStatus: {
    th: 'สถานะวันนี้',
    en: "Today's Status",
    ja: '本日のステータス',
  },
  colWorkload: {
    th: 'ภาระงานวันนี้',
    en: "Today's Workload",
    ja: '本日の稼働状況',
  },
  colDetails: {
    th: 'เปิดรายละเอียด',
    en: 'Open details',
    ja: '詳細を開く',
  },
  regularShiftDot: {
    th: '· กะปกติ',
    en: '· Regular',
    ja: '· 通常シフト',
  },
  flexShiftTag: {
    th: 'Flex Shift',
    en: 'Flex Shift',
    ja: 'フレックス',
  },
  workloadCell: {
    th: '{queues} คิว · {hours} ชม.',
    en: '{queues} queues · {hours} hrs',
    ja: '{queues}件 · {hours}時間',
  },
  emptyRows: {
    th: 'ไม่พบรายชื่อล่ามที่ตรงกับเงื่อนไข',
    en: 'No interpreters match the current filters',
    ja: '条件に一致する通訳が見つかりません',
  },
  footerHint: {
    th: 'คลิกที่แถวล่ามเพื่อดูรายละเอียดและจัดการกะงานด้านขวา',
    en: 'Click any row to view details and manage shifts on the right',
    ja: '行をクリックすると右側に詳細とシフト設定が表示されます',
  },
  footerLink: {
    th: 'ดูตารางจองล่ามทั้งหมด →',
    en: 'View full booking schedule →',
    ja: '予約スケジュール全体を見る →',
  },
  inspectorTitle: {
    th: 'รายละเอียดล่ามที่เลือก',
    en: 'Selected Interpreter',
    ja: '選択中の通訳詳細',
  },
  statQueuesLabel: {
    th: 'คิววันนี้',
    en: 'Queues Today',
    ja: '本日の件数',
  },
  statQueuesValue: {
    th: '{count} คิว',
    en: '{count}',
    ja: '{count}件',
  },
  statHoursLabel: {
    th: 'ชั่วโมงวันนี้',
    en: 'Hours Today',
    ja: '本日の時間',
  },
  statHoursValue: {
    th: '{hours} ชม.',
    en: '{hours} hrs',
    ja: '{hours}時間',
  },
  statOtLabel: {
    th: 'OT วันนี้',
    en: 'OT Today',
    ja: '本日のOT',
  },
  statOtPositive: {
    th: '+{hours} ชม.',
    en: '+{hours} hrs',
    ja: '+{hours}時間',
  },
  statOtZero: {
    th: '0 ชม.',
    en: '0 hrs',
    ja: '0時間',
  },
  shiftSectionTitle: {
    th: 'ตารางกะงานและสิทธิ์พิเศษ',
    en: 'Shift Schedule & Permissions',
    ja: 'シフト・特別権限',
  },
  standardShiftLine: {
    th: 'เวลาปฏิบัติงานมาตรฐาน: {shift} น. ({type})',
    en: 'Standard hours: {shift} ({type})',
    ja: '標準勤務時間：{shift}（{type}）',
  },
  shiftTypeRegular: {
    th: 'กะปกติ',
    en: 'Regular Shift',
    ja: '通常シフト',
  },
  shiftTypeFlex: {
    th: 'Flex Shift',
    en: 'Flex Shift',
    ja: 'フレックス',
  },
  otTodayBanner: {
    th: '● OT ล่วงเวลาวันนี้ · {range} (+{hours} ชม.)',
    en: '● Overtime today · {range} (+{hours} hrs)',
    ja: '● 本日の残業 · {range} (+{hours}時間)',
  },
  leaveQuotaTitle: {
    th: 'โควต้าวันลาคงเหลือ',
    en: 'Remaining Leave Quota',
    ja: '残休暇日数',
  },
  annualLeaveLabel: {
    th: 'ลาพักร้อน',
    en: 'Annual Leave',
    ja: '年次有給',
  },
  personalLeaveLabel: {
    th: 'ลากิจ',
    en: 'Personal Leave',
    ja: '私用休暇',
  },
  daysRemaining: {
    th: '{left} / {total} วัน',
    en: '{left} / {total} days',
    ja: '{left} / {total}日',
  },
  todayQueuesTitle: {
    th: 'คิวงานวันนี้ (อ. 24 พ.ย.)',
    en: "Today's Queues (Tue, Nov 24)",
    ja: '本日の予定（11月24日・火）',
  },
  noQueuesToday: {
    th: 'ไม่มีคิวงานในวันนี้',
    en: 'No queues scheduled today',
    ja: '本日の予定はありません',
  },
  btnManageShift: {
    th: 'ตั้งค่า OT / Flex / บันทึกวันลา',
    en: 'Manage OT / Flex / Leave',
    ja: '残業・フレックス・休暇を設定',
  },
  btnEdit: {
    th: 'แก้ไขข้อมูลล่าม',
    en: 'Edit Interpreter',
    ja: '通訳情報を編集',
  },
  btnDelete: {
    th: 'ลบรายชื่อล่ามออกจากระบบ',
    en: 'Remove Interpreter',
    ja: '通訳をシステムから削除',
  },
})

// === Props & Events ===
defineProps({
  interpreters: { type: Array, required: true },
  totalCount: { type: Number, required: true },
  searchQuery: { type: String, required: true },
  shiftFilter: { type: String, required: true },
  statusFilter: { type: String, required: true },
  selectedInterpreter: { type: Object, default: null },
  selectedQueues: { type: Array, required: true },
})

const emit = defineEmits([
  'update:searchQuery',
  'update:shiftFilter',
  'update:statusFilter',
  'select',
  'open-shift',
  'open-edit',
  'open-delete',
])

const uid = useId()

const shiftOptions = computed(() => getShiftFilterOptions(customizeLocale.value))
const statusOptions = computed(() => getStatusFilterOptions(customizeLocale.value))

function otRangeCompact(otInfo) {
  const start = formatTime(otInfo?.start ?? 1020)
  const end = formatTime(otInfo?.end ?? 1080)
  return `${start}–${end}`
}

function otRangeSpaced(otInfo) {
  const start = formatTime(otInfo?.start ?? 1020)
  const end = formatTime(otInfo?.end ?? 1080)
  return `${start} – ${end}`
}

// ป้ายกะพิเศษท้ายเวลาทำงาน (OT / Flex / ลา) — กะปกติแสดงเป็นข้อความสีจาง
function shiftTagFor(person) {
  if (person.shiftType === 'ot' && person.otInfo) {
    return { label: `OT ${otRangeCompact(person.otInfo)}`, tone: 'ot' }
  }
  if (person.shiftType === 'flex') return { label: t('flexShiftTag'), tone: 'flex' }
  if (person.shiftType === 'leave') {
    return { label: getLocalizedLeaveLabel(person.leaveLabel || 'ลางาน', customizeLocale.value), tone: 'leave' }
  }
  return null
}

function hoursLabel(hours) {
  const value = Number(hours || 0)
  return value ? value.toFixed(1) : '0'
}

// แถบภาระงาน: เทียบกับ 8 ชม./วัน
function workloadPct(person) {
  return Math.min(100, (Number(person.hoursToday || 0) / 8) * 100)
}

// จุดสีของคิวงานในแผงด้านขวา
function queueDot(queue) {
  if (queue.isOt || queue.title.startsWith('OT')) return '#4f46e5'
  if (queue.pending || queue.title.includes('รอยืนยัน') || queue.title.includes('Pending') || queue.title.includes('承認待ち')) return '#d97706'
  if (queue.done) return '#64748b'
  return '#059669'
}
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- Master Directory Card -->
    <div class="col-12 col-xl-8">
      <div class="directory-table-card panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <!-- แถบค้นหาและตัวกรอง -->
        <div class="filter-bar d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2">
          <div class="d-flex flex-wrap align-items-center gap-2 min-w-0 flex-grow-1">
            <IconField class="directory-search-field">
              <InputIcon class="bi bi-search" />
              <InputText
                :id="`${uid}-dir-search`"
                :model-value="searchQuery"
                type="search"
                size="small"
                fluid
                :placeholder="t('searchPlaceholder')"
                :aria-label="t('searchAria')"
                @update:model-value="emit('update:searchQuery', $event)"
              />
            </IconField>

            <Select
              :model-value="shiftFilter"
              :options="shiftOptions"
              option-label="label"
              option-value="value"
              size="small"
              class="filter-chip"
              :overlay-class="overlayThemeClass()"
              :aria-label="t('shiftFilterAria')"
              @update:model-value="emit('update:shiftFilter', $event)"
            />

            <Select
              :model-value="statusFilter"
              :options="statusOptions"
              option-label="label"
              option-value="value"
              size="small"
              class="filter-chip"
              :overlay-class="overlayThemeClass()"
              :aria-label="t('statusFilterAria')"
              @update:model-value="emit('update:statusFilter', $event)"
            />
          </div>

          <span class="fw-medium count-label">{{ t('showingCount', { shown: interpreters.length, total: totalCount }) }}</span>
        </div>

        <div class="table-responsive flex-fill">
          <table class="directory-table w-100 mb-0">
            <thead>
              <tr>
                <th>{{ t('colInterpreter') }}</th>
                <th>{{ t('colShift') }}</th>
                <th>{{ t('colStatus') }}</th>
                <th>{{ t('colWorkload') }}</th>
                <th class="position-relative" style="width: 2.5rem"><span class="visually-hidden">{{ t('colDetails') }}</span></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="person in interpreters"
                :key="person.id"
                :class="{ 'is-selected': selectedInterpreter?.id === person.id, 'is-leave': person.status === 'leave' }"
                :aria-selected="selectedInterpreter?.id === person.id"
                tabindex="0"
                @click="emit('select', person.id)"
                @keydown.enter="emit('select', person.id)"
              >
                <td>
                  <div class="d-flex align-items-center gap-3">
                    <Avatar :label="person.initials" shape="circle" class="staff-avatar" :style="staffAvatarStyle(person, '2.125rem', '0.69rem')" />
                    <span class="person-name">{{ person.name }}</span>
                  </div>
                </td>
                <td>
                  <div class="d-flex align-items-center flex-wrap gap-3">
                    <span class="fw-medium shift-time-text">{{ person.shiftLabel }}</span>
                    <Tag
                      v-if="shiftTagFor(person)"
                      :value="shiftTagFor(person).label"
                      class="status-pill status-pill-xs px-3"
                      :data-tone="shiftTagFor(person).tone"
                      data-dot="false"
                    />
                    <span v-else class="regular-shift-note">{{ t('regularShiftDot') }}</span>
                  </div>
                </td>
                <td>
                  <Tag
                    :value="getStatusLabel(person.status === 'leave' ? 'leave' : 'available')"
                    class="status-pill px-3 py-1"
                    :data-tone="person.status === 'leave' ? 'leave' : 'available'"
                    data-variant="soft"
                  />
                </td>
                <td>
                  <div class="fw-medium" :class="person.status === 'leave' ? 'workload-muted' : 'workload-active'">
                    {{ t('workloadCell', { queues: person.count, hours: hoursLabel(person.hoursToday) }) }}
                  </div>
                  <div class="workload-track mt-1" aria-hidden="true">
                    <span :style="{ width: `${workloadPct(person)}%` }"></span>
                  </div>
                </td>
                <td class="text-end">
                  <span class="row-chevron" aria-hidden="true">›</span>
                </td>
              </tr>
              <tr v-if="!interpreters.length">
                <td colspan="5" class="text-center py-4 empty-cell">{{ t('emptyRows') }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
          <span>{{ t('footerHint') }}</span>
          <span class="fw-semibold footer-link">{{ t('footerLink') }}</span>
        </div>
      </div>
    </div>

    <!-- Inspector Card -->
    <div class="col-12 col-xl-4">
      <div v-if="selectedInterpreter" class="inspector-card panel-card h-100">
        <div class="panel-header d-flex align-items-center justify-content-between px-3">
          <h3 class="fw-bold mb-0 panel-heading">{{ t('inspectorTitle') }}</h3>
          <Tag :value="selectedInterpreter.code" class="status-pill" data-tone="primary" data-dot="false" />
        </div>

        <div class="d-grid gap-3 p-3">
          <div class="d-flex align-items-center justify-content-between gap-3">
            <div class="d-flex align-items-center gap-3 min-w-0">
              <Avatar
                :label="selectedInterpreter.initials"
                shape="circle"
                class="staff-avatar"
                :style="staffAvatarStyle(selectedInterpreter, '3rem', '0.94rem')"
              />
              <div class="fw-bold text-truncate inspector-name">{{ selectedInterpreter.name }}</div>
            </div>
            <Tag
              :value="getStatusLabel(selectedInterpreter.status === 'leave' ? 'leave' : 'available')"
              class="status-pill px-3 py-1 flex-shrink-0"
              :data-tone="selectedInterpreter.status === 'leave' ? 'leave' : 'available'"
              data-variant="soft"
            />
          </div>

          <div class="row g-2">
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">{{ t('statQueuesLabel') }}</div>
                <div class="stat-value">{{ t('statQueuesValue', { count: selectedInterpreter.count }) }}</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">{{ t('statHoursLabel') }}</div>
                <div class="stat-value">{{ t('statHoursValue', { hours: hoursLabel(selectedInterpreter.hoursToday) }) }}</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">{{ t('statOtLabel') }}</div>
                <div class="stat-value stat-value-accent">
                  {{ selectedInterpreter.otInfo ? t('statOtPositive', { hours: selectedInterpreter.otInfo.hours }) : t('statOtZero') }}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div class="section-title mb-1">{{ t('shiftSectionTitle') }}</div>
            <div class="mb-2 shift-detail-line">
              {{
                t('standardShiftLine', {
                  shift: selectedInterpreter.shiftLabel,
                  type: selectedInterpreter.shiftType === 'flex' ? t('shiftTypeFlex') : t('shiftTypeRegular'),
                })
              }}
            </div>
            <div v-if="selectedInterpreter.otInfo" class="tone-ot border rounded-2 px-3 py-2">
              <div class="fw-semibold" style="color: var(--ot-title); font-size: 0.75rem">
                {{
                  t('otTodayBanner', {
                    range: otRangeSpaced(selectedInterpreter.otInfo),
                    hours: selectedInterpreter.otInfo.hours,
                  })
                }}
              </div>
              <div class="text-ot mt-1" style="font-size: 0.69rem">{{ resolveText(selectedInterpreter.otInfo.note) }}</div>
            </div>
          </div>

          <div v-if="selectedInterpreter.annualLeave && selectedInterpreter.personalLeave" class="border-top pt-3">
            <div class="section-title mb-2">{{ t('leaveQuotaTitle') }}</div>
            <div class="row g-2">
              <div class="col-6">
                <div class="stat-box rounded-2 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
                  <span class="stat-label">{{ t('annualLeaveLabel') }}</span>
                  <span class="fw-semibold quota-value">
                    {{ t('daysRemaining', selectedInterpreter.annualLeave) }}
                  </span>
                </div>
              </div>
              <div class="col-6">
                <div class="stat-box rounded-2 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
                  <span class="stat-label">{{ t('personalLeaveLabel') }}</span>
                  <span class="fw-semibold quota-value">
                    {{ t('daysRemaining', selectedInterpreter.personalLeave) }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="border-top pt-3">
            <div class="section-title mb-2">{{ t('todayQueuesTitle') }}</div>
            <div v-if="selectedQueues.length" class="d-grid gap-2">
              <div
                v-for="(queue, idx) in selectedQueues"
                :key="idx"
                class="queue-row d-flex align-items-center gap-3 rounded-2 px-2"
              >
                <span class="rounded-circle flex-shrink-0" :style="{ width: '0.375rem', height: '0.375rem', background: queueDot(queue) }"></span>
                <span class="fw-semibold flex-shrink-0 queue-time">{{ queue.time }}</span>
                <span class="fw-medium text-truncate queue-title">{{ queue.title }}</span>
              </div>
            </div>
            <div v-else class="queue-row rounded-2 px-2 d-flex align-items-center empty-cell">{{ t('noQueuesToday') }}</div>
          </div>

          <div class="d-grid gap-2 border-top pt-3">
            <Button class="inspector-action" style="min-height: 2.5rem" :label="t('btnManageShift')" @click="emit('open-shift', selectedInterpreter.id)" />
            <Button size="small" class="btn-plain inspector-action" style="min-height: 2.375rem" :label="t('btnEdit')" @click="emit('open-edit', selectedInterpreter)" />
            <Button size="small" class="btn-outline-danger-soft inspector-action is-minor" style="min-height: 2.25rem" :label="t('btnDelete')" @click="emit('open-delete', selectedInterpreter)" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* การ์ดหลัก: ขอบ #e2e8f0 มุม 12px */
.panel-card {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--cz-border, #e2e8f0);
  border-radius: 0.75rem;
  background: var(--cz-bg, #fff);
}

.directory-search-field {
  flex: 1 1 11rem;
  max-width: 16.5rem;
  min-width: 0;
}

.panel-header { min-height: 3.5rem; border-bottom: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
.panel-heading { color: var(--cz-text, #0f172a); font-size: 0.875rem; }
.panel-footer { border-top: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.footer-link { color: var(--bs-primary, #4f46e5); font-size: 0.75rem; }
.filter-bar { background: var(--cz-bg-subtle, #f8fafc); }
.filter-bar :deep(.p-inputtext),
.filter-chip :deep(.p-select-label) { padding-block: 0.4rem; font-size: 0.69rem; }
.filter-chip { min-width: 8.25rem; }
.count-label { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }

/* ตารางรายชื่อล่าม */
.directory-table { border-collapse: collapse; font-size: 0.75rem; }
.directory-table th {
  padding: 0.7rem 1.25rem;
  border-block: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-muted, #f1f5f9);
  color: var(--cz-text-muted, #64748b);
  font-weight: 600;
  white-space: nowrap;
}
.directory-table td { height: 3.75rem; padding: 0.5rem 1.25rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); }
.directory-table tbody tr { cursor: pointer; }
.directory-table tbody tr:hover { background: var(--cz-bg-hover, #f8fafc); }
.directory-table tbody tr.is-leave { background: var(--cz-bg-subtle, #f8fafc); }
.directory-table tbody tr.is-selected { box-shadow: inset 3px 0 0 var(--bs-primary, #4f46e5); background: #f5f7ff; }
.directory-table tbody tr:focus-visible { outline: 2px solid var(--bs-primary, #4f46e5); outline-offset: -2px; }
.person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; font-weight: 600; }
.is-selected .person-name { color: #312e81; font-weight: 700; }
:global(.customize-dark .directory-table tbody tr.is-selected .person-name) { color: #e0e7ff !important; }
.shift-time-text { color: var(--cz-text, #0f172a); }
.regular-shift-note { color: var(--cz-text-subtle, #94a3b8); font-size: 0.69rem; }
.workload-active { color: var(--cz-text-body, #334155); }
.workload-muted { color: var(--cz-text-subtle, #94a3b8); }
.empty-cell { color: var(--cz-text-muted, #64748b); }
.row-chevron { color: var(--cz-text-subtle, #94a3b8); font-size: 1rem; font-weight: 600; }

.workload-track { width: 5.25rem; height: 0.31rem; overflow: hidden; border-radius: 999px; background: var(--cz-border, #e2e8f0); }
.workload-track span { display: block; height: 100%; border-radius: inherit; background: #6366f1; }

/* แผงรายละเอียดด้านขวา */
.inspector-name { color: var(--cz-text, #0f172a); font-size: 1rem; }
.stat-box { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
.stat-label { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.stat-value { margin-top: 0.2rem; color: var(--cz-text, #0f172a); font-size: 0.94rem; font-weight: 700; }
.stat-value-accent { color: var(--bs-primary, #4f46e5); }
.quota-value { color: var(--cz-text, #0f172a); font-size: 0.72rem; }
.section-title { color: var(--cz-text, #0f172a); font-size: 0.75rem; font-weight: 700; }
.shift-detail-line { color: var(--cz-text-body, #475569); font-size: 0.75rem; }
.inspector-action.p-button { border-radius: 0.5rem; font-size: 0.8rem; font-weight: 600; }
.inspector-action.is-minor.p-button { font-size: 0.75rem; }
.queue-row { min-height: 1.625rem; background: var(--cz-bg-subtle, #f8fafc); font-size: 0.69rem; }
.queue-time { color: var(--cz-text-muted, #64748b); min-width: 5.5rem; }
.queue-title { color: var(--cz-text-body, #334155); }
</style>
