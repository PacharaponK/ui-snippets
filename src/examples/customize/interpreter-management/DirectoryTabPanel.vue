<script setup>
import { useId } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
import { staffAvatarStyle } from '../shared/scheduleData'
import { shiftFilterOptions, statusFilterOptions } from './managementSeedData'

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

// ป้ายกะพิเศษท้ายเวลาทำงาน (OT / Flex / ลา) — กะปกติแสดงเป็นข้อความสีจาง
function shiftTagFor(person) {
  if (person.shiftType === 'ot' && person.otInfo) return { label: 'OT 17:00–18:00', tone: 'ot' }
  if (person.shiftType === 'flex') return { label: 'Flex Shift', tone: 'flex' }
  if (person.shiftType === 'leave') return { label: person.leaveLabel || 'ลางาน', tone: 'leave' }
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
  if (queue.title.startsWith('OT')) return '#4f46e5'
  if (queue.title.includes('รอยืนยัน')) return '#d97706'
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
                placeholder="ค้นหาชื่อล่าม..."
                aria-label="ค้นหาชื่อล่าม"
                @update:model-value="emit('update:searchQuery', $event)"
              />
            </IconField>

            <Select
              :model-value="shiftFilter"
              :options="shiftFilterOptions"
              option-label="label"
              option-value="value"
              size="small"
              class="filter-chip"
              aria-label="กรองตามกะงาน"
              @update:model-value="emit('update:shiftFilter', $event)"
            />

            <Select
              :model-value="statusFilter"
              :options="statusFilterOptions"
              option-label="label"
              option-value="value"
              size="small"
              class="filter-chip"
              aria-label="กรองตามสถานะ"
              @update:model-value="emit('update:statusFilter', $event)"
            />
          </div>

          <span class="fw-medium" style="color: #64748b; font-size: 0.69rem">แสดง {{ interpreters.length }} จาก {{ totalCount }} รายการ</span>
        </div>

        <div class="table-responsive flex-fill">
          <table class="directory-table w-100 mb-0">
            <thead>
              <tr>
                <th>ล่าม</th>
                <th>เวลาทำงาน / กะพิเศษ</th>
                <th>สถานะวันนี้</th>
                <th>ภาระงานวันนี้</th>
                <th class="position-relative" style="width: 2.5rem"><span class="visually-hidden">เปิดรายละเอียด</span></th>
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
                    <span class="fw-medium" style="color: #0f172a">{{ person.shiftLabel }}</span>
                    <Tag
                      v-if="shiftTagFor(person)"
                      :value="shiftTagFor(person).label"
                      class="status-pill status-pill-xs px-3"
                      :data-tone="shiftTagFor(person).tone"
                      data-dot="false"
                    />
                    <span v-else style="color: #94a3b8; font-size: 0.69rem">· กะปกติ</span>
                  </div>
                </td>
                <td>
                  <Tag
                    :value="person.status === 'leave' ? 'ลางาน' : 'พร้อมปฏิบัติงาน'"
                    class="status-pill px-3 py-1"
                    :data-tone="person.status === 'leave' ? 'leave' : 'available'"
                    data-variant="soft"
                  />
                </td>
                <td>
                  <div class="fw-medium" :style="{ color: person.status === 'leave' ? '#94a3b8' : '#334155' }">
                    {{ person.count }} คิว · {{ hoursLabel(person.hoursToday) }} ชม.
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
                <td colspan="5" class="text-center py-4" style="color: #64748b">ไม่พบรายชื่อล่ามที่ตรงกับเงื่อนไข</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
          <span>คลิกที่แถวล่ามเพื่อดูรายละเอียดและจัดการกะงานด้านขวา</span>
          <span class="fw-semibold" style="color: #4f46e5; font-size: 0.75rem">ดูตารางจองล่ามทั้งหมด →</span>
        </div>
      </div>
    </div>

    <!-- Inspector Card -->
    <div class="col-12 col-xl-4">
      <div v-if="selectedInterpreter" class="inspector-card panel-card h-100">
        <div class="panel-header d-flex align-items-center justify-content-between px-3">
          <h3 class="fw-bold mb-0" style="color: #0f172a; font-size: 0.875rem">รายละเอียดล่ามที่เลือก</h3>
          <Tag :value="selectedInterpreter.code" class="status-pill" data-tone="primary" data-dot="false" />
        </div>

        <div class="d-grid gap-3 p-3">
          <div class="d-flex align-items-center justify-content-between gap-3">
            <div class="d-flex align-items-center gap-3">
              <Avatar
                :label="selectedInterpreter.initials"
                shape="circle"
                class="staff-avatar"
                :style="staffAvatarStyle(selectedInterpreter, '3rem', '0.94rem')"
              />
              <div class="fw-bold" style="color: #0f172a; font-size: 1rem">{{ selectedInterpreter.name }}</div>
            </div>
            <Tag
              :value="selectedInterpreter.status === 'leave' ? 'ลางาน' : 'พร้อมปฏิบัติงาน'"
              class="status-pill px-3 py-1"
              :data-tone="selectedInterpreter.status === 'leave' ? 'leave' : 'available'"
              data-variant="soft"
            />
          </div>

          <div class="row g-2">
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">คิววันนี้</div>
                <div class="stat-value">{{ selectedInterpreter.count }} คิว</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">ชั่วโมงวันนี้</div>
                <div class="stat-value">{{ hoursLabel(selectedInterpreter.hoursToday) }} ชม.</div>
              </div>
            </div>
            <div class="col-4">
              <div class="stat-box rounded-2 px-3 py-2">
                <div class="stat-label">OT วันนี้</div>
                <div class="stat-value" style="color: #4f46e5">
                  {{ selectedInterpreter.otInfo ? `+${selectedInterpreter.otInfo.hours} ชม.` : '0 ชม.' }}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div class="section-title mb-1">ตารางกะงานและสิทธิ์พิเศษ</div>
            <div class="mb-2" style="color: #475569; font-size: 0.75rem">
              เวลาปฏิบัติงานมาตรฐาน:&nbsp; {{ selectedInterpreter.shiftLabel }} น. ({{ selectedInterpreter.shiftType === 'flex' ? 'Flex Shift' : 'กะปกติ' }})
            </div>
            <div v-if="selectedInterpreter.otInfo" class="tone-ot border rounded-2 px-3 py-2">
              <div class="fw-semibold" style="color: var(--ot-title); font-size: 0.75rem">
                ● OT ล่วงเวลาวันนี้ · 17:00 – 18:00 (+{{ selectedInterpreter.otInfo.hours }} ชม.)
              </div>
              <div class="text-ot mt-1" style="font-size: 0.69rem">{{ selectedInterpreter.otInfo.note }}</div>
            </div>
          </div>

          <div class="border-top pt-3">
            <div class="section-title mb-2">คิวงานวันนี้ (อ. 24 พ.ย.)</div>
            <div v-if="selectedQueues.length" class="d-grid gap-2">
              <div
                v-for="(queue, idx) in selectedQueues"
                :key="idx"
                class="queue-row d-flex align-items-center gap-3 rounded-2 px-2"
              >
                <span class="rounded-circle flex-shrink-0" :style="{ width: '0.375rem', height: '0.375rem', background: queueDot(queue) }"></span>
                <span class="fw-semibold flex-shrink-0" style="color: #64748b; min-width: 5.5rem">{{ queue.time }}</span>
                <span class="fw-medium text-truncate" style="color: #334155">{{ queue.title }}</span>
              </div>
            </div>
            <div v-else class="queue-row rounded-2 px-2" style="color: #64748b">ไม่มีคิวงานในวันนี้</div>
          </div>

          <div class="d-grid gap-2 border-top pt-3">
            <Button class="inspector-action" style="min-height: 2.5rem" label="ตั้งค่า OT / Flex / บันทึกวันลา" @click="emit('open-shift', selectedInterpreter.id)" />
            <Button size="small" class="btn-plain inspector-action" style="min-height: 2.375rem" label="แก้ไขข้อมูลล่าม" @click="emit('open-edit', selectedInterpreter)" />
            <Button size="small" class="btn-outline-danger-soft inspector-action is-minor" style="min-height: 2.25rem" label="ลบรายชื่อล่ามออกจากระบบ" @click="emit('open-delete', selectedInterpreter)" />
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
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  background: #fff;
}

