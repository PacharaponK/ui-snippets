// === Pure helpers สำหรับคำนวณรายงานชั่วโมงปฏิบัติงานล่าม (ไม่มี state, ทดสอบได้ตรงๆ) ===
import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
import {
  allTimeReport,
  getLocalizedAllTimeMeta,
  getLocalizedMonthlyMeta,
  getLocalizedWeeklyMeta,
  monthlyReport,
  reportStaffOrder,
  thresholds,
  weeklyReport,
} from './reportSeedData.js'

// === คำแปล 3 ภาษา (TH / EN / JA) — ค่า TH คงเดิมทุกตัวอักษรเพื่อรักษา test ===
const t = createTranslator({
  // Units & generic
  hoursVal: { th: '{val} ชม.', en: '{val} hrs', ja: '{val}時間' },
  hoursPerDayVal: { th: '{val} ชม./วัน', en: '{val} hrs/day', ja: '{val}時間/日' },
  avgHoursPerPerson: { th: 'เฉลี่ย {avg} ชม./คน', en: 'Avg {avg} hrs/person', ja: '平均 {avg}時間/人' },
  peopleCount: { th: '{count} คน', en: '{count} staff', ja: '{count}名' },
  teamShare: { th: '{pct}% ของทีม', en: '{pct}% of team', ja: 'チームの {pct}%' },
  queuesCount: { th: '{count} คิว', en: '{count} queues', ja: '{count}件' },
  itemsCount: { th: '{count} รายการ', en: '{count} items', ja: '{count}件' },
  workingDaysCount: { th: '{days} วันทำการ', en: '{days} working days', ja: '{days}営業日' },
  filteredStaff: { th: 'กรอง {count} ล่าม', en: 'Filtered: {count} staff', ja: '絞り込み: {count}名' },
  withinNormal: { th: 'อยู่ในเกณฑ์ปกติ', en: 'Within normal range', ja: '適正範囲内' },
  leaveShort: { th: 'ลา', en: 'Leave', ja: '休暇' },
  leaveZero: { th: 'ลา 0.0', en: 'Leave 0.0', ja: '休暇 0.0' },
  statusLeave: { th: 'ต่ำกว่าเกณฑ์ (ลา)', en: 'Below Target (Leave)', ja: '基準未満 (休暇)' },
  regularShift: { th: 'กะปกติ', en: 'Regular Shift', ja: '通常シフト' },
  flexShift: { th: 'Flex Shift', en: 'Flex Shift', ja: 'フレックス' },
  manage: { th: 'จัดการ', en: 'Manage', ja: '管理' },
  avgPrefix: { th: 'เฉลี่ย {val}', en: 'Avg {val}', ja: '平均 {val}' },

  // Legends
  legendDailyLow: { th: '< 5 ชม. · ต่ำกว่าเกณฑ์', en: '< 5 hrs · Below Target', ja: '5時間未満 · 基準未満' },
  legendDailyNormal: { th: '5–<7 ชม. · เกณฑ์ปกติ', en: '5–<7 hrs · Normal', ja: '5〜7時間未満 · 適正' },
  legendDailyHigh: { th: '≥ 7 ชม. · ภาระงานสูง', en: '≥ 7 hrs · High Load', ja: '7時間以上 · 高負荷' },
  legendWeeklyLow: { th: 'WL < 80% · ต่ำกว่าเกณฑ์', en: 'WL < 80% · Below 80%', ja: 'WL 80%未満 · 基準未満' },
  legendWeeklyHigh: { th: 'WL ≥ 80% · ภาระงานสูง', en: 'WL ≥ 80% · High Load', ja: 'WL 80%以上 · 高負荷' },
  legendCombinedLow: { th: '< 5 ชม./วัน', en: '< 5 hrs/day', ja: '5時間未満/日' },
  legendCombinedNormal: { th: '5–<7 ชม./วัน', en: '5–<7 hrs/day', ja: '5〜7時間未満/日' },
  legendCombinedHigh: { th: '≥ 7 ชม. / WL ≥ 80%', en: '≥ 7 hrs / WL ≥ 80%', ja: '7時間以上 / WL 80%以上' },

  // Shared table columns
  colInterpreter: { th: 'ล่าม', en: 'Interpreter', ja: '通訳者' },
  colShift: { th: 'กะปฏิบัติงาน', en: 'Shift', ja: 'シフト' },
  colQueues: { th: 'จำนวนคิว', en: 'Queues', ja: '件数' },
  colHoursToday: { th: 'ชั่วโมงวันนี้ (ชม.)', en: 'Hours Today', ja: '本日の時間' },
  colHoursWork: { th: 'ชั่วโมงทำงาน (ชม.)', en: 'Working Hours', ja: '稼働時間' },
  colRatio8h: { th: 'สัดส่วน / 8 ชม.', en: 'Share / 8 hrs', ja: '8時間比率' },
  colStatus: { th: 'สถานะเกณฑ์', en: 'Status', ja: '負荷状態' },
  colAvgDay: { th: 'เฉลี่ย/วัน', en: 'Avg/Day', ja: '日平均' },
  colAvgWl: { th: 'WL เฉลี่ย', en: 'Avg WL', ja: '平均WL' },
  colPartHours: { th: '{label} (ชม.)', en: '{label} (h)', ja: '{label} (時間)' },
  colMonthlyTotal: { th: 'รวมเดือน', en: 'Monthly Total', ja: '月間合計' },
  colAllTimeTotal: { th: 'ชั่วโมงสะสม', en: 'Total Hours', ja: '累計時間' },

  // Daily
  dailySuffix: { th: 'รายวัน', en: 'Daily', ja: '日次' },
  dailyKpiTotalToday: { th: 'ชั่วโมงปฏิบัติงานรวมวันนี้', en: 'Total Hours Today', ja: '本日の合計稼働時間' },
  dailyKpiTotalDay: { th: 'ชั่วโมงปฏิบัติงานรวมประจำวัน', en: 'Total Daily Hours', ja: '日次合計稼働時間' },
  dailyKpiTotalSub: {
    th: 'ปฏิบัติงาน {working}/{total} คน · ลางาน {leave} คน ({day})',
    en: 'Working {working}/{total} · On Leave {leave} ({day})',
    ja: '稼働 {working}/{total}名 · 休暇 {leave}名 ({day})',
  },
  dailyKpiLow: { th: 'ต่ำกว่าเกณฑ์ (< 5 ชม./วัน)', en: 'Below Target (< 5 hrs/day)', ja: '基準未満 (5時間未満/日)' },
  dailyKpiNormal: { th: 'อยู่ในเกณฑ์ปกติ (5 – <7 ชม./วัน)', en: 'Normal Range (5 – <7 hrs/day)', ja: '適正範囲 (5〜7時間未満/日)' },
  dailyKpiHigh: { th: 'ภาระงานสูง (≥ 7 ชม./วัน)', en: 'High Workload (≥ 7 hrs/day)', ja: '高負荷 (7時間以上/日)' },
  dailyTableTitle: { th: 'ตารางชั่วโมงปฏิบัติงานรายบุคคล (รายวัน)', en: 'Individual Working Hours (Daily)', ja: '通訳者別 稼働時間一覧 (日次)' },
  dailyTableSubtitle: {
    th: 'สรุปชั่วโมงและสถานะภาระงานของล่ามแต่ละคน ประจำวัน {day}',
    en: 'Daily hours and workload status per interpreter for {day}',
    ja: '{day} の通訳者別稼働時間と負荷ステータス',
  },
  dailyFooterLabel: {
    th: 'รวมทั้งหมด ({count} ล่าม) · เฉลี่ยผู้ปฏิบัติงาน {avg} ชม./คน',
    en: 'Total ({count} interpreters) · Active avg {avg} hrs/person',
    ja: '合計 ({count}名) · 稼働者平均 {avg}時間/人',
  },
  dailyBarTitle: { th: 'ชั่วโมงปฏิบัติงานรายบุคคล', en: 'Working Hours by Interpreter', ja: '通訳者別 稼働時間' },
  dailyBarSubtitle: {
    th: 'เปรียบเทียบชั่วโมงทำงานรายบุคคลเทียบกับเกณฑ์มาตรฐาน 5 ชม. และ 7 ชม.',
    en: 'Compare individual daily hours against 5 hr and 7 hr thresholds',
    ja: '5時間・7時間基準に対する個人の稼働時間比較',
  },
  dailyBarAria: {
    th: 'กราฟแท่งชั่วโมงปฏิบัติงานรายบุคคล {day}',
    en: 'Individual working hours bar chart for {day}',
    ja: '{day} の通訳者別稼働時間グラフ',
  },
  axisHoursSuffix: { th: ' ชม.', en: 'h', ja: '時間' },
  mark5h: { th: 'เกณฑ์ 5 ชม.', en: '5h target', ja: '基準 5時間' },
  mark7h: { th: 'เกณฑ์ 7 ชม.', en: '7h high', ja: '高負荷 7時間' },
  dailyInsightTitle: { th: 'สรุปสัดส่วนภาระงานตามเกณฑ์รายวัน', en: 'Daily Workload Distribution', ja: '日次負荷区分の内訳' },
  dailyInsightSubtitle: {
    th: 'จำนวนและสัดส่วนล่ามทั้ง {count} คน แยกตามระดับชั่วโมงปฏิบัติงาน',
    en: 'Count and share of all {count} interpreters by daily hours tier',
    ja: '全{count}名の稼働時間レベル別人数と割合',
  },
  tierLowTitle: { th: '< 5 ชม./วัน', en: '< 5 hrs/day', ja: '5時間未満/日' },
  tierLowCaption: { th: 'ต่ำกว่าเกณฑ์มาตรฐาน', en: 'Below standard threshold', ja: '標準基準未満' },
  tierNormalTitle: { th: '5 – <7 ชม./วัน', en: '5 – <7 hrs/day', ja: '5〜7時間未満/日' },
  tierNormalCaption: { th: 'อยู่ในเกณฑ์ปกติ', en: 'Within normal range', ja: '適正範囲内' },
  tierHighTitle: { th: '≥ 7 ชม./วัน', en: '≥ 7 hrs/day', ja: '7時間以上/日' },
  tierHighCaption: { th: 'ภาระงานสูงกว่าเกณฑ์', en: 'Above workload threshold', ja: '基準超過の高負荷' },

  // Weekly
  weeklySuffix: { th: 'รายสัปดาห์', en: 'Weekly', ja: '週次' },
  weeklyRangeLabel: { th: 'สัปดาห์ {week} · {range}', en: 'Week {week} · {range}', ja: '第{week}週 · {range}' },
  weeklyKpiTotal: { th: 'ชั่วโมงรวมสัปดาห์นี้ (Hr/Week)', en: 'Weekly Total Hours (Hr/Week)', ja: '今週の合計時間 (Hr/Week)' },
  weeklyKpiTotalSub: {
    th: 'สัปดาห์ที่ {week} ({range}) · ฐาน {base} ชม./สัปดาห์',
    en: 'Week {week} ({range}) · {base} hrs/week base',
    ja: '第{week}週 ({range}) · 基準 {base}時間/週',
  },
  weeklyKpiWl: { th: 'ภาระงานเฉลี่ยทั้งทีม (WL/Week)', en: 'Team Average Workload (WL/Week)', ja: 'チーム平均負荷率 (WL/Week)' },
  weeklyKpiHigh: { th: 'ภาระงานสูง (WL/Week ≥ 80%)', en: 'High Load (WL/Week ≥ 80%)', ja: '高負荷 (WL/Week 80%以上)' },
  weeklyKpiLow: { th: 'ต่ำกว่า 80% (WL/Week < 80%)', en: 'Below 80% (WL/Week < 80%)', ja: '80%未満 (WL/Week 80%未満)' },
  weeklyTableTitle: {
    th: 'ตารางชั่วโมงและภาระงานรายสัปดาห์ (Hr/Week & WL/Week)',
    en: 'Weekly Hours & Workload (Hr/Week & WL/Week)',
    ja: '週次稼働時間・負荷率一覧 (Hr/Week & WL/Week)',
  },
  weeklyTableSubtitle: {
    th: 'สรุปชั่วโมงปฏิบัติงานรายวัน (จ.–ศ.) พร้อมชั่วโมงรวม Hr/Week และอัตราภาระงาน WL/Week',
    en: 'Daily breakdown (Mon–Fri) with weekly total Hr/Week and workload ratio WL/Week',
    ja: '曜日別稼働時間 (月〜金)、週間合計 Hr/Week および負荷率 WL/Week',
  },
  weeklyTableTag: { th: 'ฐาน {base} ชม./สัปดาห์', en: 'Base {base} hrs/week', ja: '基準 {base}時間/週' },
  weeklyFooterLabel: {
    th: 'รวม / เฉลี่ยทั้งทีม ({count} ล่าม)',
    en: 'Team Total / Avg ({count} interpreters)',
    ja: 'チーム合計 / 平均 ({count}名)',
  },
  weeklyBarTitle: { th: 'Hr/Week และ WL/Week รายบุคคล', en: 'Individual Hr/Week & WL/Week', ja: '個人別 Hr/Week・WL/Week' },
  weeklyBarSubtitle: {
    th: 'เทียบชั่วโมงปฏิบัติงานรายบุคคลกับเกณฑ์ภาระงาน 80% ({target} ชม./สัปดาห์)',
    en: 'Compare individual workload against the 80% threshold ({target} hrs/week)',
    ja: '負荷基準 80% ({target}時間/週) に対する個人比較',
  },
  weeklyBarAria: { th: 'กราฟแท่ง WL/Week รายบุคคล', en: 'Individual WL/Week bar chart', ja: '個人別 WL/Week 棒グラフ' },
  barHoursWithWl: { th: '{hours} ชม. ({wl}%)', en: '{hours}h ({wl}%)', ja: '{hours}時間 ({wl}%)' },
  markWl80Hours: { th: 'เกณฑ์ 80% ({target} ชม.)', en: '80% limit ({target}h)', ja: '基準 80% ({target}時間)' },
  weeklyInsightTitle: {
    th: 'ชั่วโมงรวมรายวัน (จ.–ศ.) และสรุปเกณฑ์ WL/Week',
    en: 'Daily Team Hours (Mon–Fri) & WL/Week Summary',
    ja: '曜日別チーム合計時間 (月〜金) と WL/Week 要約',
  },
  weeklyInsightSubtitle: {
    th: 'ภาพรวมชั่วโมงปฏิบัติงานทั้งทีมในแต่ละวัน และสัดส่วนล่ามตามเกณฑ์ WL/Week',
    en: 'Team daily total hours and interpreter share by WL/Week threshold',
    ja: '各曜日のチーム稼働合計と WL/Week 基準別の人数割合',
  },
  weeklyInsightAria: { th: 'กราฟชั่วโมงรวมทั้งทีมรายวัน', en: 'Daily team total hours chart', ja: '曜日別チーム合計時間グラフ' },
  weeklyInsightRef: {
    th: 'เกณฑ์ทีม 5 ชม./คน ({target} ชม.)',
    en: 'Team target 5h/staff ({target}h)',
    ja: 'チーム基準 5時間/人 ({target}時間)',
  },
  weeklyGroupHigh: { th: 'WL/Week ≥ 80% · ภาระงานสูง', en: 'WL/Week ≥ 80% · High Load', ja: 'WL/Week 80%以上 · 高負荷' },
  weeklyGroupLow: { th: 'WL/Week < 80% · ต่ำกว่าเกณฑ์', en: 'WL/Week < 80% · Below 80%', ja: 'WL/Week 80%未満 · 基準未満' },

  // Monthly
  monthlySuffix: { th: 'รายเดือน', en: 'Monthly', ja: '月次' },
  monthlyRangeLabel: { th: '{month} ({weeks} สัปดาห์)', en: '{month} ({weeks} weeks)', ja: '{month} ({weeks}週間)' },
  monthlyFooterLabel: { th: 'รวม / เฉลี่ยทั้งทีม ({short})', en: 'Team Total / Avg ({short})', ja: 'チーム合計 / 平均 ({short})' },
  monthlyKpiTotal: { th: 'ชั่วโมงปฏิบัติงานรวมเดือนนี้', en: 'Monthly Total Hours', ja: '当月の合計稼働時間' },
  monthlyKpiChange: { th: '{sign}{pct}% เทียบ {prev}', en: '{sign}{pct}% vs {prev}', ja: '{prev}比 {sign}{pct}%' },
  monthlyKpiTotalSub: {
    th: '{month} ({days} วันทำการ) · เฉลี่ย {avg} ชม./คน',
    en: '{month} ({days} working days) · Avg {avg} hrs/person',
    ja: '{month} ({days}営業日) · 平均 {avg}時間/人',
  },
  monthlyKpiAvg: { th: 'เฉลี่ยชั่วโมง/วัน ทั้งทีม', en: 'Team Daily Average', ja: 'チーム日次平均時間' },
  monthlyKpiAvgSub: {
    th: '{status} · อัตราภาระงานเฉลี่ย {wl}',
    en: '{status} · Avg workload {wl}',
    ja: '{status} · 平均負荷率 {wl}',
  },
  monthlyKpiHigh: { th: 'ล่ามที่ WL เฉลี่ย ≥ 80%', en: 'Interpreters with Avg WL ≥ 80%', ja: '平均WL 80%以上の通訳者' },
  monthlyKpiTop: { th: 'ชั่วโมงสูงสุดประจำเดือน', en: 'Highest Monthly Hours', ja: '月間最多稼働時間' },
  monthlyKpiTopSub: {
    th: 'เฉลี่ย {avgDay} ชม./วัน · {avgWeek} ชม./สัปดาห์ (WL {wl})',
    en: 'Avg {avgDay} hrs/day · {avgWeek} hrs/week (WL {wl})',
    ja: '平均 {avgDay}時間/日 · {avgWeek}時間/週 (WL {wl})',
  },
  monthlyTableTitle: {
    th: 'ตารางสรุปชั่วโมงปฏิบัติงานรายเดือน ({month})',
    en: 'Monthly Working Hours Summary ({month})',
    ja: '月次稼働時間サマリー ({month})',
  },
  monthlyTableSubtitle: {
    th: 'สรุปชั่วโมงรายสัปดาห์ (ส.1–ส.4), ชั่วโมงรวมทั้งเดือน, เฉลี่ยต่อวัน และ WL เฉลี่ย',
    en: 'Weekly breakdown (W1–W4), monthly total, daily average, and average WL',
    ja: '週別内訳 (W1〜W4)、月間合計、日平均、平均負荷率',
  },
  monthlyBarTitle: { th: 'ชั่วโมงปฏิบัติงานรวมรายเดือน', en: 'Total Monthly Hours by Interpreter', ja: '通訳者別 月間合計稼働時間' },
  monthlyBarSubtitle: {
    th: 'เปรียบเทียบชั่วโมงรวมรายบุคคลเทียบกับเกณฑ์ 5 ชม./วัน ({daily} ชม.) และ WL 80% ({wl} ชม.)',
    en: 'Compare monthly hours against 5 hrs/day ({daily}h) and 80% WL ({wl}h) targets',
    ja: '5時間/日基準 ({daily}時間) と WL 80% ({wl}時間) に対する月間合計比較',
  },
  monthlyBarAria: {
    th: 'กราฟแท่งชั่วโมงรวมรายบุคคล {month}',
    en: 'Individual monthly hours bar chart for {month}',
    ja: '{month} の通訳者別月間稼働時間グラフ',
  },
  mark5hDay: { th: '5 ชม./วัน ({val})', en: '5h/day ({val})', ja: '5時間/日 ({val})' },
  markWl80Val: { th: 'WL 80% ({val})', en: 'WL 80% ({val})', ja: 'WL 80% ({val})' },
  monthlyInsightTitle: {
    th: 'แนวโน้มชั่วโมงรวมรายสัปดาห์ ({short})',
    en: 'Weekly Hours Trend ({short})',
    ja: '週別稼働時間の推移 ({short})',
  },
  monthlyInsightSubtitle: {
    th: 'เปรียบเทียบ Hr/Week และ WL/Week เฉลี่ยทั้งทีม สัปดาห์ที่ 1 – {weeks}',
    en: 'Compare team Hr/Week and average WL/Week across Weeks 1 – {weeks}',
    ja: '第1週〜第{weeks}週のチーム Hr/Week と平均 WL/Week の比較',
  },
  monthlyInsightAria: {
    th: 'กราฟแนวโน้มชั่วโมงรวมรายสัปดาห์',
    en: 'Weekly total hours trend chart',
    ja: '週別合計稼働時間推移グラフ',
  },
  monthlyInsightRef: {
    th: 'เกณฑ์ทีม 80% ({val} ชม.)',
    en: 'Team 80% target ({val}h)',
    ja: 'チーム基準 80% ({val}時間)',
  },

  // All-time
  allSuffix: { th: 'ทั้งหมด', en: 'All Time', ja: '全期間' },
  allRangeLabel: { th: 'ทั้งหมด · {range}', en: 'All Time · {range}', ja: '全期間 · {range}' },
  allFooterLabel: { th: 'รวมสะสมทั้งหมด ({range})', en: 'Cumulative Total ({range})', ja: '累計合計 ({range})' },
  allKpiTotal: { th: 'ชั่วโมงปฏิบัติงานสะสมทั้งหมด', en: 'Cumulative Total Hours', ja: '累計稼働時間合計' },
  allKpiMonthsPill: { th: '{months} เดือน · {year}', en: '{months} months · {year}', ja: '{months}ヶ月 · {year}年' },
  allKpiTotalSub: {
    th: '{range} ({days} วันทำการ) · เฉลี่ย {avg} ชม./คน',
    en: '{range} ({days} working days) · Avg {avg} hrs/person',
    ja: '{range} ({days}営業日) · 平均 {avg}時間/人',
  },
  allKpiAvg: { th: 'เฉลี่ยชั่วโมง/วัน สะสม', en: 'Cumulative Daily Average', ja: '累計日次平均時間' },
  allKpiAvgSub: {
    th: '{status} · {avgWeek} ชม./สัปดาห์ต่อคน',
    en: '{status} · {avgWeek} hrs/week per person',
    ja: '{status} · {avgWeek}時間/週・人',
  },
  allKpiWl: { th: 'อัตราภาระงานเฉลี่ยสะสม (WL)', en: 'Cumulative Avg Workload (WL)', ja: '累計平均負荷率 (WL)' },
  allKpiTop: { th: 'ชั่วโมงสะสมสูงสุดตลอดปี', en: 'Highest Annual Hours', ja: '年間最多累計時間' },
  allKpiTopSub: {
    th: 'เฉลี่ย {avgDay} ชม./วัน · WL/Week เฉลี่ย {wl} ({cmp} 80%)',
    en: 'Avg {avgDay} hrs/day · Avg WL/Week {wl} ({cmp} 80%)',
    ja: '平均 {avgDay}時間/日 · 平均 WL/Week {wl} ({cmp} 80%)',
  },
  allTableTitle: {
    th: 'ตารางชั่วโมงปฏิบัติงานสะสมทั้งหมด ({range})',
    en: 'Cumulative Working Hours Table ({range})',
    ja: '累計稼働時間一覧 ({range})',
  },
  allTableSubtitle: {
    th: 'สรุปชั่วโมงปฏิบัติงานรายไตรมาส (Q1–Q4), ชั่วโมงสะสม, เฉลี่ยต่อวัน และ WL/Week เฉลี่ย',
    en: 'Quarterly hours (Q1–Q4), cumulative total, daily average, and average WL/Week',
    ja: '四半期別 (Q1〜Q4)、累計時間、日平均、平均 WL/Week の集計',
  },
  allBarTitle: { th: 'ชั่วโมงปฏิบัติงานสะสมรายบุคคล', en: 'Cumulative Hours by Interpreter', ja: '通訳者別 累計稼働時間' },
  allBarSubtitle: {
    th: 'เทียบชั่วโมงสะสม {range} กับเกณฑ์ 5 ชม./วัน ({daily} ชม.) และ WL 80% ({wl} ชม.)',
    en: 'Compare cumulative hours ({range}) against 5 hrs/day ({daily}h) and 80% WL ({wl}h)',
    ja: '{range} の累計時間を 5時間/日 ({daily}時間)・WL 80% ({wl}時間) と比較',
  },
  allBarAria: { th: 'กราฟแท่งชั่วโมงสะสมรายบุคคล', en: 'Individual cumulative hours bar chart', ja: '通訳者別累計稼働時間グラフ' },
  allInsightTitle: {
    th: 'ชั่วโมงปฏิบัติงานรวมรายเดือนตลอดปี {year}',
    en: 'Monthly Team Hours Across {year}',
    ja: '{year}年 月別チーム合計稼働時間',
  },
  allInsightSubtitle: {
    th: 'เปรียบเทียบชั่วโมงรวมทั้งทีม {count} ล่าม ตั้งแต่ {range} (รวม {total} ชม.)',
    en: 'Monthly total across all {count} interpreters from {range} (Total {total} hrs)',
    ja: '{range} の全{count}名月別合計比較 (合計 {total}時間)',
  },
  allInsightAria: { th: 'กราฟชั่วโมงรวมทั้งทีมรายเดือน', en: 'Monthly team total hours chart', ja: '月別チーム合計時間グラフ' },
  allInsightRef: {
    th: 'เกณฑ์ทีม 5 ชม./วัน ({val})',
    en: 'Team 5h/day target ({val})',
    ja: 'チーム基準 5時間/日 ({val})',
  },
})

