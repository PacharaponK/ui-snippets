import { ref } from 'vue'
import { lunchEnd, lunchStart } from './calendarSeedData'
import { hasScheduleConflict, shiftBoundsFor } from './scheduleLayout'

// === การลากวางเพื่อเลื่อนเวลาในมุมมองรายวัน ===
export function useScheduleDrag(entries, todayKeyRef, onMoved) {
  const draggingEntryId = ref(null)
  const dragHoverTarget = ref(null)

  function onDragStart(event, entry) {
    draggingEntryId.value = entry.id
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(entry.id))
  }

  function onDragEnd() {
    draggingEntryId.value = null
    dragHoverTarget.value = null
  }

  function onDropSlot(staffId, slotStart) {
    const id = draggingEntryId.value
    draggingEntryId.value = null
    dragHoverTarget.value = null
    if (!id) return

    const targetIndex = entries.value.findIndex(item => item.id === id)
    if (targetIndex === -1) return

    const item = entries.value[targetIndex]
    const bounds = shiftBoundsFor(staffId, item.date, todayKeyRef?.value)
    if (bounds.onLeave) return

    const duration = item.end - item.start
    const newEnd = slotStart + duration
    if (slotStart < bounds.start || newEnd > bounds.end) return
    if (slotStart < lunchEnd && newEnd > lunchStart) return

    if (hasScheduleConflict(entries.value, { id: item.id, date: item.date, staffId, start: slotStart, end: newEnd })) {
      return
    }

    const previous = { ...item }
    const updated = { ...item, staffId, start: slotStart, end: newEnd }
    entries.value[targetIndex] = updated
    if (onMoved) onMoved(updated, previous)
  }

  return {
    dragHoverTarget,
    onDragStart,
    onDragEnd,
    onDropSlot,
  }
}
