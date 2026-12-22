<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import Button from 'primevue/button'
import Tab from 'primevue/tab'
import TabList from 'primevue/tablist'
import Tabs from 'primevue/tabs'
import { findFramework } from '../../data/componentRegistry'
import { downloadWorkspaceZip } from '../../utils/workspaceDownload'
import ComponentPreview from './ComponentPreview.vue'
import PreviewModeBar from './PreviewModeBar.vue'

const props = defineProps({
  pages: { type: Array, required: true },
  allCustomizeEntries: { type: Array, required: true },
  selectedPageId: { type: String, default: '' },
  searchActive: { type: Boolean, default: false },
  otherTabMatchCount: { type: Number, default: 0 },
})

const emit = defineEmits(['select-page', 'clear-filters', 'switch-to-components'])

const activeRole = ref('all')
const dualPageRole = ref('manager')
const previewViewport = ref('full')
const previewFullscreen = ref(false)
const previewLoading = ref(false)

function toggleFullscreen() {
  previewFullscreen.value = !previewFullscreen.value
  if (previewFullscreen.value) {
    previewViewport.value = 'full'
  }
}

function onKeydown(event) {
  if (event.key === 'Escape' && previewFullscreen.value) {
    event.preventDefault()
    previewFullscreen.value = false
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

const viewportOptions = [
  { id: 'full', label: 'Full', icon: 'bi-display' },
  { id: 'tablet', label: 'Tablet', icon: 'bi-tablet' },
  { id: 'mobile', label: 'Mobile', icon: 'bi-phone' },
]

const roleOptions = computed(() => {
  const managerCount = props.pages.filter(page => page.roles?.includes('ผู้จัดการ')).length
  const customerCount = props.pages.filter(page => page.roles?.includes('ลูกค้า')).length
  return [
    { id: 'all', label: 'ทั้งหมด', count: props.pages.length },
    { id: 'ผู้จัดการ', label: 'ผู้จัดการ', count: managerCount },
    { id: 'ลูกค้า', label: 'ลูกค้า', count: customerCount },
  ]
})

const visiblePages = computed(() => {
  if (activeRole.value === 'all') return props.pages
  return props.pages.filter(page => page.roles?.includes(activeRole.value))
})

const activePage = computed(() => {
  if (!visiblePages.value.length) return null
  return visiblePages.value.find(page => page.id === props.selectedPageId) ?? visiblePages.value[0]
})

const activeFramework = computed(() => (activePage.value ? findFramework(activePage.value.framework) : null))

const isDualRolePage = computed(() => {
  const roles = activePage.value?.roles || []
  return roles.includes('ผู้จัดการ') && roles.includes('ลูกค้า')
})

const effectiveDualRole = computed(() => {
  if (!isDualRolePage.value) return ''
  if (activeRole.value === 'ลูกค้า') return 'customer'
  if (activeRole.value === 'ผู้จัดการ') return 'manager'
  return dualPageRole.value
})

const activePreviewProps = computed(() => {
  const next = isDualRolePage.value ? { initialRole: effectiveDualRole.value } : {}
  if (activePage.value?.supportsLoading) {
    next.loading = previewLoading.value
  }
  return next
})

const activePreviewKey = computed(() => (
  activePage.value
    ? `${activePage.value.id}:${effectiveDualRole.value || 'default'}`
    : ''
))

const entryMap = computed(() => new Map(props.allCustomizeEntries.map(entry => [entry.id, entry])))

const composedComponents = computed(() =>
  (activePage.value?.composedOf || [])
    .map(id => entryMap.value.get(id))
    .filter(Boolean),
)

const hasLocalFilter = computed(() => activeRole.value !== 'all')

watch(activeRole, next => {
  if (next === 'ลูกค้า') dualPageRole.value = 'customer'
  else if (next === 'ผู้จัดการ') dualPageRole.value = 'manager'
})

watch(() => props.searchActive, active => {
  if (active) activeRole.value = 'all'
})

function selectDualPageRole(roleId) {
  dualPageRole.value = roleId
  if (activeRole.value !== 'all') {
    activeRole.value = roleId === 'customer' ? 'ลูกค้า' : 'ผู้จัดการ'
  }
}

function handlePageTabChange(pageId) {
  if (typeof pageId === 'string' && pageId) {
    previewLoading.value = false
    emit('select-page', pageId)
  }
}

function resetAll() {
  activeRole.value = 'all'
  emit('clear-filters')
}
</script>

<template>
  <section class="customize-pages-showcase" aria-label="หน้ารวมเต็มรูปแบบ">
    <div v-if="pages.length" class="customize-pages-bar d-flex flex-wrap align-items-center justify-content-between gap-2">
      <div class="customize-page-tabs-scroll min-w-0 flex-grow-1">
        <Tabs
          v-if="visiblePages.length && activePage"
          :value="activePage.id"
          class="customize-page-tabs"
          @update:value="handlePageTabChange"
        >
          <TabList>
            <Tab v-for="page in visiblePages" :key="page.id" :value="page.id">
              <i class="bi" :class="page.pageIcon || 'bi-window'" aria-hidden="true"></i>
              <span>{{ page.pageLabel || page.name }}</span>
            </Tab>
          </TabList>
        </Tabs>
      </div>

      <div class="d-flex flex-wrap align-items-center gap-2">
        <div class="framework-filter" role="group" aria-label="กรองหน้าตามบทบาท">
          <button
            v-for="role in roleOptions"
            :key="role.id"
            type="button"
            :aria-pressed="activeRole === role.id"
            @click="activeRole = role.id"
          >
            {{ role.label }}
            <span class="customize-role-count">{{ role.count }}</span>
          </button>
        </div>

        <button
          v-if="hasLocalFilter || searchActive"
          type="button"
          class="gallery-clear-pill"
          @click="resetAll"
        >
          <i class="bi bi-x" aria-hidden="true"></i>
          <span>ล้างตัวกรอง</span>
        </button>
      </div>
    </div>

    <article
      v-if="activePage"
      class="customize-page-canvas"
      :class="{ 'is-fullscreen': previewFullscreen }"
      :role="previewFullscreen ? 'dialog' : undefined"
      :aria-modal="previewFullscreen ? 'true' : undefined"
      :aria-labelledby="`page-canvas-${activePage.id}`"
    >
      <header class="customize-page-canvas-header">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div class="d-flex flex-wrap align-items-center gap-2 min-w-0">
            <h2 :id="`page-canvas-${activePage.id}`" class="customize-page-title mb-0">
              <RouterLink :to="{ name: 'component', params: { id: activePage.id } }">
                {{ activePage.name }}
              </RouterLink>
            </h2>
            <span v-if="activeFramework" class="framework-badge" :data-framework="activeFramework.id">
              {{ activeFramework.name }}
            </span>
            <div v-if="isDualRolePage" class="customize-dual-role-switch" role="group" aria-label="สลับมุมมองบทบาทของหน้านี้">
              <button
                type="button"
                class="customize-dual-role-btn"
                data-role="manager"
                :aria-pressed="effectiveDualRole === 'manager'"
                @click="selectDualPageRole('manager')"
              >
                ผู้จัดการ
              </button>
              <button
                type="button"
                class="customize-dual-role-btn"
                data-role="customer"
                :aria-pressed="effectiveDualRole === 'customer'"
                @click="selectDualPageRole('customer')"
              >
                ลูกค้า
              </button>
            </div>
            <template v-else>
              <span
                v-for="role in activePage.roles || []"
                :key="role"
                class="customize-role-pill"
                :data-role="role === 'ลูกค้า' ? 'customer' : 'manager'"
              >
                {{ role }}
              </span>
            </template>
            <span v-if="activePage.workspaceFiles?.length" class="card-file-count">
              {{ activePage.workspaceFiles.length }} ไฟล์
            </span>
            <RouterLink
              v-if="activePage.handoff?.status === 'ready'"
              class="handoff-ready-link"
              :to="{ name: 'component', params: { id: activePage.id }, query: { tab: 'setup' } }"
              title="เปิดคู่มือย้ายไปเว็บจริง (แท็บ Setup)"
            >
              <i class="bi bi-check-circle-fill" aria-hidden="true"></i>
              <span>พร้อมย้าย · คู่มือ</span>
            </RouterLink>
          </div>

          <div class="customize-canvas-actions d-flex flex-wrap align-items-center gap-1 min-w-0">
            <button
              type="button"
              class="text-button customize-canvas-action"
              :aria-pressed="previewFullscreen"
              :title="previewFullscreen ? 'ออกจากเต็มจอ (Esc)' : 'ขยายพรีวิวเต็มจอ'"
              @click="toggleFullscreen"
            >
              <i class="bi" :class="previewFullscreen ? 'bi-fullscreen-exit' : 'bi-arrows-fullscreen'" aria-hidden="true"></i>
              <span>{{ previewFullscreen ? 'ออกเต็มจอ' : 'เต็มจอ' }}</span>
            </button>
            <RouterLink
              class="text-button customize-canvas-action"
              :to="{ name: 'component', params: { id: activePage.id }, query: { tab: 'code' } }"
            >
              <i class="bi bi-code-slash" aria-hidden="true"></i>
              <span>Code</span>
            </RouterLink>
            <RouterLink
              class="text-button customize-canvas-action"
              :to="{ name: 'component', params: { id: activePage.id }, query: { tab: 'setup' } }"
            >
              <i class="bi bi-book" aria-hidden="true"></i>
              <span>Setup</span>
            </RouterLink>
            <Button
              v-if="(activePage.workspaceFiles?.length ?? 0) > 1"
              type="button"
              label="Download ZIP"
              icon="bi bi-download"
              size="small"
              class="detail-primary-zip"
              @click="downloadWorkspaceZip(activePage)"
            />
          </div>
        </div>

        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2">
          <p class="customize-page-desc mb-0">{{ activePage.description }}</p>

          <div class="d-flex flex-wrap align-items-center gap-2">
            <PreviewModeBar compact />
            <div v-if="activePage.supportsLoading" class="preview-mode-group" role="group" aria-label="จำลองสถานะการโหลด">
              <button
                type="button"
                class="preview-mode-btn"
                :aria-pressed="previewLoading"
                title="สลับแสดงโครงร่าง Skeleton ระหว่างโหลดข้อมูล"
                @click="previewLoading = !previewLoading"
              >
                <i class="bi bi-hourglass-split" aria-hidden="true"></i>
                <span>Skeleton</span>
              </button>
            </div>
            <div v-if="!previewFullscreen" class="preview-viewport-switch d-none d-lg-inline-flex flex-shrink-0" role="group" aria-label="ขนาดความกว้างหน้าจอ">
            <button
              v-for="mode in viewportOptions"
              :key="mode.id"
              type="button"
              class="viewport-btn"
              :aria-pressed="previewViewport === mode.id"
              @click="previewViewport = mode.id"
            >
              <i class="bi" :class="mode.icon" aria-hidden="true"></i>
              <span>{{ mode.label }}</span>
              </button>
            </div>
          </div>
        </div>

        <div v-if="composedComponents.length" class="customize-composed-row d-flex flex-wrap align-items-center gap-2 mt-2">
          <span class="customize-composed-label">
            <i class="bi bi-layers me-1" aria-hidden="true"></i>รวม Component:
          </span>
          <RouterLink
            v-for="part in composedComponents"
            :key="part.id"
            class="customize-composed-chip"
            :to="{ name: 'component', params: { id: part.id } }"
          >
            <span>{{ part.name }}</span>
            <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </header>

      <div class="customize-page-stage-body">
        <div class="preview-viewport-frame" :data-viewport="previewViewport">
          <ComponentPreview :key="activePreviewKey" :example="activePage" :preview-props="activePreviewProps" />
        </div>
      </div>
    </article>

    <div v-else class="empty-state">
      <span class="empty-icon"><i class="bi bi-window-stack" aria-hidden="true"></i></span>
      <h3>ไม่พบหน้าที่ตรงกับเงื่อนไข</h3>
      <p>ลองเปลี่ยนคำค้นหา เลือกบทบาทอื่น หรือดูในแท็บ Components</p>
      <div class="d-flex flex-wrap justify-content-center gap-2">
        <button
          v-if="otherTabMatchCount > 0"
          class="primary-action"
          type="button"
          @click="$emit('switch-to-components')"
        >
          ดู {{ otherTabMatchCount }} รายการในแท็บ Components
        </button>
        <button class="text-button customize-canvas-action" type="button" @click="resetAll">
          ล้างตัวกรอง
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.handoff-ready-link {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.14rem 0.55rem;
  border: 1px solid #a7f3d0;
  border-radius: 999px;
  background: #ecfdf5;
  color: #047857;
  font-size: 0.7rem;
  font-weight: 650;
  text-decoration: none;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.handoff-ready-link:hover {
  border-color: #6ee7b7;
  background: #d1fae5;
  color: #065f46;
}
</style>