const TONE_LABELS_I18N = {
  high: {
    label: { th: 'ภาระงานสูง', en: 'High Load', ja: '高負荷' },
    range: { th: '≥ 7 ชม.', en: '≥ 7 hrs', ja: '7時間以上' },
  },
  normal: {
    label: { th: 'เกณฑ์ปกติ', en: 'Normal', ja: '適正範囲' },
    range: { th: 'เกณฑ์ 5–<7 ชม.', en: 'Target 5–<7 hrs', ja: '基準 5〜7時間未満' },
  },
  low: {
    label: { th: 'ต่ำกว่าเกณฑ์', en: 'Below Target', ja: '基準未満' },
    range: { th: '< 5 ชม.', en: '< 5 hrs', ja: '5時間未満' },
  },
}

// === เกณฑ์สี: high = แดงอ่อน · normal = เขียวอ่อน · low = เหลืองอ่อน ===
export function dailyTone(hours) {
  if (hours >= thresholds.dailyHigh) return 'high'
  if (hours >= thresholds.dailyLow) return 'normal'
  return 'low'
}

export function wlTone(percent) {
  return percent >= thresholds.wlHigh ? 'high' : 'low'
}

// รายเดือน/ทั้งหมด: WL ≥ 80% มาก่อน ถ้าไม่ถึงจึงดูค่าเฉลี่ยชั่วโมงต่อวัน
export function loadTone({ wl, avgPerDay }) {
  return wl >= thresholds.wlHigh ? 'high' : dailyTone(avgPerDay)
}

