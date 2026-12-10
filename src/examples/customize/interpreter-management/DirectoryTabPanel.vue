<script setup>
import { useId } from 'vue'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import Card from 'primevue/card'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import ProgressBar from 'primevue/progressbar'
import Select from 'primevue/select'
import Tag from 'primevue/tag'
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

function shiftTagFor(person) {
  if (person.shiftType === 'ot' && person.otInfo) {
    return { label: `OT 17:00–18:00`, severity: 'info' }
  }
  if (person.shiftType === 'flex') return { label: 'Flex Shift', severity: 'info' }
  if (person.shiftType === 'leave') return { label: person.leaveLabel || 'ลางาน', severity: 'danger' }
  return null
}
</script>

<template>
  <div class="row g-3 align-items-stretch">
    <!-- Master Directory Card -->
    <div class="col-12 col-xl-8">
      <Card class="directory-table-card border shadow-none h-100" :pt="{ body: { class: 'p-3 d-flex flex-column h-100' } }">
        <template #content>
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div class="d-flex flex-wrap align-items-center gap-2 flex-fill">
              <IconField style="min-width: 12rem; flex: 1 1 12rem">
                <InputIcon class="bi bi-search" />
                <InputText
                  :id="`${uid}-dir-search`"
                  :model-value="searchQuery"
                  type="search"
                  size="small"
                  fluid
                  placeholder="ค้นหาชื่อล่าม..."
                  @update:model-value="emit('update:searchQuery', $event)"
                />
              </IconField>

              <Select
                :model-value="shiftFilter"
                :options="shiftFilterOptions"
                option-label="label"
                option-value="value"
                size="small"
                aria-label="กรองตามกะงาน"
                @update:model-value="emit('update:shiftFilter', $event)"
              />

              <Select
                :model-value="statusFilter"
                :options="statusFilterOptions"
                option-label="label"
                option-value="value"
                size="small"
                aria-label="กรองตามสถานะ"
                @update:model-value="emit('update:statusFilter', $event)"
              />
            </div>

            <span class="small text-body-secondary">แสดง {{ interpreters.length }} จาก {{ totalCount }} รายการ</span>
          </div>

          <div class="table-responsive flex-fill">
            <table class="table table-hover align-middle mb-0 small">
              <thead class="table-light text-body-secondary">
                <tr>
                  <th>ล่าม</th>
                  <th>เวลาทำงาน / กะพิเศษ</th>
                  <th>สถานะวันนี้</th>
                  <th>ภาระงานวันนี้</th>
                  <th style="width: 2rem"></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="person in interpreters"
                  :key="person.id"
                  :class="{ 'table-primary': selectedInterpreter?.id === person.id }"
                  style="cursor: pointer"
                  @click="emit('select', person.id)"
                >
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <Avatar
                        :label="person.initials"
                        shape="circle"
                        :style="{ width: '1.85rem', height: '1.85rem', fontSize: '0.68rem', fontWeight: '700', backgroundColor: person.color, color: person.textColor }"
                      />
                      <span class="fw-semibold">{{ person.name }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="d-flex align-items-center flex-wrap gap-2">
                      <span class="fw-medium">{{ person.shiftLabel }}</span>
                      <Tag
                        v-if="shiftTagFor(person)"
                        :value="shiftTagFor(person).label"
                        :severity="shiftTagFor(person).severity"
                        rounded
                      />
                      <span v-else class="text-body-tertiary">· กะปกติ</span>
                    </div>
                  </td>
                  <td>
                    <Tag
                      :value="person.status === 'leave' ? 'ลางาน' : 'พร้อมปฏิบัติงาน'"
                      :severity="person.status === 'leave' ? 'danger' : 'success'"
                      rounded
                    />
                  </td>
                  <td class="text-body-secondary">
                    {{ person.count }} คิว · {{ Number(person.hoursToday || 0).toFixed(1).replace(/\.0$/, '') }} ชม.
                  </td>
                  <td class="text-end text-body-tertiary">
                    <i class="bi bi-chevron-right" aria-hidden="true"></i>
                  </td>
                </tr>
                <tr v-if="!interpreters.length">
                  <td colspan="5" class="text-center text-body-secondary py-4">ไม่พบรายชื่อล่ามที่ตรงกับเงื่อนไข</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 border-top pt-2 mt-3 small text-body-secondary">
            <span>คลิกที่แถวล่ามเพื่อดูรายละเอียดและจัดการกะงานด้านขวา</span>
            <span class="text-primary fw-semibold">ดูตารางจองล่ามทั้งหมด →</span>
          </div>
        </template>
      </Card>
    </div>

    <!-- Inspector Card -->
    <div class="col-12 col-xl-4">
      <Card v-if="selectedInterpreter" class="inspector-card border shadow-none h-100" :pt="{ body: { class: 'p-3' } }">
        <template #content>
          <div class="d-grid gap-3">
            <div class="d-flex align-items-center justify-content-between">
              <h3 class="small fw-bold mb-0">รายละเอียดล่ามที่เลือก</h3>
              <Tag :value="selectedInterpreter.code" severity="info" rounded />
            </div>

            <div class="d-flex align-items-center gap-3">
              <Avatar
                :label="selectedInterpreter.initials"
                shape="circle"
                :style="{ width: '2.75rem', height: '2.75rem', fontSize: '0.9rem', fontWeight: '700', backgroundColor: selectedInterpreter.color, color: selectedInterpreter.textColor }"
              />
              <div>
                <div class="fw-bold fs-6">{{ selectedInterpreter.name }}</div>
                <Tag
                  :value="selectedInterpreter.status === 'leave' ? 'ลางาน' : 'พร้อมปฏิบัติงาน'"
                  :severity="selectedInterpreter.status === 'leave' ? 'danger' : 'success'"
                  rounded
                />
              </div>
            </div>

            <div class="row g-2 text-center">
              <div class="col-4">
                <div class="border rounded-3 bg-body-tertiary p-2">
                  <div class="text-body-secondary" style="font-size: 0.68rem">คิววันนี้</div>
                  <div class="fw-bold small mt-1">{{ selectedInterpreter.count }} คิว</div>
                </div>
              </div>
              <div class="col-4">
                <div class="border rounded-3 bg-body-tertiary p-2">
                  <div class="text-body-secondary" style="font-size: 0.68rem">ชั่วโมงวันนี้</div>
                  <div class="fw-bold small mt-1">{{ selectedInterpreter.hoursToday }} ชม.</div>
                </div>
              </div>
              <div class="col-4">
                <div class="border rounded-3 bg-body-tertiary p-2">
                  <div class="text-body-secondary" style="font-size: 0.68rem">OT วันนี้</div>
                  <div class="fw-bold small text-primary mt-1">
                    {{ selectedInterpreter.otInfo ? `+${selectedInterpreter.otInfo.hours} ชม.` : '0 ชม.' }}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div class="small fw-bold mb-1">ตารางกะงานและสิทธิ์พิเศษ</div>
              <div class="small text-body-secondary mb-2">
                เวลาปฏิบัติงานมาตรฐาน: {{ selectedInterpreter.shiftLabel }} น. ({{ selectedInterpreter.shiftType === 'flex' ? 'Flex Shift' : 'กะปกติ' }})
              </div>
              <div v-if="selectedInterpreter.otInfo" class="border border-primary-subtle bg-primary-subtle rounded-3 p-2">
                <div class="small fw-semibold text-primary-emphasis">
                  ● OT ล่วงเวลาวันนี้ · 17:00 – 18:00 (+{{ selectedInterpreter.otInfo.hours }} ชม.)
                </div>
                <div class="text-primary" style="font-size: 0.72rem">{{ selectedInterpreter.otInfo.note }}</div>
              </div>
            </div>

            <div class="d-grid gap-2">
              <div class="small fw-bold">สิทธิ์วันลาคงเหลือประจำปี</div>
              <div>
                <div class="d-flex justify-content-between small mb-1">
                  <span class="text-body-secondary">ลาพักร้อนคงเหลือ</span>
                  <span class="fw-semibold">{{ selectedInterpreter.annualLeave.left }} / {{ selectedInterpreter.annualLeave.total }} วัน</span>
                </div>
                <ProgressBar
                  :value="(selectedInterpreter.annualLeave.left / selectedInterpreter.annualLeave.total) * 100"
                  :show-value="false"
                  style="height: 0.38rem"
                />
              </div>
              <div>
                <div class="d-flex justify-content-between small mb-1">
                  <span class="text-body-secondary">ลากิจคงเหลือ</span>
                  <span class="fw-semibold">{{ selectedInterpreter.personalLeave.left }} / {{ selectedInterpreter.personalLeave.total }} วัน</span>
                </div>
                <ProgressBar
                  :value="(selectedInterpreter.personalLeave.left / selectedInterpreter.personalLeave.total) * 100"
                  :show-value="false"
                  style="height: 0.38rem"
                />
              </div>
            </div>

            <div>
              <div class="small fw-bold mb-2">คิวงานวันนี้ (อ. 24 พ.ย.)</div>
              <div v-if="selectedQueues.length" class="d-grid gap-2">
                <div
                  v-for="(queue, idx) in selectedQueues"
                  :key="idx"
                  class="d-flex align-items-center justify-content-between gap-2 border rounded-2 px-2 py-1 bg-body-tertiary"
                  style="font-size: 0.72rem"
                >
                  <span class="text-body-secondary flex-shrink-0">{{ queue.time }}</span>
                  <span class="fw-medium text-truncate">{{ queue.title }}</span>
                </div>
              </div>
              <div v-else class="small text-body-secondary border rounded-2 p-2 bg-body-tertiary">
                ไม่มีคิวงานในวันนี้
              </div>
            </div>

            <div class="d-grid gap-2 pt-1">
              <Button size="small" label="ตั้งค่า OT / Flex / บันทึกวันลา" @click="emit('open-shift', selectedInterpreter.id)" />
              <div class="d-flex gap-2">
                <Button
                  severity="secondary"
                  outlined
                  size="small"
                  class="flex-fill"
                  label="แก้ไขข้อมูลล่าม"
                  @click="emit('open-edit', selectedInterpreter)"
                />
                <Button
                  severity="danger"
                  outlined
                  size="small"
                  label="ลบรายชื่อล่าม"
                  @click="emit('open-delete', selectedInterpreter)"
                />
              </div>
            </div>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
