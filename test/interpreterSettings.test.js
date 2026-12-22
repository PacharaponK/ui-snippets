import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setCustomizeLocale } from '../src/examples/customize/shared/customizeLocale.js'
import { parseDateKey } from '../src/examples/customize/shared/dateUtils.js'
import {
  calculateInclusiveDays,
  extractInitials,
  formatLunchRange,
  validateDelegationRange,
} from '../src/examples/customize/interpreter-settings/settingsHelpers.js'
import {
  lunchSlotOptions,
  settingsDemoProps,
} from '../src/examples/customize/interpreter-settings/settingsSeedData.js'
import { useInterpreterSettings } from '../src/examples/customize/interpreter-settings/useInterpreterSettings.js'

test('lunchSlotOptions defines the 3 exact 40-minute slots from Penpot', () => {
  assert.deepEqual(
    lunchSlotOptions.map(formatLunchRange),
    ['11.50 – 12.30', '12.00 – 12.40', '12.10 – 12.50'],
  )
  assert.ok(lunchSlotOptions.every(opt => opt.minutes === 40))
})

test('calculateInclusiveDays and validateDelegationRange check inclusive day counts', () => {
  const start = parseDateKey('2026-12-01')
  const end = parseDateKey('2026-12-05')
  assert.equal(calculateInclusiveDays(start, end), 5)
  assert.equal(calculateInclusiveDays(start, start), 1)
  assert.equal(calculateInclusiveDays(end, start), 0)

  assert.equal(validateDelegationRange('iris', start, end), '')
  assert.equal(validateDelegationRange('', start, end), 'missingStaff')
  assert.equal(validateDelegationRange('iris', null, end), 'missingDates')
  assert.equal(validateDelegationRange('iris', end, start), 'invalidRange')
  assert.equal(extractInitials('Maya Patel'), 'MP')
})

test('useInterpreterSettings starts clean with empty defaults (no mock data)', () => {
  const state = useInterpreterSettings()
  assert.equal(state.savedLunchSlotId.value, '')
  assert.deepEqual(state.lunchSlots.value, [])
  assert.deepEqual(state.holidays.value, [])
  assert.equal(state.activeDelegation.value, null)
  assert.deepEqual(state.staffOptions.value, [])
  assert.equal(state.savedProfile.value.displayName, '')
  assert.equal(state.delegationStaffId.value, '')
  assert.equal(state.delegationStartDate.value, null)
})

test('useInterpreterSettings manages lunch slot, special holidays, delegation, and profile', async () => {
  setCustomizeLocale('th')
  let savedLunch = null
  let savedProfile = null
  const state = useInterpreterSettings({
    ...settingsDemoProps,
    onSaveLunchSlot: payload => { savedLunch = payload },
    onSaveProfile: payload => { savedProfile = payload },
  })

  // Lunch slot update
  state.selectedLunchSlotId.value = 'slot-1'
  assert.equal(state.isLunchDirty.value, true)
  assert.equal(await state.saveLunchSlot(), true)
  assert.equal(state.savedLunchSlotId.value, 'slot-1')
  assert.equal(savedLunch.start, '11.50')
  assert.equal(savedLunch.end, '12.30')

  // Special holidays add + duplicate guard + remove
  const beforeCount = state.holidays.value.length
  state.newHolidayDate.value = parseDateKey('2026-12-31')
  state.newHolidayName.value = 'วันสิ้นปี'
  assert.equal(await state.addHoliday(), true)
  assert.equal(state.holidays.value.length, beforeCount + 1)

  // Duplicate date rejected
  state.newHolidayDate.value = parseDateKey('2026-12-31')
  state.newHolidayName.value = 'ซ้ำ'
  assert.equal(await state.addHoliday(), false)

  const added = state.holidays.value.find(h => h.dateKey === '2026-12-31')
  assert.equal(await state.removeHoliday(added.id), true)
  assert.equal(state.holidays.value.length, beforeCount)

  // Delegation assign & revoke
  state.delegationStaffId.value = 'iris'
  state.delegationStartDate.value = parseDateKey('2026-12-01')
  state.delegationEndDate.value = parseDateKey('2026-12-05')
  state.delegationNote.value = 'ประชุมประจำปี'
  assert.equal(await state.saveDelegation(), true)
  assert.equal(state.activeDelegation.value.staffId, 'iris')
  assert.equal(state.activeDelegationDays.value, 5)
  assert.equal(await state.revokeDelegation(), true)
  assert.equal(state.activeDelegation.value, null)

  // Profile update & reset
  state.draftDisplayName.value = 'Maya P.'
  assert.equal(state.isProfileDirty.value, true)
  assert.equal(await state.saveProfile(), true)
  assert.equal(savedProfile.displayName, 'Maya P.')
})

