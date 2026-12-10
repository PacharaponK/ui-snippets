import { dateKey, isWeekend } from '../shared/dateUtils'
import { departments, languagePairs, meetingTopics, staff } from '../shared/scheduleData'

// === ค่าคงที่เวลาทำงานและช่วงพักเที่ยง (08:00 – 17:00) ===
export const firstMinute = 8 * 60
export const lastMinute = 17 * 60
export const lunchStart = 12 * 60
export const lunchEnd = 13 * 60
export const slotMinutes = 15
export const slots = (lastMinute - firstMinute) / slotMinutes
export const times = Array.from({ length: slots + 1 }, (_, index) => firstMinute + index * slotMinutes)
export const hourMarks = times.filter(time => time % 60 === 0 && time < lastMinute)
export const defaultSlotDuration = 60

// === ข้อมูลคิวตัวอย่างของวันนี้ ===
export const todaySeedEntries = [
  ['maya', 570, 630, 'Jordan Lee', 'ประชุมแผนการตลาด', 'completed', 'Marketing', 'ROOM101', 'EN ↔ TH', '089-412-8831', 'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์ภาษาอังกฤษประกอบ'],
  ['maya', 645, 675, 'Avery Shaw', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', 'EN ↔ TH', '081-234-5678', ''],
  ['maya', 780, 840, 'Elena Rossi', 'ประชุมทีมวิศวกรรม', 'pending', 'Engineering', 'ROOM302', 'EN ↔ TH', '086-554-1290', ''],
  ['maya', 900, 1020, 'Noah Banks', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', 'EN ↔ TH', '082-991-4432', ''],
  ['leo', 480, 540, 'Charlie Kim', 'ประชุมด่วนทีมขาย', 'completed', 'Sales', 'ROOM105', 'EN ↔ TH', '084-112-3345', ''],
  ['leo', 540, 600, 'Morgan Tate', 'ตรวจเยี่ยมโรงงาน', 'completed', 'Operations', 'Plant A', 'JP ↔ TH', '089-778-2211', ''],
  ['leo', 660, 720, 'พักกลางวัน', '', 'blocked', '', '', '', '', ''],
  ['leo', 870, 990, 'Ellis Green', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM201', 'EN ↔ TH', '085-667-8890', ''],
  ['nia', 480, 600, 'Robin Wells', 'ประชุมทีมวิศวกรรม', 'completed', 'Engineering', 'ROOM301', 'JP ↔ TH', '081-889-0023', ''],
  ['nia', 630, 690, 'Harper Ellis', 'เจรจาสัญญาคู่ค้า', 'pending', 'Legal', 'ROOM401', 'EN ↔ TH', '083-445-6677', ''],
  ['nia', 780, 840, 'อบรมคำศัพท์', '', 'blocked', '', '', '', '', ''],
  ['nia', 900, 1020, 'Sasha Cole', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM401', 'EN ↔ TH', '087-223-9901', ''],
  ['kai', 510, 570, 'Drew Adams', 'ตรวจเยี่ยมโรงงาน', 'completed', 'Operations', 'Plant B', 'JP ↔ TH', '089-334-1122', ''],
  ['kai', 630, 690, 'Cameron Price', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM102', 'EN ↔ TH', '086-778-5544', ''],
  ['kai', 810, 840, 'เตรียมคำศัพท์เฉพาะ', '', 'blocked', '', '', '', '', ''],
  ['kai', 870, 990, 'Jamie Hill', 'ประชุมออนไลน์', 'pending', 'Sales', 'Online', 'CN ↔ TH', '082-119-6655', ''],
  ['rosa', 480, 540, 'Riley James', 'เจรจาสัญญาคู่ค้า', 'completed', 'Legal', 'ROOM402', 'EN ↔ TH', '081-443-2299', ''],
  ['rosa', 630, 690, 'Tessa Chen', 'ประชุมแผนการตลาด', 'pending', 'Marketing', 'ROOM101', 'CN ↔ TH', '084-887-3321', ''],
  ['rosa', 780, 810, 'Sam Torres', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', 'EN ↔ TH', '089-556-7788', ''],
  ['rosa', 840, 960, 'Frankie Bell', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM402', 'EN ↔ TH', '085-221-4466', ''],
  ['iris', 510, 570, 'Jin Mercer', 'ประชุมแผนการตลาด', 'completed', 'Marketing', 'ROOM103', 'JP ↔ TH', '087-665-1100', ''],
  ['iris', 600, 630, 'Lena Cruz', 'ประชุมด่วนทีมขาย', 'completed', 'Sales', 'ROOM205', 'EN ↔ TH', '083-998-4455', ''],
  ['iris', 810, 870, 'June Ellis', 'ประชุมทีมวิศวกรรม', 'pending', 'Engineering', 'ROOM304', 'JP ↔ TH', '081-776-3322', ''],
  ['iris', 930, 990, 'Finn Baker', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM103', 'EN ↔ TH', '086-332-8899', ''],
  ['owen', 480, 540, 'Evan Hale', 'ประชุมด่วนทีมขาย', 'completed', 'Sales', 'ROOM202', 'EN ↔ TH', '082-554-7766', ''],
  ['owen', 600, 720, 'Omar King', 'ตรวจเยี่ยมโรงงาน', 'confirmed', 'Operations', 'Plant A', 'EN ↔ TH', '089-112-9988', ''],
  ['owen', 840, 960, 'Inez Scott', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM104', 'EN ↔ TH', '084-667-2233', ''],
  ['leah', 540, 600, 'Ada Flynn', 'ประชุมทีมวิศวกรรม', 'completed', 'Engineering', 'ROOM301', 'JP ↔ TH', '085-889-1144', ''],
  ['leah', 660, 720, 'Liam Shaw', 'เจรจาสัญญาคู่ค้า', 'pending', 'Legal', 'ROOM403', 'EN ↔ TH', '081-334-5566', ''],
  ['leah', 780, 840, 'Rina Moore', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM403', 'JP ↔ TH', '083-778-9900', ''],
  ['leah', 900, 1020, 'อบรมคำศัพท์', '', 'blocked', '', '', '', '', ''],
  ['theo', 480, 600, 'Max Rivera', 'ตรวจเยี่ยมโรงงาน', 'completed', 'Operations', 'Plant B', 'CN ↔ TH', '087-112-3344', ''],
  ['theo', 630, 690, 'Hana Cole', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', 'JP ↔ TH', '086-445-6677', ''],
  ['theo', 810, 840, 'แปลเอกสารประกอบ', '', 'blocked', '', '', '', '', ''],
  ['theo', 900, 960, 'Dean Park', 'ประชุมออนไลน์', 'pending', 'Engineering', 'Online', 'EN ↔ TH', '089-990-1122', ''],
  ['zara', 510, 570, 'Elle Reed', 'เจรจาสัญญาคู่ค้า', 'completed', 'Legal', 'ROOM401', 'EN ↔ TH', '082-334-7788', ''],
  ['zara', 630, 690, 'Skye Hayes', 'ประชุมแผนการตลาด', 'pending', 'Marketing', 'ROOM102', 'CN ↔ TH', '084-556-9900', ''],
  ['zara', 780, 810, 'Ian Brooks', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', 'EN ↔ TH', '081-667-2233', ''],
  ['zara', 900, 1020, 'Luca Gray', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM401', 'EN ↔ TH', '085-112-8899', ''],
]

// === สร้างรายการจองเริ่มต้นทั้งเดือน ===
export function buildInitialEntries(initialToday, specialHolidayKeys) {
  const list = []
  let seq = 842
  const todayStr = dateKey(initialToday)

  for (const [staffId, start, end, name, service, status, department, location, langPair, phone, note] of todaySeedEntries) {
    list.push({
      id: seq,
      code: `#INT-${initialToday.getFullYear()}-${String(seq).padStart(4, '0')}`,
      date: todayStr,
      staffId,
      start,
      end,
      name,
      service,
      status,
      department,
      location,
      langPair: langPair || 'EN ↔ TH',
      phone: phone || '089-000-0000',
      note: note || '',
    })
    seq += 1
  }

  // Populate surrounding working days in the current month for Week & Month views
  const year = initialToday.getFullYear()
  const month = initialToday.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const sampleBookers = ['Jordan Lee', 'Charlie Kim', 'Robin Wells', 'Tessa Chen', 'Omar King', 'Hana Cole', 'Luca Gray', 'Rina Moore']
  const sampleRooms = ['ROOM101', 'ROOM204', 'ROOM301', 'Plant A', 'Online']

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day)
    const key = dateKey(date)
    if (key === todayStr || isWeekend(date) || specialHolidayKeys.has(key)) continue
    const isPastDay = key < todayStr

    staff.forEach((person, staffIndex) => {
      const seed = (day * 13 + staffIndex * 7) % 10
      if (seed === 2 || seed === 7) {
        const bStart = seed === 2 ? 660 : 780
        list.push({
          id: seq,
          code: `#INT-${year}-${String(seq).padStart(4, '0')}`,
          date: key,
          staffId: person.id,
          start: bStart,
          end: bStart + 60,
          name: seed === 2 ? 'เตรียมคำศัพท์เฉพาะ' : 'อบรมคำศัพท์',
          service: '',
          status: 'blocked',
          department: '',
          location: '',
          langPair: 'EN ↔ TH',
          phone: '',
          note: '',
        })
        seq += 1
        return
      }

      const topic = meetingTopics[(day + staffIndex) % meetingTopics.length]
      const startSlot = [480, 540, 600, 630, 780, 840, 900][(day + staffIndex * 2) % 7]
      const endSlot = Math.min(startSlot < lunchStart ? lunchStart : lastMinute, startSlot + topic.duration)
      const status = isPastDay ? 'completed' : seed % 3 === 0 ? 'pending' : 'confirmed'

      list.push({
        id: seq,
        code: `#INT-${year}-${String(seq).padStart(4, '0')}`,
        date: key,
        staffId: person.id,
        start: startSlot,
        end: endSlot,
        name: sampleBookers[(day + staffIndex) % sampleBookers.length],
        service: topic.service,
        status,
        department: departments[(day + staffIndex) % departments.length],
        location: sampleRooms[(day + staffIndex) % sampleRooms.length],
        langPair: languagePairs[(day + staffIndex) % languagePairs.length],
        phone: `08${(day % 8) + 1}-${100 + staffIndex * 37}-${4000 + day * 11}`,
        note: '',
      })
      seq += 1
    })
  }

  return { list, nextSeq: seq }
}
