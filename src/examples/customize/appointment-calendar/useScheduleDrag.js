import { ref } from 'vue'
import { hasScheduleConflict, overlapsLunch, shiftBoundsFor } from './scheduleLayout.js'

// === การลากวางเพื่อเลื่อนเวลาในมุมมองรายวัน (ส่งต่อให้ผู้เรียกเก็บเป็นฉบับร่างก่อนบันทึก) ===
/** context() คืน { staffMap, todayKey, lunch } ล่าสุด */
export function useScheduleDrag(entriesSource, context, onMoved) {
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
    if (id == null) return

    const currentEntries = entriesSource.value
    const item = currentEntries.find(entry => entry.id === id)
    if (!item) return

    const { staffMap, todayKey, lunch } = context()
    const bounds = shiftBoundsFor(staffMap[staffId], item.dateKey, todayKey)
    if (bounds.onLeave) return

    const duration = item.end - item.start
    const newEnd = slotStart + duration
    if (item.staffId === staffId && item.start === slotStart && item.end === newEnd) return
    if (slotStart < bounds.start || newEnd > bounds.end) return
    if (overlapsLunch(slotStart, newEnd, lunch)) return

    if (hasScheduleConflict(currentEntries, { id: item.id, dateKey: item.dateKey, staffId, start: slotStart, end: newEnd })) {
      return
    }

    const previous = { ...item }
    const updated = { ...item, staffId, start: slotStart, end: newEnd }
    if (onMoved) onMoved(updated, previous)
  }

  return {
    dragHoverTarget,
    onDragStart,
    onDragEnd,
    onDropSlot,
  }
}
