import { computed, ref } from 'vue'
import { createTranslator, customizeLocale } from '../shared/customizeLocale'
import { getShortMonths, parseDateKey, shortThaiDate } from '../shared/dateUtils'
import { customerSwatches, getLocalizedMeetingService, initialsFor } from '../shared/scheduleData'
import {
  buildInitialInterpreters,
  initialActiveOtFlex,
  initialApprovedLeaves,
  resolveText,
  staffTodayQueues,
} from './managementSeedData'

const MESSAGES = {
  regularGroupLabel: {
    th: 'กะปกติ ({count} คน)',
    en: 'Regular ({count})',
    ja: '通常シフト ({count}名)',
  },
  flexSuffix: {
    th: '{shift} (Flex)',
    en: '{shift} (Flex)',
    ja: '{shift} (フレックス)',
  },
  otSuffix: {
    th: '{shift} + OT',
    en: '{shift} + OT',
    ja: '{shift} + OT',
  },
  updatedInterpreter: {
    th: 'อัปเดตข้อมูลของ {name} เรียบร้อยแล้ว',
    en: 'Updated profile for {name}.',
    ja: '{name}の情報を更新しました。',
  },
  addedInterpreter: {
    th: 'เพิ่มรายชื่อล่าม "{name}" เข้าระบบแล้ว',
    en: 'Added interpreter "{name}" to the directory.',
    ja: '通訳「{name}」を名簿に追加しました。',
  },
  deletedInterpreter: {
    th: 'นำรายชื่อ {name} ออกจากศูนย์ล่ามเรียบร้อยแล้ว',
    en: 'Removed {name} from the interpreter center.',
    ja: '{name}を通訳センターから削除しました。',
  },
  savedOt: {
    th: 'บันทึก OT ล่วงเวลาให้ {name} แล้ว',
    en: 'Saved overtime (OT) for {name}.',
    ja: '{name}の残業 (OT) を登録しました。',
  },
  savedFlex: {
    th: 'บันทึก Flex Shift ให้ {name} แล้ว',
    en: 'Saved Flex Shift for {name}.',
    ja: '{name}のフレックスシフトを登録しました。',
  },
  savedLeave: {
    th: 'บันทึกวันลาของ {name} และบล็อกตารางแล้ว',
    en: 'Recorded leave for {name} and blocked the schedule.',
    ja: '{name}の休暇を登録し、スケジュールをブロックしました。',
  },
}

const LOCALIZED_RECORDS = {
  otTitle: { th: 'OT · ล่วงเวลา', en: 'OT · Overtime', ja: 'OT · 残業' },
  otApprovedNote: { th: 'อนุมัติงานล่วงเวลา', en: 'Approved overtime', ja: '承認済み残業' },
  otDefaultNote: { th: 'งานล่วงเวลา', en: 'Overtime assignment', ja: '残業業務' },
  otBadge: { th: 'OT ล่วงเวลา', en: 'Overtime (OT)', ja: '残業 (OT)' },
  flexBadge: { th: 'Flex Shift', en: 'Flex Shift', ja: 'フレックス' },
  flexDefaultNote: { th: 'ปรับกะเวลาทำงานยืดหยุ่น', en: 'Flexible shift adjustment', ja: 'フレックスシフト調整' },
  leaveRecordedType: { th: 'ลางานที่ผู้จัดการบันทึก', en: 'Manager-recorded Leave', ja: '管理者登録の休暇' },
  leaveBlockedStatus: { th: 'บล็อกตารางตามช่วงเวลาแล้ว', en: 'Time slot blocked', ja: '該当時間帯ブロック済み' },
  leaveDefaultNote: { th: 'บันทึกโดยผู้จัดการ', en: 'Recorded by manager', ja: '管理者による登録' },
}

const t = createTranslator(MESSAGES)

