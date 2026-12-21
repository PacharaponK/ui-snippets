import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setCustomizeLocale } from '../src/examples/customize/shared/customizeLocale.js'
import { parseDateKey } from '../src/examples/customize/shared/dateUtils.js'
import {
  calculateInclusiveDays,
  extractInitials,
  formatLunchRange,
  lunchSlotOptions,
  validateDelegationRange,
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

test('useInterpreterSettings manages lunch slot, special holidays, delegation, and profile', () => {
  setCustomizeLocale('th')
  let savedLunch = null
  let savedProfile = null
  const state = useInterpreterSettings({
    onSaveLunchSlot: payload => { savedLunch = payload },
    onSaveProfile: payload => { savedProfile = payload },
  })

  // Lunch slot update
  state.selectedLunchSlotId.value = 'slot-1'
  assert.equal(state.isLunchDirty.value, true)
  state.saveLunchSlot()
  assert.equal(state.savedLunchSlotId.value, 'slot-1')
  assert.equal(savedLunch.start, '11.50')
  assert.equal(savedLunch.end, '12.30')

  // Special holidays add + duplicate guard + remove
  const beforeCount = state.holidays.value.length
  state.newHolidayDate.value = parseDateKey('2026-12-31')
  state.newHolidayName.value = 'วันสิ้นปี'
  assert.equal(state.addHoliday(), true)
  assert.equal(state.holidays.value.length, beforeCount + 1)

  // Duplicate date rejected
  state.newHolidayDate.value = parseDateKey('2026-12-31')
  state.newHolidayName.value = 'ซ้ำ'
  assert.equal(state.addHoliday(), false)

  const added = state.holidays.value.find(h => h.dateKey === '2026-12-31')
  state.removeHoliday(added.id)
  assert.equal(state.holidays.value.length, beforeCount)

  // Delegation assign & revoke
  state.delegationStaffId.value = 'iris'
  state.delegationStartDate.value = parseDateKey('2026-12-01')
  state.delegationEndDate.value = parseDateKey('2026-12-05')
  state.delegationNote.value = 'ประชุมประจำปี'
  assert.equal(state.saveDelegation(), true)
  assert.equal(state.activeDelegation.value.staffId, 'iris')
  assert.equal(state.activeDelegationDays.value, 5)
  state.revokeDelegation()
  assert.equal(state.activeDelegation.value, null)

  // Profile update & reset
  state.draftDisplayName.value = 'Maya P.'
  state.draftAvatarColorId.value = 'indigo'
  assert.equal(state.isProfileDirty.value, true)
  assert.equal(state.saveProfile(), true)
  assert.equal(savedProfile.displayName, 'Maya P.')
  assert.equal(savedProfile.avatarColorId, 'indigo')
})