.directory-search-field {
  flex: 1 1 11rem;
  max-width: 16.5rem;
  min-width: 0;
}

.panel-header { min-height: 3.5rem; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
.panel-footer { border-top: 1px solid #e2e8f0; background: #f8fafc; color: #64748b; font-size: 0.69rem; }
.filter-bar { background: #f8fafc; }
.filter-bar :deep(.p-inputtext),
.filter-chip :deep(.p-select-label) { padding-block: 0.4rem; font-size: 0.69rem; }
.filter-chip { min-width: 8.25rem; }

/* ตารางรายชื่อล่าม */
.directory-table { border-collapse: collapse; font-size: 0.75rem; }
.directory-table th {
  padding: 0.7rem 1.25rem;
  border-block: 1px solid #e2e8f0;
  background: #f1f5f9;
  color: #64748b;
  font-weight: 600;
  white-space: nowrap;
}
.directory-table td { height: 3.75rem; padding: 0.5rem 1.25rem; border-bottom: 1px solid #f1f5f9; }
.directory-table tbody tr { cursor: pointer; }
.directory-table tbody tr:hover { background: #f8fafc; }
.directory-table tbody tr.is-leave { background: #f8fafc; }
.directory-table tbody tr.is-selected { box-shadow: inset 3px 0 0 #4f46e5; background: #f5f7ff; }
.directory-table tbody tr:focus-visible { outline: 2px solid #4f46e5; outline-offset: -2px; }
.person-name { color: #0f172a; font-size: 0.8rem; font-weight: 600; }
.is-selected .person-name { color: #312e81; font-weight: 700; }
.row-chevron { color: #94a3b8; font-size: 1rem; font-weight: 600; }

.workload-track { width: 5.25rem; height: 0.31rem; overflow: hidden; border-radius: 999px; background: #e2e8f0; }
.workload-track span { display: block; height: 100%; border-radius: inherit; background: #6366f1; }

/* แผงรายละเอียดด้านขวา */
.stat-box { border: 1px solid #e2e8f0; background: #f8fafc; }
.stat-label { color: #64748b; font-size: 0.69rem; }
.stat-value { margin-top: 0.2rem; color: #0f172a; font-size: 0.94rem; font-weight: 700; }
.section-title { color: #0f172a; font-size: 0.75rem; font-weight: 700; }
.inspector-action.p-button { border-radius: 0.5rem; font-size: 0.8rem; font-weight: 600; }
.inspector-action.is-minor.p-button { font-size: 0.75rem; }
.queue-row { min-height: 1.625rem; background: #f8fafc; font-size: 0.69rem; }
</style>
