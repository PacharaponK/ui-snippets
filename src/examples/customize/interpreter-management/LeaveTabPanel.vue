<script setup>
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import { createTranslator } from '../shared/customizeLocale'
import { staffAvatarStyle } from '../shared/scheduleData'

const t = createTranslator({
  heading: {
    th: 'รายการวันลาที่ผู้จัดการบันทึก ({count} รายการ)',
    en: 'Manager-Recorded Leave ({count})',
    ja: '管理者登録の休暇一覧（{count}件）',
  },
  colInterpreter: { th: 'ล่าม', en: 'Interpreter', ja: '通訳' },
  colLeaveType: { th: 'ประเภทการลา', en: 'Leave Type', ja: '休暇種別' },
  colDate: { th: 'วันที่ลา', en: 'Leave Date', ja: '休暇日' },
  colScheduleStatus: { th: 'สถานะบนตาราง', en: 'Schedule Status', ja: 'スケジュール状態' },
  colNote: { th: 'หมายเหตุ', en: 'Note', ja: '備考' },
  colManage: { th: 'จัดการ', en: 'Action', ja: '操作' },
  btnEdit: { th: 'แก้ไขวันลา', en: 'Edit Leave', ja: '休暇を編集' },
  emptyRows: {
    th: 'ยังไม่มีรายการวันลาที่บันทึกไว้',
    en: 'No leave entries recorded yet',
    ja: '登録済みの休暇はありません',
  },
  footerHint: {
    th: 'วันลาที่ผู้จัดการบันทึกจะป้องกันไม่ให้ลูกค้าและผู้จัดการจองซ้อนในตารางโดยอัตโนมัติ',
    en: 'Manager-recorded leave automatically prevents double-booking by clients and managers.',
    ja: '管理者が登録した休暇は、顧客・管理者による重複予約を自動的に防止します。',
  },
  footerLink: {
    th: 'ดูตารางจองล่ามทั้งหมด →',
    en: 'View full booking schedule →',
    ja: '予約スケジュール全体を見る →',
  },
  overviewTitle: {
    th: 'ภาพรวมวันลาทีม · พฤศจิกายน 2569',
    en: 'Team Leave Overview · November 2026',
    ja: 'チーム休暇概要 · 2026年11月',
  },
  capacityLine: {
    th: 'กำลังพลพร้อมงาน: {available} / {total} คน · บล็อกตารางแล้ว',
    en: 'Available staff: {available} / {total} · Schedule blocked',
    ja: '稼働可能人員：{available} / {total}名 · ブロック済',
  },
  emptyOverview: {
    th: 'ไม่มีวันลาที่บันทึกในเดือนนี้',
    en: 'No leave recorded this month',
    ja: '今月の休暇登録はありません',
  },
  syncTitle: {
    th: 'การเชื่อมต่อกับตารางจองล่าม',
    en: 'Booking Schedule Integration',
    ja: '予約スケジュールとの連携',
  },
  syncBullet1: {
    th: '• ระบบตรวจสอบคิวจองล่วงหน้าอัตโนมัติเมื่อผู้จัดการบันทึกวันลา',
    en: '• Automatically checks upcoming bookings when a manager records leave',
    ja: '• 管理者が休暇を登録すると既存予約を自動的に確認します',
  },
  syncBullet2: {
    th: '• หากมีคิวชน ระบบแจ้งเตือนให้สลับล่ามอื่นแทนทันที',
    en: '• Alerts immediately to reassign another interpreter if conflicts exist',
    ja: '• 予約が重複する場合は別の通訳への振替を即座に通知します',
  },
  btnCheckSchedule: {
    th: 'ตรวจสอบตารางจองวันนี้ →',
    en: "Check Today's Schedule →",
    ja: '本日の予約表を確認 →',
  },
})

// === Props & Events ===
defineProps({
  interpreterMap: { type: Object, required: true },
  approvedLeaves: { type: Array, required: true },
  totalStaffCount: { type: Number, required: true },
})

