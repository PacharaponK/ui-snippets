<script setup>
import { computed } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import { createTranslator } from '../shared/customizeLocale'
import { staffAvatarStyle } from '../shared/scheduleData'

const t = createTranslator({
  heading: {
    th: 'รายการ OT & Flex ที่ผู้จัดการบันทึก ({count} รายการ)',
    en: 'Manager-Recorded OT & Flex ({count})',
    ja: '管理者登録の残業・フレックス一覧（{count}件）',
  },
  colInterpreter: { th: 'ล่าม', en: 'Interpreter', ja: '通訳' },
  colType: { th: 'ประเภท', en: 'Type', ja: '区分' },
  colDate: { th: 'วันที่มีผล', en: 'Effective Date', ja: '適用日' },
  colTime: { th: 'ช่วงเวลา', en: 'Time Slot', ja: '時間帯' },
  colDetails: { th: 'รายละเอียด', en: 'Details', ja: '詳細' },
  colManage: { th: 'จัดการ', en: 'Action', ja: '操作' },
  btnEdit: { th: 'แก้ไข / ตั้งค่า', en: 'Edit / Configure', ja: '編集・設定' },
  emptyRows: {
    th: 'ยังไม่มีรายการ OT หรือ Flex ที่บันทึกไว้',
    en: 'No OT or Flex entries recorded yet',
    ja: '登録済みの残業・フレックスはありません',
  },
  footerHint: {
    th: 'การบันทึก OT หรือ Flex โดยผู้จัดการจะอัปเดตช่วงเวลาพร้อมให้บริการบนตารางจองทันที',
    en: 'Manager-recorded OT or Flex immediately updates availability on the booking schedule.',
    ja: '管理者が登録した残業・フレックスは予約スケジュールの対応可能枠へ即時反映されます。',
  },
  footerLink: {
    th: 'ดูตารางจองล่ามทั้งหมด →',
    en: 'View full booking schedule →',
    ja: '予約スケジュール全体を見る →',
  },
  panelTitle: {
    th: 'โควต้า OT และไทม์ไลน์เวลาทำงาน',
    en: 'OT Quota & Working Hours Timeline',
    ja: '残業枠 & 勤務時間タイムライン',
  },
  quotaTitle: {
    th: 'โควต้า OT ทีมประจำสัปดาห์',
    en: 'Weekly Team OT Quota',
    ja: 'チーム週間残業枠',
  },
  quotaValue: {
    th: '{used} / {limit} ชม. ({pct}%)',
    en: '{used} / {limit} hrs ({pct}%)',
    ja: '{used} / {limit}時間 ({pct}%)',
  },
  quotaAria: {
    th: 'สัดส่วนโควต้า OT ที่ใช้แล้ว',
    en: 'Used OT quota share',
    ja: '残業枠の使用率',
  },
  quotaSummaryNamed: {
    th: 'บันทึกแล้ว {used} ชม. ({names})  ·  คงเหลือ {left} ชม.',
    en: 'Logged {used} hrs ({names})  ·  Remaining {left} hrs',
    ja: '登録済 {used}時間（{names}） · 残り {left}時間',
  },
  quotaSummaryEmpty: {
    th: 'บันทึกแล้ว 0 ชม.  ·  คงเหลือ {left} ชม.',
    en: 'Logged 0 hrs  ·  Remaining {left} hrs',
    ja: '登録済 0時間 · 残り {left}時間',
  },
  timelineTitle: {
    th: 'เปรียบเทียบช่วงเวลาปฏิบัติงาน (07:00 – 19:00)',
    en: 'Working Hours Comparison (07:00 – 19:00)',
    ja: '勤務時間帯の比較（07:00 – 19:00）',
  },
  policyTitle: {
    th: 'หลักเกณฑ์กะงานและค่าล่วงเวลา',
    en: 'Shift & Overtime Policy',
    ja: 'シフト・残業規定',
  },
  policy1: {
    th: '• กะมาตรฐาน 08:00–17:00 น. (รวมพักเที่ยง 12:00–13:00 น.)',
    en: '• Standard shift: 08:00–17:00 (including 12:00–13:00 lunch break)',
    ja: '• 標準シフト：08:00–17:00（昼休憩 12:00–13:00 を含む）',
  },
  policy2: {
    th: '• Flex Shift ปรับเลื่อนเวลาเข้า-ออกได้ ±1 ชม. โดยครบ 8 ชม.ทำงาน',
    en: '• Flex Shift: adjust start/end by ±1 hr while keeping 8 working hours',
    ja: '• フレックス：8時間勤務を維持しつつ始業・終業を±1時間調整可能',
  },
  policy3: {
    th: '• ผู้จัดการบันทึก OT ล่วงเวลาได้สูงสุด 2 ชม./วัน และเปิดให้จองในตารางทันที',
    en: '• Managers can record up to 2 hrs/day of OT, immediately bookable on the schedule',
    ja: '• 管理者は1日最大2時間まで残業登録でき、スケジュールに即時反映されます',
  },
  policy4: {
    th: '• สิทธิ์ OT จะถูกบันทึกในรายงานชั่วโมงปฏิบัติงานอัตโนมัติ',
    en: '• Approved OT hours are automatically included in working-hour reports',
    ja: '• 登録された残業時間は勤務時間レポートへ自動的に集計されます',
  },
})