test('useInterpreterSettings waits for async actions and uses values returned by the server', async () => {
  setCustomizeLocale('th')
  const calls = []
  const state = useInterpreterSettings({
    initialHolidays: [],
    initialDelegation: null,
    initialProfile: { displayName: 'Manager One', email: 'm@example.com', role: 'Manager', photoUrl: '' },
    staffList: [{ id: 'u1', name: 'Ann Lee' }],
    lunchSlots: [
      { id: 'a', round: 1, start: '11.30', end: '12.30', minutes: 60 },
      { id: 'b', round: 2, start: '12.30', end: '13.30', minutes: 60 },
    ],
    initialLunchSlotId: 'a',
    formDefaults: {},
    actions: {
      saveLunchSlot: async payload => { calls.push(['lunch', payload]) },
      addHoliday: async payload => ({ id: 'db-42', ...payload }),
      removeHoliday: async payload => { calls.push(['remove', payload.id]) },
      saveDelegation: async payload => ({ id: 'del-7', ...payload }),
      revokeDelegation: async payload => { calls.push(['revoke', payload.id]) },
      saveProfile: async payload => {
        calls.push(['profile', payload.photoFile?.name ?? null])
        return { photoUrl: 'https://cdn.example/p.png' }
      },
    },
  })

  // ฟอร์มว่างเมื่อส่ง formDefaults = {}
  assert.equal(state.delegationStaffId.value, '')
  assert.equal(state.delegationStartDate.value, null)
  assert.ok(state.newHolidayDate.value instanceof Date)

  // ตัวเลือกพักกลางวันจากภายนอก
  assert.equal(state.savedLunchSlot.value.start, '11.30')
  state.selectedLunchSlotId.value = 'b'
  assert.equal(await state.saveLunchSlot(), true)
  assert.deepEqual(calls.shift(), ['lunch', { slotId: 'b', start: '12.30', end: '13.30', minutes: 60 }])

  // ใช้ id จริงที่ server คืนมา
  state.newHolidayDate.value = parseDateKey('2027-01-02')
  state.newHolidayName.value = 'Bridge holiday'
  assert.equal(await state.addHoliday(), true)
  assert.equal(state.holidays.value[0].id, 'db-42')
  assert.equal(await state.removeHoliday('db-42'), true)
  assert.deepEqual(calls.shift(), ['remove', 'db-42'])

  state.delegationStaffId.value = 'u1'
  state.delegationStartDate.value = parseDateKey('2027-01-04')
  state.delegationEndDate.value = parseDateKey('2027-01-05')
  assert.equal(await state.saveDelegation(), true)
  assert.equal(state.activeDelegation.value.id, 'del-7')
  assert.equal(await state.revokeDelegation(), true)
  assert.deepEqual(calls.shift(), ['revoke', 'del-7'])

  // ไฟล์รูปถูกส่งไปกับ payload และใช้ URL จริงหลังอัปโหลด
  state.setProfilePhoto('data:image/png;base64,AAAA', { name: 'me.png' })
  assert.equal(await state.saveProfile(), true)
  assert.deepEqual(calls.shift(), ['profile', 'me.png'])
  assert.equal(state.savedProfile.value.photoUrl, 'https://cdn.example/p.png')
  assert.equal(state.draftPhotoUrl.value, 'https://cdn.example/p.png')
  assert.equal(state.isProfileDirty.value, false)
})

test('useInterpreterSettings keeps the previous state and shows an error when an action fails', async () => {
  setCustomizeLocale('th')
  const errors = []
  let saved = null
  const state = useInterpreterSettings({
    lunchSlots: lunchSlotOptions,
    initialLunchSlotId: 'slot-2',
    initialHolidays: [],
    actions: {
      saveLunchSlot: async () => { throw new Error('500') },
      addHoliday: async () => { throw new Error('500') },
    },
    onSaveLunchSlot: payload => { saved = payload },
    onActionError: payload => errors.push(payload.action),
  })

  const before = state.savedLunchSlotId.value
  state.selectedLunchSlotId.value = 'slot-1'
  assert.equal(await state.saveLunchSlot(), false)
  assert.equal(state.savedLunchSlotId.value, before)
  assert.equal(saved, null)
  assert.equal(state.notice.value.severity, 'error')
  assert.equal(state.noticeText.value, 'บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง')
  assert.equal(state.pending.lunch, false)

  state.newHolidayName.value = 'Test'
  assert.equal(await state.addHoliday(), false)
  assert.equal(state.holidays.value.length, 0)
  assert.equal(state.newHolidayName.value, 'Test')
  assert.deepEqual(errors, ['saveLunchSlot', 'addHoliday'])
})

test('useInterpreterSettings hydrate() syncs API data after Skeleton loading completes', () => {
  const state = useInterpreterSettings({ formDefaults: {} })
  state.hydrate({
    initialLunchSlotId: 'slot-3',
    initialHolidays: [{ id: 'h-99', dateKey: '2027-04-13', name: 'Songkran' }],
    initialDelegation: null,
    initialProfile: { displayName: 'Real Manager', email: 'real@corp.co.th', role: 'Manager', photoUrl: 'https://cdn.example/m.jpg' },
  })

  assert.equal(state.savedLunchSlotId.value, 'slot-3')
  assert.equal(state.selectedLunchSlotId.value, 'slot-3')
  assert.equal(state.holidays.value.length, 1)
  assert.equal(state.holidays.value[0].id, 'h-99')
  assert.equal(state.activeDelegation.value, null)
  assert.equal(state.savedProfile.value.displayName, 'Real Manager')
  assert.equal(state.draftDisplayName.value, 'Real Manager')
  assert.equal(state.draftPhotoUrl.value, 'https://cdn.example/m.jpg')
})
