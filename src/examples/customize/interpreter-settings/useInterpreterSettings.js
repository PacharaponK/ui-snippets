import { computed, ref } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import { parseDateKey } from '../shared/dateUtils.js'
import { staff } from '../shared/scheduleData.js'
import {
  avatarColorSwatches,
  calculateInclusiveDays,
  defaultActiveDelegation,
  defaultLunchSlotId,
  defaultManagerProfile,
  defaultSpecialHolidays,
  formatLunchRange,
  getLunchSlotById,
  normalizeDateKey,
  resolveLocalizedText,
  validateDelegationRange,
} from './settingsSeedData.js'

export function useInterpreterSettings(options = {}) {
  const t = createTranslator('InterpreterSettings')

  const staffOptions = computed(() => options.staffList?.value ?? staff)
  const staffById = computed(() => Object.fromEntries(staffOptions.value.map(person => [person.id, person])))

  // === ข้อความแจ้งเตือนกลาง ===
  const notice = ref(null)
  function showNotice(severity, key, params) {
    notice.value = { severity, key, params }
  }
  function clearNotice() {
    notice.value = null
  }
  const noticeText = computed(() => (
    notice.value ? t(notice.value.key, notice.value.params) : ''
  ))

  // === 1. จัดการเวลาพักกลางวัน (Lunch Slot) ===
  const savedLunchSlotId = ref(options.initialLunchSlotId ?? defaultLunchSlotId)
  const selectedLunchSlotId = ref(savedLunchSlotId.value)

  const savedLunchSlot = computed(() => getLunchSlotById(savedLunchSlotId.value))
  const isLunchDirty = computed(() => selectedLunchSlotId.value !== savedLunchSlotId.value)

  function saveLunchSlot() {
    savedLunchSlotId.value = selectedLunchSlotId.value
    const slot = savedLunchSlot.value
    showNotice('success', 'lunchSavedNotice', { range: formatLunchRange(slot) })
    options.onSaveLunchSlot?.({ slotId: slot.id, start: slot.start, end: slot.end, minutes: slot.minutes })
  }

  // === 2. จัดการวันหยุดพิเศษ (Special Holidays) ===
  const holidays = ref(
    (options.initialHolidays ?? defaultSpecialHolidays).map(item => ({ ...item })),
  )
  const newHolidayDate = ref(parseDateKey('2026-12-31'))
  const newHolidayName = ref('')

  const sortedHolidays = computed(() =>
    [...holidays.value].sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
  )

  function addHoliday() {
    const key = normalizeDateKey(newHolidayDate.value)
    const trimmedName = newHolidayName.value.trim()
    if (!key || !trimmedName) {
      showNotice('warn', 'holidayValidationNotice')
      return false
    }
    if (holidays.value.some(item => item.dateKey === key)) {
      showNotice('warn', 'holidayDuplicateNotice')
      return false
    }
    const created = {
      id: `hol-${key}-${Date.now()}`,
      dateKey: key,
      name: trimmedName,
    }
    holidays.value = [...holidays.value, created]
    newHolidayName.value = ''
    showNotice('success', 'holidayAddedNotice', { name: trimmedName })
    options.onChangeHolidays?.(sortedHolidays.value)
    return true
  }

  function removeHoliday(id) {
    const target = holidays.value.find(item => item.id === id)
    if (!target) return
    holidays.value = holidays.value.filter(item => item.id !== id)
    showNotice('info', 'holidayRemovedNotice', { name: resolveLocalizedText(target.name) })
    options.onChangeHolidays?.(sortedHolidays.value)
  }

  // === 3. มอบหมายผู้จัดการชั่วคราว (Acting Manager Delegation) ===
  const activeDelegation = ref(
    options.initialDelegation === null
      ? null
      : { ...(options.initialDelegation ?? defaultActiveDelegation) },
  )

  const delegationStaffId = ref('iris')
  const delegationNote = ref('')
  const delegationStartDate = ref(parseDateKey('2026-12-01'))
  const delegationEndDate = ref(parseDateKey('2026-12-05'))

  const delegationDurationDays = computed(() =>
    calculateInclusiveDays(delegationStartDate.value, delegationEndDate.value),
  )

  const activeDelegationStaff = computed(() => (
    activeDelegation.value ? staffById.value[activeDelegation.value.staffId] ?? null : null
  ))

  const activeDelegationDays = computed(() => {
    if (!activeDelegation.value) return 0
    return calculateInclusiveDays(
      parseDateKey(activeDelegation.value.startDateKey),
      parseDateKey(activeDelegation.value.endDateKey),
    )
  })

  function resetDelegationForm() {
    delegationStaffId.value = ''
    delegationNote.value = ''
    delegationStartDate.value = null
    delegationEndDate.value = null
  }

  function saveDelegation() {
    const err = validateDelegationRange(
      delegationStaffId.value,
      delegationStartDate.value,
      delegationEndDate.value,
    )
    if (err) {
      showNotice('warn', `delegationError_${err}`)
      return false
    }
    const person = staffById.value[delegationStaffId.value]
    const next = {
      staffId: delegationStaffId.value,
      startDateKey: normalizeDateKey(delegationStartDate.value),
      endDateKey: normalizeDateKey(delegationEndDate.value),
      note: delegationNote.value.trim(),
    }
    activeDelegation.value = next
    showNotice('success', 'delegationSavedNotice', {
      name: person?.name ?? next.staffId,
      days: delegationDurationDays.value,
    })
    options.onSaveDelegation?.(next)
    return true
  }

  function revokeDelegation() {
    if (!activeDelegation.value) return
    const prevName = activeDelegationStaff.value?.name ?? ''
    activeDelegation.value = null
    showNotice('info', 'delegationRevokedNotice', { name: prevName })
    options.onSaveDelegation?.(null)
  }

  // === 4. จัดการโปรไฟล์ (Profile Settings) ===
  const baseProfile = options.initialProfile ?? defaultManagerProfile
  const savedProfile = ref({ ...baseProfile })
  const draftDisplayName = ref(baseProfile.displayName)
  const draftAvatarColorId = ref(baseProfile.avatarColorId || 'emerald')
  const draftPhotoUrl = ref(baseProfile.photoUrl || '')
  const lastUpdatedAt = ref(null)

  const activeSwatch = computed(() =>
    avatarColorSwatches.find(s => s.id === draftAvatarColorId.value) ?? avatarColorSwatches[0],
  )

  const isProfileDirty = computed(() => (
    draftDisplayName.value.trim() !== savedProfile.value.displayName
    || draftAvatarColorId.value !== savedProfile.value.avatarColorId
    || draftPhotoUrl.value !== savedProfile.value.photoUrl
  ))

  const updatedLabel = computed(() => {
    if (!lastUpdatedAt.value) {
      return resolveLocalizedText(savedProfile.value.updatedTimeLabel, customizeLocale.value)
    }
    const tag = customizeLocale.value === 'ja' ? 'ja-JP' : customizeLocale.value === 'en' ? 'en-US' : 'th-TH'
    const hhmm = new Intl.DateTimeFormat(tag, { hour: '2-digit', minute: '2-digit', hour12: false }).format(lastUpdatedAt.value)
    return t('updatedJustNow', { time: hhmm })
  })

  function setProfilePhoto(dataUrl) {
    draftPhotoUrl.value = dataUrl || ''
  }

  function removeProfilePhoto() {
    draftPhotoUrl.value = ''
  }

  function cancelProfileDraft() {
    draftDisplayName.value = savedProfile.value.displayName
    draftAvatarColorId.value = savedProfile.value.avatarColorId
    draftPhotoUrl.value = savedProfile.value.photoUrl
  }

  function saveProfile() {
    const cleanName = draftDisplayName.value.trim()
    if (!cleanName) {
      showNotice('warn', 'profileNameRequired')
      return false
    }
    savedProfile.value = {
      ...savedProfile.value,
      displayName: cleanName,
      avatarColorId: draftAvatarColorId.value,
      photoUrl: draftPhotoUrl.value,
    }
    draftDisplayName.value = cleanName
    lastUpdatedAt.value = new Date()
    showNotice('success', 'profileSavedNotice', { name: cleanName })
    options.onSaveProfile?.({ ...savedProfile.value })
    return true
  }

  return {
    staffOptions,
    staffById,
    notice,
    noticeText,
    clearNotice,
    // Lunch Slot
    savedLunchSlotId,
    selectedLunchSlotId,
    savedLunchSlot,
    isLunchDirty,
    saveLunchSlot,
    // Special Holidays
    holidays,
    sortedHolidays,
    newHolidayDate,
    newHolidayName,
    addHoliday,
    removeHoliday,
    // Acting Manager Delegation
    activeDelegation,
    activeDelegationStaff,
    activeDelegationDays,
    delegationStaffId,
    delegationNote,
    delegationStartDate,
    delegationEndDate,
    delegationDurationDays,
    resetDelegationForm,
    saveDelegation,
    revokeDelegation,
    // Profile
    savedProfile,
    draftDisplayName,
    draftAvatarColorId,
    draftPhotoUrl,
    activeSwatch,
    isProfileDirty,
    updatedLabel,
    setProfilePhoto,
    removeProfilePhoto,
    cancelProfileDraft,
    saveProfile,
  }
}
