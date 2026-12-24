import { computed, reactive, ref, unref } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
import {
  formatServerUtcThaiDateTime,
  formatServerUtcThaiTime,
  fromServerUtcToThaiDateKey,
  fromServerUtcToThaiIso,
  getThaiNow,
  parseDateKey,
  thaiWallTimeToServerUtcNoOffset,
  thaiWallTimeToThaiIso,
  toServerUtcNoOffset,
} from '../shared/dateUtils.js'
import {
  calculateInclusiveDays,
  formatLunchRange,
  getLunchSlotById,
  hasDuplicateText,
  normalizeDateKey,
  resolveLocalizedText,
  validateDelegationRange,
} from './settingsHelpers.js'

function normalizeProfile(profile) {
  const merged = {
    displayName: '',
    email: '',
    role: '',
    photoUrl: '',
    updatedAt: '',
    updatedTimeLabel: '',
    ...(profile && typeof profile === 'object' ? profile : {}),
  }
  return {
    ...merged,
    updatedAtThaiIso: merged.updatedAt ? fromServerUtcToThaiIso(merged.updatedAt) : '',
  }
}

function normalizeHolidayRecord(item) {
  if (!item || typeof item !== 'object') return item
  const rawDate = item.dateKey ?? item.dateUtc ?? item.date ?? ''
  const dateKey = fromServerUtcToThaiDateKey(rawDate)
  const hasTime = typeof rawDate === 'string' && (rawDate.includes('T') || rawDate.includes(' '))
  const dateThaiIso = item.dateThaiIso
    || (hasTime ? fromServerUtcToThaiIso(rawDate) : thaiWallTimeToThaiIso(dateKey, '00:00:00'))
  return { ...item, dateKey, dateThaiIso }
}

function normalizeDelegationRecord(item) {
  if (!item || typeof item !== 'object') return null
  const rawStart = item.startDateKey ?? item.startAtUtc ?? item.startAt ?? ''
  const rawEnd = item.endDateKey ?? item.endAtUtc ?? item.endAt ?? ''
  const startDateKey = fromServerUtcToThaiDateKey(rawStart)
  const endDateKey = fromServerUtcToThaiDateKey(rawEnd)
  const startHasTime = typeof rawStart === 'string' && (rawStart.includes('T') || rawStart.includes(' '))
  const endHasTime = typeof rawEnd === 'string' && (rawEnd.includes('T') || rawEnd.includes(' '))
  return {
    ...item,
    startDateKey,
    endDateKey,
    startAtThaiIso: item.startAtThaiIso
      || (startHasTime ? fromServerUtcToThaiIso(rawStart) : thaiWallTimeToThaiIso(startDateKey, '00:00:00')),
    endAtThaiIso: item.endAtThaiIso
      || (endHasTime ? fromServerUtcToThaiIso(rawEnd) : thaiWallTimeToThaiIso(endDateKey, '23:59:59')),
  }
}

function normalizeEvaluationForm(form) {
  return {
    criteria: (form?.criteria ?? []).map(item => ({ ...item })),
    improvements: (form?.improvements ?? []).map(item => ({ ...item })),
  }
}

/**
 * State และการทำงานของหน้า Settings
 *
 * options (ทุกตัวไม่บังคับ):
 * - initialLunchSlotId, initialHolidays, initialDelegation, initialProfile, initialEvaluationForm: ค่าตั้งต้น
 * - defaultEvaluationForm: แบบประเมินที่ใช้เมื่อกด "รีเซ็ตค่าเริ่มต้น" (ไม่ส่งมา = กลับไปเป็นค่าที่บันทึกล่าสุด)
 * - staffList (ref | array), lunchSlots (ref | array): ข้อมูลตัวเลือก
 * - formDefaults: ค่าเริ่มต้นของฟอร์ม ({ holidayDateKey, delegation: { staffId, startDateKey, endDateKey } })
 * - actions: ฟังก์ชัน async สำหรับบันทึกจริง (เช่นเรียก API) ถ้าส่งมา จะรอผลก่อนอัปเดตหน้าจอ
 *   ถ้า throw จะไม่อัปเดตหน้าจอและแสดงข้อความ "บันทึกไม่สำเร็จ"
 *   { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile, saveEvaluationForm }
 * - onSaveLunchSlot, onChangeHolidays, onAddHoliday, onRemoveHoliday, onSaveDelegation,
 *   onRevokeDelegation, onSaveProfile, onSaveEvaluationForm, onActionError: callback หลังทำสำเร็จ / เมื่อผิดพลาด
 */