export function workloadPercent(hours, baseHours) {
  return baseHours > 0 ? (hours / baseHours) * 100 : 0
}

export const toneMeta = {
  high: { label: 'ภาระงานสูง', className: 'tone-load-high', range: '≥ 7 ชม.' },
  normal: { label: 'เกณฑ์ปกติ', className: 'tone-load-normal', range: 'เกณฑ์ 5–<7 ชม.' },
  low: { label: 'ต่ำกว่าเกณฑ์', className: 'tone-load-low', range: '< 5 ชม.' },
  primary: { label: '', className: 'tone-primary' },
  info: { label: '', className: 'tone-info' },
}

export function getToneMeta(locale = customizeLocale.value) {
  return {
    high: {
      label: pickLocale(TONE_LABELS_I18N.high.label, locale),
      className: 'tone-load-high',
      range: pickLocale(TONE_LABELS_I18N.high.range, locale),
    },
    normal: {
      label: pickLocale(TONE_LABELS_I18N.normal.label, locale),
      className: 'tone-load-normal',
      range: pickLocale(TONE_LABELS_I18N.normal.range, locale),
    },
    low: {
      label: pickLocale(TONE_LABELS_I18N.low.label, locale),
      className: 'tone-load-low',
      range: pickLocale(TONE_LABELS_I18N.low.range, locale),
    },
    primary: { label: '', className: 'tone-primary' },
    info: { label: '', className: 'tone-info' },
  }
}

