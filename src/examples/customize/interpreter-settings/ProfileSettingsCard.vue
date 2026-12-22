<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { avatarColorSwatches, extractInitials, resolveLocalizedText } from './settingsSeedData.js'

const props = defineProps({
  /** ข้อมูลโปรไฟล์ที่บันทึกไว้ล่าสุด */
  profile: { type: Object, required: true },
  /** สีอวาตาร์ที่เลือกอยู่ */
  activeSwatch: { type: Object, required: true },
  /** มีการแก้ไขที่ยังไม่บันทึกหรือไม่ */
  dirty: { type: Boolean, default: false },
  /** ข้อความเวลาอัปเดตล่าสุด */
  updatedLabel: { type: String, required: true },
  /** กำลังบันทึกโปรไฟล์ (แสดง loading บนปุ่มบันทึก) */
  saving: { type: Boolean, default: false },
})

const displayName = defineModel('displayName', { type: String, default: '' })
const avatarColorId = defineModel('avatarColorId', { type: String, default: 'emerald' })
const photoUrl = defineModel('photoUrl', { type: String, default: '' })

const emit = defineEmits(['save', 'cancel', 'upload-photo', 'remove-photo'])

const t = createTranslator('ProfileSettingsCard')
const fileInputRef = ref(null)

const initials = computed(() => extractInitials(displayName.value || props.profile.displayName))
const roleText = computed(() => resolveLocalizedText(props.profile.role, customizeLocale.value))

function triggerFileDialog() {
  fileInputRef.value?.click()
}

function handleFileChange(event) {
  const file = event.target?.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      // ส่งทั้ง Data URL (แสดงตัวอย่าง) และไฟล์จริง (สำหรับอัปโหลดขึ้น server)
      emit('upload-photo', reader.result, file)
    }
  }
  reader.readAsDataURL(file)
  event.target.value = ''
}
</script>

<template>
  <section class="settings-card profile-card bg-white border rounded-3 overflow-hidden d-flex flex-column justify-content-between h-100" :aria-label="t('heading')">
    <div class="p-3 p-sm-4 d-flex flex-column gap-3">
      <!-- หัวข้อการ์ด -->
      <div class="d-flex align-items-start justify-content-between gap-2 pb-3 border-bottom">
        <div class="min-w-0">
          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
        </div>
        <Tag :value="t('primaryRoleBadge')" class="status-pill" data-tone="primary" data-dot="false" />
      </div>

      <!-- กล่องรูปโปรไฟล์และสีอวาตาร์ -->
      <div class="profile-photo-box rounded-3 p-3 d-flex flex-column align-items-center text-center gap-3">
        <div class="avatar-preview-wrap position-relative">
          <div
            class="avatar-preview-circle rounded-circle d-flex align-items-center justify-content-center fw-bold overflow-hidden"
            :style="{
              backgroundColor: activeSwatch.fill,
              borderColor: activeSwatch.ring,
              color: activeSwatch.text,
            }"
          >
            <img v-if="photoUrl" :src="photoUrl" :alt="displayName" class="w-100 h-100 object-fit-cover" />
            <span v-else>{{ initials }}</span>
          </div>
          <button
            type="button"
            class="avatar-camera-btn rounded-circle d-inline-flex align-items-center justify-content-center"
            :aria-label="t('uploadBtn')"
            @click="triggerFileDialog"
          >
            <i class="bi bi-camera-fill" aria-hidden="true"></i>
          </button>
        </div>

        <div>
          <div class="profile-photo-title fw-bold">{{ t('photoHeading') }}</div>
          <div class="profile-photo-hint mt-1">{{ t('photoHint') }}</div>
        </div>

        <input
          ref="fileInputRef"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          class="d-none"
          @change="handleFileChange"
        />

        <div class="d-flex align-items-center justify-content-center flex-wrap gap-2">
          <Button type="button" size="small" :label="t('uploadBtn')" class="btn-soft-primary" @click="triggerFileDialog">
            <template #icon><i class="bi bi-upload me-1" aria-hidden="true"></i></template>
          </Button>
          <Button
            type="button"
            size="small"
            :label="t('removePhotoBtn')"
            class="btn-outline-danger-soft"
            :disabled="!photoUrl"
            @click="emit('remove-photo')"
          >
            <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
          </Button>
        </div>

        <div class="w-100 border-top pt-3 d-flex flex-column align-items-center gap-2">
          <span class="profile-swatch-label">{{ t('swatchHint') }}</span>
          <div class="d-flex align-items-center justify-content-center gap-2">
            <button
              v-for="sw in avatarColorSwatches"
              :key="sw.id"
              type="button"
              class="avatar-swatch-btn rounded-circle d-inline-flex align-items-center justify-content-center"
              :class="{ 'is-active': avatarColorId === sw.id && !photoUrl }"
              :style="{ backgroundColor: sw.fill, borderColor: sw.ring, color: sw.text }"
              :aria-label="t('swatchAria', { id: sw.id })"
              @click="avatarColorId = sw.id; emit('remove-photo')"
            >
              <i v-if="avatarColorId === sw.id && !photoUrl" class="bi bi-check2 fw-bold" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- ฟอร์มชื่อที่จะแสดงผล อีเมล และบทบาท -->
      <div class="d-flex flex-column gap-3">
        <div>
          <label class="form-label settings-field-label" for="profile-display-name">{{ t('displayNameLabel') }} *</label>
          <InputText
            id="profile-display-name"
            v-model="displayName"
            :placeholder="t('displayNamePlaceholder')"
            class="w-100"
          />
          <div class="settings-field-helper mt-1">{{ t('displayNameHelper') }}</div>
        </div>

        <div>
          <label class="form-label settings-field-label" for="profile-email">{{ t('emailLabel') }}</label>
          <div id="profile-email" class="readonly-field rounded-3 d-flex align-items-center gap-2 px-3">
            <i class="bi bi-lock" aria-hidden="true"></i>
            <span class="text-truncate">{{ profile.email }}</span>
          </div>
        </div>

        <div>
          <label class="form-label settings-field-label" for="profile-role">{{ t('roleLabel') }}</label>
          <div id="profile-role" class="readonly-field rounded-3 d-flex align-items-center gap-2 px-3">
            <i class="bi bi-lock" aria-hidden="true"></i>
            <span class="text-truncate">{{ roleText }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ปุ่มบันทึกและยกเลิกเต็มความกว้าง (สไตล์ Inspector Card) -->
    <div class="settings-card-footer border-top p-3 p-sm-4 d-flex flex-column gap-2">
      <Button type="button" :label="t('saveBtn')" class="w-100" :loading="saving" @click="emit('save')">
        <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
      </Button>
      <Button
        type="button"
        :label="t('cancelBtn')"
        class="btn-plain w-100"
        :disabled="!dirty"
        @click="emit('cancel')"
      />
      <div class="profile-updated-note text-center mt-1">
        {{ t('updatedPrefix', { time: updatedLabel }) }}
      </div>
    </div>
  </section>
</template>

<style scoped>
.settings-card {
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff);
}