export function useInterpreterSettings(options = {}) {
  const t = createTranslator('InterpreterSettings')

  const staffOptions = computed(() => unref(options.staffList) ?? [])
  const staffById = computed(() => Object.fromEntries(staffOptions.value.map(person => [person.id, person])))
  const lunchSlots = computed(() => unref(options.lunchSlots) ?? [])
  const formDefaults = options.formDefaults ?? {}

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

  // === สถานะกำลังบันทึก (ใช้แสดง loading บนปุ่ม) ===
  const pending = reactive({
    lunch: false,
    holidayAdd: false,
    holidayRemoveId: '',
    delegation: false,
    profile: false,
    evaluationForm: false,
  })

  /**
   * เรียก action ภายนอก (ถ้ามี) และจับข้อผิดพลาด
   * คืนค่า { ok, result } โดย result คือค่าที่ action คืนกลับมา
   */
  async function runAction(name, payload) {
    const action = options.actions?.[name]
    if (typeof action !== 'function') return { ok: true, result: undefined }
    try {
      return { ok: true, result: await action(payload) }
    } catch (error) {
      showNotice('error', 'actionFailedNotice')
      options.onActionError?.({ action: name, payload, error })
      return { ok: false, result: undefined }
    }
  }

  // === 1. จัดการเวลาพักกลางวัน (Lunch Slot) ===
  const savedLunchSlotId = ref(options.initialLunchSlotId ?? '')
  const selectedLunchSlotId = ref(savedLunchSlotId.value)

  const savedLunchSlot = computed(() => getLunchSlotById(savedLunchSlotId.value, lunchSlots.value))
  const isLunchDirty = computed(() => selectedLunchSlotId.value !== savedLunchSlotId.value)

  async function saveLunchSlot() {
    if (pending.lunch) return false
    const slot = getLunchSlotById(selectedLunchSlotId.value, lunchSlots.value)
    if (!slot) return false
    const payload = { slotId: slot.id, start: slot.start, end: slot.end, minutes: slot.minutes }

    pending.lunch = true
    const { ok } = await runAction('saveLunchSlot', payload)
    pending.lunch = false
    if (!ok) return false

    savedLunchSlotId.value = slot.id
    showNotice('success', 'lunchSavedNotice', { range: formatLunchRange(slot) })
    options.onSaveLunchSlot?.(payload)
    return true
  }

  // === 2. จัดการวันหยุดพิเศษ (Special Holidays) ===
  const holidays = ref(
    (Array.isArray(options.initialHolidays) ? options.initialHolidays : []).map(normalizeHolidayRecord),
  )
  const thaiToday = getThaiNow().date
  const newHolidayDate = ref(
    formDefaults.holidayDateKey
      ? parseDateKey(formDefaults.holidayDateKey)
      : new Date(thaiToday.getFullYear(), thaiToday.getMonth(), thaiToday.getDate()),
  )
  const newHolidayName = ref('')

  const sortedHolidays = computed(() =>
    [...holidays.value].sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
  )

  async function addHoliday() {
    if (pending.holidayAdd) return false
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

    const payload = {
      dateKey: key,
      dateThaiIso: thaiWallTimeToThaiIso(key, '00:00:00'),
      dateUtc: thaiWallTimeToServerUtcNoOffset(key, '00:00:00'),
      name: trimmedName,
    }

    pending.holidayAdd = true
    const { ok, result } = await runAction('addHoliday', payload)
    pending.holidayAdd = false
    if (!ok) return false

    // ถ้า action คืนข้อมูลที่บันทึกแล้ว (เช่นมี id จริงจาก DB หรือวันเวลา UTC จากหลังบ้าน) ให้แปลงเป็นเวลาไทย
    const created = normalizeHolidayRecord({
      id: `hol-${key}-${Date.now()}`,
      ...payload,
      ...(result && typeof result === 'object' ? result : {}),
    })
    holidays.value = [...holidays.value, created]
    newHolidayName.value = ''
    showNotice('success', 'holidayAddedNotice', { name: trimmedName })
    options.onAddHoliday?.(created)
    options.onChangeHolidays?.(sortedHolidays.value)
    return true
  }

  async function removeHoliday(id) {
    const target = holidays.value.find(item => item.id === id)
    if (!target || pending.holidayRemoveId) return false

    pending.holidayRemoveId = id
    const { ok } = await runAction('removeHoliday', { ...target })
    pending.holidayRemoveId = ''
    if (!ok) return false

    holidays.value = holidays.value.filter(item => item.id !== id)
    showNotice('info', 'holidayRemovedNotice', { name: resolveLocalizedText(target.name) })
    options.onRemoveHoliday?.(target)
    options.onChangeHolidays?.(sortedHolidays.value)
    return true
  }

  // === 3. มอบหมายผู้จัดการชั่วคราว (Acting Manager Delegation) ===
  const activeDelegation = ref(
    normalizeDelegationRecord(options.initialDelegation),
  )

  const delegationDraft = formDefaults.delegation ?? {}
  const delegationStaffId = ref(delegationDraft.staffId ?? '')
  const delegationNote = ref('')
  const delegationStartDate = ref(delegationDraft.startDateKey ? parseDateKey(delegationDraft.startDateKey) : null)
  const delegationEndDate = ref(delegationDraft.endDateKey ? parseDateKey(delegationDraft.endDateKey) : null)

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

  async function saveDelegation() {
    if (pending.delegation) return false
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
    const startKey = normalizeDateKey(delegationStartDate.value)
    const endKey = normalizeDateKey(delegationEndDate.value)
    const draft = {
      staffId: delegationStaffId.value,
      startDateKey: startKey,
      endDateKey: endKey,
      startAtThaiIso: thaiWallTimeToThaiIso(startKey, '00:00:00'),
      endAtThaiIso: thaiWallTimeToThaiIso(endKey, '23:59:59'),
      startAtUtc: thaiWallTimeToServerUtcNoOffset(startKey, '00:00:00'),
      endAtUtc: thaiWallTimeToServerUtcNoOffset(endKey, '23:59:59'),
      note: delegationNote.value.trim(),
    }

    pending.delegation = true
    const { ok, result } = await runAction('saveDelegation', draft)
    pending.delegation = false
    if (!ok) return false

    const next = normalizeDelegationRecord({ ...draft, ...(result && typeof result === 'object' ? result : {}) })
    activeDelegation.value = next
    showNotice('success', 'delegationSavedNotice', {
      name: person?.name ?? next.staffId,
      days: delegationDurationDays.value,
    })
    options.onSaveDelegation?.(next)
    return true
  }

  async function revokeDelegation() {
    if (!activeDelegation.value || pending.delegation) return false
    const previous = { ...activeDelegation.value }
    const prevName = activeDelegationStaff.value?.name ?? ''

    pending.delegation = true
    const { ok } = await runAction('revokeDelegation', previous)
    pending.delegation = false
    if (!ok) return false

    activeDelegation.value = null
    showNotice('info', 'delegationRevokedNotice', { name: prevName })
    options.onRevokeDelegation?.(previous)
    options.onSaveDelegation?.(null)
    return true
  }

  // === 4. จัดการโปรไฟล์ (Profile Settings) ===
  const baseProfile = normalizeProfile(options.initialProfile)
  const savedProfile = ref({ ...baseProfile })
  const draftDisplayName = ref(baseProfile.displayName)
  const draftPhotoUrl = ref(baseProfile.photoUrl || '')
  const draftPhotoFile = ref(null)
  const lastUpdatedAt = ref(null)

  const isProfileDirty = computed(() => (
    draftDisplayName.value.trim() !== savedProfile.value.displayName
    || draftPhotoUrl.value !== (savedProfile.value.photoUrl || '')
  ))

  const updatedLabel = computed(() => {
    if (!lastUpdatedAt.value) {
      const explicitLabel = resolveLocalizedText(savedProfile.value.updatedTimeLabel, customizeLocale.value)
      if (explicitLabel) return explicitLabel
      if (savedProfile.value.updatedAt) {
        return formatServerUtcThaiDateTime(savedProfile.value.updatedAt, customizeLocale.value)
      }
      return ''
    }
    const hhmm = formatServerUtcThaiTime(lastUpdatedAt.value)
    return t('updatedJustNow', { time: hhmm })
  })

  /** dataUrl ใช้แสดงตัวอย่างรูป / file คือไฟล์จริงสำหรับอัปโหลดขึ้น server */
  function setProfilePhoto(dataUrl, file = null) {
    draftPhotoUrl.value = dataUrl || ''
    draftPhotoFile.value = file
  }

  function removeProfilePhoto() {
    draftPhotoUrl.value = ''
    draftPhotoFile.value = null
  }

  function cancelProfileDraft() {
    draftDisplayName.value = savedProfile.value.displayName
    draftPhotoUrl.value = savedProfile.value.photoUrl || ''
    draftPhotoFile.value = null
  }

  async function saveProfile() {
    if (pending.profile) return false
    const cleanName = draftDisplayName.value.trim()
    if (!cleanName) {
      showNotice('warn', 'profileNameRequired')
      return false
    }
    const nowInstant = new Date()
    const payload = {
      displayName: cleanName,
      photoUrl: draftPhotoUrl.value,
      photoFile: draftPhotoFile.value,
      updatedAtUtc: toServerUtcNoOffset(nowInstant),
      updatedAtThaiIso: fromServerUtcToThaiIso(nowInstant),
    }

    pending.profile = true
    const { ok, result } = await runAction('saveProfile', payload)
    pending.profile = false
    if (!ok) return false

    // action คืน { photoUrl, updatedAt } (URL จริงและเวลา UTC จาก server) ได้
    const serverProfile = result && typeof result === 'object' ? result : {}
    savedProfile.value = normalizeProfile({
      ...savedProfile.value,
      displayName: cleanName,
      photoUrl: draftPhotoUrl.value,
      updatedAt: serverProfile.updatedAt ?? payload.updatedAtUtc,
      ...serverProfile,
    })
    draftDisplayName.value = savedProfile.value.displayName
    draftPhotoUrl.value = savedProfile.value.photoUrl || ''
    draftPhotoFile.value = null
    lastUpdatedAt.value = serverProfile.updatedAt ?? nowInstant
    showNotice('success', 'profileSavedNotice', { name: savedProfile.value.displayName })
    options.onSaveProfile?.({ ...savedProfile.value })
    return true
  }

  // === 5. จัดการคำถามแบบประเมินล่าม (Evaluation Form) ===
  // เพิ่ม/แก้/ลบเป็นฉบับร่างบนหน้าจอก่อน แล้วค่อยส่งทั้งชุดเมื่อกดบันทึก
  const savedEvaluationForm = ref(normalizeEvaluationForm(options.initialEvaluationForm))
  const evaluationDraft = ref(normalizeEvaluationForm(options.initialEvaluationForm))
  const newCriterionTitle = ref('')
  const newCriterionDescription = ref('')
  const newImprovementLabel = ref('')

  const isEvaluationFormDirty = computed(() =>
    JSON.stringify(evaluationDraft.value) !== JSON.stringify(savedEvaluationForm.value),
  )

  // id ชั่วคราวของรายการใหม่ (action saveEvaluationForm คืน id จริงจาก server มาแทนได้)
  let newItemSeq = 0
  function nextItemId(prefix) {
    newItemSeq += 1
    return `${prefix}-${Date.now()}-${newItemSeq}`
  }

  /** ตรวจชื่อว่างและชื่อซ้ำ คืนข้อความที่ตัดช่องว่างแล้ว หรือ '' ถ้าใช้ไม่ได้ */
  function checkEvaluationText(list, field, text, requiredKey, ignoreId) {
    const clean = String(text).trim()
    if (!clean) {
      showNotice('warn', requiredKey)
      return ''
    }
    if (hasDuplicateText(list, field, clean, ignoreId)) {
      showNotice('warn', 'evaluationDuplicateNotice', { name: clean })
      return ''
    }
    return clean
  }

  function addCriterion() {
    const { criteria } = evaluationDraft.value
    const title = checkEvaluationText(criteria, 'title', newCriterionTitle.value, 'criterionTitleRequired')
    if (!title) return false
    criteria.push({ id: nextItemId('crit'), title, description: newCriterionDescription.value.trim() })
    newCriterionTitle.value = ''
    newCriterionDescription.value = ''
    return true
  }

  function updateCriterion({ id, title, description }) {
    const { criteria } = evaluationDraft.value
    const target = criteria.find(item => item.id === id)
    if (!target) return false
    const cleanTitle = checkEvaluationText(criteria, 'title', title, 'criterionTitleRequired', id)
    if (!cleanTitle) return false
    // ข้อความที่ไม่ได้แก้จะคงคำแปลเดิมไว้ ข้อความที่แก้แล้วใช้คำใหม่กับทุกภาษา
    if (cleanTitle !== resolveLocalizedText(target.title)) target.title = cleanTitle
    const cleanDescription = String(description ?? '').trim()
    if (cleanDescription !== resolveLocalizedText(target.description)) target.description = cleanDescription
    return true
  }

  function removeCriterion(id) {
    const { criteria } = evaluationDraft.value
    if (!criteria.some(item => item.id === id)) return false
    if (criteria.length <= 1) {
      showNotice('warn', 'evaluationLastCriterionNotice')
      return false
    }
    evaluationDraft.value.criteria = criteria.filter(item => item.id !== id)
    return true
  }

  function addImprovement() {
    const { improvements } = evaluationDraft.value
    const label = checkEvaluationText(improvements, 'label', newImprovementLabel.value, 'improvementLabelRequired')
    if (!label) return false
    improvements.push({ id: nextItemId('imp'), label })
    newImprovementLabel.value = ''
    return true
  }

  function updateImprovement({ id, label }) {
    const { improvements } = evaluationDraft.value
    const target = improvements.find(item => item.id === id)
    if (!target) return false
    const cleanLabel = checkEvaluationText(improvements, 'label', label, 'improvementLabelRequired', id)
    if (!cleanLabel) return false
    if (cleanLabel !== resolveLocalizedText(target.label)) target.label = cleanLabel
    return true
  }

  function removeImprovement(id) {
    const { improvements } = evaluationDraft.value
    if (!improvements.some(item => item.id === id)) return false
    evaluationDraft.value.improvements = improvements.filter(item => item.id !== id)
    return true
  }

  const evaluationResetForm = computed(() =>
    normalizeEvaluationForm(unref(options.defaultEvaluationForm) ?? savedEvaluationForm.value),
  )

  function resetEvaluationForm() {
    evaluationDraft.value = normalizeEvaluationForm(evaluationResetForm.value)
    newCriterionTitle.value = ''
    newCriterionDescription.value = ''
    newImprovementLabel.value = ''
  }

  async function saveEvaluationForm() {
    if (pending.evaluationForm) return false
    if (!evaluationDraft.value.criteria.length) {
      showNotice('warn', 'evaluationLastCriterionNotice')
      return false
    }
    const payload = normalizeEvaluationForm(evaluationDraft.value)

    pending.evaluationForm = true
    const { ok, result } = await runAction('saveEvaluationForm', payload)
    pending.evaluationForm = false
    if (!ok) return false

    // action คืน { criteria, improvements } ที่มี id จริงจาก server ได้
    const saved = normalizeEvaluationForm({ ...payload, ...(result && typeof result === 'object' ? result : {}) })
    savedEvaluationForm.value = saved
    evaluationDraft.value = normalizeEvaluationForm(saved)
    showNotice('success', 'evaluationSavedNotice', {
      criteria: saved.criteria.length,
      improvements: saved.improvements.length,
    })
    options.onSaveEvaluationForm?.(normalizeEvaluationForm(saved))
    return true
  }

  /**
   * ซิงก์ค่าตั้งต้นใหม่หลังโหลดข้อมูลจาก API เสร็จ (ใช้เมื่อสลับ prop loading จาก true → false)
   */
  function hydrate(next = {}) {
    const lunchId = next.initialLunchSlotId ?? ''
    savedLunchSlotId.value = lunchId
    selectedLunchSlotId.value = lunchId

    const nextHolidays = Array.isArray(next.initialHolidays) ? next.initialHolidays : []
    holidays.value = nextHolidays.map(normalizeHolidayRecord)

    const nextDelegation = next.initialDelegation ?? null
    activeDelegation.value = normalizeDelegationRecord(nextDelegation)

    const nextProfile = normalizeProfile(next.initialProfile)
    savedProfile.value = nextProfile
    draftDisplayName.value = savedProfile.value.displayName
    draftPhotoUrl.value = savedProfile.value.photoUrl || ''
    draftPhotoFile.value = null
    lastUpdatedAt.value = null

    savedEvaluationForm.value = normalizeEvaluationForm(next.initialEvaluationForm)
    evaluationDraft.value = normalizeEvaluationForm(next.initialEvaluationForm)
  }

  return {
    staffOptions,
    staffById,
    lunchSlots,
    notice,
    noticeText,
    clearNotice,
    pending,
    hydrate,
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
    draftPhotoUrl,
    draftPhotoFile,
    isProfileDirty,
    updatedLabel,
    setProfilePhoto,
    removeProfilePhoto,
    cancelProfileDraft,
    saveProfile,
    // Evaluation Form
    savedEvaluationForm,
    evaluationDraft,
    isEvaluationFormDirty,
    newCriterionTitle,
    newCriterionDescription,
    newImprovementLabel,
    addCriterion,
    updateCriterion,
    removeCriterion,
    addImprovement,
    updateImprovement,
    removeImprovement,
    evaluationResetForm,
    resetEvaluationForm,
    saveEvaluationForm,
  }
}
