<script setup>
import { createTranslator } from '../shared/customizeLocale'
import { formatRange } from '../shared/dateUtils'
import { staff } from '../shared/scheduleData'
import { formatHoursShort, localizeCalendarText } from './scheduleLayout'

// === Props ===
defineProps({
  preview: { type: Object, required: true },
  hoveredMoveId: { type: Number, default: null },
})

const emit = defineEmits(['hover-move'])

const t = createTranslator('AutoBalanceSidebar')

const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
const firstName = (id) => staffById[id]?.name.split(' ')[0] ?? id
const fmtNum = (n) => (Number.isInteger(Math.round(n * 10) / 10) ? `${Math.round(n)}` : n.toFixed(1))
</script>

<template>
  <aside class="balance-sidebar d-flex flex-column gap-3 p-3 border-end bg-body-tertiary flex-shrink-0" :aria-label="t('regionAria')">
    <!-- ผลลัพธ์การปรับสมดุล -->
    <div class="border rounded-3 bg-white p-3">
      <h3 class="fw-bold text-body-emphasis mb-2" style="font-size: 0.78rem">{{ t('summaryTitle') }}</h3>
      <div class="d-grid gap-2" style="font-size: 0.72rem">
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-body-secondary">{{ t('overloaded') }}</span>
          <span class="fw-bold" style="color: var(--load-normal-text)">
            {{ t('staffCountDelta', { before: preview.beforeStats.overloaded, after: preview.afterStats.overloaded }) }}
          </span>
        </div>
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-body-secondary">{{ t('normalLoad') }}</span>
          <span class="fw-bold" style="color: var(--load-normal-text)">
            {{ t('staffCountDelta', { before: preview.beforeStats.normal, after: preview.afterStats.normal }) }}
          </span>
        </div>
        <div class="d-flex align-items-center justify-content-between">
          <span class="text-body-secondary">{{ t('hourSpread') }}</span>
          <span class="fw-bold text-body-emphasis">
            {{ preview.beforeStats.spread.toFixed(1) }} → {{ preview.afterStats.spread.toFixed(1) }}
          </span>
        </div>
      </div>
      <div class="border-top mt-2 pt-2 text-body-secondary" style="font-size: 0.65rem">
        {{ t('lockedNote') }}
      </div>
    </div>

    <!-- รายการที่ย้าย -->
    <div class="border rounded-3 bg-white p-3 flex-fill">
      <div class="d-flex align-items-center justify-content-between mb-1">
        <h3 class="fw-bold text-body-emphasis mb-0" style="font-size: 0.78rem">{{ t('movedTitle') }}</h3>
        <span class="rounded-pill bg-body-secondary text-body-secondary fw-semibold px-2" style="font-size: 0.66rem">
          {{ preview.moves.length }}
        </span>
      </div>
      <p class="text-body-secondary mb-2" style="font-size: 0.64rem">{{ t('ghostHint') }}</p>

      <div v-if="!preview.moves.length" class="text-body-secondary py-2" style="font-size: 0.7rem">
        {{ t('alreadyBalanced') }}
      </div>

      <div v-else class="d-grid gap-2">
        <div
          v-for="(move, index) in preview.moves"
          :key="move.entryId"
          class="move-card border rounded-3 p-2"
          :class="{ 'is-hovered': hoveredMoveId === move.entryId }"
          @mouseenter="emit('hover-move', move.entryId)"
          @mouseleave="emit('hover-move', null)"
        >
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="d-inline-flex align-items-center justify-content-center rounded-circle text-white fw-bold flex-shrink-0" style="width: 1.15rem; height: 1.15rem; background: #4f46e5; font-size: 0.62rem">
              {{ index + 1 }}
            </span>
            <span class="fw-bold text-body-emphasis text-truncate" style="font-size: 0.72rem">{{ localizeCalendarText(move.service) }}</span>
          </div>
          <div class="text-body-secondary" style="font-size: 0.66rem">
            {{ localizeCalendarText(move.customer) }} · {{ formatHoursShort(move.durationHours) }}
          </div>
          <div class="text-body-secondary mb-1" style="font-size: 0.64rem">{{ formatRange(move.start, move.end) }}</div>
          <div class="border-top pt-1 mt-1">
            <div class="fw-bold text-body-emphasis" style="font-size: 0.7rem">
              {{ firstName(move.fromStaffId) }} → {{ firstName(move.toStaffId) }}
            </div>
            <div class="fw-semibold text-primary" style="font-size: 0.62rem">
              {{ firstName(move.fromStaffId) }} {{ fmtNum(move.fromBefore) }}→{{ fmtNum(move.fromAfter) }} · {{ firstName(move.toStaffId) }} {{ fmtNum(move.toBefore) }}→{{ fmtNum(move.toAfter) }} {{ t('hoursUnit') }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.balance-sidebar { width: 13.5rem; }
.move-card {
  border-color: var(--cz-accent-border) !important;
  background: var(--cz-accent-soft);
  transition: border-color 0.14s ease, box-shadow 0.14s ease, transform 0.14s ease;
  cursor: pointer;
}
.move-card.is-hovered {
  border-color: #4f46e5 !important;
  box-shadow: 0 2px 10px rgb(79 70 229 / 0.22);
  transform: translateY(-1px);
}
@media (max-width: 992px) {
  .balance-sidebar { width: 100%; border-right: 0 !important; border-bottom: 1px solid var(--cz-border); }
}
</style>
