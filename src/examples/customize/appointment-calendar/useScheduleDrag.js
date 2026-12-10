import { ref } from 'vue'
import { lastMinute, lunchEnd, lunchStart } from './calendarSeedData'
import { hasScheduleConflict } from './scheduleLayout'

// === การลากวางเพื่อเลื่อนเวลาในมุมมองรายวัน ===
export function useScheduleDrag(entries) {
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
    const duration = item.end - item.start
    const newEnd = slotStart + duration
    if (newEnd > lastMinute) return
    if (slotStart < lunchEnd && newEnd > lunchStart) return

    if (hasScheduleConflict(entries.value, { id: item.id, date: item.date, staffId, start: slotStart, end: newEnd })) {
      return
    }

    entries.value[targetIndex] = { ...item, staffId, start: slotStart, end: newEnd }
  }

  return {
    dragHoverTarget,
    onDragStart,
    onDragEnd,
    onDropSlot,
  }
}
