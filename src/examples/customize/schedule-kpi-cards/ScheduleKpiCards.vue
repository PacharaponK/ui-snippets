<script setup>
import { computed, ref } from 'vue'
import Card from 'primevue/card'
import ProgressBar from 'primevue/progressbar'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import { defaultKpiPeriods } from './kpiSeedData'

// === Props & สถานะช่วงเวลา ===
const props = defineProps({
  periods: { type: Array, default: () => defaultKpiPeriods },
})

const selectedPeriod = ref('day')
const metrics = computed(() => props.periods.find(item => item.id === selectedPeriod.value) ?? props.periods[0])

const badgeSeverities = {
  green: 'success',
  neutral: 'secondary',
}

const progressPt = computed(() => (
  metrics.value.utilization >= 85
    ? { value: { style: { background: '#d97706' } } }
    : undefined
))
</script>

<template>
  <section class="schedule-kpi-section w-100" aria-label="สรุปสถิติการจองล่าม">
    <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <span class="small fw-semibold text-body-secondary">ภาพรวมตัวเลขสำคัญ</span>
      <SelectButton
        v-model="selectedPeriod"
        :options="periods"
        option-label="label"
        option-value="id"
        :allow-empty="false"
        size="small"
        aria-label="ช่วงเวลาสถิติ"
      />
    </div>

    <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 kpi-grid">
      <div class="col">
        <Card class="h-100 border shadow-none" :pt="{ body: { class: 'p-3' } }">
          <template #content>
            <div class="d-flex align-items-start justify-content-between gap-2">
              <div>
                <div class="small text-body-secondary fw-medium">{{ metrics.bookingTitle }}</div>
                <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
                  <span class="fs-4 fw-bold lh-1">{{ metrics.bookingCount }}</span>
                  <Tag
                    :value="metrics.bookingBadge"
                    :severity="badgeSeverities[metrics.bookingBadgeTone] || 'secondary'"
                    rounded
                  />
                </div>
              </div>
              <span
                class="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary-subtle text-primary flex-shrink-0"
                style="width: 2rem; height: 2rem"
                aria-hidden="true"
              >
                <i class="bi bi-calendar3"></i>
              </span>
            </div>
            <div class="text-body-secondary mt-2" style="font-size: 0.72rem">{{ metrics.bookingSub }}</div>
          </template>
        </Card>
      </div>

      <div class="col">
        <Card class="h-100 border shadow-none" :pt="{ body: { class: 'p-3' } }">
          <template #content>
            <div class="d-flex align-items-start justify-content-between gap-2">
              <div>
                <div class="small text-body-secondary fw-medium">{{ metrics.utilTitle }}</div>
                <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
                  <span class="fs-4 fw-bold lh-1">{{ metrics.utilDisplay || `${metrics.utilization}%` }}</span>
                  <Tag :value="metrics.utilBadge" severity="info" rounded />
                </div>
              </div>
              <span
                class="d-inline-flex align-items-center justify-content-center rounded-3 bg-success-subtle text-success flex-shrink-0"
                style="width: 2rem; height: 2rem"
                aria-hidden="true"
              >
                <i class="bi bi-lightning-charge"></i>
              </span>
            </div>
            <div class="kpi-progress mt-3">
              <ProgressBar
                :value="metrics.utilization"
                :show-value="false"
                :pt="progressPt"
                style="height: 0.42rem"
                aria-label="อัตราการใช้งานล่าม"
              />
            </div>
          </template>
        </Card>
      </div>

      <div class="col">
        <Card class="h-100 border shadow-none" :pt="{ body: { class: 'p-3' } }">
          <template #content>
            <div class="d-flex align-items-start justify-content-between gap-2">
              <div>
                <div class="small text-body-secondary fw-medium">{{ metrics.hoursTitle }}</div>
                <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
                  <span class="fs-4 fw-bold lh-1">{{ metrics.totalHours }}</span>
                  <Tag :value="metrics.hoursBadge" severity="success" rounded />
                </div>
              </div>
              <span
                class="d-inline-flex align-items-center justify-content-center rounded-3 bg-info-subtle text-info-emphasis flex-shrink-0"
                style="width: 2rem; height: 2rem"
                aria-hidden="true"
              >
                <i class="bi bi-clock"></i>
              </span>
            </div>
            <div class="text-body-secondary mt-2" style="font-size: 0.72rem">{{ metrics.avgText }}</div>
          </template>
        </Card>
      </div>

      <div class="col">
        <Card class="h-100 border shadow-none" :pt="{ body: { class: 'p-3' } }">
          <template #content>
            <div class="d-flex align-items-start justify-content-between gap-2">
              <div>
                <div class="small text-body-secondary fw-medium">{{ metrics.pendingTitle }}</div>
                <div class="d-flex align-items-baseline flex-wrap gap-2 mt-1">
                  <span class="fs-4 fw-bold lh-1">{{ metrics.pendingValue }}</span>
                  <Tag :value="metrics.pendingBadge" severity="warn" rounded />
                </div>
              </div>
              <span
                class="d-inline-flex align-items-center justify-content-center rounded-3 bg-warning-subtle text-warning-emphasis flex-shrink-0"
                style="width: 2rem; height: 2rem"
                aria-hidden="true"
              >
                <i class="bi bi-hourglass-split"></i>
              </span>
            </div>
            <div class="text-body-secondary mt-2" style="font-size: 0.72rem">{{ metrics.pendingSub }}</div>
          </template>
        </Card>
      </div>
    </div>
  </section>
</template>