export function useInterpreterManagement({ initialTab = 'directory' } = {}) {
  // === สถานะหลักของข้อมูลล่าม OT/Flex และวันลา ===
  const interpreters = ref(buildInitialInterpreters())
  const activeTab = ref(initialTab)
  const searchQuery = ref('')
  const shiftFilter = ref('all')
  const statusFilter = ref('all')
  const selectedId = ref('kai')

  const rawActiveOtFlex = ref(initialActiveOtFlex.map(item => ({ ...item })))
  const rawApprovedLeaves = ref(initialApprovedLeaves.map(item => ({ ...item })))
  const feedbackState = ref(null)
  const teamOtLimit = 20

  let nextCodeSeq = interpreters.value.length + 1
  let nextActionSeq = 100

  const feedbackMessage = computed({
    get: () => (feedbackState.value ? t(feedbackState.value.key, feedbackState.value.params) : ''),
    set: value => {
      if (!value) feedbackState.value = null
    },
  })

  const activeOtFlex = computed(() => {
    const locale = customizeLocale.value
    return rawActiveOtFlex.value.map(item => ({
      ...item,
      badgeLabel: resolveText(item.badgeLabel, locale),
      dateLabel: item.dateKey ? shortThaiDate(parseDateKey(item.dateKey), locale) : resolveText(item.dateLabel, locale),
      timeLabel: resolveText(item.timeLabel, locale),
      note: resolveText(item.note, locale),
    }))
  })

  const approvedLeaves = computed(() => {
    const locale = customizeLocale.value
    const shortMonths = getShortMonths(locale)
    return rawApprovedLeaves.value.map(item => {
      const parsedDate = item.dateKey ? parseDateKey(item.dateKey) : null
      return {
        ...item,
        leaveType: resolveText(item.leaveType, locale),
        dateLabel: parsedDate ? shortThaiDate(parsedDate, locale) : resolveText(item.dateLabel, locale),
        shortDay: parsedDate ? String(parsedDate.getDate()) : item.shortDay,
        shortMonth: parsedDate ? shortMonths[parsedDate.getMonth()] : resolveText(item.shortMonth, locale),
        scheduleStatus: resolveText(item.scheduleStatus, locale),
        note: resolveText(item.note, locale),
      }
    })
  })

  const interpreterMap = computed(() =>
    Object.fromEntries(interpreters.value.map(person => [person.id, person])),
  )

  const filteredInterpreters = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()
    return interpreters.value.filter(person => {
      if (shiftFilter.value !== 'all' && person.shiftType !== shiftFilter.value) return false
      if (statusFilter.value !== 'all' && person.status !== statusFilter.value) return false
      if (!query) return true
      return person.name.toLowerCase().includes(query) || person.code.toLowerCase().includes(query)
    })
  })

  const selectedInterpreter = computed(() =>
    interpreterMap.value[selectedId.value] ?? filteredInterpreters.value[0] ?? interpreters.value[0] ?? null,
  )

  const selectedQueues = computed(() => {
    const locale = customizeLocale.value
    const target = selectedInterpreter.value
    if (!target) return []
    if (target.status === 'leave') return []
    if (staffTodayQueues[target.id]) {
      return staffTodayQueues[target.id].map(queue => ({
        ...queue,
        title: resolveText(queue.title, locale),
      }))
    }
    const fallbackTopics = ['ประชุมแผนการตลาด', 'ประชุมด่วนทีมขาย', 'เจรจาสัญญาคู่ค้า']
    return Array.from({ length: Math.min(3, target.count || 0) }, (_, idx) => ({
      time: ['09:00 – 10:00', '13:30 – 14:30', '15:00 – 16:00'][idx],
      title: getLocalizedMeetingService(fallbackTopics[idx], locale),
    }))
  })

  const otHoursApproved = computed(() =>
    rawActiveOtFlex.value
      .filter(item => item.kind === 'ot')
      .reduce((sum, item) => sum + (item.hours || 0), 0),
  )

  const otTimelineRows = computed(() => {
    const regularCount = interpreters.value.filter(item => item.shiftType === 'regular').length
    const rows = [
      {
        id: 'regular-group',
        label: t('regularGroupLabel', { count: regularCount }),
        timeLabel: '08:00–17:00',
        startHour: 8,
        endHour: 17,
        otEndHour: null,
        tone: 'regular',
      },
    ]
    for (const person of interpreters.value) {
      if (person.shiftType === 'flex') {
        const startHour = Math.round((person.shiftStart ?? 480) / 60)
        const endHour = Math.round((person.shiftEnd ?? 1020) / 60)
        rows.push({
          id: person.id,
          label: person.name,
          timeLabel: t('flexSuffix', { shift: person.shiftLabel }),
          startHour,
          endHour,
          otEndHour: null,
          tone: 'flex',
        })
      } else if (person.otInfo) {
        const otEndHour = Math.min(19, Math.round((person.otInfo.end ?? 1080) / 60))
        rows.push({
          id: person.id,
          label: person.name,
          timeLabel: t('otSuffix', { shift: person.shiftLabel }),
          startHour: 8,
          endHour: 17,
          otEndHour,
          tone: 'ot',
        })
      }
    }
    // เรียงตามแบบ: กะปกติ → Flex (เริ่มเช้าก่อน) → OT
    const toneOrder = { regular: 0, flex: 1, ot: 2 }
    return rows.sort((a, b) => toneOrder[a.tone] - toneOrder[b.tone] || a.startHour - b.startHour)
  })

  // === จัดการรายชื่อล่าม ===
  function saveInterpreter(payload) {
    const cleanName = payload.name.trim()
    if (!cleanName) return

    const shiftType = payload.pattern === 'regular' ? 'regular' : 'flex'
    const shiftLabel = `${payload.startTime} – ${payload.endTime}`
    const [sh] = payload.startTime.split(':').map(Number)
    const [eh] = payload.endTime.split(':').map(Number)

    if (payload.id) {
      const idx = interpreters.value.findIndex(item => item.id === payload.id)
      if (idx !== -1) {
        interpreters.value[idx] = {
          ...interpreters.value[idx],
          name: cleanName,
          initials: initialsFor(cleanName),
          shiftType: interpreters.value[idx].otInfo ? 'ot' : shiftType,
          shiftLabel,
          shiftStart: sh * 60,
          shiftEnd: eh * 60,
          note: payload.note || '',
        }
        feedbackState.value = { key: 'updatedInterpreter', params: { name: cleanName } }
      }
      return
    }

    const id = `int-${nextCodeSeq}`
    const color = customerSwatches[nextCodeSeq % customerSwatches.length]
    const created = {
      id,
      code: `#INT-${String(nextCodeSeq).padStart(3, '0')}`,
      name: cleanName,
      initials: initialsFor(cleanName),
      color,
      textColor: '#0f172a',
      dot: '#4f46e5',
      count: 0,
      shiftStart: sh * 60,
      shiftEnd: eh * 60,
      shiftType,
      shiftLabel,
      status: 'available',
      hoursToday: 0,
      roleLabel: 'ล่ามภาษาอังกฤษ–ไทย',
      annualLeave: { left: 10, total: 10 },
      personalLeave: { left: 6, total: 6 },
      note: payload.note || '',
    }
    nextCodeSeq += 1
    interpreters.value.push(created)
    selectedId.value = created.id
    feedbackState.value = { key: 'addedInterpreter', params: { name: cleanName } }
  }

  function deleteInterpreter(id) {
    const target = interpreterMap.value[id]
    interpreters.value = interpreters.value.filter(item => item.id !== id)
    rawActiveOtFlex.value = rawActiveOtFlex.value.filter(item => item.staffId !== id)
    rawApprovedLeaves.value = rawApprovedLeaves.value.filter(item => item.staffId !== id)
    if (selectedId.value === id) {
      selectedId.value = interpreters.value[0]?.id ?? ''
    }
    if (target) {
      feedbackState.value = { key: 'deletedInterpreter', params: { name: target.name } }
    }
  }

  // === จัดการ OT / Flex และวันลาโดยผู้จัดการ ===
  function saveShiftOrLeave(payload) {
    const target = interpreterMap.value[payload.staffId]
    if (!target) return

    const localizedReason = payload.reasonMap || payload.reason

    if (payload.type === 'ot') {
      const hours = payload.hours ?? (String(payload.timeRange || '').includes('+2') ? 2 : 1)
      target.shiftType = 'ot'
      target.status = 'available'
      target.otInfo = {
        start: 1020,
        end: 1020 + hours * 60,
        title: LOCALIZED_RECORDS.otTitle,
        note: localizedReason || LOCALIZED_RECORDS.otApprovedNote,
        hours,
      }
      rawActiveOtFlex.value.unshift({
        id: `active-${nextActionSeq++}`,
        staffId: target.id,
        kind: 'ot',
        badgeLabel: LOCALIZED_RECORDS.otBadge,
        dateKey: payload.dateKey || null,
        dateLabel: payload.dateLabel,
        timeLabel: payload.timeRangeMap || payload.timeRange,
        note: localizedReason || LOCALIZED_RECORDS.otDefaultNote,
        hours,
      })
      feedbackState.value = { key: 'savedOt', params: { name: target.name } }
    } else if (payload.type === 'flex') {
      const isEarly = String(payload.timeRange || '').includes('07:00')
      target.shiftType = 'flex'
      target.status = 'available'
      target.shiftLabel = isEarly ? '07:00 – 16:00' : '09:00 – 18:00'
      target.shiftStart = isEarly ? 420 : 540
      target.shiftEnd = isEarly ? 960 : 1080
      rawActiveOtFlex.value.unshift({
        id: `active-${nextActionSeq++}`,
        staffId: target.id,
        kind: 'flex',
        badgeLabel: LOCALIZED_RECORDS.flexBadge,
        dateKey: payload.dateKey || null,
        dateLabel: payload.dateLabel,
        timeLabel: target.shiftLabel,
        note: localizedReason || LOCALIZED_RECORDS.flexDefaultNote,
        hours: 0,
      })
      feedbackState.value = { key: 'savedFlex', params: { name: target.name } }
    } else {
      target.shiftType = 'leave'
      target.status = 'leave'
      target.leaveLabel = 'ลางาน'
      rawApprovedLeaves.value.unshift({
        id: `leave-app-${nextActionSeq++}`,
        staffId: target.id,
        leaveType: LOCALIZED_RECORDS.leaveRecordedType,
        dateKey: payload.dateKey || '2026-11-24',
        dateLabel: payload.dateLabel,
        shortDay: '24',
        shortMonth: { th: 'พ.ย.', en: 'Nov', ja: '11月' },
        scheduleStatus: LOCALIZED_RECORDS.leaveBlockedStatus,
        note: localizedReason || LOCALIZED_RECORDS.leaveDefaultNote,
      })
      feedbackState.value = { key: 'savedLeave', params: { name: target.name } }
    }
  }

  return {
    state: {
      interpreters,
      interpreterMap,
      activeTab,
      searchQuery,
      shiftFilter,
      statusFilter,
      selectedId,
      activeOtFlex,
      approvedLeaves,
      feedbackMessage,
      teamOtLimit,
    },
    views: {
      filteredInterpreters,
      selectedInterpreter,
      selectedQueues,
      otHoursApproved,
      otTimelineRows,
    },
    actions: {
      saveInterpreter,
      deleteInterpreter,
      saveShiftOrLeave,
    },
  }
}
