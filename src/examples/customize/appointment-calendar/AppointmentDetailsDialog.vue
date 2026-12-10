<script setup>
import { computed } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import { formatRange, fullDateFormat, parseDateKey } from '../shared/dateUtils'
import { statuses } from '../shared/scheduleData'

// === Props & Events ===
const props = defineProps({
  visible: { type: Boolean, required: true },
  entry: { type: Object, default: null },
  status: { type: String, default: 'confirmed' },
  staffMember: { type: Object, default: null },
})

const emit = defineEmits(['update:visible', 'edit', 'delete'])

// === สถานะช่วยแสดงผลใน Dialog ===
const isBlock = computed(() => props.entry?.status === 'blocked')
const dialogPt = { root: { class: 'schedule-theme', style: { fontFamily: 'var(--sched-font)' } } }
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    :style="{ width: 'min(30rem, 94vw)' }"
    :pt="dialogPt"
    class="schedule-dialog"
    @update:visible="emit('update:visible', $event)"
  >
    <template #header>
      <div class="d-flex align-items-center justify-content-between gap-2 w-100 pe-2">
        <div>
          <div class="dialog-title-text">{{ isBlock ? 'รายละเอียดช่วงไม่ว่าง' : 'รายละเอียดการจองล่าม' }}</div>
          <div v-if="entry" class="dialog-subtitle">รหัสการจอง {{ entry.code }}</div>
        </div>
        <span v-if="entry" class="details-status-pill" :data-status="status">
          {{ statuses[status] }}
        </span>
      </div>
    </template>

    <div v-if="entry" class="d-grid gap-3">
      <div class="details-summary-card" :data-status="status">
        <div class="d-flex align-items-start justify-content-between gap-2">
          <div>
            <h3 class="details-service mb-1">
              {{ isBlock ? entry.name : entry.service }}
            </h3>
            <div v-if="!isBlock" class="details-customer">
              ผู้จอง: {{ entry.name }}<span v-if="entry.phone"> · {{ entry.phone }}</span>
            </div>
          </div>
          <span v-if="!isBlock" class="lang-pair-badge">{{ entry.langPair || 'EN ↔ TH' }}</span>
        </div>
      </div>

      <div class="details-meta-grid">
        <div>
          <div class="details-meta-label">วันที่</div>
          <div class="details-meta-value">{{ fullDateFormat.format(parseDateKey(entry.date)) }}</div>
        </div>
        <div>
          <div class="details-meta-label">เวลา &amp; ระยะเวลา</div>
          <div class="details-meta-value">
            {{ formatRange(entry.start, entry.end) }} ({{ entry.end - entry.start }} นาที)
          </div>
        </div>
        <div>
          <div class="details-meta-label">ล่ามผู้ปฏิบัติงาน</div>
          <div class="details-meta-value d-flex align-items-center gap-2">
            <span
              v-if="staffMember"
              class="staff-avatar staff-avatar-sm"
              :style="{ backgroundColor: staffMember.color }"
              aria-hidden="true"
            >
              {{ staffMember.initials }}
            </span>
            <span>{{ staffMember?.name }}</span>
          </div>
        </div>
        <div v-if="!isBlock">
          <div class="details-meta-label">แผนก · ห้อง</div>
          <div class="details-meta-value">
            {{ [entry.department, entry.location].filter(Boolean).join(' · ') || '—' }}
          </div>
        </div>
      </div>

      <div v-if="entry.note" class="details-note">
        หมายเหตุ: {{ entry.note }}
      </div>

      <div class="dialog-footer-bar d-flex align-items-center justify-content-between flex-wrap gap-2">
        <Button
          unstyled
          type="button"
          class="schedule-button schedule-danger-soft"
          :label="isBlock ? 'ลบช่วงไม่ว่าง' : 'ยกเลิกการจอง'"
          @click="emit('delete', entry.id)"
        />
        <div class="d-flex flex-wrap gap-2">
          <Button unstyled type="button" class="schedule-button" label="ปิด" @click="emit('update:visible', false)" />
          <Button
            unstyled
            type="button"
            class="schedule-button schedule-primary"
            :label="isBlock ? 'แก้ไขช่วงไม่ว่าง' : 'แก้ไขการจอง'"
            @click="emit('edit', entry)"
          />
        </div>
      </div>
    </div>
  </Dialog>
</template>

<style scoped>
/* === การ์ดสรุปและข้อมูลรายละเอียด === */
.details-summary-card {
  padding: 0.85rem 0.95rem;
  border: 1px solid var(--sched-line);
  border-left: 4px solid var(--status-dot);
  border-radius: 0.65rem;
  background: var(--sched-surface-subtle);
}

.details-service {
  color: var(--sched-ink);
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.25;
}

.details-customer {
  color: var(--sched-muted);
  font-size: 0.82rem;
}

.lang-pair-badge {
  padding: 0.25rem 0.6rem;
  border-radius: 0.45rem;
  background: var(--sched-tint);
  color: var(--sched-accent);
  font-size: 0.74rem;
  font-weight: 700;
  white-space: nowrap;
}

.details-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.24rem 0.7rem;
  border: 1px solid var(--status-border);
  border-radius: 999px;
  background: var(--status-fill);
  color: var(--status-title);
  font-size: 0.74rem;
  font-weight: 700;
  white-space: nowrap;
}

.details-status-pill::before {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--status-dot);
  content: '';
}

.details-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem 1rem;
}

.details-meta-label {
  color: var(--sched-muted);
  font-size: 0.72rem;
  font-weight: 600;
}

.details-meta-value {
  margin-top: 0.15rem;
  color: var(--sched-ink);
  font-size: 0.86rem;
  font-weight: 600;
}

.details-note {
  padding-top: 0.75rem;
  border-top: 1px solid var(--sched-line);
  color: var(--sched-muted);
  font-size: 0.78rem;
}
</style>