// === Props & Events ===
const props = defineProps({
  interpreterMap: { type: Object, required: true },
  activeOtFlex: { type: Array, required: true },
  otHoursApproved: { type: Number, required: true },
  teamOtLimit: { type: Number, required: true },
  otTimelineRows: { type: Array, required: true },
})

const emit = defineEmits(['open-shift'])

// ไทม์ไลน์ 07:00 – 19:00 (12 ชม.)
function barLeftPct(startHour) {
  return ((startHour - 7) / 12) * 100
}

function barWidthPct(startHour, endHour) {
  return ((endHour - startHour) / 12) * 100
}

const axisHours = [7, 9, 12, 15, 18]

const barColors = {
  regular: 'rgb(148 163 184 / 0.85)',
  flex: 'rgb(8 145 178 / 0.85)',
  ot: 'rgb(79 70 229 / 0.85)',
}

const otStaffNames = computed(() => {
  const seen = new Set()
  const names = []
  for (const item of props.activeOtFlex) {
    if (item.kind !== 'ot' || seen.has(item.staffId)) continue
    seen.add(item.staffId)
    const fullName = props.interpreterMap[item.staffId]?.name
    if (fullName) names.push(fullName.split(' ')[0])
  }
  return names.join(', ')
})

const quotaSummary = computed(() => {
  const left = Math.max(0, props.teamOtLimit - props.otHoursApproved)
  if (!props.otHoursApproved || !otStaffNames.value) {
    return t('quotaSummaryEmpty', { left })
  }
  return t('quotaSummaryNamed', { used: props.otHoursApproved, names: otStaffNames.value, left })
})
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- OT & Flex Main Card -->
    <div class="col-12 col-xl-8">
      <div class="panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading">
          {{ t('heading', { count: activeOtFlex.length }) }}
        </h3>

        <div class="table-responsive flex-fill">
          <table class="panel-table w-100 mb-0">
            <thead>
              <tr>
                <th>{{ t('colInterpreter') }}</th>
                <th>{{ t('colType') }}</th>
                <th>{{ t('colDate') }}</th>
                <th>{{ t('colTime') }}</th>
                <th>{{ t('colDetails') }}</th>
                <th>{{ t('colManage') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in activeOtFlex" :key="item.id">
                <td>
                  <div class="d-flex align-items-center gap-3">
                    <Avatar
                      v-if="interpreterMap[item.staffId]"
                      :label="interpreterMap[item.staffId].initials"
                      shape="circle"
                      class="staff-avatar"
                      :style="staffAvatarStyle(interpreterMap[item.staffId], '2.125rem', '0.69rem')"
                    />
                    <span class="fw-semibold person-name">{{ interpreterMap[item.staffId]?.name }}</span>
                  </div>
                </td>
                <td>
                  <Tag :value="item.badgeLabel" class="status-pill status-pill-xs px-3" :data-tone="item.kind" data-dot="false" />
                </td>
                <td class="fw-medium cell-body">{{ item.dateLabel }}</td>
                <td class="fw-semibold cell-strong">{{ item.timeLabel }}</td>
                <td class="cell-wrap cell-body">{{ item.note }}</td>
                <td>
                  <Button size="small" class="btn-soft-primary table-action" :label="t('btnEdit')" @click="emit('open-shift', item.staffId)" />
                </td>
              </tr>
              <tr v-if="!activeOtFlex.length">
                <td colspan="6" class="text-center py-4 empty-cell">{{ t('emptyRows') }}</td>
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

    <!-- OT Timeline Panel -->
    <div class="col-12 col-xl-4">
      <div class="panel-card h-100">
        <div class="panel-header d-flex align-items-center px-3">
          <h3 class="fw-bold mb-0 panel-heading">{{ t('panelTitle') }}</h3>
        </div>

        <div class="d-grid gap-4 p-3">
          <div class="soft-box rounded-3 p-3">
            <div class="d-flex align-items-center justify-content-between gap-2 mb-3" style="font-size: 0.75rem">
              <span class="fw-semibold cell-strong">{{ t('quotaTitle') }}</span>
              <span class="fw-bold accent-text">
                {{
                  t('quotaValue', {
                    used: otHoursApproved,
                    limit: teamOtLimit,
                    pct: Math.round((otHoursApproved / teamOtLimit) * 100),
                  })
                }}
              </span>
            </div>
            <ProgressBar
              :value="(otHoursApproved / teamOtLimit) * 100"
              :show-value="false"
              style="height: 0.5rem"
              :aria-label="t('quotaAria')"
            />
            <div class="mt-3 muted-caption">{{ quotaSummary }}</div>
          </div>

          <div>
            <div class="fw-bold mb-3 section-heading">{{ t('timelineTitle') }}</div>
            <div class="timeline-grid">
              <span></span>
              <div class="position-relative fw-medium timeline-axis" aria-hidden="true">
                <span
                  v-for="hour in axisHours"
                  :key="hour"
                  class="position-absolute top-0"
                  :style="{ left: `${barLeftPct(hour)}%`, transform: 'translateX(-50%)' }"
                >{{ String(hour).padStart(2, '0') }}:00</span>
              </div>

              <template v-for="row in otTimelineRows" :key="row.id">
                <span class="fw-semibold text-truncate timeline-label">{{ row.label }}</span>
                <div>
                  <div class="position-relative rounded-1 overflow-hidden timeline-track">
                    <span
                      class="position-absolute top-0 bottom-0 rounded-1"
                      :style="{ left: `${barLeftPct(row.startHour)}%`, width: `${barWidthPct(row.startHour, row.endHour)}%`, background: barColors[row.tone] }"
                    ></span>
                    <span
                      v-if="row.otEndHour"
                      class="position-absolute top-0 bottom-0 rounded-1 ot-bar-segment"
                      :style="{ left: `${barLeftPct(row.endHour)}%`, width: `${barWidthPct(row.endHour, row.otEndHour)}%` }"
                    ></span>
                  </div>
                  <div class="mt-1 timeline-sub">{{ row.timeLabel.replace(/\s*–\s*/, '–') }}</div>
                </div>
              </template>
            </div>
          </div>

          <div class="soft-box rounded-3 p-3">
            <div class="fw-bold mb-2 policy-heading">{{ t('policyTitle') }}</div>
            <ul class="list-unstyled d-grid gap-2 mb-0 policy-list">
              <li>{{ t('policy1') }}</li>
              <li>{{ t('policy2') }}</li>
              <li>{{ t('policy3') }}</li>
              <li>{{ t('policy4') }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel-card { min-width: 0; overflow: hidden; border: 1px solid var(--cz-border, #e2e8f0); border-radius: 0.75rem; background: var(--cz-bg, #fff); }
.panel-header { min-height: 3.5rem; border-bottom: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
.panel-heading { color: var(--cz-text, #0f172a); font-size: 0.875rem; }
.panel-footer { border-top: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.footer-link { color: var(--bs-primary, #4f46e5); font-size: 0.75rem; }
.soft-box { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }

.panel-table { border-collapse: collapse; font-size: 0.75rem; }
.panel-table th { padding: 0.7rem 0.875rem; border-block: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-muted, #f1f5f9); color: var(--cz-text-muted, #64748b); font-weight: 600; white-space: nowrap; }
.panel-table td { height: 4.25rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); white-space: nowrap; }
.panel-table td.cell-wrap { min-width: 14.5rem; white-space: normal; }
.panel-table :is(th, td):first-child { padding-left: 1.25rem; }
.table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }

.person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
.cell-strong { color: var(--cz-text, #0f172a); }
.cell-body { color: var(--cz-text-body, #334155); }
.empty-cell { color: var(--cz-text-muted, #64748b); }
.accent-text { color: var(--bs-primary, #4f46e5); }
.muted-caption { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
.section-heading { color: var(--cz-text, #0f172a); font-size: 0.8rem; }

/* ไทม์ไลน์: ชื่อด้านซ้าย 7.5rem + แถบเวลา */
.timeline-grid { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 0.85rem 0; align-items: start; }
.timeline-axis { height: 0.9rem; color: var(--cz-text-subtle, #94a3b8); font-size: 0.63rem; }
.timeline-label { color: var(--cz-text-body, #334155); font-size: 0.69rem; }
.timeline-track { height: 1rem; background: var(--cz-bg-muted, #f1f5f9); }
.ot-bar-segment { background: var(--bs-primary, #4338ca); }
.timeline-sub { color: var(--cz-text-muted, #64748b); font-size: 0.63rem; }

.policy-heading { color: var(--cz-text, #0f172a); font-size: 0.75rem; }
.policy-list { color: var(--cz-text-body, #475569); font-size: 0.69rem; }
</style>