// === Formatters ===
const numberFormat = (digits) => new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export function formatNumber(value, digits = 1) {
  return numberFormat(digits).format(value)
}

export function formatHours(value, digits = 1, locale = customizeLocale.value) {
  return t('hoursVal', { val: formatNumber(value, digits) }, locale)
}

export function formatPercent(value, digits = 1) {
  return `${formatNumber(value, digits)}%`
}

// 90 → "90%", 82.5 → "82.5%" สำหรับรายชื่อสั้นใน KPI
export function formatPercentShort(value) {
  const rounded = Math.round(value * 10) / 10
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}%`
}

export function firstName(name) {
  return name.split(/\s+/)[0]
}

const sum = (values) => values.reduce((total, value) => total + (value ?? 0), 0)
const share = (count, total) => (total ? Math.round((count / total) * 100) : 0)

// รายชื่อแบบย่อ: แสดงค่าของ 4 คนแรก ที่เหลือแสดงเฉพาะชื่อ
function nameList(rows, valueText, detailed = 4) {
  if (!rows.length) return '—'
  return rows
    .map((row, index) => (index < detailed ? `${firstName(row.person.name)} (${valueText(row)})` : firstName(row.person.name)))
    .join(', ')
}

function personCell(person) {
  return { kind: 'person', text: person.name, person }
}

// === โครง Legend ด้านขวาของ Toolbar (เรียงจากต่ำ → ปกติ → สูง ตาม Penpot) ===
function getDailyLegend(locale) {
  return [
    { tone: 'low', text: t('legendDailyLow', null, locale) },
    { tone: 'normal', text: t('legendDailyNormal', null, locale) },
    { tone: 'high', text: t('legendDailyHigh', null, locale) },
  ]
}

function getWeeklyLegend(locale) {
  return [
    { tone: 'low', text: t('legendWeeklyLow', null, locale) },
    { tone: 'high', text: t('legendWeeklyHigh', null, locale) },
  ]
}

function getCombinedLegend(locale) {
  return [
    { tone: 'low', text: t('legendCombinedLow', null, locale) },
    { tone: 'normal', text: t('legendCombinedNormal', null, locale) },
    { tone: 'high', text: t('legendCombinedHigh', null, locale) },
  ]
}

// ===================================================================
// รายวัน
// ===================================================================
function buildDailyReport(people, { dayIndex, adjustments = {}, locale }) {
  const weeklyMeta = getLocalizedWeeklyMeta(locale)
  const day = weeklyMeta.days[dayIndex]
  const isDefaultDay = dayIndex === weeklyReport.defaultDayIndex
  const tones = getToneMeta(locale)

  const rows = people
    .map((person) => {
      const raw = weeklyReport.hours[person.id]?.[dayIndex]
      const onLeave = raw == null
      const delta = adjustments[person.id] ?? {}
      const hours = onLeave ? 0 : Math.max(0, raw + (delta.hoursDelta ?? 0))
      const tone = dailyTone(hours)
      const note = weeklyReport.shiftNotes[person.id]?.[dayIndex]
      let shift = { text: t('regularShift', null, locale), className: 'bg-body-secondary text-body-secondary' }
      if (onLeave) shift = { text: weeklyMeta.leaveLabel, className: 'tone-load-high' }
      else if (note?.kind === 'ot') shift = { text: note.label, className: 'tone-ot' }
      else if (person.shiftType === 'flex') shift = { text: t('flexShift', null, locale), className: 'tone-info' }
      const baseQueues = weeklyReport.queues[person.id]?.[dayIndex] ?? 0
      const queues = onLeave ? 0 : Math.max(0, baseQueues + (delta.queuesDelta ?? 0))
      return { id: person.id, person, hours, onLeave, tone, queues, shift, hasOt: note?.kind === 'ot' }
    })
    .sort((a, b) => b.hours - a.hours)

  const working = rows.filter((row) => !row.onLeave)
  const total = sum(rows.map((row) => row.hours))
  const avg = working.length ? total / working.length : 0
  const groups = {
    low: rows.filter((row) => row.tone === 'low'),
    normal: rows.filter((row) => row.tone === 'normal'),
    high: rows.filter((row) => row.tone === 'high'),
  }
  const hoursText = (row) => (row.onLeave ? t('leaveZero', null, locale) : formatNumber(row.hours))

  const kpis = [
    {
      id: 'total',
      title: isDefaultDay ? t('dailyKpiTotalToday', null, locale) : t('dailyKpiTotalDay', null, locale),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(total, 1, locale),
      pill: { text: t('avgHoursPerPerson', { avg: formatNumber(avg) }, locale), tone: 'info' },
      sub: t('dailyKpiTotalSub', { working: working.length, total: rows.length, leave: rows.length - working.length, day: day.longLabel }, locale),
    },
    {
      id: 'low',
      title: t('dailyKpiLow', null, locale),
      icon: 'bi-exclamation-lg',
      tone: 'low',
      value: t('peopleCount', { count: groups.low.length }, locale),
      pill: { text: t('teamShare', { pct: share(groups.low.length, rows.length) }, locale), tone: 'low' },
      sub: nameList(groups.low, hoursText),
    },
    {
      id: 'normal',
      title: t('dailyKpiNormal', null, locale),
      icon: 'bi-check-lg',
      tone: 'normal',
      value: t('peopleCount', { count: groups.normal.length }, locale),
      pill: { text: t('teamShare', { pct: share(groups.normal.length, rows.length) }, locale), tone: 'normal' },
      sub: nameList(groups.normal, hoursText),
    },
    {
      id: 'high',
      title: t('dailyKpiHigh', null, locale),
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: t('peopleCount', { count: groups.high.length }, locale),
      pill: { text: t('teamShare', { pct: share(groups.high.length, rows.length) }, locale), tone: 'high' },
      sub: groups.high.length ? groups.high.map((row) => `${row.person.name} (${formatHours(row.hours, 1, locale)})`).join(', ') : '—',
    },
  ]

  const columns = [
    { field: 'person', header: t('colInterpreter', null, locale) },
    { field: 'shift', header: t('colShift', null, locale) },
    { field: 'queues', header: t('colQueues', null, locale), align: 'end' },
    { field: 'hours', header: isDefaultDay ? t('colHoursToday', null, locale) : t('colHoursWork', null, locale), align: 'center' },
    { field: 'ratio', header: t('colRatio8h', null, locale) },
    { field: 'status', header: t('colStatus', null, locale) },
    { field: 'action', header: t('manage', null, locale), align: 'center', exportable: false },
  ]

  const tableRows = rows.map((row) => {
    const ratio = Math.round(workloadPercent(row.hours, thresholds.hoursPerDay))
    return {
      id: row.id,
      cells: {
        person: personCell(row.person),
        shift: { kind: 'tag', text: row.shift.text, className: row.shift.className },
        queues: { kind: 'text', text: t('queuesCount', { count: row.queues }, locale) },
        hours: { kind: 'chip', text: formatHours(row.hours, 1, locale), tone: row.tone },
        ratio: { kind: 'ratio', text: `${ratio}%`, value: Math.min(ratio, 100), tone: row.tone },
        status: {
          kind: 'status',
          text: row.onLeave ? t('statusLeave', null, locale) : tones[row.tone].label,
          tone: row.tone,
        },
        action: { kind: 'action', label: t('manage', null, locale), highlight: row.tone === 'high' },
      },
    }
  })

  return {
    titleSuffix: t('dailySuffix', null, locale),
    rangeLabel: day.longLabel,
    legend: getDailyLegend(locale),
    kpis,
    table: {
      title: t('dailyTableTitle', null, locale),
      subtitle: t('dailyTableSubtitle', { day: day.longLabel }, locale),
      tag: t('itemsCount', { count: rows.length }, locale),
      columns,
      rows: tableRows,
      footer: {
        label: t('dailyFooterLabel', { count: rows.length, avg: formatNumber(avg, 2) }, locale),
        span: 2,
        cells: {
          queues: { kind: 'strong', text: t('queuesCount', { count: sum(rows.map((row) => row.queues)) }, locale) },
          hours: { kind: 'chip', text: formatHours(total, 1, locale), tone: 'primary' },
        },
      },
    },
    barChart: {
      title: t('dailyBarTitle', null, locale),
      subtitle: t('dailyBarSubtitle', null, locale),
      ariaLabel: t('dailyBarAria', { day: day.longLabel }, locale),
      items: rows.map((row) => ({ name: firstName(row.person.name), value: row.hours, tone: row.tone, label: formatNumber(row.hours) })),
      axis: { max: 8, interval: 2, suffix: t('axisHoursSuffix', null, locale) },
      marks: [
        { value: thresholds.dailyLow, tone: 'normal', label: t('mark5h', null, locale) },
        { value: thresholds.dailyHigh, tone: 'high', label: t('mark7h', null, locale) },
      ],
    },
    insight: {
      kind: 'distribution',
      title: t('dailyInsightTitle', null, locale),
      subtitle: t('dailyInsightSubtitle', { count: rows.length }, locale),
      groups: [
        {
          tone: 'low',
          title: t('tierLowTitle', null, locale),
          caption: t('tierLowCaption', null, locale),
          rows: groups.low,
          names: groups.low.map((r) => firstName(r.person.name)).join(', ') || '—',
        },
        {
          tone: 'normal',
          title: t('tierNormalTitle', null, locale),
          caption: t('tierNormalCaption', null, locale),
          rows: groups.normal,
          names: groups.normal.map((r) => firstName(r.person.name)).join(', ') || '—',
        },
        {
          tone: 'high',
          title: t('tierHighTitle', null, locale),
          caption: t('tierHighCaption', null, locale),
          rows: groups.high,
          names: nameList(groups.high, hoursText),
        },
      ].map((group) => ({
        ...group,
        count: group.rows.length,
        percent: share(group.rows.length, rows.length),
      })),
    },
  }
}

// ===================================================================
// รายสัปดาห์ (Hr/Week & WL/Week)
// ===================================================================
function buildWeeklyReport(people, { locale }) {
  const base = thresholds.hoursPerWeek
  const weeklyMeta = getLocalizedWeeklyMeta(locale)
  const rows = people
    .map((person) => {
      const days = weeklyReport.hours[person.id] ?? []
      const total = sum(days)
      const wl = workloadPercent(total, base)
      return { id: person.id, person, days, total, wl, tone: wlTone(wl) }
    })
    .sort((a, b) => b.total - a.total)

  const total = sum(rows.map((row) => row.total))
  const avgHours = rows.length ? total / rows.length : 0
  const avgWl = workloadPercent(avgHours, base)
  const high = rows.filter((row) => row.tone === 'high')
  const low = rows.filter((row) => row.tone === 'low')
  const wlText = (row) => formatPercentShort(row.wl)
  const dayTotals = weeklyMeta.days.map((_, index) => sum(rows.map((row) => row.days[index])))
  const wlTargetHours = (base * thresholds.wlHigh) / 100

  const kpis = [
    {
      id: 'total',
      title: t('weeklyKpiTotal', null, locale),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(total, 1, locale),
      pill: { text: t('avgHoursPerPerson', { avg: formatNumber(avgHours) }, locale), tone: 'info' },
      sub: t('weeklyKpiTotalSub', { week: weeklyReport.weekNumber, range: weeklyMeta.longRangeLabel, base }, locale),
    },
    {
      id: 'wl',
      title: t('weeklyKpiWl', null, locale),
      icon: 'bi-percent',
      tone: 'primary',
      value: formatPercent(avgWl),
      pill: { text: `Hr/Week ${formatNumber(avgHours)}`, tone: 'primary' },
      progress: Math.min(avgWl, 100),
    },
    {
      id: 'high',
      title: t('weeklyKpiHigh', null, locale),
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: t('peopleCount', { count: high.length }, locale),
      pill: { text: t('teamShare', { pct: share(high.length, rows.length) }, locale), tone: 'high' },
      sub: nameList(high, wlText),
    },
    {
      id: 'low',
      title: t('weeklyKpiLow', null, locale),
      icon: 'bi-exclamation-lg',
      tone: 'low',
      value: t('peopleCount', { count: low.length }, locale),
      pill: { text: t('teamShare', { pct: share(low.length, rows.length) }, locale), tone: 'low' },
      sub: nameList(low, wlText, 3),
    },
  ]

  const columns = [
    { field: 'person', header: t('colInterpreter', null, locale) },
    ...weeklyMeta.days.map((day, index) => ({ field: `d${index}`, header: day.label, align: 'center' })),
    { field: 'total', header: 'Hr/Week', align: 'end' },
    { field: 'wl', header: 'WL/Week (%)', align: 'center' },
  ]

  const tableRows = rows.map((row) => {
    const cells = { person: personCell(row.person) }
    row.days.forEach((hours, index) => {
      cells[`d${index}`] = hours == null
        ? { kind: 'chip', text: t('leaveShort', null, locale), tone: 'low', compact: true }
        : { kind: 'chip', text: formatNumber(hours), tone: dailyTone(hours), compact: true }
    })
    cells.total = { kind: 'strong', text: formatHours(row.total, 1, locale) }
    cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: row.tone, wide: true }
    return { id: row.id, cells }
  })

  const footerCells = {}
  dayTotals.forEach((value, index) => {
    footerCells[`d${index}`] = { kind: 'muted', text: formatNumber(value) }
  })
  footerCells.total = { kind: 'chip', text: formatHours(total, 1, locale), tone: 'primary' }
  footerCells.wl = { kind: 'chip', text: t('avgPrefix', { val: formatPercent(avgWl) }, locale), tone: wlTone(avgWl), wide: true }

  const teamDailyTarget = thresholds.dailyLow * rows.length

  return {
    titleSuffix: t('weeklySuffix', null, locale),
    rangeLabel: t('weeklyRangeLabel', { week: weeklyReport.weekNumber, range: weeklyMeta.rangeLabel }, locale),
    legend: getWeeklyLegend(locale),
    kpis,
    table: {
      title: t('weeklyTableTitle', null, locale),
      subtitle: t('weeklyTableSubtitle', null, locale),
      tag: t('weeklyTableTag', { base }, locale),
      columns,
      rows: tableRows,
      footer: { label: t('weeklyFooterLabel', { count: rows.length }, locale), span: 1, cells: footerCells },
    },
    barChart: {
      title: t('weeklyBarTitle', null, locale),
      subtitle: t('weeklyBarSubtitle', { target: wlTargetHours }, locale),
      ariaLabel: t('weeklyBarAria', null, locale),
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: Math.round(row.wl * 10) / 10,
        tone: row.tone,
        label: t('barHoursWithWl', { hours: formatNumber(row.total, 0), wl: Math.round(row.wl) }, locale),
      })),
      axis: { max: 100, interval: 20, suffix: '%' },
      marks: [{ value: thresholds.wlHigh, tone: 'high', label: t('markWl80Hours', { target: wlTargetHours }, locale) }],
    },
    insight: {
      kind: 'weekdays',
      title: t('weeklyInsightTitle', null, locale),
      subtitle: t('weeklyInsightSubtitle', null, locale),
      chart: {
        ariaLabel: t('weeklyInsightAria', null, locale),
        items: weeklyMeta.days.map((day, index) => ({
          name: day.label,
          value: dayTotals[index],
          tone: dayTotals[index] < teamDailyTarget ? 'low' : 'primary',
          label: formatNumber(dayTotals[index]),
        })),
        ref: { value: teamDailyTarget, tone: 'neutral', label: t('weeklyInsightRef', { target: teamDailyTarget }, locale) },
      },
      groups: [
        { tone: 'high', title: t('weeklyGroupHigh', null, locale), rows: high, names: nameList(high, wlText) },
        { tone: 'low', title: t('weeklyGroupLow', null, locale), rows: low, names: nameList(low, wlText, 3) },
      ].map((group) => ({ ...group, count: group.rows.length, percent: share(group.rows.length, rows.length) })),
    },
  }
}

// ===================================================================
// รายเดือน / ทั้งหมด (โครงเดียวกัน: ช่วงย่อย + รวม + เฉลี่ย/วัน + WL)
// ===================================================================
function buildPeriodRows(people, { hoursMap, workingDays, baseHours }) {
  return people
    .map((person) => {
      const parts = hoursMap[person.id] ?? []
      const total = sum(parts)
      const avgPerDay = total / workingDays
      const wl = workloadPercent(total, baseHours)
      return { id: person.id, person, parts, total, avgPerDay, wl, tone: loadTone({ wl, avgPerDay }) }
    })
    .sort((a, b) => b.total - a.total)
}

function periodTable(rows, { partHeaders, totalHeader, digits, footerLabel, workingDays, baseHours, locale }) {
  const total = sum(rows.map((row) => row.total))
  const teamAvgDay = rows.length ? total / (rows.length * workingDays) : 0
  const teamWl = rows.length ? workloadPercent(total, rows.length * baseHours) : 0

  const columns = [
    { field: 'person', header: t('colInterpreter', null, locale) },
    ...partHeaders.map((header, index) => ({ field: `p${index}`, header, align: 'end' })),
    { field: 'total', header: totalHeader, align: 'end' },
    { field: 'avg', header: t('colAvgDay', null, locale), align: 'center' },
    { field: 'wl', header: t('colAvgWl', null, locale), align: 'center' },
  ]

  const tableRows = rows.map((row) => {
    const cells = { person: personCell(row.person) }
    row.parts.forEach((hours, index) => {
      cells[`p${index}`] = { kind: 'text', text: formatNumber(hours, digits) }
    })
    cells.total = { kind: 'strong', text: formatHours(row.total, digits, locale) }
    cells.avg = { kind: 'chip', text: formatHours(row.avgPerDay, 2, locale), tone: dailyTone(row.avgPerDay) }
    cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: wlTone(row.wl) }
    return { id: row.id, cells }
  })

  const footerCells = {}
  partHeaders.forEach((_, index) => {
    footerCells[`p${index}`] = { kind: 'muted', text: formatNumber(sum(rows.map((row) => row.parts[index])), digits) }
  })
  footerCells.total = { kind: 'chip', text: formatHours(total, digits, locale), tone: 'primary' }
  footerCells.avg = { kind: 'chip', text: formatHours(teamAvgDay, 2, locale), tone: dailyTone(teamAvgDay) }
  footerCells.wl = { kind: 'chip', text: formatPercent(teamWl), tone: wlTone(teamWl) }

  return { columns, rows: tableRows, footer: { label: footerLabel, span: 1, cells: footerCells }, total, teamAvgDay, teamWl }
}

function buildMonthlyReport(people, { isFiltered, locale }) {
  const { workingDays } = monthlyReport
  const monthlyMeta = getLocalizedMonthlyMeta(locale)
  const allTimeMeta = getLocalizedAllTimeMeta(locale)
  const tones = getToneMeta(locale)
  const baseHours = monthlyMeta.weeks.length * thresholds.hoursPerWeek
  const rows = buildPeriodRows(people, { hoursMap: monthlyReport.hours, workingDays, baseHours })
  const table = periodTable(rows, {
    partHeaders: monthlyMeta.weeks.map((week) => t('colPartHours', { label: week.short }, locale)),
    totalHeader: t('colMonthlyTotal', null, locale),
    digits: 1,
    footerLabel: t('monthlyFooterLabel', { short: monthlyMeta.shortLabel }, locale),
    workingDays,
    baseHours,
    locale,
  })
  const high = rows.filter((row) => row.wl >= thresholds.wlHigh)
  const top = rows[0]
  const teamTone = dailyTone(table.teamAvgDay)
  const months = allTimeMeta.monthlyTotals
  const prev = months[months.length - 2]
  const change = ((months[months.length - 1].hours - prev.hours) / prev.hours) * 100
  const weekTotals = monthlyMeta.weeks.map((_, index) => sum(rows.map((row) => row.parts[index])))
  const teamWeekBase = thresholds.hoursPerWeek * rows.length
  const dailyTarget = thresholds.dailyLow * workingDays
  const wlTarget = (baseHours * thresholds.wlHigh) / 100
  const teamWeekTarget = (teamWeekBase * thresholds.wlHigh) / 100

  const kpis = [
    {
      id: 'total',
      title: t('monthlyKpiTotal', null, locale),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(table.total, 1, locale),
      pill: isFiltered
        ? { text: t('filteredStaff', { count: rows.length }, locale), tone: 'info' }
        : {
          text: t('monthlyKpiChange', { sign: change >= 0 ? '+' : '', pct: formatNumber(change), prev: prev.label }, locale),
          tone: change >= 0 ? 'normal' : 'low',
        },
      sub: t('monthlyKpiTotalSub', {
        month: monthlyMeta.monthLabel,
        days: workingDays,
        avg: formatNumber(rows.length ? table.total / rows.length : 0),
      }, locale),
    },
    {
      id: 'avg',
      title: t('monthlyKpiAvg', null, locale),
      icon: 'bi-check-lg',
      tone: teamTone,
      value: t('hoursPerDayVal', { val: formatNumber(table.teamAvgDay, 2) }, locale),
      pill: { text: tones[teamTone].range, tone: teamTone },
      sub: t('monthlyKpiAvgSub', {
        status: teamTone === 'normal' ? t('withinNormal', null, locale) : tones[teamTone].label,
        wl: formatPercent(table.teamWl),
      }, locale),
    },
    {
      id: 'high',
      title: t('monthlyKpiHigh', null, locale),
      icon: 'bi-caret-up-fill',
      tone: 'high',
      value: t('peopleCount', { count: high.length }, locale),
      pill: { text: t('teamShare', { pct: share(high.length, rows.length) }, locale), tone: 'high' },
      sub: high.length ? high.map((row) => `${firstName(row.person.name)} (${formatPercent(row.wl)})`).join(', ') : '—',
    },
    {
      id: 'top',
      title: t('monthlyKpiTop', null, locale),
      icon: 'bi-star-fill',
      tone: 'primary',
      value: top ? formatHours(top.total, 1, locale) : '—',
      pill: top ? { text: top.person.name, tone: 'primary' } : null,
      sub: top
        ? t('monthlyKpiTopSub', {
          avgDay: formatNumber(top.avgPerDay, 2),
          avgWeek: formatNumber(top.total / monthlyMeta.weeks.length),
          wl: formatPercent(top.wl),
        }, locale)
        : '—',
    },
  ]

  return {
    titleSuffix: t('monthlySuffix', null, locale),
    rangeLabel: t('monthlyRangeLabel', { month: monthlyMeta.monthLabel, weeks: monthlyMeta.weeks.length }, locale),
    legend: getCombinedLegend(locale),
    kpis,
    table: {
      title: t('monthlyTableTitle', { month: monthlyMeta.monthLabel }, locale),
      subtitle: t('monthlyTableSubtitle', null, locale),
      tag: t('workingDaysCount', { days: workingDays }, locale),
      columns: table.columns,
      rows: table.rows,
      footer: table.footer,
    },
    barChart: {
      title: t('monthlyBarTitle', null, locale),
      subtitle: t('monthlyBarSubtitle', { daily: dailyTarget, wl: wlTarget }, locale),
      ariaLabel: t('monthlyBarAria', { month: monthlyMeta.monthLabel }, locale),
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: row.total,
        tone: row.tone,
        label: t('barHoursWithWl', { hours: formatNumber(row.total, 0), wl: Math.round(row.wl) }, locale),
      })),
      axis: { max: 160, interval: 40, suffix: t('axisHoursSuffix', null, locale) },
      marks: [
        { value: dailyTarget, tone: 'normal', label: t('mark5hDay', { val: dailyTarget }, locale) },
        { value: wlTarget, tone: 'high', label: t('markWl80Val', { val: wlTarget }, locale) },
      ],
    },
    insight: {
      kind: 'columns',
      title: t('monthlyInsightTitle', { short: monthlyMeta.shortLabel }, locale),
      subtitle: t('monthlyInsightSubtitle', { weeks: monthlyMeta.weeks.length }, locale),
      chart: {
        ariaLabel: t('monthlyInsightAria', null, locale),
        items: monthlyMeta.weeks.map((week, index) => ({
          name: `${week.label}\n${week.rangeLabel} · ${formatPercent(workloadPercent(weekTotals[index], teamWeekBase))}`,
          value: weekTotals[index],
          tone: 'primary',
          label: formatHours(weekTotals[index], 1, locale),
        })),
        ref: { value: teamWeekTarget, tone: 'high', label: t('monthlyInsightRef', { val: teamWeekTarget }, locale) },
      },
    },
  }
}

function buildAllTimeReport(people, { locale }) {
  const { workingDays, weeks } = allTimeReport
  const allTimeMeta = getLocalizedAllTimeMeta(locale)
  const tones = getToneMeta(locale)
  const baseHours = weeks * thresholds.hoursPerWeek
  const rows = buildPeriodRows(people, { hoursMap: allTimeReport.hours, workingDays, baseHours })
  const table = periodTable(rows, {
    partHeaders: allTimeReport.quarters.map((quarter) => t('colPartHours', { label: quarter }, locale)),
    totalHeader: t('colAllTimeTotal', null, locale),
    digits: 0,
    footerLabel: t('allFooterLabel', { range: allTimeMeta.rangeLabel }, locale),
    workingDays,
    baseHours,
    locale,
  })
  const top = rows[0]
  const teamTone = dailyTone(table.teamAvgDay)
  const avgPerPerson = rows.length ? table.total / rows.length : 0
  const dailyTarget = thresholds.dailyLow * workingDays
  const wlTarget = (baseHours * thresholds.wlHigh) / 100
  const months = allTimeMeta.monthlyTotals
  const teamTotal = sum(months.map((month) => month.hours))

  const kpis = [
    {
      id: 'total',
      title: t('allKpiTotal', null, locale),
      icon: 'bi-stopwatch',
      tone: 'primary',
      value: formatHours(table.total, 0, locale),
      pill: { text: t('allKpiMonthsPill', { months: months.length, year: allTimeMeta.yearLabel }, locale), tone: 'info' },
      sub: t('allKpiTotalSub', { range: allTimeMeta.rangeLabel, days: workingDays, avg: formatNumber(avgPerPerson, 0) }, locale),
    },
    {
      id: 'avg',
      title: t('allKpiAvg', null, locale),
      icon: 'bi-check-lg',
      tone: teamTone,
      value: t('hoursPerDayVal', { val: formatNumber(table.teamAvgDay, 2) }, locale),
      pill: { text: tones[teamTone].range, tone: teamTone },
      sub: t('allKpiAvgSub', {
        status: teamTone === 'normal' ? t('withinNormal', null, locale) : tones[teamTone].label,
        avgWeek: formatNumber(avgPerPerson / weeks),
      }, locale),
    },
    {
      id: 'wl',
      title: t('allKpiWl', null, locale),
      icon: 'bi-percent',
      tone: 'primary',
      value: formatPercent(table.teamWl),
      pill: { text: `Hr/Week ${formatNumber(avgPerPerson / weeks)}`, tone: 'primary' },
      progress: Math.min(table.teamWl, 100),
    },
    {
      id: 'top',
      title: t('allKpiTop', null, locale),
      icon: 'bi-star-fill',
      tone: top ? wlTone(top.wl) : 'primary',
      value: top ? formatHours(top.total, 0, locale) : '—',
      pill: top ? { text: top.person.name, tone: wlTone(top.wl) } : null,
      sub: top
        ? t('allKpiTopSub', {
          avgDay: formatNumber(top.avgPerDay, 2),
          wl: formatPercent(top.wl),
          cmp: top.wl >= thresholds.wlHigh ? '≥' : '<',
        }, locale)
        : '—',
    },
  ]

  return {
    titleSuffix: t('allSuffix', null, locale),
    rangeLabel: t('allRangeLabel', { range: allTimeMeta.rangeLabel }, locale),
    legend: getCombinedLegend(locale),
    kpis,
    table: {
      title: t('allTableTitle', { range: allTimeMeta.rangeLabel }, locale),
      subtitle: t('allTableSubtitle', null, locale),
      tag: t('workingDaysCount', { days: workingDays }, locale),
      columns: table.columns,
      rows: table.rows,
      footer: table.footer,
    },
    barChart: {
      title: t('allBarTitle', null, locale),
      subtitle: t('allBarSubtitle', { range: allTimeMeta.rangeLabel, daily: formatNumber(dailyTarget, 0), wl: formatNumber(wlTarget, 0) }, locale),
      ariaLabel: t('allBarAria', null, locale),
      items: rows.map((row) => ({
        name: firstName(row.person.name),
        value: row.total,
        tone: row.tone,
        label: `${row.total} (${Math.round(row.wl)}%)`,
      })),
      axis: { max: 1600, interval: 400, suffix: '' },
      marks: [
        { value: dailyTarget, tone: 'normal', label: t('mark5hDay', { val: formatNumber(dailyTarget, 0) }, locale) },
        { value: wlTarget, tone: 'high', label: t('markWl80Val', { val: formatNumber(wlTarget, 0) }, locale) },
      ],
    },
    insight: {
      kind: 'columns',
      title: t('allInsightTitle', { year: allTimeMeta.yearLabel }, locale),
      subtitle: t('allInsightSubtitle', { count: reportStaffOrder.length, range: allTimeMeta.rangeLabel, total: formatNumber(teamTotal, 0) }, locale),
      chart: {
        ariaLabel: t('allInsightAria', null, locale),
        compact: true,
        items: months.map((month, index) => ({
          name: month.label,
          value: month.hours,
          tone: index === months.length - 1 ? 'primaryStrong' : 'primary',
          label: String(month.hours),
        })),
        ref: {
          value: allTimeReport.teamMonthlyTarget,
          tone: 'normal',
          label: t('allInsightRef', { val: formatNumber(allTimeReport.teamMonthlyTarget, 0) }, locale),
        },
      },
    },
  }
}

// === จุดเข้าใช้งานหลัก ===
const builders = {
  daily: buildDailyReport,
  weekly: buildWeeklyReport,
  monthly: buildMonthlyReport,
  all: buildAllTimeReport,
}

/**
 * สร้าง view model ของรายงานตามช่วงเวลา
 * @param {'daily'|'weekly'|'monthly'|'all'} period
 * @param {{ staffById: Record<string, object>, selectedIds: string[], dayIndex?: number, adjustments?: object, locale?: string }} options
 */
export function buildReport(period, { staffById, selectedIds, dayIndex = weeklyReport.defaultDayIndex, adjustments = {}, locale = customizeLocale.value }) {
  const selected = new Set(selectedIds)
  const people = reportStaffOrder.filter((id) => selected.has(id) && staffById[id]).map((id) => staffById[id])
  const build = builders[period] ?? builders.daily
  return build(people, { dayIndex, isFiltered: people.length !== reportStaffOrder.length, adjustments, locale })
}

// === CSV (UTF-8 BOM เพื่อให้ Excel แสดงภาษาไทย/ญี่ปุ่นได้ถูกต้อง) ===
function csvEscape(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function buildCsv(table) {
  const exportColumns = table.columns.filter((column) => column.exportable !== false)
  const header = exportColumns.map((column) => column.header)
  const body = table.rows.map((row) => exportColumns.map((column) => row.cells[column.field]?.text ?? ''))
  const footerCells = exportColumns.map((column, index) => (index === 0 ? table.footer.label : table.footer.cells[column.field]?.text ?? ''))
  return `\uFEFF${[header, ...body, footerCells].map((line) => line.map(csvEscape).join(',')).join('\n')}`
}
