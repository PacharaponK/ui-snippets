<script setup>
import Avatar from 'primevue/avatar'
import Card from 'primevue/card'
import Column from 'primevue/column'
import ColumnGroup from 'primevue/columngroup'
import DataTable from 'primevue/datatable'
import Row from 'primevue/row'
import { staffAvatarStyle } from '../shared/scheduleData'
import { scoreTone, scoreToneMeta } from './feedbackMetrics'

// === Props ===
defineProps({
  month: { type: Object, required: true },
  rows: { type: Array, required: true },
})

const centerPt = {
  headerCell: { class: 'text-center' },
  columnHeaderContent: { class: 'justify-content-center' },
  bodyCell: { class: 'text-center' },
}

const scoreChipClass = (score) => scoreToneMeta[scoreTone(score)].className
const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold text-danger' : 'fw-medium text-body')
</script>

<template>
  <Card class="feedback-table-card h-100 border shadow-none rounded-3" :pt="{ body: { class: 'p-0 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
    <template #content>
      <div class="d-flex align-items-start justify-content-between gap-2 px-3 pt-3 pb-2">
        <div>
          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">ตารางสรุปผลประเมินรายบุคคล ({{ month.label }})</h3>
          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
            คะแนนเฉลี่ยจากลูกค้า รายด้าน 4 หัวข้อ และแท็กจุดเด่น / สิ่งที่ควรปรับปรุง
          </p>
        </div>
        <span class="border rounded-2 bg-body-tertiary text-body-secondary fw-semibold text-nowrap px-2 py-1" style="font-size: 0.7rem">
          {{ month.totalReviews }} แบบประเมิน
        </span>
      </div>

      <DataTable
        :value="rows"
        data-key="staffId"
        size="small"
        striped-rows
        scrollable
        scroll-height="flex"
        class="feedback-table flex-fill"
        :pt="{ tableContainer: { class: 'border-top' } }"
      >
        <Column field="staffId" header="ล่าม" frozen>
          <template #body="{ data }">
            <div class="d-flex align-items-center gap-2 text-nowrap">
              <Avatar
                :label="data.person.initials"
                shape="circle"
                class="staff-avatar"
                :style="{ ...staffAvatarStyle(data.person, '1.9rem', '0.66rem'), '--avatar-ring': 'transparent' }"
                aria-hidden="true"
              />
              <div class="lh-sm">
                <div class="small fw-semibold text-body-emphasis">{{ data.person.name }}</div>
                <div class="text-body-secondary" style="font-size: 0.66rem">{{ data.reviews }} รีวิว</div>
              </div>
            </div>
          </template>
        </Column>

        <Column field="avg" header="คะแนนเฉลี่ย" :pt="centerPt">
          <template #body="{ data }">
            <span
              class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 fw-bold text-nowrap py-1"
              :class="scoreChipClass(data.avg)"
              style="font-size: 0.72rem"
            >
              <i class="bi bi-star-fill" style="font-size: 0.6rem" aria-hidden="true"></i>
              {{ data.avg.toFixed(2) }}
            </span>
          </template>
        </Column>

        <Column field="accuracy" header="เนื้อหา" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.accuracy)">{{ data.accuracy.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="fluency" header="สื่อสาร" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.fluency)">{{ data.fluency.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="terminology" header="ศัพท์" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.terminology)">{{ data.terminology.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="punctuality" header="ตรงเวลา" :pt="centerPt">
          <template #body="{ data }">
            <span class="small" :class="subScoreClass(data.punctuality)">{{ data.punctuality.toFixed(1) }}</span>
          </template>
        </Column>

        <Column field="topStrength" header="จุดเด่นหลัก">
          <template #body="{ data }">
            <span class="d-inline-block border rounded-2 tone-load-normal fw-semibold text-nowrap px-2 py-1" style="font-size: 0.68rem">
              {{ data.topStrength }}
            </span>
          </template>
        </Column>

        <Column field="topImprovement" header="ควรปรับปรุง">
          <template #body="{ data }">
            <span
              v-if="data.topImprovement"
              class="d-inline-block border rounded-2 fw-semibold text-nowrap px-2 py-1"
              :class="data.avg < 4.0 ? 'tone-load-high' : 'tone-load-low'"
              style="font-size: 0.68rem"
            >
              {{ data.topImprovement }}
            </span>
            <span v-else class="text-body-secondary text-nowrap" style="font-size: 0.68rem">— ไม่มีประเด็น</span>
          </template>
        </Column>

        <ColumnGroup type="footer">
          <Row>
            <Column :footer="`เฉลี่ยทั้งทีม (${rows.length} ล่าม · ${month.totalReviews} รีวิว)`" footer-class="small fw-semibold text-body-emphasis text-nowrap" />
            <Column footer-class="text-center">
              <template #footer>
                <span class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 tone-primary fw-bold text-nowrap py-1" style="font-size: 0.72rem">
                  <i class="bi bi-star-fill" style="font-size: 0.6rem" aria-hidden="true"></i>
                  {{ month.summary.avg.toFixed(2) }}
                </span>
              </template>
            </Column>
            <Column :footer="month.summary.accuracy.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column :footer="month.summary.fluency.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column :footer="month.summary.terminology.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column :footer="month.summary.punctuality.toFixed(2)" footer-class="text-center fw-bold text-body-secondary" />
            <Column>
              <template #footer>
                <span class="fw-bold text-nowrap" style="font-size: 0.7rem; color: var(--load-normal-text)">{{ month.summary.topStrength }}</span>
              </template>
            </Column>
            <Column>
              <template #footer>
                <span class="fw-bold text-nowrap" style="font-size: 0.7rem; color: var(--load-high-text)">{{ month.summary.topImprovement }}</span>
              </template>
            </Column>
          </Row>
        </ColumnGroup>
      </DataTable>
    </template>
  </Card>
</template>

<style scoped>
.feedback-score-chip { min-width: 4.4rem; padding-inline: 0.5rem; }
.feedback-table :deep(.p-datatable-thead > tr > th) { font-size: 0.7rem; color: var(--bs-secondary-color); white-space: nowrap; }
.feedback-table :deep(.p-datatable-tbody > tr > td) { padding-block: 0.85rem; }
.feedback-table :deep(.p-datatable-tfoot > tr > td) { background: var(--bs-tertiary-bg); font-size: 0.72rem; padding-block: 0.8rem; }
</style>