.settings-card-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.95rem;
}

.settings-card-sub,
.profile-photo-hint,
.profile-swatch-label,
.settings-field-helper {
  color: var(--cz-text-muted, #64748b);
  font-size: 0.72rem;
}

.settings-field-label {
  color: var(--cz-text-body, #334155);
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 0.35rem;
}

.profile-photo-box {
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
}

.avatar-preview-wrap {
  width: 6.25rem;
  height: 6.25rem;
}

.avatar-preview-circle {
  width: 6.25rem;
  height: 6.25rem;
  border: 2px solid transparent;
  font-size: 1.85rem;
}

.avatar-camera-btn {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 2rem;
  height: 2rem;
  border: 2px solid #ffffff;
  background: #4f46e5;
  color: #ffffff;
  font-size: 0.8rem;
  cursor: pointer;
}

.avatar-camera-btn:hover {
  background: #4338ca;
}

.profile-photo-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.85rem;
}

.avatar-swatch-btn {
  width: 1.625rem;
  height: 1.625rem;
  padding: 0;
  border: 1.5px solid transparent;
  font-size: 0.75rem;
  cursor: pointer;
  transition: transform 0.12s ease;
}

.avatar-swatch-btn:hover {
  transform: scale(1.08);
}

.avatar-swatch-btn.is-active {
  border-width: 2px;
  box-shadow: 0 0 0 2px rgb(79 70 229 / 0.2);
}

.readonly-field {
  min-height: 2.375rem;
  border: 1px solid var(--cz-border, #e2e8f0);
  background: var(--cz-bg-subtle, #f8fafc);
  color: var(--cz-text-muted, #64748b);
  font-size: 0.82rem;
}

.settings-card-footer {
  background: var(--cz-bg-subtle, #f8fafc);
  border-top-color: var(--cz-border, #e2e8f0) !important;
}

.profile-updated-note {
  color: var(--cz-text-subtle, #94a3b8);
  font-size: 0.7rem;
}

:global(.customize-dark .avatar-camera-btn) {
  border-color: #161d2f;
}
</style>
