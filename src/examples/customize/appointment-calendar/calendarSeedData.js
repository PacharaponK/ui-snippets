import { addDays, dateKey, getThaiNow, isWeekend, startOfWeek } from '../shared/dateUtils.js'
import { buildDemoHolidays, departments, meetingTopics, staff } from '../shared/scheduleSeedData.js'

// === ข้อมูลตัวอย่างสำหรับพรีวิวเท่านั้น (ไม่ต้องก็อปไปเว็บจริง) ===

// === ข้อมูลคิวตัวอย่างของวันนี้ ===
// [staffId, start, end, name, service, status, department, location, phone, note, isPrivate, isOt]
export const todaySeedEntries = [
  ['maya', 570, 630, 'Jordan Lee', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', '089-412-8831', 'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์นำเสนอประกอบ', true, false],
  ['maya', 660, 690, 'Avery Shaw', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', '081-234-5678', '', false, false],
  ['maya', 780, 840, 'Elena Rossi', 'นำเที่ยวชมเมือง', 'pending', 'Tourism', 'Lobby', '081-552-9041', 'พาแขกต่างชาติเที่ยวชมสถานที่สำคัญรอบเมือง', false, false],
  ['maya', 900, 1020, 'Noah Banks', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', '082-991-4432', '', false, false],
  ['leo', 480, 510, 'Charlie Kim', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM105', '084-112-3345', '', false, false],
  ['leo', 540, 600, 'Morgan Tate', 'ตรวจเยี่ยมโรงงาน', 'confirmed', 'Operations', 'Plant A', '089-778-2211', '', false, false],
  ['leo', 780, 840, 'Ellis Green', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM201', '085-667-8890', '', false, false],
  ['nia', 480, 600, 'Robin Wells', 'ประชุมทีมวิศวกรรม', 'confirmed', 'Engineering', 'ROOM301', '081-889-0023', '', false, false],
  ['nia', 630, 720, 'Harper Ellis', 'เจรจาสัญญาคู่ค้า', 'pending', 'Legal', 'ROOM401', '083-445-6677', 'คำขอจองด่วนเริ่มภายใน 2 ชั่วโมง', false, false],
  ['nia', 780, 870, 'Sasha Cole', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM401', '087-223-9901', '', false, false],
  ['nia', 900, 1020, 'Victor Han', 'ประชุมทีมวิศวกรรม', 'confirmed', 'Engineering', 'ROOM302', '087-223-9902', '', false, false],
  ['kai', 480, 600, 'Drew Adams', 'ตรวจเยี่ยมโรงงาน', 'confirmed', 'Operations', 'Plant B', '089-334-1122', '', false, false],
  ['kai', 630, 720, 'Cameron Price', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM102', '086-778-5544', '', false, false],
  ['kai', 780, 870, 'Jamie Hill', 'ประชุมออนไลน์', 'pending', 'Sales', 'Online', '082-119-6655', '', false, false],
  ['kai', 870, 960, 'Tessa Park', 'ตรวจเยี่ยมโรงงาน', 'confirmed', 'Operations', 'Plant B', '082-119-6688', '', false, false],
  ['kai', 1020, 1080, 'คู่ค้าต่างประเทศ', 'OT · ประชุมคู่ค้า', 'confirmed', 'Operations', 'Online', '089-334-1122', 'อนุมัติ OT ล่วงเวลา 17:00 – 18:00 น.', false, true],
  ['rosa', 480, 540, 'Riley James', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM402', '081-443-2299', '', false, false],
  ['rosa', 630, 690, 'Tessa Chen', 'ประชุมแผนการตลาด', 'pending', 'Marketing', 'ROOM101', '084-887-3321', '', false, false],
  ['rosa', 780, 810, 'Sam Torres', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', '089-556-7788', '', false, false],
  ['rosa', 840, 960, 'Frankie Bell', 'เจรจาสัญญาคู่ค้า', 'confirmed', 'Legal', 'ROOM402', '085-221-4466', '', false, false],
  ['iris', 540, 600, 'Jin Mercer', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM103', '087-665-1100', '', false, false],
  ['iris', 600, 630, 'Lena Cruz', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM205', '083-998-4455', '', false, false],
  ['iris', 810, 870, 'June Ellis', 'นำเที่ยวชมเมือง', 'pending', 'Engineering', 'ROOM304', '081-776-3322', '', false, false],
  ['iris', 900, 1020, 'Finn Baker', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM103', '086-332-8899', '', false, false],
  ['owen', 480, 540, 'Evan Hale', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM202', '082-554-7766', '', false, false],
  ['owen', 600, 720, 'Omar King', 'ตรวจเยี่ยมโรงงาน', 'confirmed', 'Operations', 'Plant A', '089-112-9988', '', false, false],
  ['owen', 960, 990, 'Inez Scott', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM104', '084-667-2233', '', false, false],
  ['leah', 540, 600, 'Ada Flynn', 'ประชุมทีมวิศวกรรม', 'confirmed', 'Engineering', 'ROOM301', '085-889-1144', '', false, false],
  ['leah', 660, 720, 'Liam Shaw', 'เจรจาสัญญาคู่ค้า', 'pending', 'Legal', 'ROOM403', '081-334-5566', '', false, false],
  ['theo', 420, 540, 'Max Rivera', 'ตรวจเยี่ยมโรงงาน', 'confirmed', 'Operations', 'Plant B', '087-112-3344', '', false, false],
  ['theo', 630, 690, 'Hana Cole', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', '086-445-6677', '', false, false],
  ['theo', 780, 810, 'แปลเอกสารประกอบ', '', 'blocked', '', '', '', '', false, false],
]

// === รูปแบบคิวต่อวันของล่าม 1 คน: [เวลาเริ่ม, ความยาว] เป็นนาที ===
const dayPlans = [
  [[480, 60], [600, 60], [780, 60], [900, 60]],
  [[540, 30], [630, 60], [840, 90]],
  [[510, 60], [660, 60], [810, 30], [930, 60]],
  [[570, 60], [780, 60]],
  [[600, 90], [780, 30], [870, 60]],
]
const blockedDayPlan = [[480, 60], [570, 60], [870, 60]]
const sampleBookers = ['Jordan Lee', 'Charlie Kim', 'Robin Wells', 'Tessa Chen', 'Omar King', 'Hana Cole', 'Luca Gray', 'Rina Moore']
const sampleRooms = ['ROOM101', 'ROOM204', 'ROOM301', 'Plant A', 'Online']

// === สร้างรายการจองเริ่มต้นทั้งเดือน ===
export function buildInitialEntries(initialToday, specialHolidayKeys) {
  const list = []
  let seq = 842
  const todayStr = dateKey(initialToday)

  for (const [staffId, start, end, name, service, status, department, location, phone, note, isPrivate, isOt] of todaySeedEntries) {
    list.push({
      id: seq,
      code: `#INT-${initialToday.getFullYear()}-${String(seq).padStart(4, '0')}`,
      dateKey: todayStr,
      staffId,
      start,
      end,
      name,
      service,
      status,
      department,
      location,
      phone: phone || '089-000-0000',
      note: note || '',
      isPrivate: Boolean(isPrivate),
      isOt: Boolean(isOt),
    })
    seq += 1
  }

  // วันทำการอื่นในปฏิทินเดือนนี้ (6 สัปดาห์) สำหรับมุมมองสัปดาห์ / เดือน / ภาพรวม
  const year = initialToday.getFullYear()
  const gridStart = startOfWeek(new Date(year, initialToday.getMonth(), 1))

  for (let offset = 0; offset < 42; offset += 1) {
    const date = addDays(gridStart, offset)
    const key = dateKey(date)
    if (key === todayStr || isWeekend(date) || specialHolidayKeys.has(key)) continue
    const day = date.getDate()

    const add = (staffId, start, end, details) => {
      list.push({
        id: seq,
        code: `#INT-${date.getFullYear()}-${String(seq).padStart(4, '0')}`,
        dateKey: key,
        staffId,
        start,
        end,
        department: '',
        location: '',
        phone: '',
        note: '',
        isPrivate: false,
        isOt: false,
        ...details,
      })
      seq += 1
    }

    staff.forEach((person, staffIndex) => {
      const seed = (day * 13 + staffIndex * 7) % 10
      const hasBlock = seed === 2 || seed === 7
      if (hasBlock) {
        const start = seed === 2 ? 660 : 780
        add(person.id, start, start + 60, {
          name: seed === 2 ? 'เตรียมคำศัพท์เฉพาะ' : 'อบรมคำศัพท์',
          service: '',
          status: 'blocked',
        })
      }

      const plan = hasBlock ? blockedDayPlan : dayPlans[(day + staffIndex * 2) % dayPlans.length]
      plan.forEach(([start, minutes], index) => {
        if (start < person.shiftStart || start + minutes > person.shiftEnd) return
        const pick = day + staffIndex + index
        add(person.id, start, start + minutes, {
          name: sampleBookers[pick % sampleBookers.length],
          service: meetingTopics[pick % meetingTopics.length].service,
          status: key < todayStr ? 'completed' : pick % 5 === 0 ? 'pending' : 'confirmed',
          department: departments[pick % departments.length],
          location: sampleRooms[pick % sampleRooms.length],
          phone: `08${(day % 8) + 1}-${100 + staffIndex * 37}-${4000 + day * 11}`,
        })
      })
    })
  }

  return { list, nextSeq: seq }
}

// === ชุด props สำเร็จรูปสำหรับพรีวิว (คิวอ้างอิงวันนี้ตามเวลาไทย) ===
const today = getThaiNow().date
const holidays = buildDemoHolidays(today)

export const calendarDemoProps = {
  entries: buildInitialEntries(today, new Set(holidays.map(item => item.dateKey))).list,
  staffList: staff,
  holidays,
  lunchBreak: { start: '12:00', end: '13:00' },
  topics: meetingTopics,
  departments,
  currentUser: { name: 'Jordan Lee', phone: '089-412-8831', department: 'Marketing' },
  balancePastEntries: true,
}

// หน้า InterpreterSchedule ใช้ชุดเดียวกัน เพิ่มชั่วโมงเดือนก่อนสำหรับ KPI รายเดือน
export const scheduleDemoProps = { ...calendarDemoProps, previousMonthHours: 560 }
