<script setup>
import { computed, ref } from 'vue'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { extractInitials, resolveLocalizedText } from './settingsHelpers.js'

const props = defineProps({
  /** ข้อมูลโปรไฟล์ที่บันทึกไว้ล่าสุด */
  profile: { type: Object, required: true },
  /** มีการแก้ไขที่ยังไม่บันทึกหรือไม่ */
  dirty: { type: Boolean, default: false },
  /** ข้อความเวลาอัปเดตล่าสุด */
  updatedLabel: { type: String, required: true },
  /** กำลังบันทึกโปรไฟล์ (แสดง loading บนปุ่มบันทึก) */
  saving: { type: Boolean, default: false },
  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
  loading: { type: Boolean, default: false },
})

const displayName = defineModel('displayName', { type: String, default: '' })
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
  <section class="settings-card profile-card bg-white border rounded-3 overflow-hidden d-flex flex-column justify-content-between h-100" :aria-label="t('heading')" :aria-busy="loading">
    <template v-if="loading">
      <div class="profile-card-body d-flex flex-column gap-3">
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
          <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
              <Skeleton width="8.5rem" height="1.15rem" border-radius="0.4rem" />
              <Skeleton width="min(14rem, 90%)" height="0.8rem" border-radius="0.35rem" />
            </div>
          </div>
          <Skeleton width="5.5rem" height="1.5rem" border-radius="999px" />
        </div>

        <div class="profile-content-grid">
          <div class="profile-photo-box rounded-3 p-3 d-flex flex-column align-items-center justify-content-center text-center gap-3">
            <Skeleton shape="circle" size="6.25rem" />
            <div class="d-flex flex-column align-items-center gap-2 w-100">
              <Skeleton width="5.5rem" height="0.95rem" border-radius="0.35rem" />
              <Skeleton width="10rem" height="0.75rem" border-radius="0.35rem" />
            </div>
            <div class="d-flex align-items-center justify-content-center flex-wrap gap-2">
              <Skeleton width="7.5rem" height="2rem" border-radius="0.5rem" />
              <Skeleton width="5.5rem" height="2rem" border-radius="0.5rem" />
            </div>
          </div>

          <div class="d-flex flex-column gap-3 min-w-0">
            <div v-for="n in 3" :key="n" class="d-flex flex-column gap-2">
              <Skeleton width="6.5rem" height="0.8rem" border-radius="0.3rem" />
              <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
            </div>
          </div>
        </div>
      </div>

      <div class="settings-card-footer profile-card-footer border-top">
        <div class="profile-footer-actions">
          <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" class="profile-save-btn profile-btn-skeleton" />
          <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" class="profile-cancel-btn profile-btn-skeleton" />
        </div>
        <Skeleton width="9.5rem" height="0.75rem" border-radius="0.35rem" class="mx-auto profile-updated-skeleton" />
      </div>
    </template>

    <template v-else>
      <div class="profile-card-body d-flex flex-column gap-3">
        <!-- หัวข้อการ์ด -->
        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
          <div class="d-flex align-items-start gap-2 min-w-0">
            <span class="cz-section-icon" data-tone="primary" aria-hidden="true">
              <i class="bi bi-person-circle"></i>
            </span>
            <div class="min-w-0">
              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
            </div>
          </div>
          <Tag :value="t('primaryRoleBadge')" class="status-pill flex-shrink-0" data-tone="primary" data-dot="false" />
        </div>

        <div class="profile-content-grid">
          <!-- กล่องรูปโปรไฟล์ -->
          <div class="profile-photo-box rounded-3 p-3 d-flex flex-column align-items-center justify-content-center text-center gap-3">
            <div class="avatar-preview-wrap position-relative">
              <div class="avatar-preview-circle rounded-circle d-flex align-items-center justify-content-center fw-bold overflow-hidden">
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
          </div>

          <!-- ฟอร์มชื่อที่จะแสดงผล อีเมล และบทบาท -->
          <div class="d-flex flex-column gap-3 min-w-0">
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
                <i class="bi bi-lock flex-shrink-0" aria-hidden="true"></i>
                <span class="text-truncate">{{ profile.email }}</span>
              </div>
            </div>

            <div>
              <label class="form-label settings-field-label" for="profile-role">{{ t('roleLabel') }}</label>
              <div id="profile-role" class="readonly-field rounded-3 d-flex align-items-center gap-2 px-3">
                <i class="bi bi-lock flex-shrink-0" aria-hidden="true"></i>
                <span class="text-truncate">{{ roleText }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ปุ่มบันทึกและยกเลิก (สไตล์ Inspector Card บนคอลัมน์แคบ / แถวแนวนอนบนการ์ดเต็มความกว้าง) -->
      <div class="settings-card-footer profile-card-footer border-top">
        <div class="profile-footer-actions">
          <Button type="button" :label="t('saveBtn')" class="profile-save-btn" :loading="saving" @click="emit('save')">
            <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
          </Button>
          <Button
            type="button"
            :label="t('cancelBtn')"
            class="btn-plain profile-cancel-btn"
            :disabled="!dirty"
            @click="emit('cancel')"
          />
        </div>
        <div v-if="updatedLabel" class="profile-updated-note">
          <i class="bi bi-clock me-1" aria-hidden="true"></i>{{ t('updatedPrefix', { time: updatedLabel }) }}
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
section.settings-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  min-width: 0;
  border-color: var(--cz-border, #e2e8f0) !important;
  background: var(--cz-bg, #ffffff);
}

.profile-card {
  container-type: inline-size;
  container-name: profile-card;
}

.profile-card-body {
  padding: 1rem;
}

.profile-content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

.profile-card-footer {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
}

.profile-footer-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.profile-save-btn,
.profile-cancel-btn {
  width: 100%;
}

@container profile-card (min-width: 480px) {
  .profile-card-body {
    padding: 1.25rem 1.5rem;
  }

  .profile-card-footer {
    padding: 1rem 1.5rem;
  }
}

/* เมื่อการ์ดโปรไฟล์ขยายเต็มหน้าบน Tablet/จอกลาง จัดรูปโปรไฟล์กับฟอร์มอยู่คู่กันอย่างสมดุล */
@container profile-card (min-width: 580px) {
  .profile-content-grid {
    grid-template-columns: 15.5rem minmax(0, 1fr);
    align-items: stretch;
  }

  .profile-card-footer {
    flex-direction: row-reverse;
    align-items: center;
    justify-content: space-between;
  }

  .profile-footer-actions {
    flex-direction: row-reverse;
    align-items: center;
  }

  .profile-save-btn,
  .profile-cancel-btn {
    width: auto;
  }

  .profile-btn-skeleton {
    width: 7.5rem !important;
  }

  .profile-updated-note {
    text-align: left;
  }

  .profile-updated-skeleton {
    margin-inline: 0 !important;
  }
}

.settings-card-title {
  color: var(--cz-text, #0f172a);
  font-size: 0.95rem;
}

.settings-card-sub,
.profile-photo-hint,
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
  border: 2px solid var(--cz-accent-border, #c7d2fe);
  background: var(--cz-accent-soft, #eef2ff);
  color: var(--cz-accent-text, #4338ca);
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
  text-align: center;
}

:global(.customize-dark .avatar-camera-btn) {
  border-color: #161d2f;
}
</style>
