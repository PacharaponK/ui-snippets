// === ค่าคงที่ของตารางนัดหมาย (หน่วยเป็นนาทีของวัน เช่น 480 = 08:00) ===
// ถ้าล่ามมีกะหรือ OT นอกช่วง 07:00 – 18:00 ให้แก้ firstMinute / lastMinute ที่นี่ที่เดียว ตารางรายวันจะขยายตาม

export const firstMinute = 7 * 60
export const lastMinute = 18 * 60
export const regularStartMinute = 8 * 60
export const regularEndMinute = 17 * 60
export const defaultLunch = { start: 12 * 60, end: 13 * 60 }

export const slotMinutes = 30
export const defaultSlotDuration = 60
export const slots = (lastMinute - firstMinute) / slotMinutes
export const times = Array.from({ length: slots + 1 }, (_, index) => firstMinute + index * slotMinutes)
export const hourMarks = times.filter(time => time % 60 === 0)

// === เกณฑ์ภาระงาน (ชั่วโมงต่อวัน และ % ของสัปดาห์) ===
export const hoursPerDay = 8
export const dailyLowHours = 5
export const dailyHighHours = 7
export const weeklyHighPercent = 80
