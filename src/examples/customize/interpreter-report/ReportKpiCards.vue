<script setup>
import Card from 'primevue/card'
import ProgressBar from 'primevue/progressbar'
import { toneMeta } from './reportMetrics'

// === Props ===
defineProps({
  kpis: { type: Array, required: true },
})

const progressPt = { value: { style: { background: 'var(--p-primary-600, #4f46e5)' } } }
</script>

<template>
  <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3">
    <div v-for="kpi in kpis" :key="kpi.id" class="col">
      <Card class="report-kpi h-100 border shadow-none rounded-3" :pt="{ body: { class: 'p-3 h-100' } }">
        <template #content>
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div class="small text-body-secondary fw-medium">{{ kpi.title }}</div>
            <span
              class="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
              :class="toneMeta[kpi.tone].className"
              style="width: 1.75rem; height: 1.75rem; font-size: 0.82rem"
              aria-hidden="true"
            >
              <i class="bi" :class="kpi.icon"></i>
            </span>
          </div>

          <div class="d-flex align-items-center flex-wrap gap-2 mt-1">
            <span class="fs-4 fw-bold lh-sm text-body-emphasis">{{ kpi.value }}</span>
            <span
              v-if="kpi.pill"
              class="rounded-2 px-2 py-1 fw-semibold text-nowrap"
              :class="toneMeta[kpi.pill.tone].className"
              style="font-size: 0.7rem"
            >
              {{ kpi.pill.text }}
            </span>
          </div>

          <ProgressBar
            v-if="kpi.progress != null"
            class="mt-2"
            :value="kpi.progress"
            :show-value="false"
            :pt="progressPt"
            style="height: 0.375rem"
            :aria-label="kpi.title"
          />
          <div v-else class="text-body-secondary mt-1" style="font-size: 0.72rem">
            {{ kpi.sub }}
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