const emit = defineEmits(['open-shift'])
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- Leave Main Card -->
    <div class="col-12 col-xl-8">
      <div class="panel-card h-100 d-flex flex-column">
        <slot name="tabs" />

        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading">
          {{ t('heading', { count: approvedLeaves.length }) }}
        </h3>

        <div class="table-responsive flex-fill">
          <table class="panel-table w-100 mb-0">
            <thead>
              <tr>
                <th>{{ t('colInterpreter') }}</th>
                <th>{{ t('colLeaveType') }}</th>
                <th>{{ t('colDate') }}</th>
                <th>{{ t('colScheduleStatus') }}</th>
                <th>{{ t('colNote') }}</th>
                <th>{{ t('colManage') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in approvedLeaves" :key="item.id">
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
                  <Tag :value="item.leaveType" class="status-pill status-pill-xs px-3" data-tone="leave" data-dot="false" />
                </td>
                <td class="fw-medium cell-body">{{ item.dateLabel }}</td>
                <td>
                  <Tag :value="`● ${item.scheduleStatus}`" class="status-pill px-3" data-tone="neutral" data-variant="soft" data-dot="false" />
                </td>
                <td class="cell-wrap cell-body">{{ item.note }}</td>
                <td>
                  <Button size="small" class="btn-soft-primary table-action" :label="t('btnEdit')" @click="emit('open-shift', item.staffId)" />
                </td>
              </tr>
              <tr v-if="!approvedLeaves.length">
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

    <!-- Leave Overview Panel -->
    <div class="col-12 col-xl-4">
      <div class="panel-card h-100">
        <div class="panel-header d-flex align-items-center px-3">
          <h3 class="fw-bold mb-0 panel-heading">{{ t('overviewTitle') }}</h3>
        </div>

        <div class="d-grid gap-3 p-3">
          <div
            v-for="item in approvedLeaves"
            :key="item.id"
            class="leave-card d-flex align-items-center gap-3 rounded-3 p-2 px-3"
          >
            <div class="leave-date d-grid text-center flex-shrink-0">
              <div class="fw-bold lh-1 leave-day-num">{{ item.shortDay }}</div>
              <div class="fw-medium leave-month-label">{{ item.shortMonth }}</div>
            </div>
            <div class="min-w-0">
              <div class="fw-semibold text-truncate person-name">
                {{ interpreterMap[item.staffId]?.name }} · {{ item.leaveType }}
              </div>
              <div class="leave-capacity">
                {{
                  t('capacityLine', {
                    available: Math.max(0, totalStaffCount - approvedLeaves.length),
                    total: totalStaffCount,
                  })
                }}
              </div>
            </div>
          </div>
          <div v-if="!approvedLeaves.length" class="soft-box rounded-3 p-3 empty-overview">
            {{ t('emptyOverview') }}
          </div>

          <div class="soft-box rounded-3 p-3">
            <div class="fw-bold mb-2 sync-heading">{{ t('syncTitle') }}</div>
            <ul class="list-unstyled d-grid gap-2 mb-3 sync-list">
              <li>{{ t('syncBullet1') }}</li>
              <li>{{ t('syncBullet2') }}</li>
            </ul>
            <Button size="small" class="btn-plain link-button" :label="t('btnCheckSchedule')" />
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
.panel-table td.cell-wrap { min-width: 9rem; white-space: normal; }
.panel-table :is(th, td):first-child { padding-left: 1.25rem; }
.table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }

.person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
.cell-body { color: var(--cz-text-body, #334155); }
.empty-cell { color: var(--cz-text-muted, #64748b); }
.empty-overview { color: var(--cz-text-muted, #64748b); font-size: 0.75rem; }

.leave-card { min-height: 4.25rem; border: 1px solid #fecaca; background: #fef2f2; }
.leave-date { width: 2.875rem; height: 2.875rem; place-content: center; border: 1px solid #fecaca; border-radius: 0.5rem; background: var(--cz-bg, #fff); }
.leave-day-num { color: #dc2626; font-size: 0.94rem; }
:global(.customize-dark .leave-day-num) { color: #f87171; }
.leave-month-label { color: var(--cz-text-muted, #64748b); font-size: 0.63rem; }
.leave-capacity { color: var(--cz-text-body, #475569); font-size: 0.69rem; }
.sync-heading { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
.sync-list { color: var(--cz-text-body, #475569); font-size: 0.69rem; }
.link-button.p-button { min-width: min(13rem, 100%); max-width: 100%; color: var(--bs-primary, #4f46e5); font-size: 0.75rem; font-weight: 600; }
</style>
