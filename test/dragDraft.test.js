import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ref } from 'vue'
import { useCalendarSchedule } from '../src/examples/customize/appointment-calendar/useCalendarSchedule.js'
import { useScheduleDrag } from '../src/examples/customize/appointment-calendar/useScheduleDrag.js'

function fakeDragEvent() {
  return { dataTransfer: { effectAllowed: '', setData() {} } }
}

test('useScheduleDrag validates drops and emits updated entry without mutating source entries', () => {
  const todayKey = ref('2026-12-22')
  const source = ref([
    { id: 1, date: '2026-12-22', staffId: 'kai', start: 780, end: 870, status: 'pending', isOt: false },
    { id: 2, date: '2026-12-22', staffId: 'leah', start: 660, end: 720, status: 'pending', isOt: false },
  ])
  const moves = []
  const drag = useScheduleDrag(source, todayKey, (updated, previous) => {
    moves.push({ updated, previous })
  })

  // Dropping on lunch (12:00) is ignored
  drag.onDragStart(fakeDragEvent(), source.value[0])
  drag.onDropSlot('leah', 720)
  assert.equal(moves.length, 0)

  // Dropping on exact same slot is ignored
  drag.onDragStart(fakeDragEvent(), source.value[0])
  drag.onDropSlot('kai', 780)
  assert.equal(moves.length, 0)

  // Valid drop emits callback without mutating source
  drag.onDragStart(fakeDragEvent(), source.value[0])
  drag.onDropSlot('leah', 780)
  assert.equal(moves.length, 1)
  assert.equal(moves[0].updated.staffId, 'leah')
  assert.equal(moves[0].updated.start, 780)
  assert.equal(moves[0].updated.end, 870)
  assert.equal(source.value[0].staffId, 'kai')
})

test('useCalendarSchedule stages multiple drag moves, supports undo/discard/re-drop into freed slot, and commits only on Save', () => {
  const { state, views, drag, actions } = useCalendarSchedule()
  const kaiBefore = views.staffSchedule.value.find(p => p.id === 'kai')
  const leahBefore = views.staffSchedule.value.find(p => p.id === 'leah')
  const niaBefore = views.staffSchedule.value.find(p => p.id === 'nia')

  const kai1300 = kaiBefore.entries.find(e => e.start === 780)
  const nia1300 = niaBefore.entries.find(e => e.start === 780)
  assert.ok(kai1300 && nia1300)

  const origKaiHours = kaiBefore.totalHours
  const origLeahHours = leahBefore.totalHours

  // 1) Drag Kai 13:00-14:30 -> Leah 13:00 (staged, NOT committed yet)
  drag.onDragStart(fakeDragEvent(), kai1300)
  drag.onDropSlot('leah', 780)

  assert.equal(state.hasPendingDrag.value, true)
  assert.equal(state.pendingDragCount.value, 1)
  assert.equal(views.previewOverlay.value.mode, 'drag')
  assert.equal(views.previewOverlay.value.movedFrom[kai1300.id], 'Kai')
  assert.equal(views.previewOverlay.value.ghosts.length, 1)
  assert.equal(views.previewOverlay.value.ghosts[0].staffId, 'kai')
  assert.equal(views.previewOverlay.value.deltas.kai, -1.5)
  assert.equal(views.previewOverlay.value.deltas.leah, 1.5)
  assert.equal(state.toastMessage.value, null)

  // Live hours update in draft view
  assert.equal(views.staffSchedule.value.find(p => p.id === 'kai').totalHours, origKaiHours - 1.5)
  assert.equal(views.staffSchedule.value.find(p => p.id === 'leah').totalHours, origLeahHours + 1.5)

  // 2) Drag Nia 13:00-14:30 right into Kai's freed 13:00 slot
  drag.onDragStart(fakeDragEvent(), nia1300)
  drag.onDropSlot('kai', 780)

  assert.equal(state.pendingDragCount.value, 2)
  // Kai's ghost disappears because Nia's card now occupies Kai 13:00-14:30; Nia's ghost appears
  assert.equal(views.previewOverlay.value.ghosts.length, 1)
  assert.equal(views.previewOverlay.value.ghosts[0].staffId, 'nia')

  // 3) Undo last step reverts only Nia's move; Kai's move remains staged
  actions.undoDragStep()
  assert.equal(state.pendingDragCount.value, 1)
  assert.equal(views.staffSchedule.value.find(p => p.id === 'nia').entries.some(e => e.id === nia1300.id), true)
  assert.equal(views.staffSchedule.value.find(p => p.id === 'leah').entries.some(e => e.id === kai1300.id), true)

  // 4) Discard reverts all staged moves back to original state
  actions.discardDragDraft()
  assert.equal(state.hasPendingDrag.value, false)
  assert.equal(views.staffSchedule.value.find(p => p.id === 'kai').entries.some(e => e.id === kai1300.id), true)
  assert.equal(views.staffSchedule.value.find(p => p.id === 'kai').totalHours, origKaiHours)

  // 5) Stage 2 moves again and click Save (applyDragDraft)
  drag.onDragStart(fakeDragEvent(), kai1300)
  drag.onDropSlot('leah', 780)
  drag.onDragStart(fakeDragEvent(), nia1300)
  drag.onDropSlot('kai', 780)
  actions.applyDragDraft()

  assert.equal(state.hasPendingDrag.value, false)
  assert.equal(views.previewOverlay.value.mode, null)
  assert.ok(state.toastMessage.value, 'save toast should appear after clicking Save')
  assert.equal(views.staffSchedule.value.find(p => p.id === 'leah').entries.some(e => e.id === kai1300.id), true)
  assert.equal(views.staffSchedule.value.find(p => p.id === 'kai').entries.some(e => e.id === nia1300.id), true)

  // 6) Dragging a card away and back to its original position clears draft automatically
  const movedKai = views.staffSchedule.value.find(p => p.id === 'leah').entries.find(e => e.id === kai1300.id)
  drag.onDragStart(fakeDragEvent(), movedKai)
  drag.onDropSlot('leah', 900)
  assert.equal(state.hasPendingDrag.value, true)
  const shifted = views.staffSchedule.value.find(p => p.id === 'leah').entries.find(e => e.id === kai1300.id)
  drag.onDragStart(fakeDragEvent(), shifted)
  drag.onDropSlot('leah', 780)
  assert.equal(state.hasPendingDrag.value, false)
})
