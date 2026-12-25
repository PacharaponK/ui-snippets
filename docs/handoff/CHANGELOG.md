# Changelog: ไฟล์ที่ต้องก็อปใหม่ (พร้อม Git Diff รายไฟล์)

รายการใหม่อยู่บนสุด ก็อปทุกไฟล์ในรายการที่ใหม่กว่าวันที่คุณก็อปครั้งล่าสุด (วางทับทั้งไฟล์) หรือกดเปิดดู **Git Diff รายไฟล์** ด้านล่างเพื่อเทียบจุดที่เปลี่ยน
path ในรายการเทียบจาก `src/components/` ของเว็บ

> สร้างอัตโนมัติจาก `src/data/handoffChangelogSpecs.js` + `git diff` ด้วยคำสั่ง `node scripts/sync-changelog-diffs.mjs`

## 2026-12-24: ทุกหน้าพร้อมย้าย: รับข้อมูลผ่าน props บันทึกผ่าน actions และไม่มี mock data ในไฟล์ที่ก็อป

**ไฟล์ที่เปลี่ยน (55 ไฟล์)**

- `shared/dateUtils.js`
- `shared/locales/en.json`
- `shared/locales/ja.json`
- `shared/locales/th.json`
- `shared/scheduleData.js`
- `shared/scheduleHelpers.js`
- `shared/tokens.css`
- `shared/usePageData.js`
- `appointment-calendar/AppointmentCalendar.vue`
- `appointment-calendar/AppointmentDetailsDialog.vue`
- `appointment-calendar/AppointmentEditorDialog.vue`
- `appointment-calendar/CalendarDayView.vue`
- `appointment-calendar/CalendarMonthView.vue`
- `appointment-calendar/CalendarOverviewView.vue`
- `appointment-calendar/CalendarWeekView.vue`
- `appointment-calendar/scheduleConstants.js`
- `appointment-calendar/scheduleLayout.js`
- `appointment-calendar/useCalendarSchedule.js`
- `appointment-calendar/useScheduleDrag.js`
- `interpreter-evaluation/EvaluationFormCard.vue`
- `interpreter-evaluation/InterpreterEvaluation.vue`
- `interpreter-evaluation/MeetingQueuePanel.vue`
- `interpreter-evaluation/evaluationHelpers.js`
- `interpreter-feedback/FeedbackCommentsPanel.vue`
- `interpreter-feedback/FeedbackTable.vue`
- `interpreter-feedback/FeedbackTrendPanel.vue`
- `interpreter-feedback/InterpreterFeedback.vue`
- `interpreter-feedback/feedbackMetrics.js`
- `interpreter-management/DeleteInterpreterDialog.vue`
- `interpreter-management/DirectoryTabPanel.vue`
- `interpreter-management/InterpreterFormDialog.vue`
- `interpreter-management/InterpreterManagement.vue`
- `interpreter-management/LeaveTabPanel.vue`
- `interpreter-management/ManagementKpiCards.vue`
- `interpreter-management/OtFlexTabPanel.vue`
- `interpreter-management/ShiftLeaveDialog.vue`
- `interpreter-management/managementHelpers.js`
- `interpreter-management/useInterpreterManagement.js`
- `interpreter-report/InterpreterActionsDrawer.vue`
- `interpreter-report/InterpreterReport.vue`
- `interpreter-report/ReportHoursTable.vue`
- `interpreter-report/ReportToolbar.vue`
- `interpreter-report/reportChartOptions.js`
- `interpreter-report/reportHelpers.js`
- `interpreter-report/reportLabels.js`
- `interpreter-report/reportMetrics.js`
- `interpreter-report/useInterpreterReport.js`
- `interpreter-schedule/InterpreterSchedule.vue`
- `interpreter-schedule/scheduleStats.js`
- `mini-calendar/MiniCalendar.vue`
- `schedule-filter-panel/ScheduleFilterPanel.vue`
- `schedule-kpi-cards/ScheduleKpiCards.vue`
- `workspace-app-shell/NotificationPopover.vue`
- `workspace-app-shell/WorkspaceAppShell.vue`
- `workspace-app-shell/shellNavigation.js`

**มีอะไรใหม่**

- App Shell, Management, Evaluation, Feedback, Report และ Schedule รับข้อมูลทั้งหมดผ่าน props และบันทึกผ่าน actions แบบ async เหมือนหน้า Settings (ปุ่มแสดง loading, บันทึกไม่สำเร็จแล้วค่าบนหน้าจอไม่เปลี่ยน)
- ข้อมูลตัวอย่างทั้งหมดย้ายไปอยู่ในไฟล์ *SeedData.js ที่ใช้เฉพาะพรีวิว ไม่อยู่ในรายการไฟล์ที่ต้องก็อป
- ตารางนัดหมายใช้เวลาพักกลางวัน วันหยุด กะรายวัน และผู้ใช้จริงจาก props KPI และจำนวนในตัวกรองคำนวณจากรายการจอง และเปลี่ยนเดือนแล้วส่ง range-change ให้โหลดข้อมูล
- หน้ารายงานส่งแค่ชั่วโมงดิบ หน้าผลประเมินคำนวณยอดรวมทีมให้ และทุกหน้ารองรับกรณียังไม่มีข้อมูล
- tokens.css กำหนดขนาดตัวอักษรพื้นฐาน 14px ให้คอมโพเนนต์ หน้าตาจึงเท่ากันทุกเว็บ
- แท็บ Setup มีปุ่มคัดลอกรายไฟล์ จำว่าไฟล์ไหนก็อปแล้ว และมีตัวอย่าง mapper / service / view / router ครบทุกหน้า

**ต้องแก้ฝั่งเว็บ:** ถ้าย้ายหน้า Settings ไปแล้ว: ก็อป shared/dateUtils.js, shared/tokens.css และ shared/locales/ ทั้ง 3 ไฟล์ไปวางทับ (ไฟล์ใน interpreter-settings/ ไม่เปลี่ยน) แล้วแก้ src/App.vue ให้ใส่ class customize-dark และ data-bs-theme ที่ <html> ตามตัวอย่างใหม่ ไม่เช่นนั้นโหมดมืดจะไม่ขึ้น · shared/scheduleData.js เปลี่ยนเป็น shared/scheduleHelpers.js ลบไฟล์เดิมได้

## 2026-12-24: ตารางรายชื่อล่ามแสดงหน้าละ 10 คน และปรับขนาดแถวตาม Penpot

Commit: `3284380..349745e` · รวม `+107 / -72` (10 ไฟล์)

**ไฟล์ที่เปลี่ยน (10 ไฟล์)**

- `shared/tokens.css` (`+1 / -0`)
- `interpreter-feedback/InterpreterFeedback.vue` (`+14 / -4`)
- `interpreter-feedback/FeedbackTable.vue` (`+35 / -32`)
- `interpreter-feedback/FeedbackCommentsPanel.vue` (`+3 / -3`)
- `interpreter-report/InterpreterReport.vue` (`+23 / -5`)
- `interpreter-report/ReportHoursTable.vue` (`+27 / -24`)
- `interpreter-management/InterpreterManagement.vue` (`+1 / -1`)
- `interpreter-management/DirectoryTabPanel.vue` (`+1 / -1`)
- `interpreter-management/OtFlexTabPanel.vue` (`+1 / -1`)
- `interpreter-management/LeaveTabPanel.vue` (`+1 / -1`)

**มีอะไรใหม่**

- ตารางทั้ง 5 ตารางเริ่มต้นที่ 10 แถว/หน้า (ยังเลือก 5/10/20 ได้) เห็นล่ามครบทั้งทีมโดยไม่ต้องเปลี่ยนหน้า
- หน้าสรุปผลประเมินใช้แถวสูง 68px และหน้ารายงาน 58px ตาม Penpot พร้อมขยายตัวหนังสือ และการ์ดตารางสูงตามจำนวนแถว ไม่เหลือช่องว่างกลางการ์ด
- คอลัมน์ขวายืดให้เสมอกับตาราง (กราฟแท่งหน้ารายงานและการ์ดความคิดเห็น) และความคิดเห็นแสดงหน้าละ 2 รายการ
- แก้ระยะขอบเซลล์ที่ถูกสไตล์ size="small" ของ PrimeVue ทับ ทำให้ตารางล้นจนปุ่ม "จัดการ" โดนตัดบนจอ 1440px และแก้เส้นขาวใต้ตารางในโหมดมืด

**ต้องแก้ฝั่งเว็บ:** ก็อปไฟล์ที่เปลี่ยนด้านบนไปวางทับได้เลย ไม่มี props หรือแพ็กเกจที่เปลี่ยน

<details>
<summary>ดู Git Diff รายไฟล์ (+107 / -72 · 10 ไฟล์)</summary>

<details>
<summary><code>shared/tokens.css</code> [MOD] (+1 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/tokens.css b/src/examples/customize/shared/tokens.css
index fa8844c..9c4d6f0 100644
--- a/src/examples/customize/shared/tokens.css
+++ b/src/examples/customize/shared/tokens.css
@@ -1255,6 +1255,7 @@
 
 .p-datatable .p-datatable-paginator-bottom {
   border-top: 1px solid var(--cz-border, #e2e8f0);
+  border-bottom: 0;
   background: var(--cz-bg, #ffffff);
 }
```

</details>

<details>
<summary><code>interpreter-feedback/InterpreterFeedback.vue</code> [MOD] (+14 / -4)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
index bc04b3b..586175d 100644
--- a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
+++ b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
@@ -115,7 +115,7 @@ function exportCsv() {
             <Skeleton width="6rem" height="1.35rem" border-radius="999px" />
           </div>
           <div class="p-3 d-flex flex-column gap-3">
-            <div v-for="r in 7" :key="r" class="d-flex align-items-center justify-content-between gap-3">
+            <div v-for="r in 10" :key="r" class="feedback-skeleton-row d-flex align-items-center justify-content-between gap-3">
               <div class="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                 <Skeleton shape="circle" size="2rem" class="flex-shrink-0" />
                 <Skeleton width="52%" height="0.85rem" border-radius="0.35rem" />
@@ -146,7 +146,7 @@ function exportCsv() {
               <Skeleton width="8rem" height="1rem" border-radius="0.35rem" />
               <Skeleton width="4.5rem" height="1.3rem" border-radius="999px" />
             </div>
-            <div v-for="m in 3" :key="m" class="d-flex flex-column gap-2 pt-2 border-top">
+            <div v-for="m in 2" :key="m" class="d-flex flex-column gap-2 pt-2 border-top">
               <div class="d-flex align-items-center justify-content-between gap-2">
                 <div class="d-flex align-items-center gap-2">
                   <Skeleton shape="circle" size="1.75rem" />
@@ -209,7 +209,7 @@ function exportCsv() {
 
       <!-- ตารางสรุปรายบุคคล + กราฟแนวโน้มและความคิดเห็น (ตามล่ามที่เลือก) -->
       <div class="feedback-main-grid">
-        <div class="min-w-0">
+        <div class="feedback-table-col min-w-0">
           <FeedbackTable
             :period="currentPeriod"
             :rows="enrichedRows"
@@ -217,7 +217,7 @@ function exportCsv() {
             @update:selected-staff-id="selectedStaffId = $event"
           />
         </div>
-        <div class="feedback-side-col d-grid gap-3 align-content-start min-w-0">
+        <div class="feedback-side-col d-grid gap-3 min-w-0">
           <FeedbackTrendPanel :period="currentPeriod" :row="selectedRow" />
           <FeedbackCommentsPanel
             :comments="visibleComments"
@@ -245,8 +245,18 @@ section.interpreter-feedback {
   align-items: stretch;
 }
 
+/* การ์ดตารางสูงตามจำนวนแถว ไม่ยืดตามคอลัมน์ขวา */
+.feedback-table-col {
+  align-self: start;
+}
+
 .feedback-side-col {
   grid-template-columns: minmax(0, 1fr);
+  grid-template-rows: auto 1fr;
+}
+
+.feedback-skeleton-row {
+  min-height: 3.25rem;
 }
 
 @container (min-width: 1020px) {
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackTable.vue</code> [MOD] (+35 / -32)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackTable.vue b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
index 7ba08ba..f9f6168 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackTable.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
@@ -41,7 +41,7 @@ const selectedRow = computed({
 
 // === สถานะ Pagination ของตาราง ===
 const pageFirst = ref(0)
-const pageSize = ref(5)
+const pageSize = ref(10)
 const paginatorPt = computed(() => ({
   pcPaginator: {
     pcRowPerPageDropdown: {
@@ -132,7 +132,7 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
                 :label="data.person.initials"
                 shape="circle"
                 class="staff-avatar flex-shrink-0"
-                :style="{ ...staffAvatarStyle(data.person, '1.78rem', '0.62rem'), '--avatar-ring': 'transparent' }"
+                :style="{ ...staffAvatarStyle(data.person, '2.125rem', '0.7rem'), '--avatar-ring': 'transparent' }"
                 aria-hidden="true"
               />
               <div class="lh-sm">
@@ -194,7 +194,7 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
 
         <ColumnGroup type="footer">
           <Row>
-            <Column :footer="t('teamFooter', { staffCount: rows.length, reviews: period.totalReviews })" footer-class="feedback-footer-label fw-semibold text-nowrap" />
+            <Column :footer="t('teamFooter', { staffCount: rows.length, reviews: period.totalReviews })" footer-class="feedback-footer-label fw-semibold" />
             <Column footer-class="text-center">
               <template #footer>
                 <span class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 tone-primary fw-bold text-nowrap py-1">
@@ -252,103 +252,106 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
 
 .feedback-person-name {
   color: var(--cz-text, #0f172a);
-  font-size: 0.78rem;
+  font-size: 0.82rem;
 }
 
 .feedback-person-reviews {
+  margin-top: 0.15rem;
   color: var(--cz-text-muted, #64748b);
-  font-size: 0.65rem;
+  font-size: 0.7rem;
 }
 
 .feedback-score-chip {
   min-width: 3.45rem;
-  padding-inline: 0.35rem;
-  font-size: 0.68rem;
+  padding-inline: 0.4rem;
+  font-size: 0.75rem;
   font-variant-numeric: tabular-nums;
 }
 
 .feedback-sub-score {
-  font-size: 0.74rem;
+  font-size: 0.8rem;
   font-variant-numeric: tabular-nums;
 }
 
 .sub-score-low { color: var(--load-high-text); }
-.feedback-tag-chip { font-size: 0.63rem; line-height: 1.25; padding: 0.22rem 0.42rem !important; }
-.feedback-no-issue { color: var(--cz-text-subtle, #94a3b8); font-size: 0.65rem; }
-.feedback-table :deep(.feedback-footer-label) { color: var(--cz-text, #0f172a); font-size: 0.7rem; }
-.feedback-table :deep(.feedback-footer-num) { color: var(--cz-text-body, #334155); font-size: 0.7rem; font-variant-numeric: tabular-nums; }
+.feedback-tag-chip { font-size: 0.68rem; line-height: 1.25; padding: 0.22rem 0.42rem !important; }
+.feedback-no-issue { color: var(--cz-text-subtle, #94a3b8); font-size: 0.7rem; }
+.feedback-table.p-datatable :deep(.feedback-footer-label) { color: var(--cz-text, #0f172a); font-size: 0.75rem; }
+.feedback-table.p-datatable :deep(.feedback-footer-num) { color: var(--cz-text-body, #334155); font-size: 0.78rem; font-variant-numeric: tabular-nums; }
 
 .feedback-table {
   display: flex;
   flex-direction: column;
 }
 
-.feedback-table :deep(.p-datatable-table-container) {
+.feedback-table.p-datatable :deep(.p-datatable-table-container) {
   display: flex;
   flex-direction: column;
   flex: 1 1 auto;
 }
 
-.feedback-table :deep(.p-datatable-table) {
+.feedback-table.p-datatable :deep(.p-datatable-table) {
   width: 100%;
   border-collapse: collapse;
 }
 
-.feedback-table :deep(.p-datatable-thead > tr > th) {
-  padding: 0.58rem 0.26rem;
+.feedback-table.p-datatable :deep(.p-datatable-thead > tr > th) {
+  padding: 0.7rem 0.34rem;
   border-top: 1px solid var(--cz-border, #e2e8f0);
   border-bottom: 1px solid var(--cz-border, #e2e8f0);
   background: var(--cz-bg-subtle, #f8fafc);
   color: var(--cz-text-muted, #64748b);
-  font-size: 0.67rem;
+  font-size: 0.7rem;
   font-weight: 600;
   white-space: nowrap;
 }
 
-.feedback-table :deep(.p-datatable-thead > tr > th:first-child),
-.feedback-table :deep(.p-datatable-tbody > tr > td:first-child),
-.feedback-table :deep(.p-datatable-tfoot > tr > td:first-child) {
+.feedback-table.p-datatable :deep(.p-datatable-thead > tr > th:first-child),
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr > td:first-child),
+.feedback-table.p-datatable :deep(.p-datatable-tfoot > tr > td:first-child) {
   padding-left: 0.85rem;
 }
 
-.feedback-table :deep(.p-datatable-thead > tr > th:last-child),
-.feedback-table :deep(.p-datatable-tbody > tr > td:last-child),
-.feedback-table :deep(.p-datatable-tfoot > tr > td:last-child) {
+.feedback-table.p-datatable :deep(.p-datatable-thead > tr > th:last-child),
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr > td:last-child),
+.feedback-table.p-datatable :deep(.p-datatable-tfoot > tr > td:last-child) {
   padding-right: 0.85rem;
 }
 
-.feedback-table :deep(.p-datatable-tbody > tr) {
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr) {
   background: var(--cz-bg, #ffffff);
   color: var(--cz-text, #0f172a);
   transition: background-color 0.12s ease;
 }
 
-.feedback-table :deep(.p-datatable-tbody > tr:hover) {
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr:hover) {
   background: var(--cz-bg-hover, #f8fafc);
 }
 
 /* แถวล่ามที่เลือก: พื้น Indigo อ่อน + แถบซ้าย */
-.feedback-table :deep(.p-datatable-tbody > tr.p-datatable-row-selected) {
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr.p-datatable-row-selected) {
   background: var(--cz-accent-soft, #eef2ff);
   color: var(--cz-text, #0f172a);
 }
 
-.feedback-table :deep(.p-datatable-tbody > tr.p-datatable-row-selected > td:first-child) {
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr.p-datatable-row-selected > td:first-child) {
   box-shadow: inset 3px 0 0 var(--p-primary-600, #4f46e5);
 }
 
-.feedback-table :deep(.p-datatable-tbody > tr > td) {
-  padding: 0.68rem 0.26rem;
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr > td) {
+  height: 4.25rem;
+  padding: 0.5rem 0.34rem;
   border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9);
   vertical-align: middle;
 }
 
-.feedback-table :deep(.p-datatable-tbody > tr:last-child > td) {
+.feedback-table.p-datatable :deep(.p-datatable-tbody > tr:last-child > td) {
   border-bottom: 0;
 }
 
-.feedback-table :deep(.p-datatable-tfoot > tr > td) {
-  padding: 0.76rem 0.26rem;
+.feedback-table.p-datatable :deep(.p-datatable-tfoot > tr > td) {
+  height: 3.7rem;
+  padding: 0.5rem 0.34rem;
   border-top: 1px solid var(--cz-border, #e2e8f0);
   border-bottom: 0;
   background: var(--cz-bg-subtle, #f8fafc);
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackCommentsPanel.vue</code> [MOD] (+3 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
index b4a6efd..6ffa1ef 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
@@ -21,7 +21,7 @@ const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className
 
 // === สถานะ Pagination ของความคิดเห็น ===
 const first = ref(0)
-const rows = 3
+const rows = 2
 const pagedComments = computed(() =>
   props.comments.slice(first.value, first.value + rows),
 )
@@ -33,7 +33,7 @@ watch(
 </script>
 
 <template>
-  <Card class="feedback-comments-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
+  <Card class="feedback-comments-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
     <template #content>
       <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
         <div class="d-flex align-items-start gap-2 min-w-0">
@@ -112,7 +112,7 @@ watch(
         :page-link-size="3"
         template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
         :current-page-report-template="t('paginatorCompactReport')"
-        class="cz-paginator-compact mt-3"
+        class="cz-paginator-compact mt-auto pt-3"
       />
     </template>
   </Card>
```

</details>

<details>
<summary><code>interpreter-report/InterpreterReport.vue</code> [MOD] (+23 / -5)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/InterpreterReport.vue b/src/examples/customize/interpreter-report/InterpreterReport.vue
index b3e4b6f..da8c172 100644
--- a/src/examples/customize/interpreter-report/InterpreterReport.vue
+++ b/src/examples/customize/interpreter-report/InterpreterReport.vue
@@ -83,7 +83,7 @@ const barOption = computed(() => {
             <Skeleton width="6rem" height="1.35rem" border-radius="999px" />
           </div>
           <div class="p-3 d-flex flex-column gap-3">
-            <div v-for="r in 7" :key="r" class="d-flex align-items-center justify-content-between gap-3">
+            <div v-for="r in 10" :key="r" class="report-skeleton-row d-flex align-items-center justify-content-between gap-3">
               <div class="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                 <Skeleton shape="circle" size="2rem" class="flex-shrink-0" />
                 <Skeleton width="55%" height="0.85rem" border-radius="0.35rem" />
@@ -137,12 +137,12 @@ const barOption = computed(() => {
       />
 
       <div class="report-main-grid">
-        <div class="min-w-0">
+        <div class="report-table-col min-w-0">
           <ReportHoursTable :table="report.table" @manage-person="openDrawer" />
         </div>
 
-        <div class="report-side-col d-grid gap-3 align-content-start min-w-0">
-          <Card class="border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
+        <div class="report-side-col d-grid gap-3 min-w-0">
+          <Card class="border shadow-none rounded-3" :pt="{ body: { class: 'p-3 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
             <template #content>
               <div class="d-flex align-items-start gap-2 mb-2">
                 <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
@@ -153,7 +153,9 @@ const barOption = computed(() => {
                   <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ report.barChart.subtitle }}</p>
                 </div>
               </div>
-              <ReportChart :build-option="barOption" :aria-label="report.barChart.ariaLabel" height="20.5rem" />
+              <div class="report-bar-chart">
+                <ReportChart :build-option="barOption" :aria-label="report.barChart.ariaLabel" height="100%" />
+              </div>
             </template>
           </Card>
 
@@ -188,8 +190,24 @@ section.interpreter-report {
   align-items: stretch;
 }
 
+/* การ์ดตารางสูงตามจำนวนแถว ไม่ยืดตามคอลัมน์ขวา */
+.report-table-col {
+  align-self: start;
+}
+
 .report-side-col {
   grid-template-columns: minmax(0, 1fr);
+  grid-template-rows: 1fr auto;
+}
+
+/* กราฟแท่งยืดเติมความสูงที่เหลือให้เสมอกับตาราง */
+.report-bar-chart {
+  flex: 1 1 20.5rem;
+  min-height: 20.5rem;
+}
+
+.report-skeleton-row {
+  min-height: 2.625rem;
 }
 
 .report-skeleton-kpis {
```

</details>

<details>
<summary><code>interpreter-report/ReportHoursTable.vue</code> [MOD] (+27 / -24)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/ReportHoursTable.vue b/src/examples/customize/interpreter-report/ReportHoursTable.vue
index 854e221..5cadf24 100644
--- a/src/examples/customize/interpreter-report/ReportHoursTable.vue
+++ b/src/examples/customize/interpreter-report/ReportHoursTable.vue
@@ -25,7 +25,7 @@ const footerColumns = computed(() => props.table.columns.slice(props.table.foote
 
 // === สถานะ Pagination ของตาราง ===
 const first = ref(0)
-const rows = ref(5)
+const rows = ref(10)
 const paginatorPt = computed(() => ({
   pcPaginator: {
     pcRowPerPageDropdown: {
@@ -115,7 +115,7 @@ const columnPt = (align) => ({
                   :label="cell.person.initials"
                   shape="circle"
                   class="flex-shrink-0"
-                  :style="{ width: '1.78rem', height: '1.78rem', fontSize: '0.62rem', fontWeight: 700, backgroundColor: cell.person.color, color: cell.person.textColor }"
+                  :style="{ width: '2rem', height: '2rem', fontSize: '0.68rem', fontWeight: 700, backgroundColor: cell.person.color, color: cell.person.textColor }"
                   aria-hidden="true"
                 />
                 <div class="lh-sm">
@@ -171,7 +171,7 @@ const columnPt = (align) => ({
 
         <ColumnGroup type="footer">
           <Row>
-            <Column :footer="table.footer.label" :colspan="table.footer.span" footer-class="report-footer-label fw-semibold text-nowrap" />
+            <Column :footer="table.footer.label" :colspan="table.footer.span" footer-class="report-footer-label fw-semibold" />
             <Column v-for="column in footerColumns" :key="column.field" :footer-class="alignClass(column.align)">
               <template #footer>
                 <template v-for="cell in [table.footer.cells[column.field]]" :key="column.field">
@@ -220,12 +220,13 @@ const columnPt = (align) => ({
 
 .report-person-name {
   color: var(--cz-text, #0f172a);
-  font-size: 0.78rem;
+  font-size: 0.8rem;
 }
 
 .report-person-shift {
+  margin-top: 0.1rem;
   color: var(--cz-text-muted, #64748b);
-  font-size: 0.65rem;
+  font-size: 0.68rem;
   font-variant-numeric: tabular-nums;
 }
 
@@ -246,27 +247,27 @@ const columnPt = (align) => ({
 
 .report-cell-strong { color: var(--cz-text, #0f172a); font-size: 0.76rem; font-variant-numeric: tabular-nums; }
 .report-cell-text { color: var(--cz-text-body, #334155); font-size: 0.74rem; font-variant-numeric: tabular-nums; }
-.report-footer-label { color: var(--cz-text, #0f172a); font-size: 0.72rem; }
-.report-footer-muted { color: var(--cz-text-muted, #64748b); font-size: 0.7rem; }
+.report-table.p-datatable :deep(.report-footer-label) { color: var(--cz-text, #0f172a); font-size: 0.72rem; }
+.report-table.p-datatable :deep(.report-footer-muted) { color: var(--cz-text-muted, #64748b); font-size: 0.7rem; }
 
 .report-table {
   display: flex;
   flex-direction: column;
 }
 
-.report-table :deep(.p-datatable-table-container) {
+.report-table.p-datatable :deep(.p-datatable-table-container) {
   display: flex;
   flex-direction: column;
   flex: 1 1 auto;
 }
 
-.report-table :deep(.p-datatable-table) {
+.report-table.p-datatable :deep(.p-datatable-table) {
   width: 100%;
   border-collapse: collapse;
 }
 
-.report-table :deep(.p-datatable-thead > tr > th) {
-  padding: 0.58rem 0.34rem;
+.report-table.p-datatable :deep(.p-datatable-thead > tr > th) {
+  padding: 0.65rem 0.3rem;
   border-top: 1px solid var(--cz-border, #e2e8f0);
   border-bottom: 1px solid var(--cz-border, #e2e8f0);
   background: var(--cz-bg-subtle, #f8fafc);
@@ -276,39 +277,41 @@ const columnPt = (align) => ({
   white-space: nowrap;
 }
 
-.report-table :deep(.p-datatable-thead > tr > th:first-child),
-.report-table :deep(.p-datatable-tbody > tr > td:first-child),
-.report-table :deep(.p-datatable-tfoot > tr > td:first-child) {
+.report-table.p-datatable :deep(.p-datatable-thead > tr > th:first-child),
+.report-table.p-datatable :deep(.p-datatable-tbody > tr > td:first-child),
+.report-table.p-datatable :deep(.p-datatable-tfoot > tr > td:first-child) {
   padding-left: 0.85rem;
 }
 
-.report-table :deep(.p-datatable-thead > tr > th:last-child),
-.report-table :deep(.p-datatable-tbody > tr > td:last-child),
-.report-table :deep(.p-datatable-tfoot > tr > td:last-child) {
+.report-table.p-datatable :deep(.p-datatable-thead > tr > th:last-child),
+.report-table.p-datatable :deep(.p-datatable-tbody > tr > td:last-child),
+.report-table.p-datatable :deep(.p-datatable-tfoot > tr > td:last-child) {
   padding-right: 0.85rem;
 }
 
-.report-table :deep(.p-datatable-tbody > tr) {
+.report-table.p-datatable :deep(.p-datatable-tbody > tr) {
   background: var(--cz-bg, #ffffff);
   transition: background-color 0.12s ease;
 }
 
-.report-table :deep(.p-datatable-tbody > tr:hover) {
+.report-table.p-datatable :deep(.p-datatable-tbody > tr:hover) {
   background: var(--cz-bg-hover, #f8fafc);
 }
 
-.report-table :deep(.p-datatable-tbody > tr > td) {
-  padding: 0.6rem 0.34rem;
+.report-table.p-datatable :deep(.p-datatable-tbody > tr > td) {
+  height: 3.625rem;
+  padding: 0.4rem 0.3rem;
   border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9);
   vertical-align: middle;
 }
 
-.report-table :deep(.p-datatable-tbody > tr:last-child > td) {
+.report-table.p-datatable :deep(.p-datatable-tbody > tr:last-child > td) {
   border-bottom: 0;
 }
 
-.report-table :deep(.p-datatable-tfoot > tr > td) {
-  padding: 0.74rem 0.34rem;
+.report-table.p-datatable :deep(.p-datatable-tfoot > tr > td) {
+  height: 3.3rem;
+  padding: 0.4rem 0.3rem;
   border-top: 1px solid var(--cz-border, #e2e8f0);
   border-bottom: 0;
   background: var(--cz-bg-subtle, #f8fafc);
```

</details>

<details>
<summary><code>interpreter-management/InterpreterManagement.vue</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/InterpreterManagement.vue b/src/examples/customize/interpreter-management/InterpreterManagement.vue
index 3144afc..a4ef266 100644
--- a/src/examples/customize/interpreter-management/InterpreterManagement.vue
+++ b/src/examples/customize/interpreter-management/InterpreterManagement.vue
@@ -135,7 +135,7 @@ function openDeleteDialog(person) {
           </div>
 
           <div class="p-3 d-flex flex-column gap-3">
-            <div v-for="r in 6" :key="r" class="d-flex align-items-center justify-content-between gap-3">
+            <div v-for="r in 10" :key="r" class="d-flex align-items-center justify-content-between gap-3">
               <div class="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                 <Skeleton shape="circle" size="2.1rem" class="flex-shrink-0" />
                 <div class="d-flex flex-column gap-1 flex-grow-1 min-w-0">
```

</details>

<details>
<summary><code>interpreter-management/DirectoryTabPanel.vue</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/DirectoryTabPanel.vue b/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
index 27adce8..81c0a9c 100644
--- a/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
+++ b/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
@@ -53,7 +53,7 @@ const sortableInterpreters = computed(() =>
 
 // === สถานะ Pagination ของตาราง ===
 const first = ref(0)
-const rows = ref(5)
+const rows = ref(10)
 const paginatorPt = computed(() => ({
   pcPaginator: {
     pcRowPerPageDropdown: {
```

</details>

<details>
<summary><code>interpreter-management/OtFlexTabPanel.vue</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/OtFlexTabPanel.vue b/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
index 7f87194..b6a95b2 100644
--- a/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
+++ b/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
@@ -69,7 +69,7 @@ const sortableOtRows = computed(() =>
 
 // === สถานะ Pagination ของตาราง ===
 const first = ref(0)
-const rows = ref(5)
+const rows = ref(10)
 const paginatorPt = computed(() => ({
   pcPaginator: {
     pcRowPerPageDropdown: {
```

</details>

<details>
<summary><code>interpreter-management/LeaveTabPanel.vue</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/LeaveTabPanel.vue b/src/examples/customize/interpreter-management/LeaveTabPanel.vue
index 1e280ec..315c040 100644
--- a/src/examples/customize/interpreter-management/LeaveTabPanel.vue
+++ b/src/examples/customize/interpreter-management/LeaveTabPanel.vue
@@ -30,7 +30,7 @@ const sortableLeaves = computed(() =>
 
 // === สถานะ Pagination ของตารางและแผงภาพรวมด้านขวา ===
 const first = ref(0)
-const rows = ref(5)
+const rows = ref(10)
 const paginatorPt = computed(() => ({
   pcPaginator: {
     pcRowPerPageDropdown: {
```

</details>

</details>

## 2026-12-24: อัปเดตตาม Penpot ล่าสุด: ตารางช่องละ 30 นาที, กราฟผลประเมินรายคน และจัดการคำถามแบบประเมิน

Commit: `b3f8017..fcaecd1` · รวม `+2127 / -918` (25 ไฟล์)

**ไฟล์ที่เปลี่ยน (25 ไฟล์)**

- `shared/tokens.css` (`+5 / -2`)
- `shared/locales/th.json` (`+89 / -19`)
- `shared/locales/en.json` (`+89 / -19`)
- `shared/locales/ja.json` (`+89 / -19`)
- `interpreter-settings/InterpreterSettings.vue` (`+103 / -3`)
- `interpreter-settings/EvaluationFormSettingsCard.vue` _(ใหม่)_ (`+443 / -0`)
- `interpreter-settings/settingsHelpers.js` (`+6 / -0`)
- `interpreter-settings/useInterpreterSettings.js` (`+161 / -3`)
- `interpreter-evaluation/InterpreterEvaluation.vue` (`+8 / -3`)
- `interpreter-evaluation/EvaluationFormCard.vue` (`+37 / -65`)
- `interpreter-evaluation/evaluationSeedData.js` (`+23 / -89`)
- `interpreter-feedback/InterpreterFeedback.vue` (`+83 / -50`)
- `interpreter-feedback/FeedbackTable.vue` (`+68 / -39`)
- `interpreter-feedback/FeedbackTrendPanel.vue` _(ใหม่)_ (`+214 / -0`)
- `interpreter-feedback/FeedbackCommentsPanel.vue` (`+24 / -23`)
- `interpreter-feedback/FeedbackCriteriaPanel.vue` _(ลบ)_ (`+0 / -107`)
- `interpreter-feedback/feedbackChartOptions.js` _(ใหม่)_ (`+216 / -0`)
- `interpreter-feedback/feedbackMetrics.js` (`+61 / -30`)
- `interpreter-feedback/feedbackSeedData.js` (`+257 / -293`)
- `appointment-calendar/AppointmentEditorDialog.vue` (`+119 / -138`)
- `appointment-calendar/CalendarDayView.vue` (`+13 / -12`)
- `appointment-calendar/calendarSeedData.js` (`+2 / -2`)
- `appointment-calendar/scheduleLayout.js` (`+7 / -1`)
- `appointment-calendar/useCalendarSchedule.js` (`+1 / -1`)
- `workspace-app-shell/shellSeedData.js` (`+9 / -0`)

**มีอะไรใหม่**

- หน้า Settings: เพิ่มการ์ด "จัดการคำถามแบบประเมินล่าม" (EvaluationFormSettingsCard.vue) เพิ่ม/แก้ไข/ลบหัวข้อให้ดาวและตัวเลือกสิ่งที่ควรปรับปรุง พร้อม props initialEvaluationForm / defaultEvaluationForm และ action saveEvaluationForm
- หน้าประเมินล่าม: ตัดแท็กจุดเด่นออก รับคำถามผ่าน props criteria / improvementOptions และส่ง improvements เป็น id ของตัวเลือก
- หน้าสรุปผลประเมิน: เปลี่ยนเป็นรอบ 6 เดือน คลิกชื่อล่ามเพื่อดูกราฟแท่ง / แท่งซ้อน / รายด้าน และความคิดเห็นเฉพาะคน (FeedbackTrendPanel.vue แทน FeedbackCriteriaPanel.vue)
- ตารางนัดหมายใช้ช่องละ 30 นาที และฟอร์มจองเลือกเวลาเริ่ม/เวลาสิ้นสุดแยกกัน พร้อมบอกระยะเวลาในรายการเวลาสิ้นสุด
- App Shell: เพิ่มเมนู "รายการจอง" ของลูกค้า
- แก้แถวสรุปเฉลี่ยทั้งทีมที่อ่านไม่ออกในโหมดมืด และเพิ่มสีพื้นของแถวที่เลือกใน DataTable โหมดมืด

**ต้องแก้ฝั่งเว็บ:** หน้า Settings เป็น 15 ไฟล์ (เพิ่ม EvaluationFormSettingsCard.vue) ให้เพิ่ม :initial-evaluation-form และ actions.saveEvaluationForm ส่วนหน้าประเมินไม่ส่ง strengths แล้ว และหน้าสรุปผลเปลี่ยน prop months → periods, initialMonthIndex → initialPeriodIndex (ใช้ echarts ผ่าน interpreter-report/ReportChart.vue) ลบไฟล์ FeedbackCriteriaPanel.vue ได้

<details>
<summary>ดู Git Diff รายไฟล์ (+2127 / -918 · 25 ไฟล์)</summary>

<details>
<summary><code>shared/tokens.css</code> [MOD] (+5 / -2)</summary>

```diff
diff --git a/src/examples/customize/shared/tokens.css b/src/examples/customize/shared/tokens.css
index e05c5b0..fa8844c 100644
--- a/src/examples/customize/shared/tokens.css
+++ b/src/examples/customize/shared/tokens.css
@@ -1,7 +1,7 @@
 /* === ตัวแปรหลักของตาราง (.schedule-theme) === */
 .schedule-theme {
   --sched-accent: var(--p-primary-600, #4f46e5);
-  --sched-slot-height: 1.45rem;
+  --sched-slot-height: 2.9rem;
   --sched-hour-line: rgb(148 163 184 / 0.35);
   --sched-elapsed-fill: #f1f5f9;
   --sched-elapsed-border: #cbd5e1;
@@ -780,7 +780,7 @@
 /* Calendar grid dark mode — comfortable neutral graphite lines */
 .customize-dark .staff-lane {
   background:
-    repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 0 1px, transparent 1px calc(4 * var(--sched-slot-height))),
+    repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 0 1px, transparent 1px calc(2 * var(--sched-slot-height))),
     repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px var(--sched-slot-height)),
     #181a20 !important;
   border-right-color: var(--cz-border) !important;
@@ -901,6 +901,9 @@
 .customize-dark .p-datatable-tbody > tr:hover {
   background: #252832 !important;
 }
+.customize-dark .p-datatable-tbody > tr.p-datatable-row-selected {
+  background: var(--cz-accent-soft) !important;
+}
 .customize-dark .p-datatable-tbody > tr > td {
   border-color: rgba(255, 255, 255, 0.07) !important;
   color: var(--cz-text) !important;
```

</details>

<details>
<summary><code>shared/locales/th.json</code> [MOD] (+89 / -19)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/th.json b/src/examples/customize/shared/locales/th.json
index 803bb88..51b868c 100644
--- a/src/examples/customize/shared/locales/th.json
+++ b/src/examples/customize/shared/locales/th.json
@@ -30,7 +30,6 @@
     "toastSuccess": "สำเร็จ",
     "toastWarn": "แจ้งเตือน",
     "today": "วันนี้",
-    "topStrength": "จุดเด่นหลัก",
     "underFiveHoursPerDay": "< 5 ชม./วัน",
     "viewFullSchedule": "ดูตารางจองล่ามทั้งหมด →",
     "withinNormal": "อยู่ในเกณฑ์ปกติ"
@@ -235,15 +234,14 @@
     "formSubtitle": "กรุณาให้คะแนนตามความเป็นจริงเพื่อนำไปพัฒนาและประเมินผลงานพนักงาน",
     "submittedTag": "ส่งแบบประเมินแล้ว",
     "overallTitle": "ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ)",
-    "overallSubtitle": "ค่าเฉลี่ยจากคะแนนประเมินรายด้านทั้ง 4 หัวข้อ",
+    "overallSubtitle": "ค่าเฉลี่ยจากคะแนนประเมินรายด้านทุกหัวข้อ",
     "overallAria": "คะแนนความพึงพอใจโดยรวม",
     "badgeExcellent": "ดีมาก ({score} / 5)",
     "badgeGood": "ดี ({score} / 5)",
     "badgeAverage": "ปานกลาง ({score} / 5)",
     "badgeImprove": "ควรปรับปรุง ({score} / 5)",
     "criteriaHeading": "ประเมินรายด้าน (ใช้สำหรับวิเคราะห์ผลงานรายบุคคล)",
-    "strengthsHeading": "จุดเด่นที่ประทับใจ (เลือกได้หลายข้อ)",
-    "improvementsHeading": "สิ่งที่ควรปรับปรุง (ไม่บังคับ)",
+    "improvementsHeading": "สิ่งที่ควรปรับปรุง (เลือกได้หลายข้อ · ไม่บังคับ)",
     "commentHeading": "ความคิดเห็นและข้อเสนอแนะเพิ่มเติมถึงผู้จัดการ (ไม่บังคับ)",
     "commentPlaceholder": "ระบุข้อสังเกตหรือข้อเสนอแนะเพิ่มเติมเกี่ยวกับการทำงานของล่าม...",
     "anonymousLabel": "ส่งแบบประเมินแบบไม่ระบุตัวตน (ซ่อนชื่อผู้ประเมินและรหัสงานต่อทั้งล่ามและผู้จัดการ)",
@@ -274,31 +272,33 @@
     "subtitle": "รายการ 'ไม่ระบุตัวตน' จะซ่อนชื่อผู้ประเมินและรหัสงานต่อทั้งล่ามและผู้จัดการ",
     "latestBadge": "ล่าสุด {shown}/{total}",
     "quote": "“{text}”",
-    "improvePrefix": "ปรับปรุง: {tag}"
-  },
-  "FeedbackCriteriaPanel": {
-    "title": "คะแนนเฉลี่ยรายด้าน (4 หัวข้อ) และสรุปแท็ก",
-    "subtitle": "คำนวณจาก {count} แบบประเมินในเดือน{month} (คะแนนเต็ม 5.0)",
-    "scoreAria": "{label} {score} จาก 5",
-    "topStrengthsTitle": "จุดเด่นที่ลูกค้าประทับใจ (Top Tags)",
-    "topImprovementsTitle": "สิ่งที่ควรปรับปรุง (จากแบบประเมิน)"
+    "improvePrefix": "ปรับปรุง: {tag}",
+    "titlePerson": "ความคิดเห็นล่าสุด · {name}",
+    "personBadge": "{name} · {shown}/{total}",
+    "emptyPerson": "ยังไม่มีความคิดเห็นของ {name} ในช่วงนี้",
+    "emptyTeam": "ยังไม่มีความคิดเห็นในช่วงนี้"
   },
   "FeedbackTable": {
-    "title": "ตารางสรุปผลประเมินรายบุคคล ({month})",
-    "subtitle": "คะแนนเฉลี่ยจากลูกค้า รายด้าน 4 หัวข้อ และแท็กจุดเด่น / สิ่งที่ควรปรับปรุง",
+    "title": "ตารางสรุปผลประเมินรายบุคคล ({count} เดือน)",
+    "subtitle": "คะแนนเฉลี่ยรายด้าน 4 หัวข้อ และสิ่งที่ควรปรับปรุง ({range}) · คลิกแถวเพื่อดูกราฟรายบุคคล",
     "totalEvaluations": "{count} แบบประเมิน",
     "reviewsCount": "{count} รีวิว",
     "colTerminology": "ศัพท์",
     "colPunctuality": "ตรงเวลา",
     "colTopImprovement": "ควรปรับปรุง",
     "noIssues": "— ไม่มีประเด็น",
-    "teamFooter": "เฉลี่ยทั้งทีม ({staffCount} ล่าม · {reviews} รีวิว)"
+    "teamFooter": "เฉลี่ยทั้งทีม ({staffCount} ล่าม · {reviews} รีวิว)",
+    "backToTeam": "ภาพรวมทั้งทีม",
+    "footerTop": "Top: {tag}"
   },
   "InterpreterFeedback": {
-    "sectionAria": "สรุปผลประเมินและ Feedback ล่าม ({month})",
-    "monthGroupAria": "เลือกเดือน",
+    "sectionAria": "สรุปผลประเมินและ Feedback ล่าม ({period})",
     "legendAria": "เกณฑ์สีคะแนนประเมิน",
-    "exportNotice": "ส่งออก {fileName} แล้ว ({count} แถว)"
+    "exportNotice": "ส่งออก {fileName} แล้ว ({count} แถว)",
+    "periodGroupAria": "เลือกช่วงเวลา",
+    "periodLabel": "{range} ({count} เดือน)",
+    "prevPeriod": "ช่วงก่อนหน้า",
+    "nextPeriod": "ช่วงถัดไป"
   },
   "feedbackMetrics": {
     "anonymous": "ไม่ระบุตัวตน",
@@ -721,7 +721,25 @@
     "confirmRemovePhotoSub": "รูปโปรไฟล์ปัจจุบันจะถูกนำออก",
     "confirmRemovePhotoMeta": "จะแสดงอักษรย่อแทนรูปภาพเมื่อกดบันทึกโปรไฟล์",
     "confirmRemovePhotoDesc": "คุณสามารถอัปโหลดรูปโปรไฟล์ใหม่ได้ทุกเมื่อ หรือกดยกเลิกก่อนบันทึกเพื่อคืนค่ารูปเดิม",
-    "confirmRemovePhotoBtn": "ลบรูปภาพ"
+    "confirmRemovePhotoBtn": "ลบรูปภาพ",
+    "criterionTitleRequired": "กรุณาระบุชื่อหัวข้อประเมิน",
+    "improvementLabelRequired": "กรุณาระบุตัวเลือกสิ่งที่ควรปรับปรุง",
+    "evaluationDuplicateNotice": "มี \"{name}\" อยู่ในรายการแล้ว",
+    "evaluationLastCriterionNotice": "ต้องมีหัวข้อประเมินอย่างน้อย 1 หัวข้อ",
+    "evaluationSavedNotice": "บันทึกแบบประเมินล่าม ({criteria} หัวข้อ · {improvements} ตัวเลือก) เรียบร้อยแล้ว",
+    "confirmRemoveCriterionTitle": "ยืนยันการลบหัวข้อประเมิน",
+    "confirmRemoveCriterionSub": "หัวข้อนี้จะถูกนำออกจากแบบประเมินล่าม",
+    "confirmRemoveCriterionBtn": "ลบหัวข้อ",
+    "confirmRemoveImprovementTitle": "ยืนยันการลบตัวเลือก",
+    "confirmRemoveImprovementSub": "ตัวเลือกนี้จะถูกนำออกจากแบบประเมินล่าม",
+    "confirmRemoveImprovementBtn": "ลบตัวเลือก",
+    "confirmEvaluationDraftDesc": "มีผลกับหน้าประเมินของลูกค้าหลังกดบันทึกแบบประเมิน (ไม่กระทบคะแนนประเมินย้อนหลัง)",
+    "confirmResetEvaluationTitle": "ยืนยันการรีเซ็ตแบบประเมิน",
+    "confirmResetEvaluationSub": "หัวข้อและตัวเลือกทั้งหมดจะกลับเป็นค่าเริ่มต้น",
+    "confirmResetEvaluationTarget": "แบบประเมินล่าม",
+    "confirmResetEvaluationMeta": "ค่าเริ่มต้น: {criteria} หัวข้อ · {improvements} ตัวเลือก",
+    "confirmResetEvaluationDesc": "การแก้ไขที่ยังไม่บันทึกจะหายไป และจะมีผลกับหน้าประเมินหลังกดบันทึกแบบประเมิน",
+    "confirmResetEvaluationBtn": "รีเซ็ต"
   },
   "LunchSlotCard": {
     "heading": "จัดการเวลาพักกลางวัน",
@@ -786,5 +804,57 @@
     "saveBtn": "บันทึกโปรไฟล์",
     "cancelBtn": "ยกเลิกการเปลี่ยนแปลง",
     "updatedPrefix": "อัปเดตโปรไฟล์ล่าสุด: {time}"
+  },
+  "EvaluationFormSettingsCard": {
+    "heading": "จัดการคำถามแบบประเมินล่าม",
+    "subtitle": "เพิ่ม ลบ หรือแก้ไขหัวข้อประเมินรายด้านแบบดาว และตัวเลือกสิ่งที่ควรปรับปรุงที่แสดงบนหน้าประเมินล่ามของลูกค้า",
+    "countBadge": "ประเมินรายด้าน {criteria} ข้อ · สิ่งที่ควรปรับปรุง {improvements} ตัวเลือก",
+    "criteriaHeading": "ประเมินรายด้าน (ให้คะแนน 1–5 ดาว)",
+    "criteriaCount": "{count} หัวข้อ",
+    "criterionTitlePlaceholder": "ชื่อหัวข้อประเมินใหม่...",
+    "criterionTitleAria": "ชื่อหัวข้อประเมิน",
+    "criterionDescPlaceholder": "คำอธิบายเกณฑ์การให้คะแนน (เช่น ความถูกต้อง ความชัดเจน)...",
+    "criterionDescAria": "คำอธิบายเกณฑ์การให้คะแนน",
+    "addCriterionBtn": "เพิ่มหัวข้อดาว",
+    "improvementsHeading": "สิ่งที่ควรปรับปรุง (เลือกได้หลายข้อ)",
+    "improvementsCount": "{count} ตัวเลือก",
+    "improvementPlaceholder": "ระบุตัวเลือกสิ่งที่ควรปรับปรุงใหม่...",
+    "improvementAria": "ตัวเลือกสิ่งที่ควรปรับปรุง",
+    "addImprovementBtn": "เพิ่มตัวเลือก",
+    "improvementsEmpty": "ยังไม่มีตัวเลือกสิ่งที่ควรปรับปรุง",
+    "editBtn": "แก้ไข",
+    "editAria": "แก้ไข {name}",
+    "deleteBtn": "ลบ",
+    "deleteAria": "ลบ {name}",
+    "applyBtn": "ตกลง",
+    "footerNote": "การเพิ่ม ลบ หรือแก้ไขคำถามจะมีผลกับหน้าประเมินล่ามของลูกค้าทันทีหลังบันทึก (ไม่กระทบคะแนนประเมินย้อนหลัง)",
+    "resetBtn": "รีเซ็ตค่าเริ่มต้น",
+    "saveBtn": "บันทึกแบบประเมิน"
+  },
+  "FeedbackTrendPanel": {
+    "viewAria": "รูปแบบกราฟ",
+    "viewBar": "Bar Chart",
+    "viewStacked": "Stacked Bar",
+    "viewAspects": "รายด้าน",
+    "title_overview": "แนวโน้มผลประเมินภาพรวม ({count} เดือน)",
+    "title_bar": "{name} · แนวโน้มคะแนน ({count} เดือน)",
+    "title_stacked": "{name} · คะแนนรวม 4 ด้าน ({count} เดือน)",
+    "title_aspects": "{name} · คะแนนรายด้าน ({count} เดือน)",
+    "subtitle_overview": "คะแนนเฉลี่ยรายเดือน {range} ({reviews} รีวิว) · คลิกแถวล่ามเพื่อดูรายบุคคล",
+    "subtitle_bar": "{reviews} รีวิว ({range}) · เฉลี่ย ★ {avg} เทียบค่าเฉลี่ยทีม {teamAvg}",
+    "subtitle_stacked": "คะแนนรายด้านซ้อนรวมรายเดือน (เต็ม 20 คะแนน · {range})",
+    "subtitle_aspects": "เปรียบเทียบแนวโน้ม 4 หัวข้อประเมินรายเดือน ({range})",
+    "avgPill": "{score} เฉลี่ย",
+    "excellentLine": "เกณฑ์ดีมาก {score}",
+    "teamLine": "เฉลี่ยทีม {score}",
+    "scoreUnit": "คะแนน",
+    "totalLabel": "รวม",
+    "strip_overview": "สิ่งที่ควรปรับปรุงยอดนิยม ({count} เดือน)",
+    "strip_bar": "สิ่งที่ควรปรับปรุงของ {name} ({count} เดือน)",
+    "strip_stacked": "องค์ประกอบ 4 ด้าน (เฉลี่ยรวม {total} / 20 · เท่ากับ ★ {avg})",
+    "strip_aspects": "ค่าเฉลี่ยรายด้านตลอด {count} เดือน (ตรงกับตารางฝั่งซ้าย)",
+    "colTerminology": "ศัพท์",
+    "colPunctuality": "ตรงเวลา",
+    "noIssues": "ไม่มีประเด็นที่ควรปรับปรุง"
   }
 }
```

</details>

<details>
<summary><code>shared/locales/en.json</code> [MOD] (+89 / -19)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/en.json b/src/examples/customize/shared/locales/en.json
index 15f8739..4f0f0f8 100644
--- a/src/examples/customize/shared/locales/en.json
+++ b/src/examples/customize/shared/locales/en.json
@@ -30,7 +30,6 @@
     "toastSuccess": "Success",
     "toastWarn": "Warning",
     "today": "Today",
-    "topStrength": "Top Strength",
     "underFiveHoursPerDay": "< 5 hrs/day",
     "viewFullSchedule": "View full booking schedule →",
     "withinNormal": "Within normal range"
@@ -235,15 +234,14 @@
     "formSubtitle": "Please rate honestly to support coaching and performance reviews",
     "submittedTag": "Submitted",
     "overallTitle": "Overall Satisfaction (Auto-calculated)",
-    "overallSubtitle": "Average score across all 4 evaluation criteria",
+    "overallSubtitle": "Average score across all evaluation criteria",
     "overallAria": "Overall satisfaction score",
     "badgeExcellent": "Excellent ({score} / 5)",
     "badgeGood": "Good ({score} / 5)",
     "badgeAverage": "Average ({score} / 5)",
     "badgeImprove": "Needs improvement ({score} / 5)",
     "criteriaHeading": "Criteria Ratings (Used for individual performance analysis)",
-    "strengthsHeading": "Key Strengths (Select all that apply)",
-    "improvementsHeading": "Areas to Improve (Optional)",
+    "improvementsHeading": "Areas to Improve (Select all that apply · Optional)",
     "commentHeading": "Additional Comments & Suggestions for Manager (Optional)",
     "commentPlaceholder": "Share observations or suggestions about the interpreter's performance...",
     "anonymousLabel": "Submit anonymously (hides evaluator name and booking code from both interpreter and manager)",
@@ -274,31 +272,33 @@
     "subtitle": "'Anonymous' entries hide the evaluator name and booking code from both interpreters and managers.",
     "latestBadge": "Latest {shown}/{total}",
     "quote": "“{text}”",
-    "improvePrefix": "Improve: {tag}"
-  },
-  "FeedbackCriteriaPanel": {
-    "title": "Average Score by Criterion (4 Areas) & Tag Summary",
-    "subtitle": "Calculated from {count} evaluations in {month} (out of 5.0)",
-    "scoreAria": "{label} {score} out of 5",
-    "topStrengthsTitle": "Top Client-Praised Strengths (Top Tags)",
-    "topImprovementsTitle": "Areas for Improvement (From Evaluations)"
+    "improvePrefix": "Improve: {tag}",
+    "titlePerson": "Latest Comments · {name}",
+    "personBadge": "{name} · {shown}/{total}",
+    "emptyPerson": "No comments for {name} in this period",
+    "emptyTeam": "No comments in this period"
   },
   "FeedbackTable": {
-    "title": "Individual Evaluation Summary ({month})",
-    "subtitle": "Client average ratings across 4 criteria with top strength and improvement tags",
+    "title": "Individual Evaluation Summary ({count} months)",
+    "subtitle": "Average ratings across 4 criteria with the top improvement area ({range}) · Click a row for the individual chart",
     "totalEvaluations": "{count} evaluations",
     "reviewsCount": "{count} reviews",
     "colTerminology": "Terms",
     "colPunctuality": "Punctual",
     "colTopImprovement": "To Improve",
     "noIssues": "— No issues",
-    "teamFooter": "Team avg ({staffCount} interpreters · {reviews} reviews)"
+    "teamFooter": "Team avg ({staffCount} interpreters · {reviews} reviews)",
+    "backToTeam": "Team overview",
+    "footerTop": "Top: {tag}"
   },
   "InterpreterFeedback": {
-    "sectionAria": "Interpreter Evaluation & Feedback Summary ({month})",
-    "monthGroupAria": "Select month",
+    "sectionAria": "Interpreter Evaluation & Feedback Summary ({period})",
     "legendAria": "Evaluation score legend",
-    "exportNotice": "Exported {fileName} ({count} rows)"
+    "exportNotice": "Exported {fileName} ({count} rows)",
+    "periodGroupAria": "Select period",
+    "periodLabel": "{range} ({count} months)",
+    "prevPeriod": "Previous period",
+    "nextPeriod": "Next period"
   },
   "feedbackMetrics": {
     "anonymous": "Anonymous",
@@ -721,7 +721,25 @@
     "confirmRemovePhotoSub": "The current profile photo will be cleared.",
     "confirmRemovePhotoMeta": "Your initials avatar will be displayed after saving the profile.",
     "confirmRemovePhotoDesc": "You can upload a new photo anytime, or cancel before saving to keep the previous image.",
-    "confirmRemovePhotoBtn": "Remove Photo"
+    "confirmRemovePhotoBtn": "Remove Photo",
+    "criterionTitleRequired": "Please enter a criterion name.",
+    "improvementLabelRequired": "Please enter an improvement option.",
+    "evaluationDuplicateNotice": "\"{name}\" is already in the list.",
+    "evaluationLastCriterionNotice": "Keep at least one evaluation criterion.",
+    "evaluationSavedNotice": "Saved the evaluation form ({criteria} criteria · {improvements} options).",
+    "confirmRemoveCriterionTitle": "Remove Evaluation Criterion?",
+    "confirmRemoveCriterionSub": "This criterion will be removed from the evaluation form.",
+    "confirmRemoveCriterionBtn": "Remove Criterion",
+    "confirmRemoveImprovementTitle": "Remove Improvement Option?",
+    "confirmRemoveImprovementSub": "This option will be removed from the evaluation form.",
+    "confirmRemoveImprovementBtn": "Remove Option",
+    "confirmEvaluationDraftDesc": "Applies to the customer evaluation page after you save the form. Past scores are not affected.",
+    "confirmResetEvaluationTitle": "Reset the Evaluation Form?",
+    "confirmResetEvaluationSub": "All criteria and options will return to their defaults.",
+    "confirmResetEvaluationTarget": "Interpreter evaluation form",
+    "confirmResetEvaluationMeta": "Defaults: {criteria} criteria · {improvements} options",
+    "confirmResetEvaluationDesc": "Unsaved edits will be lost. The reset applies to the evaluation page after you save the form.",
+    "confirmResetEvaluationBtn": "Reset"
   },
   "LunchSlotCard": {
     "heading": "Lunch Slot",
@@ -786,5 +804,57 @@
     "saveBtn": "Save Profile",
     "cancelBtn": "Discard Changes",
     "updatedPrefix": "Last updated: {time}"
+  },
+  "EvaluationFormSettingsCard": {
+    "heading": "Interpreter Evaluation Questions",
+    "subtitle": "Add, remove, or edit the star-rated criteria and improvement options shown on the customer evaluation page",
+    "countBadge": "{criteria} criteria · {improvements} improvement options",
+    "criteriaHeading": "Criteria Ratings (1–5 stars)",
+    "criteriaCount": "{count} criteria",
+    "criterionTitlePlaceholder": "New criterion name...",
+    "criterionTitleAria": "Criterion name",
+    "criterionDescPlaceholder": "Scoring guidance (e.g. accuracy, clarity)...",
+    "criterionDescAria": "Scoring guidance",
+    "addCriterionBtn": "Add Criterion",
+    "improvementsHeading": "Areas to Improve (Multiple choice)",
+    "improvementsCount": "{count} options",
+    "improvementPlaceholder": "New improvement option...",
+    "improvementAria": "Improvement option",
+    "addImprovementBtn": "Add Option",
+    "improvementsEmpty": "No improvement options yet",
+    "editBtn": "Edit",
+    "editAria": "Edit {name}",
+    "deleteBtn": "Delete",
+    "deleteAria": "Delete {name}",
+    "applyBtn": "Apply",
+    "footerNote": "Changes apply to the customer evaluation page as soon as you save (past scores are not affected)",
+    "resetBtn": "Reset to Defaults",
+    "saveBtn": "Save Evaluation Form"
+  },
+  "FeedbackTrendPanel": {
+    "viewAria": "Chart type",
+    "viewBar": "Bar Chart",
+    "viewStacked": "Stacked Bar",
+    "viewAspects": "By Criterion",
+    "title_overview": "Team Rating Trend ({count} months)",
+    "title_bar": "{name} · Rating Trend ({count} months)",
+    "title_stacked": "{name} · Combined 4 Criteria ({count} months)",
+    "title_aspects": "{name} · Rating by Criterion ({count} months)",
+    "subtitle_overview": "Monthly average {range} ({reviews} reviews) · Click an interpreter to see their trend",
+    "subtitle_bar": "{reviews} reviews ({range}) · Avg ★ {avg} vs team {teamAvg}",
+    "subtitle_stacked": "Monthly criteria scores stacked (out of 20 · {range})",
+    "subtitle_aspects": "Monthly trend across the 4 criteria ({range})",
+    "avgPill": "{score} avg",
+    "excellentLine": "Excellent {score}",
+    "teamLine": "Team avg {score}",
+    "scoreUnit": "Points",
+    "totalLabel": "Total",
+    "strip_overview": "Top Areas for Improvement ({count} months)",
+    "strip_bar": "Areas for Improvement · {name} ({count} months)",
+    "strip_stacked": "4 criteria (average total {total} / 20 · equals ★ {avg})",
+    "strip_aspects": "{count}-month average by criterion (matches the table)",
+    "colTerminology": "Terms",
+    "colPunctuality": "Punctual",
+    "noIssues": "No improvement areas reported"
   }
 }
```

</details>

<details>
<summary><code>shared/locales/ja.json</code> [MOD] (+89 / -19)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/ja.json b/src/examples/customize/shared/locales/ja.json
index 844cd35..0ece2ef 100644
--- a/src/examples/customize/shared/locales/ja.json
+++ b/src/examples/customize/shared/locales/ja.json
@@ -30,7 +30,6 @@
     "toastSuccess": "完了",
     "toastWarn": "注意",
     "today": "今日",
-    "topStrength": "主な強み",
     "underFiveHoursPerDay": "5時間未満/日",
     "viewFullSchedule": "予約スケジュール全体を見る →",
     "withinNormal": "適正範囲内"
@@ -235,15 +234,14 @@
     "formSubtitle": "今後の品質向上と人事評価のため、率直な評価をご入力ください",
     "submittedTag": "評価送信済み",
     "overallTitle": "総合満足度（自動計算）",
-    "overallSubtitle": "4つの評価項目の平均スコア",
+    "overallSubtitle": "すべての評価項目の平均スコア",
     "overallAria": "総合満足度スコア",
     "badgeExcellent": "非常に良い ({score} / 5)",
     "badgeGood": "良い ({score} / 5)",
     "badgeAverage": "普通 ({score} / 5)",
     "badgeImprove": "要改善 ({score} / 5)",
     "criteriaHeading": "項目別評価（個人パフォーマンス分析に使用）",
-    "strengthsHeading": "良かった点（複数選択可）",
-    "improvementsHeading": "改善してほしい点（任意）",
+    "improvementsHeading": "改善してほしい点（複数選択可・任意）",
     "commentHeading": "管理者への追加コメント・ご提案（任意）",
     "commentPlaceholder": "通訳者の対応に関する気づきやご提案をご記入ください...",
     "anonymousLabel": "匿名で評価を送信する（通訳者・管理者の双方に評価者名と予約コードを非表示にします）",
@@ -274,31 +272,33 @@
     "subtitle": "「匿名」の回答は、通訳者・管理者の双方に対して評価者名と予約コードを非表示にします。",
     "latestBadge": "最新 {shown}/{total}件",
     "quote": "「{text}」",
-    "improvePrefix": "改善: {tag}"
-  },
-  "FeedbackCriteriaPanel": {
-    "title": "項目別平均スコア（4項目）とタグ集計",
-    "subtitle": "{month}の{count}件の評価から算出（5.0点満点）",
-    "scoreAria": "{label} 5点中 {score}",
-    "topStrengthsTitle": "クライアントから高評価の強み（上位タグ）",
-    "topImprovementsTitle": "改善が望まれる点（評価より）"
+    "improvePrefix": "改善: {tag}",
+    "titlePerson": "最新コメント · {name}",
+    "personBadge": "{name} · {shown}/{total}件",
+    "emptyPerson": "この期間の {name} へのコメントはありません",
+    "emptyTeam": "この期間のコメントはありません"
   },
   "FeedbackTable": {
-    "title": "個人別評価サマリー（{month}）",
-    "subtitle": "クライアント評価の平均スコア（4項目）と主な強み・改善タグ",
+    "title": "個人別評価サマリー（{count}か月）",
+    "subtitle": "4項目の平均スコアと主な改善点（{range}）· 行をクリックすると個人別グラフを表示",
     "totalEvaluations": "{count}件の評価",
     "reviewsCount": "{count}件のレビュー",
     "colTerminology": "専門用語",
     "colPunctuality": "時間厳守",
     "colTopImprovement": "改善点",
     "noIssues": "— 特になし",
-    "teamFooter": "チーム平均（{staffCount}名 · {reviews}件）"
+    "teamFooter": "チーム平均（{staffCount}名 · {reviews}件）",
+    "backToTeam": "チーム全体",
+    "footerTop": "最多: {tag}"
   },
   "InterpreterFeedback": {
-    "sectionAria": "通訳評価・フィードバック集計（{month}）",
-    "monthGroupAria": "月を選択",
+    "sectionAria": "通訳評価・フィードバック集計（{period}）",
     "legendAria": "評価スコアの凡例",
-    "exportNotice": "{fileName} をエクスポートしました（{count}件）"
+    "exportNotice": "{fileName} をエクスポートしました（{count}件）",
+    "periodGroupAria": "期間を選択",
+    "periodLabel": "{range}（{count}か月）",
+    "prevPeriod": "前の期間",
+    "nextPeriod": "次の期間"
   },
   "feedbackMetrics": {
     "anonymous": "匿名",
@@ -721,7 +721,25 @@
     "confirmRemovePhotoSub": "現在のプロフィール写真がクリアされます。",
     "confirmRemovePhotoMeta": "プロフィールを保存するとイニシャルアバターが表示されます。",
     "confirmRemovePhotoDesc": "いつでも新しい写真をアップロードできます。保存前にキャンセルすれば元の画像に戻せます。",
-    "confirmRemovePhotoBtn": "写真を削除"
+    "confirmRemovePhotoBtn": "写真を削除",
+    "criterionTitleRequired": "評価項目名を入力してください",
+    "improvementLabelRequired": "改善点の選択肢を入力してください",
+    "evaluationDuplicateNotice": "「{name}」はすでに登録されています",
+    "evaluationLastCriterionNotice": "評価項目は1つ以上必要です",
+    "evaluationSavedNotice": "評価フォームを保存しました（{criteria}項目・選択肢{improvements}件）",
+    "confirmRemoveCriterionTitle": "評価項目を削除しますか？",
+    "confirmRemoveCriterionSub": "この項目は評価フォームから削除されます。",
+    "confirmRemoveCriterionBtn": "項目を削除",
+    "confirmRemoveImprovementTitle": "選択肢を削除しますか？",
+    "confirmRemoveImprovementSub": "この選択肢は評価フォームから削除されます。",
+    "confirmRemoveImprovementBtn": "選択肢を削除",
+    "confirmEvaluationDraftDesc": "評価フォームを保存すると顧客の評価画面に反映されます（過去のスコアには影響しません）。",
+    "confirmResetEvaluationTitle": "評価フォームをリセットしますか？",
+    "confirmResetEvaluationSub": "すべての項目と選択肢が初期設定に戻ります。",
+    "confirmResetEvaluationTarget": "通訳評価フォーム",
+    "confirmResetEvaluationMeta": "初期設定: {criteria}項目・選択肢{improvements}件",
+    "confirmResetEvaluationDesc": "未保存の変更は失われます。フォームを保存すると評価画面に反映されます。",
+    "confirmResetEvaluationBtn": "リセット"
   },
   "LunchSlotCard": {
     "heading": "昼休み枠の管理",
@@ -786,5 +804,57 @@
     "saveBtn": "プロフィールを保存",
     "cancelBtn": "変更を破棄",
     "updatedPrefix": "最終更新: {time}"
+  },
+  "EvaluationFormSettingsCard": {
+    "heading": "通訳評価フォームの質問管理",
+    "subtitle": "顧客の通訳評価画面に表示される星評価の項目と改善点の選択肢を追加・削除・編集します",
+    "countBadge": "評価項目 {criteria}件・改善点 {improvements}件",
+    "criteriaHeading": "項目別評価（星1〜5）",
+    "criteriaCount": "{count}項目",
+    "criterionTitlePlaceholder": "新しい評価項目名...",
+    "criterionTitleAria": "評価項目名",
+    "criterionDescPlaceholder": "採点基準の説明（例：正確さ、明瞭さ）...",
+    "criterionDescAria": "採点基準の説明",
+    "addCriterionBtn": "項目を追加",
+    "improvementsHeading": "改善してほしい点（複数選択可）",
+    "improvementsCount": "{count}件",
+    "improvementPlaceholder": "新しい改善点の選択肢...",
+    "improvementAria": "改善点の選択肢",
+    "addImprovementBtn": "選択肢を追加",
+    "improvementsEmpty": "改善点の選択肢はまだありません",
+    "editBtn": "編集",
+    "editAria": "{name} を編集",
+    "deleteBtn": "削除",
+    "deleteAria": "{name} を削除",
+    "applyBtn": "適用",
+    "footerNote": "保存するとすぐに顧客の評価画面へ反映されます（過去のスコアには影響しません）",
+    "resetBtn": "初期設定に戻す",
+    "saveBtn": "評価フォームを保存"
+  },
+  "FeedbackTrendPanel": {
+    "viewAria": "グラフの種類",
+    "viewBar": "棒グラフ",
+    "viewStacked": "積み上げ",
+    "viewAspects": "項目別",
+    "title_overview": "チーム評価の推移（{count}か月）",
+    "title_bar": "{name} · スコア推移（{count}か月）",
+    "title_stacked": "{name} · 4項目の合計（{count}か月）",
+    "title_aspects": "{name} · 項目別スコア（{count}か月）",
+    "subtitle_overview": "月別平均 {range}（{reviews}件）· 行をクリックすると個人別を表示",
+    "subtitle_bar": "{reviews}件（{range}）· 平均 ★ {avg} / チーム平均 {teamAvg}",
+    "subtitle_stacked": "月別の項目スコア積み上げ（20点満点 · {range}）",
+    "subtitle_aspects": "4つの評価項目の月別推移（{range}）",
+    "avgPill": "平均 {score}",
+    "excellentLine": "非常に良い {score}",
+    "teamLine": "チーム平均 {score}",
+    "scoreUnit": "点",
+    "totalLabel": "合計",
+    "strip_overview": "改善点の上位（{count}か月）",
+    "strip_bar": "{name} の改善点（{count}か月）",
+    "strip_stacked": "4項目の内訳（平均合計 {total} / 20 · ★ {avg}）",
+    "strip_aspects": "{count}か月の項目別平均（表と同じ値）",
+    "colTerminology": "専門用語",
+    "colPunctuality": "時間厳守",
+    "noIssues": "特に改善点はありません"
   }
 }
```

</details>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+103 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index d318133..995ecb7 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -5,6 +5,7 @@ import ConfirmActionDialog from '../shared/ConfirmActionDialog.vue'
 import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
 import '../shared/tokens.css'
 import ActingManagerCard from './ActingManagerCard.vue'
+import EvaluationFormSettingsCard from './EvaluationFormSettingsCard.vue'
 import LunchSlotCard from './LunchSlotCard.vue'
 import ProfileSettingsCard from './ProfileSettingsCard.vue'
 import SpecialHolidaysCard from './SpecialHolidaysCard.vue'
@@ -25,6 +26,13 @@ const props = defineProps({
     type: Object,
     default: () => ({ displayName: '', email: '', role: '', photoUrl: '', updatedTimeLabel: '' }),
   },
+  /**
+   * แบบประเมินล่ามที่ใช้งานอยู่ { criteria: { id, title, description }[], improvements: { id, label }[] }
+   * (title / description / label เป็นข้อความธรรมดา หรือ { th, en, ja })
+   */
+  initialEvaluationForm: { type: Object, default: () => ({ criteria: [], improvements: [] }) },
+  /** แบบประเมินที่ใช้เมื่อกด "รีเซ็ตค่าเริ่มต้น" (ไม่ส่งมา = กลับไปเป็นค่าที่บันทึกล่าสุด) */
+  defaultEvaluationForm: { type: Object, default: null },
   /** รายชื่อล่ามที่สามารถมอบหมายเป็นผู้จัดการชั่วคราวได้ */
   staffList: { type: Array, default: () => [] },
   /**
@@ -35,7 +43,7 @@ const props = defineProps({
   /**
    * ฟังก์ชัน async สำหรับบันทึกจริง (ไม่บังคับ) — ถ้าส่งมา หน้าจอจะรอผลก่อนอัปเดต
    * และแสดงข้อความ "บันทึกไม่สำเร็จ" ถ้าฟังก์ชัน throw
-   * { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile }
+   * { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile, saveEvaluationForm }
    */
   actions: { type: Object, default: null },
   /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลตั้งต้นจาก API */
@@ -50,6 +58,7 @@ const emit = defineEmits([
   'save-delegation',
   'revoke-delegation',
   'save-profile',
+  'save-evaluation-form',
   'action-error',
 ])
 
@@ -100,11 +109,27 @@ const {
   removeProfilePhoto,
   cancelProfileDraft,
   saveProfile,
+  evaluationDraft,
+  isEvaluationFormDirty,
+  newCriterionTitle,
+  newCriterionDescription,
+  newImprovementLabel,
+  addCriterion,
+  updateCriterion,
+  removeCriterion,
+  addImprovement,
+  updateImprovement,
+  removeImprovement,
+  evaluationResetForm,
+  resetEvaluationForm,
+  saveEvaluationForm,
 } = useInterpreterSettings({
   initialLunchSlotId: props.initialLunchSlotId,
   initialHolidays: props.initialHolidays,
   initialDelegation: props.initialDelegation,
   initialProfile: props.initialProfile,
+  initialEvaluationForm: props.initialEvaluationForm,
+  defaultEvaluationForm: toRef(props, 'defaultEvaluationForm'),
   staffList: toRef(props, 'staffList'),
   lunchSlots: toRef(props, 'lunchSlots'),
   formDefaults: props.formDefaults,
@@ -116,6 +141,7 @@ const {
   onSaveDelegation: payload => emit('save-delegation', payload),
   onRevokeDelegation: payload => emit('revoke-delegation', payload),
   onSaveProfile: payload => emit('save-profile', payload),
+  onSaveEvaluationForm: payload => emit('save-evaluation-form', payload),
   onActionError: payload => emit('action-error', payload),
 })
 
@@ -131,8 +157,8 @@ watch(notice, (next) => {
   clearNotice()
 })
 
-// === Dialog ยืนยันก่อนดำเนินการที่อันตราย (ลบวันหยุด / ยกเลิกผู้จัดการชั่วคราว / ลบรูปโปรไฟล์) ===
-const pendingConfirm = ref(null) // { kind: 'remove-holiday' | 'revoke-delegation' | 'remove-photo', id?, title, subtitle, targetTitle, targetMeta, targetIcon, warningDesc, confirmLabel }
+// === Dialog ยืนยันก่อนดำเนินการที่อันตราย (ลบวันหยุด / ยกเลิกผู้จัดการชั่วคราว / ลบรูปโปรไฟล์ / ลบคำถามหรือรีเซ็ตแบบประเมิน) ===
+const pendingConfirm = ref(null) // { kind, id?, title, subtitle, targetTitle, targetMeta, targetIcon, warningDesc, confirmLabel }
 const confirmVisible = computed({
   get: () => Boolean(pendingConfirm.value),
   set: (value) => {
@@ -196,6 +222,53 @@ function requestRemoveProfilePhoto() {
   }
 }
 
+function requestRemoveCriterion(id) {
+  const target = evaluationDraft.value.criteria.find(item => item.id === id)
+  if (!target) return
+  pendingConfirm.value = {
+    kind: 'remove-criterion',
+    id,
+    title: t('confirmRemoveCriterionTitle'),
+    subtitle: t('confirmRemoveCriterionSub'),
+    targetTitle: resolveLocalizedText(target.title),
+    targetMeta: resolveLocalizedText(target.description),
+    targetIcon: 'bi-star',
+    warningDesc: t('confirmEvaluationDraftDesc'),
+    confirmLabel: t('confirmRemoveCriterionBtn'),
+  }
+}
+
+function requestRemoveImprovement(id) {
+  const target = evaluationDraft.value.improvements.find(item => item.id === id)
+  if (!target) return
+  pendingConfirm.value = {
+    kind: 'remove-improvement',
+    id,
+    title: t('confirmRemoveImprovementTitle'),
+    subtitle: t('confirmRemoveImprovementSub'),
+    targetTitle: resolveLocalizedText(target.label),
+    targetIcon: 'bi-lightbulb',
+    warningDesc: t('confirmEvaluationDraftDesc'),
+    confirmLabel: t('confirmRemoveImprovementBtn'),
+  }
+}
+
+function requestResetEvaluationForm() {
+  pendingConfirm.value = {
+    kind: 'reset-evaluation-form',
+    title: t('confirmResetEvaluationTitle'),
+    subtitle: t('confirmResetEvaluationSub'),
+    targetTitle: t('confirmResetEvaluationTarget'),
+    targetMeta: t('confirmResetEvaluationMeta', {
+      criteria: evaluationResetForm.value.criteria.length,
+      improvements: evaluationResetForm.value.improvements.length,
+    }),
+    targetIcon: 'bi-arrow-counterclockwise',
+    warningDesc: t('confirmResetEvaluationDesc'),
+    confirmLabel: t('confirmResetEvaluationBtn'),
+  }
+}
+
 async function executePendingConfirm() {
   const current = pendingConfirm.value
   if (!current) return
@@ -205,6 +278,12 @@ async function executePendingConfirm() {
     await revokeDelegation()
   } else if (current.kind === 'remove-photo') {
     removeProfilePhoto()
+  } else if (current.kind === 'remove-criterion') {
+    removeCriterion(current.id)
+  } else if (current.kind === 'remove-improvement') {
+    removeImprovement(current.id)
+  } else if (current.kind === 'reset-evaluation-form') {
+    resetEvaluationForm()
   }
   pendingConfirm.value = null
 }
@@ -217,6 +296,7 @@ watch(() => props.loading, (isLoading, wasLoading) => {
       initialHolidays: props.initialHolidays,
       initialDelegation: props.initialDelegation,
       initialProfile: props.initialProfile,
+      initialEvaluationForm: props.initialEvaluationForm,
     })
   }
 })
@@ -284,6 +364,26 @@ watch(() => props.loading, (isLoading, wasLoading) => {
       </div>
     </div>
 
+    <!-- การ์ดแบบประเมินล่ามเต็มความกว้างใต้กริดหลัก -->
+    <EvaluationFormSettingsCard
+      v-model:new-criterion-title="newCriterionTitle"
+      v-model:new-criterion-description="newCriterionDescription"
+      v-model:new-improvement-label="newImprovementLabel"
+      :criteria="evaluationDraft.criteria"
+      :improvements="evaluationDraft.improvements"
+      :dirty="isEvaluationFormDirty"
+      :saving="pending.evaluationForm"
+      :loading="loading"
+      @add-criterion="addCriterion"
+      @update-criterion="updateCriterion"
+      @remove-criterion="requestRemoveCriterion"
+      @add-improvement="addImprovement"
+      @update-improvement="updateImprovement"
+      @remove-improvement="requestRemoveImprovement"
+      @reset="requestResetEvaluationForm"
+      @save="saveEvaluationForm"
+    />
+
     <ConfirmActionDialog
       v-model:visible="confirmVisible"
       :title="pendingConfirm?.title || ''"
```

</details>

<details>
<summary><code>interpreter-settings/EvaluationFormSettingsCard.vue</code> [NEW] (+443 / -0)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/EvaluationFormSettingsCard.vue b/src/examples/customize/interpreter-settings/EvaluationFormSettingsCard.vue
new file mode 100644
index 0000000..2bd9202
--- /dev/null
+++ b/src/examples/customize/interpreter-settings/EvaluationFormSettingsCard.vue
@@ -0,0 +1,443 @@
+<script setup>
+import { computed, ref, watch } from 'vue'
+import Button from 'primevue/button'
+import InputText from 'primevue/inputtext'
+import Skeleton from 'primevue/skeleton'
+import Tag from 'primevue/tag'
+import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
+import { hasDuplicateText, resolveLocalizedText } from './settingsHelpers.js'
+
+const props = defineProps({
+  /** หัวข้อประเมินรายด้านฉบับร่าง ({ id, title, description }[]) */
+  criteria: { type: Array, required: true },
+  /** ตัวเลือกสิ่งที่ควรปรับปรุงฉบับร่าง ({ id, label }[]) */
+  improvements: { type: Array, required: true },
+  /** มีการแก้ไขที่ยังไม่บันทึก */
+  dirty: { type: Boolean, default: false },
+  /** กำลังบันทึกแบบประเมิน */
+  saving: { type: Boolean, default: false },
+  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
+  loading: { type: Boolean, default: false },
+})
+
+const newCriterionTitle = defineModel('newCriterionTitle', { type: String, default: '' })
+const newCriterionDescription = defineModel('newCriterionDescription', { type: String, default: '' })
+const newImprovementLabel = defineModel('newImprovementLabel', { type: String, default: '' })
+
+const emit = defineEmits([
+  'add-criterion',
+  'update-criterion',
+  'remove-criterion',
+  'add-improvement',
+  'update-improvement',
+  'remove-improvement',
+  'reset',
+  'save',
+])
+
+const t = createTranslator('EvaluationFormSettingsCard')
+
+const localizedCriteria = computed(() =>
+  props.criteria.map(item => ({
+    id: item.id,
+    title: resolveLocalizedText(item.title, customizeLocale.value),
+    description: resolveLocalizedText(item.description, customizeLocale.value),
+  })),
+)
+const localizedImprovements = computed(() =>
+  props.improvements.map(item => ({
+    id: item.id,
+    label: resolveLocalizedText(item.label, customizeLocale.value),
+  })),
+)
+
+// === แก้ไขในแถว (ทีละรายการ) ===
+const editing = ref(null) // { kind: 'criterion' | 'improvement', id, text, description }
+
+const editInvalid = computed(() => {
+  if (!editing.value) return false
+  const { kind, id, text } = editing.value
+  if (!text.trim()) return true
+  return kind === 'criterion'
+    ? hasDuplicateText(props.criteria, 'title', text, id)
+    : hasDuplicateText(props.improvements, 'label', text, id)
+})
+
+// โฟกัสช่องแรกเมื่อเปิดโหมดแก้ไข
+const vFocus = { mounted: el => el.focus() }
+
+const isEditing = (kind, id) => editing.value?.kind === kind && editing.value.id === id
+
+function startEditCriterion(item) {
+  editing.value = { kind: 'criterion', id: item.id, text: item.title, description: item.description }
+}
+
+function startEditImprovement(item) {
+  editing.value = { kind: 'improvement', id: item.id, text: item.label, description: '' }
+}
+
+function applyEdit() {
+  if (!editing.value || editInvalid.value) return
+  const { kind, id, text, description } = editing.value
+  if (kind === 'criterion') emit('update-criterion', { id, title: text, description })
+  else emit('update-improvement', { id, label: text })
+  editing.value = null
+}
+
+// ปิดช่องแก้ไขเมื่อรายการนั้นถูกลบ รีเซ็ต หรือเปลี่ยนภาษาระหว่างแก้
+watch([() => props.criteria, () => props.improvements, customizeLocale], () => {
+  editing.value = null
+})
+</script>
+
+<template>
+  <section class="settings-card eval-form-card bg-white border rounded-3" :aria-label="t('heading')" :aria-busy="loading">
+    <template v-if="loading">
+      <div class="eval-form-body">
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
+          <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
+            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
+            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+              <Skeleton width="12rem" height="1.15rem" border-radius="0.4rem" />
+              <Skeleton width="min(32rem, 90%)" height="0.82rem" border-radius="0.35rem" />
+            </div>
+          </div>
+          <Skeleton width="min(18rem, 60%)" height="1.55rem" border-radius="999px" />
+        </div>
+        <div class="eval-form-grid">
+          <div v-for="panel in 2" :key="panel" class="eval-panel d-flex flex-column gap-2 rounded-3 p-3">
+            <Skeleton width="55%" height="1rem" border-radius="0.35rem" />
+            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+            <Skeleton v-for="n in 4" :key="n" width="100%" height="3rem" border-radius="0.5rem" />
+          </div>
+        </div>
+      </div>
+      <div class="settings-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
+        <Skeleton width="min(26rem, 60%)" height="0.85rem" border-radius="0.35rem" />
+        <Skeleton width="15rem" height="2.15rem" border-radius="0.5rem" />
+      </div>
+    </template>
+
+    <template v-else>
+      <div class="eval-form-body">
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
+          <div class="d-flex align-items-start gap-2 min-w-0">
+            <span class="cz-section-icon" data-tone="pending" aria-hidden="true">
+              <i class="bi bi-ui-checks"></i>
+            </span>
+            <div class="min-w-0">
+              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+            </div>
+          </div>
+          <Tag
+            :value="t('countBadge', { criteria: criteria.length, improvements: improvements.length })"
+            class="status-pill"
+            data-tone="primary"
+          />
+        </div>
+
+        <div class="eval-form-grid">
+          <!-- ซ้าย: หัวข้อประเมินรายด้านแบบดาว -->
+          <div class="eval-panel rounded-3 p-3">
+            <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
+              <h4 class="eval-panel-title fw-bold mb-0">
+                <i class="bi bi-star-fill me-1 star-icon" aria-hidden="true"></i>{{ t('criteriaHeading') }}
+              </h4>
+              <Tag :value="t('criteriaCount', { count: criteria.length })" class="status-pill flex-shrink-0" data-tone="primary" data-dot="false" />
+            </div>
+
+            <form class="criterion-add-form mb-3" @submit.prevent="emit('add-criterion')">
+              <InputText
+                v-model="newCriterionTitle"
+                class="w-100 min-w-0"
+                :placeholder="t('criterionTitlePlaceholder')"
+                :aria-label="t('criterionTitleAria')"
+              />
+              <InputText
+                v-model="newCriterionDescription"
+                class="w-100 min-w-0"
+                :placeholder="t('criterionDescPlaceholder')"
+                :aria-label="t('criterionDescAria')"
+              />
+              <Button type="submit" size="small" class="eval-add-btn" :label="t('addCriterionBtn')">
+                <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
+              </Button>
+            </form>
+
+            <ol class="list-unstyled d-grid gap-2 mb-0">
+              <li v-for="(item, index) in localizedCriteria" :key="item.id" class="eval-item rounded-3 px-3 py-2">
+                <form v-if="isEditing('criterion', item.id)" class="d-flex align-items-center flex-wrap gap-2" @submit.prevent="applyEdit">
+                  <span class="eval-index flex-shrink-0" aria-hidden="true">{{ index + 1 }}</span>
+                  <div class="criterion-edit-fields flex-grow-1 min-w-0">
+                    <InputText v-model="editing.text" v-focus class="w-100" :invalid="editInvalid" :aria-label="t('criterionTitleAria')" @keydown.esc.stop="editing = null" />
+                    <InputText v-model="editing.description" class="w-100" :aria-label="t('criterionDescAria')" @keydown.esc.stop="editing = null" />
+                  </div>
+                  <div class="d-flex gap-2 ms-auto">
+                    <Button type="button" size="small" class="btn-plain eval-row-btn" :label="t('cancel')" @click="editing = null" />
+                    <Button type="submit" size="small" class="eval-row-btn" :label="t('applyBtn')" :disabled="editInvalid" />
+                  </div>
+                </form>
+
+                <div v-else class="d-flex align-items-center flex-wrap gap-2">
+                  <span class="eval-index flex-shrink-0" aria-hidden="true">{{ index + 1 }}</span>
+                  <div class="eval-item-text flex-grow-1 min-w-0">
+                    <div class="eval-item-title fw-semibold">{{ item.title }}</div>
+                    <div v-if="item.description" class="eval-item-sub">{{ item.description }}</div>
+                  </div>
+                  <div class="d-flex align-items-center gap-2 ms-auto flex-shrink-0">
+                    <span class="star-scale rounded-pill text-nowrap" aria-hidden="true">
+                      <i v-for="n in 5" :key="n" class="bi bi-star-fill"></i>
+                      <span class="ms-1">1–5</span>
+                    </span>
+                    <Button
+                      type="button"
+                      size="small"
+                      class="btn-plain eval-row-btn"
+                      :label="t('editBtn')"
+                      :aria-label="t('editAria', { name: item.title })"
+                      @click="startEditCriterion(item)"
+                    />
+                    <Button
+                      type="button"
+                      size="small"
+                      class="btn-outline-danger-soft eval-row-btn"
+                      :label="t('deleteBtn')"
+                      :aria-label="t('deleteAria', { name: item.title })"
+                      :disabled="criteria.length <= 1"
+                      @click="emit('remove-criterion', item.id)"
+                    />
+                  </div>
+                </div>
+              </li>
+            </ol>
+          </div>
+
+          <!-- ขวา: ตัวเลือกสิ่งที่ควรปรับปรุง -->
+          <div class="eval-panel rounded-3 p-3">
+            <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
+              <h4 class="eval-panel-title fw-bold mb-0">
+                <i class="bi bi-lightbulb-fill me-1 star-icon" aria-hidden="true"></i>{{ t('improvementsHeading') }}
+              </h4>
+              <Tag :value="t('improvementsCount', { count: improvements.length })" class="status-pill flex-shrink-0" data-tone="pending" data-dot="false" />
+            </div>
+
+            <form class="improvement-add-form mb-3" @submit.prevent="emit('add-improvement')">
+              <InputText
+                v-model="newImprovementLabel"
+                class="w-100 min-w-0"
+                :placeholder="t('improvementPlaceholder')"
+                :aria-label="t('improvementAria')"
+              />
+              <Button type="submit" size="small" class="eval-add-btn" :label="t('addImprovementBtn')">
+                <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
+              </Button>
+            </form>
+
+            <ul v-if="localizedImprovements.length" class="list-unstyled d-grid gap-2 mb-0">
+              <li v-for="item in localizedImprovements" :key="item.id" class="eval-item rounded-3 px-3 py-2">
+                <form v-if="isEditing('improvement', item.id)" class="d-flex align-items-center flex-wrap gap-2" @submit.prevent="applyEdit">
+                  <InputText v-model="editing.text" class="improvement-edit-input flex-grow-1 min-w-0" v-focus :invalid="editInvalid" :aria-label="t('improvementAria')" @keydown.esc.stop="editing = null" />
+                  <div class="d-flex gap-2 ms-auto">
+                    <Button type="button" size="small" class="btn-plain eval-row-btn" :label="t('cancel')" @click="editing = null" />
+                    <Button type="submit" size="small" class="eval-row-btn" :label="t('applyBtn')" :disabled="editInvalid" />
+                  </div>
+                </form>
+
+                <div v-else class="d-flex align-items-center flex-wrap gap-2">
+                  <span class="improvement-chip rounded-pill fw-semibold min-w-0 text-break">✓ {{ item.label }}</span>
+                  <div class="d-flex align-items-center gap-2 ms-auto flex-shrink-0">
+                    <Button
+                      type="button"
+                      size="small"
+                      class="btn-plain eval-row-btn"
+                      :label="t('editBtn')"
+                      :aria-label="t('editAria', { name: item.label })"
+                      @click="startEditImprovement(item)"
+                    />
+                    <Button
+                      type="button"
+                      size="small"
+                      class="btn-outline-danger-soft eval-row-btn"
+                      :label="t('deleteBtn')"
+                      :aria-label="t('deleteAria', { name: item.label })"
+                      @click="emit('remove-improvement', item.id)"
+                    />
+                  </div>
+                </div>
+              </li>
+            </ul>
+            <div v-else class="eval-empty rounded-3 text-center py-3 px-2">{{ t('improvementsEmpty') }}</div>
+          </div>
+        </div>
+      </div>
+
+      <div class="settings-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
+        <span class="settings-footer-note min-w-0">
+          <i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerNote') }}
+        </span>
+        <div class="d-flex flex-wrap gap-2 ms-auto">
+          <Button type="button" size="small" class="btn-plain" :label="t('resetBtn')" :disabled="saving" @click="emit('reset')" />
+          <Button
+            type="button"
+            size="small"
+            :label="t('saveBtn')"
+            :disabled="!dirty || Boolean(editing)"
+            :loading="saving"
+            @click="emit('save')"
+          />
+        </div>
+      </div>
+    </template>
+  </section>
+</template>
+
+<style scoped>
+section.settings-card {
+  display: flex;
+  flex-direction: column;
+  width: 100%;
+  min-width: 0;
+  overflow: hidden;
+  border-color: var(--cz-border, #e2e8f0) !important;
+  background: var(--cz-bg, #ffffff);
+  container-type: inline-size;
+  container-name: eval-form-card;
+}
+
+.eval-form-body { padding: 1rem; }
+
+.settings-card-title {
+  color: var(--cz-text, #0f172a);
+  font-size: 0.95rem;
+}
+
+.settings-card-sub {
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.76rem;
+}
+
+.settings-card-footer {
+  padding: 0.75rem 1rem;
+  background: var(--cz-bg-subtle, #f8fafc);
+  border-top-color: var(--cz-border, #e2e8f0) !important;
+}
+
+.settings-footer-note {
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.76rem;
+}
+
+.eval-form-grid {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 1rem;
+  align-items: start;
+}
+
+.eval-panel {
+  min-width: 0;
+  border: 1px solid var(--cz-border, #e2e8f0);
+  background: var(--cz-bg-subtle, #f8fafc);
+}
+
+.eval-panel-title {
+  color: var(--cz-text, #0f172a);
+  font-size: 0.85rem;
+}
+
+.star-icon { color: #f59e0b; }
+
+.criterion-add-form,
+.improvement-add-form,
+.criterion-edit-fields {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 0.5rem;
+}
+
+.criterion-edit-fields { min-width: min(14rem, 100%); }
+.improvement-edit-input { width: min(12rem, 100%); }
+
+.eval-add-btn.p-button {
+  min-height: 2.375rem;
+  padding-inline: 1rem;
+  white-space: nowrap;
+}
+
+.eval-item {
+  border: 1px solid var(--cz-border, #e2e8f0);
+  background: var(--cz-bg, #ffffff);
+}
+
+.eval-index {
+  display: inline-flex;
+  align-items: center;
+  justify-content: center;
+  width: 1.6rem;
+  height: 1.6rem;
+  border-radius: 0.42rem;
+  background: var(--cz-accent-soft, #eef2ff);
+  color: var(--cz-accent-text, #4338ca);
+  font-size: 0.74rem;
+  font-weight: 700;
+}
+
+.eval-item-text { flex-basis: 12rem; }
+
+.eval-item-title {
+  color: var(--cz-text, #0f172a);
+  font-size: 0.8rem;
+}
+
+.eval-item-sub {
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.72rem;
+}
+
+.star-scale,
+.improvement-chip {
+  border: 1px solid #fde68a;
+  background: #fffbeb;
+  color: #b45309;
+  font-size: 0.7rem;
+}
+
+.star-scale { padding: 0.12rem 0.55rem; font-weight: 600; }
+.star-scale .bi { margin-right: 1px; color: #f59e0b; font-size: 0.62rem; }
+.improvement-chip { padding: 0.22rem 0.75rem; }
+
+.eval-row-btn.p-button {
+  min-height: 1.85rem;
+  padding: 0.2rem 0.7rem;
+  font-size: 0.72rem;
+}
+
+.eval-empty {
+  border: 1px dashed var(--cz-border-strong, #cbd5e1);
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.78rem;
+}
+
+@container eval-form-card (min-width: 480px) {
+  .eval-form-body { padding: 1.25rem 1.5rem; }
+  .settings-card-footer { padding: 0.75rem 1.5rem; }
+  .improvement-add-form { grid-template-columns: minmax(0, 1fr) auto; }
+}
+
+@container eval-form-card (min-width: 700px) {
+  .criterion-add-form { grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto; }
+  .criterion-edit-fields { grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); }
+}
+
+@container eval-form-card (min-width: 1080px) {
+  .eval-form-grid { grid-template-columns: minmax(0, 1.64fr) minmax(0, 1fr); }
+}
+
+:global(.customize-dark .star-scale),
+:global(.customize-dark .improvement-chip) {
+  border-color: rgba(251, 191, 36, 0.28);
+  background: rgba(245, 158, 11, 0.12);
+  color: #fcd34d;
+}
+</style>
```

</details>

<details>
<summary><code>interpreter-settings/settingsHelpers.js</code> [MOD] (+6 / -0)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/settingsHelpers.js b/src/examples/customize/interpreter-settings/settingsHelpers.js
index 7c24541..d3c812e 100644
--- a/src/examples/customize/interpreter-settings/settingsHelpers.js
+++ b/src/examples/customize/interpreter-settings/settingsHelpers.js
@@ -60,6 +60,12 @@ export function formatShortDateRange(startKey, endKey, locale = customizeLocale.
   return `${fmt.format(s)} – ${fmt.format(e)}`
 }
 
+/** มีชื่อนี้อยู่ในรายการแล้วหรือไม่ (ไม่สนตัวพิมพ์เล็ก/ใหญ่ และข้ามรายการที่กำลังแก้ไข) */
+export function hasDuplicateText(list, field, text, ignoreId = '') {
+  const target = String(text).trim().toLowerCase()
+  return list.some(item => item.id !== ignoreId && resolveLocalizedText(item[field]).trim().toLowerCase() === target)
+}
+
 export function normalizeDateKey(date) {
   return date instanceof Date ? dateKey(date) : ''
 }
```

</details>

<details>
<summary><code>interpreter-settings/useInterpreterSettings.js</code> [MOD] (+161 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/useInterpreterSettings.js b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
index f05b7c5..b6e4d0c 100644
--- a/src/examples/customize/interpreter-settings/useInterpreterSettings.js
+++ b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
@@ -15,6 +15,7 @@ import {
   calculateInclusiveDays,
   formatLunchRange,
   getLunchSlotById,
+  hasDuplicateText,
   normalizeDateKey,
   resolveLocalizedText,
   validateDelegationRange,
@@ -65,18 +66,26 @@ function normalizeDelegationRecord(item) {
   }
 }
 
+function normalizeEvaluationForm(form) {
+  return {
+    criteria: (form?.criteria ?? []).map(item => ({ ...item })),
+    improvements: (form?.improvements ?? []).map(item => ({ ...item })),
+  }
+}
+
 /**
  * State และการทำงานของหน้า Settings
  *
  * options (ทุกตัวไม่บังคับ):
- * - initialLunchSlotId, initialHolidays, initialDelegation, initialProfile: ค่าตั้งต้น
+ * - initialLunchSlotId, initialHolidays, initialDelegation, initialProfile, initialEvaluationForm: ค่าตั้งต้น
+ * - defaultEvaluationForm: แบบประเมินที่ใช้เมื่อกด "รีเซ็ตค่าเริ่มต้น" (ไม่ส่งมา = กลับไปเป็นค่าที่บันทึกล่าสุด)
  * - staffList (ref | array), lunchSlots (ref | array): ข้อมูลตัวเลือก
  * - formDefaults: ค่าเริ่มต้นของฟอร์ม ({ holidayDateKey, delegation: { staffId, startDateKey, endDateKey } })
  * - actions: ฟังก์ชัน async สำหรับบันทึกจริง (เช่นเรียก API) ถ้าส่งมา จะรอผลก่อนอัปเดตหน้าจอ
  *   ถ้า throw จะไม่อัปเดตหน้าจอและแสดงข้อความ "บันทึกไม่สำเร็จ"
- *   { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile }
+ *   { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile, saveEvaluationForm }
  * - onSaveLunchSlot, onChangeHolidays, onAddHoliday, onRemoveHoliday, onSaveDelegation,
- *   onRevokeDelegation, onSaveProfile, onActionError: callback หลังทำสำเร็จ / เมื่อผิดพลาด
+ *   onRevokeDelegation, onSaveProfile, onSaveEvaluationForm, onActionError: callback หลังทำสำเร็จ / เมื่อผิดพลาด
  */
 export function useInterpreterSettings(options = {}) {
   const t = createTranslator('InterpreterSettings')
@@ -105,6 +114,7 @@ export function useInterpreterSettings(options = {}) {
     holidayRemoveId: '',
     delegation: false,
     profile: false,
+    evaluationForm: false,
   })
 
   /**
@@ -391,6 +401,135 @@ export function useInterpreterSettings(options = {}) {
     return true
   }
 
+  // === 5. จัดการคำถามแบบประเมินล่าม (Evaluation Form) ===
+  // เพิ่ม/แก้/ลบเป็นฉบับร่างบนหน้าจอก่อน แล้วค่อยส่งทั้งชุดเมื่อกดบันทึก
+  const savedEvaluationForm = ref(normalizeEvaluationForm(options.initialEvaluationForm))
+  const evaluationDraft = ref(normalizeEvaluationForm(options.initialEvaluationForm))
+  const newCriterionTitle = ref('')
+  const newCriterionDescription = ref('')
+  const newImprovementLabel = ref('')
+
+  const isEvaluationFormDirty = computed(() =>
+    JSON.stringify(evaluationDraft.value) !== JSON.stringify(savedEvaluationForm.value),
+  )
+
+  // id ชั่วคราวของรายการใหม่ (action saveEvaluationForm คืน id จริงจาก server มาแทนได้)
+  let newItemSeq = 0
+  function nextItemId(prefix) {
+    newItemSeq += 1
+    return `${prefix}-${Date.now()}-${newItemSeq}`
+  }
+
+  /** ตรวจชื่อว่างและชื่อซ้ำ คืนข้อความที่ตัดช่องว่างแล้ว หรือ '' ถ้าใช้ไม่ได้ */
+  function checkEvaluationText(list, field, text, requiredKey, ignoreId) {
+    const clean = String(text).trim()
+    if (!clean) {
+      showNotice('warn', requiredKey)
+      return ''
+    }
+    if (hasDuplicateText(list, field, clean, ignoreId)) {
+      showNotice('warn', 'evaluationDuplicateNotice', { name: clean })
+      return ''
+    }
+    return clean
+  }
+
+  function addCriterion() {
+    const { criteria } = evaluationDraft.value
+    const title = checkEvaluationText(criteria, 'title', newCriterionTitle.value, 'criterionTitleRequired')
+    if (!title) return false
+    criteria.push({ id: nextItemId('crit'), title, description: newCriterionDescription.value.trim() })
+    newCriterionTitle.value = ''
+    newCriterionDescription.value = ''
+    return true
+  }
+
+  function updateCriterion({ id, title, description }) {
+    const { criteria } = evaluationDraft.value
+    const target = criteria.find(item => item.id === id)
+    if (!target) return false
+    const cleanTitle = checkEvaluationText(criteria, 'title', title, 'criterionTitleRequired', id)
+    if (!cleanTitle) return false
+    // ข้อความที่ไม่ได้แก้จะคงคำแปลเดิมไว้ ข้อความที่แก้แล้วใช้คำใหม่กับทุกภาษา
+    if (cleanTitle !== resolveLocalizedText(target.title)) target.title = cleanTitle
+    const cleanDescription = String(description ?? '').trim()
+    if (cleanDescription !== resolveLocalizedText(target.description)) target.description = cleanDescription
+    return true
+  }
+
+  function removeCriterion(id) {
+    const { criteria } = evaluationDraft.value
+    if (!criteria.some(item => item.id === id)) return false
+    if (criteria.length <= 1) {
+      showNotice('warn', 'evaluationLastCriterionNotice')
+      return false
+    }
+    evaluationDraft.value.criteria = criteria.filter(item => item.id !== id)
+    return true
+  }
+
+  function addImprovement() {
+    const { improvements } = evaluationDraft.value
+    const label = checkEvaluationText(improvements, 'label', newImprovementLabel.value, 'improvementLabelRequired')
+    if (!label) return false
+    improvements.push({ id: nextItemId('imp'), label })
+    newImprovementLabel.value = ''
+    return true
+  }
+
+  function updateImprovement({ id, label }) {
+    const { improvements } = evaluationDraft.value
+    const target = improvements.find(item => item.id === id)
+    if (!target) return false
+    const cleanLabel = checkEvaluationText(improvements, 'label', label, 'improvementLabelRequired', id)
+    if (!cleanLabel) return false
+    if (cleanLabel !== resolveLocalizedText(target.label)) target.label = cleanLabel
+    return true
+  }
+
+  function removeImprovement(id) {
+    const { improvements } = evaluationDraft.value
+    if (!improvements.some(item => item.id === id)) return false
+    evaluationDraft.value.improvements = improvements.filter(item => item.id !== id)
+    return true
+  }
+
+  const evaluationResetForm = computed(() =>
+    normalizeEvaluationForm(unref(options.defaultEvaluationForm) ?? savedEvaluationForm.value),
+  )
+
+  function resetEvaluationForm() {
+    evaluationDraft.value = normalizeEvaluationForm(evaluationResetForm.value)
+    newCriterionTitle.value = ''
+    newCriterionDescription.value = ''
+    newImprovementLabel.value = ''
+  }
+
+  async function saveEvaluationForm() {
+    if (pending.evaluationForm) return false
+    if (!evaluationDraft.value.criteria.length) {
+      showNotice('warn', 'evaluationLastCriterionNotice')
+      return false
+    }
+    const payload = normalizeEvaluationForm(evaluationDraft.value)
+
+    pending.evaluationForm = true
+    const { ok, result } = await runAction('saveEvaluationForm', payload)
+    pending.evaluationForm = false
+    if (!ok) return false
+
+    // action คืน { criteria, improvements } ที่มี id จริงจาก server ได้
+    const saved = normalizeEvaluationForm({ ...payload, ...(result && typeof result === 'object' ? result : {}) })
+    savedEvaluationForm.value = saved
+    evaluationDraft.value = normalizeEvaluationForm(saved)
+    showNotice('success', 'evaluationSavedNotice', {
+      criteria: saved.criteria.length,
+      improvements: saved.improvements.length,
+    })
+    options.onSaveEvaluationForm?.(normalizeEvaluationForm(saved))
+    return true
+  }
+
   /**
    * ซิงก์ค่าตั้งต้นใหม่หลังโหลดข้อมูลจาก API เสร็จ (ใช้เมื่อสลับ prop loading จาก true → false)
    */
@@ -411,6 +550,9 @@ export function useInterpreterSettings(options = {}) {
     draftPhotoUrl.value = savedProfile.value.photoUrl || ''
     draftPhotoFile.value = null
     lastUpdatedAt.value = null
+
+    savedEvaluationForm.value = normalizeEvaluationForm(next.initialEvaluationForm)
+    evaluationDraft.value = normalizeEvaluationForm(next.initialEvaluationForm)
   }
 
   return {
@@ -458,5 +600,21 @@ export function useInterpreterSettings(options = {}) {
     removeProfilePhoto,
     cancelProfileDraft,
     saveProfile,
+    // Evaluation Form
+    savedEvaluationForm,
+    evaluationDraft,
+    isEvaluationFormDirty,
+    newCriterionTitle,
+    newCriterionDescription,
+    newImprovementLabel,
+    addCriterion,
+    updateCriterion,
+    removeCriterion,
+    addImprovement,
+    updateImprovement,
+    removeImprovement,
+    evaluationResetForm,
+    resetEvaluationForm,
+    saveEvaluationForm,
   }
 }
```

</details>

<details>
<summary><code>interpreter-evaluation/InterpreterEvaluation.vue</code> [MOD] (+8 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue b/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
index e3279a0..0b45cef 100644
--- a/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
+++ b/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
@@ -7,11 +7,15 @@ import { getLocalizedMeetingService } from '../shared/scheduleData.js'
 import '../shared/tokens.css'
 import EvaluationFormCard from './EvaluationFormCard.vue'
 import MeetingQueuePanel from './MeetingQueuePanel.vue'
-import { initialEvaluationSessions } from './evaluationSeedData.js'
+import { evaluationCriteria, improvementOptions as defaultImprovementOptions, initialEvaluationSessions } from './evaluationSeedData.js'
 
 const props = defineProps({
   /** รายการประชุมเริ่มต้นสำหรับแสดงในคิวประเมิน */
   initialSessions: { type: Array, default: () => initialEvaluationSessions },
+  /** หัวข้อประเมินรายด้าน ({ id, title, description }[]) รูปแบบเดียวกับที่หน้าตั้งค่าบันทึก */
+  criteria: { type: Array, default: () => evaluationCriteria },
+  /** ตัวเลือกสิ่งที่ควรปรับปรุง ({ id, label }[]) รูปแบบเดียวกับที่หน้าตั้งค่าบันทึก */
+  improvementOptions: { type: Array, default: () => defaultImprovementOptions },
   /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดคิวประเมินจาก API */
   loading: { type: Boolean, default: false },
 })
@@ -66,7 +70,6 @@ function submitEvaluation(payload) {
   sessions.value[index] = {
     ...current,
     scores: payload.scores,
-    strengths: payload.strengths,
     improvements: payload.improvements,
     comment: payload.comment,
     commentI18n: keepSeedComment ? current.commentI18n : null,
@@ -142,7 +145,7 @@ function skipToNext() {
           </div>
 
           <div class="d-flex flex-column gap-3">
-            <div v-for="c in 4" :key="c" class="d-flex align-items-center justify-content-between flex-wrap gap-2">
+            <div v-for="c in criteria.length || 4" :key="c" class="d-flex align-items-center justify-content-between flex-wrap gap-2">
               <div class="d-flex flex-column gap-1">
                 <Skeleton width="9rem" height="0.88rem" border-radius="0.35rem" />
                 <Skeleton width="13rem" height="0.7rem" border-radius="0.3rem" />
@@ -195,6 +198,8 @@ function skipToNext() {
         <div class="min-w-0">
           <EvaluationFormCard
             :session="selectedSession"
+            :criteria="criteria"
+            :improvement-options="improvementOptions"
             @submit="submitEvaluation"
             @skip="skipToNext"
           />
```

</details>

<details>
<summary><code>interpreter-evaluation/EvaluationFormCard.vue</code> [MOD] (+37 / -65)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue b/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue
index 3c9b44e..bbd92d3 100644
--- a/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue
+++ b/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue
@@ -6,23 +6,21 @@ import Checkbox from 'primevue/checkbox'
 import Rating from 'primevue/rating'
 import Tag from 'primevue/tag'
 import Textarea from 'primevue/textarea'
-import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
+import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
 import { getLocalizedMeetingService, staffAvatarStyle } from '../shared/scheduleData.js'
 import {
-  evaluationCriteria,
-  improvementTags,
-  localizeCriterionDescription,
-  localizeCriterionTitle,
-  localizeEvaluationTag,
   localizeSessionComment,
   localizeSessionDateLabel,
   localizeSessionDuration,
-  strengthTags,
 } from './evaluationSeedData.js'
 
 // === Props & Events ===
 const props = defineProps({
   session: { type: Object, required: true },
+  /** หัวข้อประเมินรายด้าน ({ id, title, description }[]) */
+  criteria: { type: Array, required: true },
+  /** ตัวเลือกสิ่งที่ควรปรับปรุง ({ id, label }[]) */
+  improvementOptions: { type: Array, required: true },
 })
 
 const emit = defineEmits(['submit', 'skip'])
@@ -31,8 +29,7 @@ const uid = useId()
 const t = createTranslator('EvaluationFormCard')
 
 const scores = ref({ ...props.session.scores })
-const selectedStrengths = ref([...props.session.strengths])
-const selectedImprovements = ref([...props.session.improvements])
+const selectedImprovements = ref([...(props.session.improvements ?? [])])
 const comment = ref(localizeSessionComment(props.session))
 const commentEdited = ref(false)
 const anonymous = ref(Boolean(props.session.anonymous))
@@ -41,8 +38,7 @@ watch(
   () => props.session,
   next => {
     scores.value = { ...next.scores }
-    selectedStrengths.value = [...next.strengths]
-    selectedImprovements.value = [...next.improvements]
+    selectedImprovements.value = [...(next.improvements ?? [])]
     comment.value = localizeSessionComment(next)
     commentEdited.value = false
     anonymous.value = Boolean(next.anonymous)
@@ -56,9 +52,14 @@ watch(customizeLocale, () => {
   }
 })
 
+const scoreOf = criterion => Number(scores.value[criterion.id]) || 0
+const isComplete = computed(() => props.criteria.every(item => scoreOf(item) > 0))
+
+// เฉลี่ยเฉพาะหัวข้อที่ให้คะแนนแล้ว
 const overallScore = computed(() => {
-  const vals = evaluationCriteria.map(item => Number(scores.value[item.key]) || 0)
-  const avg = vals.reduce((sum, value) => sum + value, 0) / vals.length
+  const rated = props.criteria.map(scoreOf).filter(value => value > 0)
+  if (!rated.length) return 0
+  const avg = rated.reduce((sum, value) => sum + value, 0) / rated.length
   return Number(avg.toFixed(1))
 })
 
@@ -70,13 +71,12 @@ const overallBadge = computed(() => {
   return { label: t('badgeImprove', { score }), tone: 'leave' }
 })
 
-function toggleTag(listRef, tag) {
-  const index = listRef.value.indexOf(tag)
-  if (index === -1) {
-    listRef.value.push(tag)
-  } else {
-    listRef.value.splice(index, 1)
-  }
+const isImprovementSelected = option => selectedImprovements.value.includes(option.id)
+
+function toggleImprovement(option) {
+  selectedImprovements.value = isImprovementSelected(option)
+    ? selectedImprovements.value.filter(id => id !== option.id)
+    : [...selectedImprovements.value, option.id]
 }
 
 function onCommentInput(val) {
@@ -88,7 +88,6 @@ function submitForm() {
   emit('submit', {
     id: props.session.id,
     scores: { ...scores.value },
-    strengths: [...selectedStrengths.value],
     improvements: [...selectedImprovements.value],
     comment: comment.value.trim(),
     commentCustom: commentEdited.value,
@@ -164,50 +163,29 @@ function submitForm() {
         </div>
       </div>
 
-      <!-- ประเมินรายด้าน 4 หัวข้อ -->
+      <!-- ประเมินรายด้าน -->
       <div>
         <div class="section-label d-flex align-items-center gap-2 mb-2">
           <i class="bi bi-ui-checks-grid text-primary" aria-hidden="true"></i>
           <span>{{ t('criteriaHeading') }}</span>
         </div>
         <div class="row g-3">
-          <div v-for="criterion in evaluationCriteria" :key="criterion.key" class="col-12 col-md-6">
+          <div v-for="(criterion, index) in criteria" :key="criterion.id" class="col-12 col-md-6">
             <div class="criterion-card h-100 rounded-3 px-3 py-3">
-              <div class="eval-heading fw-semibold" style="font-size: 0.8rem">{{ localizeCriterionTitle(criterion) }}</div>
-              <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ localizeCriterionDescription(criterion) }}</div>
+              <div class="eval-heading fw-semibold" style="font-size: 0.8rem">{{ index + 1 }}. {{ pickLocale(criterion.title) }}</div>
+              <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ pickLocale(criterion.description) }}</div>
               <div class="d-flex align-items-center gap-3 mt-3">
-                <Rating v-model="scores[criterion.key]" class="star-rating" :aria-label="localizeCriterionTitle(criterion)">
+                <Rating v-model="scores[criterion.id]" class="star-rating" :aria-label="pickLocale(criterion.title)">
                   <template #onicon><i class="bi bi-star-fill star-on" aria-hidden="true"></i></template>
                   <template #officon><i class="bi bi-star-fill star-off" aria-hidden="true"></i></template>
                 </Rating>
-                <span class="eval-heading fw-bold text-nowrap" style="font-size: 0.8rem">{{ scores[criterion.key] }} / 5</span>
+                <span class="eval-heading fw-bold text-nowrap" style="font-size: 0.8rem">{{ scoreOf(criterion) }} / 5</span>
               </div>
             </div>
           </div>
         </div>
       </div>
 
-      <!-- จุดเด่นที่ประทับใจ -->
-      <div>
-        <div class="section-label d-flex align-items-center gap-2 mb-2">
-          <i class="bi bi-hand-thumbs-up" style="color: var(--load-normal-solid)" aria-hidden="true"></i>
-          <span>{{ t('strengthsHeading') }}</span>
-        </div>
-        <div class="d-flex flex-wrap gap-2">
-          <Button
-            v-for="tag in strengthTags"
-            :key="tag"
-            type="button"
-            class="eval-chip"
-            data-tone="primary"
-            :data-selected="selectedStrengths.includes(tag)"
-            :aria-pressed="selectedStrengths.includes(tag)"
-            :label="selectedStrengths.includes(tag) ? `✓ ${localizeEvaluationTag(tag)}` : localizeEvaluationTag(tag)"
-            @click="toggleTag(selectedStrengths, tag)"
-          />
-        </div>
-      </div>
-
       <!-- สิ่งที่ควรปรับปรุง -->
       <div>
         <div class="section-label d-flex align-items-center gap-2 mb-2">
@@ -216,15 +194,14 @@ function submitForm() {
         </div>
         <div class="d-flex flex-wrap gap-2">
           <Button
-            v-for="tag in improvementTags"
-            :key="tag"
+            v-for="option in improvementOptions"
+            :key="option.id"
             type="button"
             class="eval-chip"
-            data-tone="warn"
-            :data-selected="selectedImprovements.includes(tag)"
-            :aria-pressed="selectedImprovements.includes(tag)"
-            :label="selectedImprovements.includes(tag) ? `✓ ${localizeEvaluationTag(tag)}` : localizeEvaluationTag(tag)"
-            @click="toggleTag(selectedImprovements, tag)"
+            :data-selected="isImprovementSelected(option)"
+            :aria-pressed="isImprovementSelected(option)"
+            :label="isImprovementSelected(option) ? `✓ ${pickLocale(option.label)}` : pickLocale(option.label)"
+            @click="toggleImprovement(option)"
           />
         </div>
       </div>
@@ -239,7 +216,7 @@ function submitForm() {
           <Textarea
             :id="`${uid}-comment`"
             :model-value="comment"
-            rows="3"
+            rows="5"
             maxlength="500"
             fluid
             class="comment-box"
@@ -263,6 +240,7 @@ function submitForm() {
             type="submit"
             class="footer-button"
             style="min-width: 9.5rem"
+            :disabled="!isComplete"
             :label="session.evaluated ? t('updateBtn') : t('submitBtn')"
           />
         </div>
@@ -288,7 +266,7 @@ function submitForm() {
 .star-on { color: #f59e0b; }
 .star-off { color: var(--cz-border-strong); }
 
-/* แท็กจุดเด่น/ข้อปรับปรุง: ทรงแคปซูล เลือกแล้วเป็นสี soft ตามโทน */
+/* แท็กสิ่งที่ควรปรับปรุง: ทรงแคปซูล เลือกแล้วเป็นสีเหลืองอำพันอ่อน */
 .eval-chip.p-button {
   min-height: 2rem;
   padding: 0.3rem 0.9rem;
@@ -304,13 +282,7 @@ function submitForm() {
   background: var(--cz-bg-hover);
   color: var(--cz-text);
 }
-.eval-chip[data-tone='primary'][data-selected='true'].p-button {
-  border-color: var(--cz-accent-border);
-  background: var(--cz-accent-soft);
-  color: var(--cz-accent-text);
-  font-weight: 600;
-}
-.eval-chip[data-tone='warn'][data-selected='true'].p-button {
+.eval-chip[data-selected='true'].p-button {
   border-color: var(--load-low-border);
   background: var(--load-low-fill);
   color: var(--load-low-text);
@@ -318,7 +290,7 @@ function submitForm() {
 }
 
 .comment-box.p-textarea {
-  min-height: 4.875rem;
+  min-height: 7.375rem;
   padding-bottom: 1.6rem;
   border-color: var(--cz-border-strong);
   border-radius: 0.5rem;
```

</details>

<details>
<summary><code>interpreter-evaluation/evaluationSeedData.js</code> [MOD] (+23 / -89)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/evaluationSeedData.js b/src/examples/customize/interpreter-evaluation/evaluationSeedData.js
index adcdc35..3916ecc 100644
--- a/src/examples/customize/interpreter-evaluation/evaluationSeedData.js
+++ b/src/examples/customize/interpreter-evaluation/evaluationSeedData.js
@@ -3,63 +3,41 @@ import { staff } from '../shared/scheduleData.js'
 
 const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
 
-// === เกณฑ์ประเมินและแท็กตัวเลือกตาม FYP Penpot ===
+// === หัวข้อประเมินรายด้าน (ให้คะแนน 1–5 ดาว) ===
+// แสดงเลขลำดับตามตำแหน่งในรายการ และใช้ id เป็น key ของ scores
+// title / description / label ใส่เป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้
 export const evaluationCriteria = [
   {
-    key: 'accuracy',
-    title: '1. ความถูกต้องของเนื้อหา',
-    titleI18n: {
-      th: '1. ความถูกต้องของเนื้อหา',
-      en: '1. Content Accuracy',
-      ja: '1. 内容の正確さ',
-    },
-    description: 'แปลความหมายได้ครบถ้วน ชัดเจน ไม่คลาดเคลื่อน',
-    descriptionI18n: {
+    id: 'accuracy',
+    title: { th: 'ความถูกต้องของเนื้อหา', en: 'Content Accuracy', ja: '内容の正確さ' },
+    description: {
       th: 'แปลความหมายได้ครบถ้วน ชัดเจน ไม่คลาดเคลื่อน',
       en: 'Conveys meaning completely, clearly, and without distortion',
       ja: '意味を漏れなく明確かつ正確に伝えられている',
     },
   },
   {
-    key: 'fluency',
-    title: '2. ความคล่องแคล่วในการสื่อสาร',
-    titleI18n: {
-      th: '2. ความคล่องแคล่วในการสื่อสาร',
-      en: '2. Communication Fluency',
-      ja: '2. コミュニケーションの流暢さ',
-    },
-    description: 'ถ่ายทอดได้ลื่นไหล น้ำเสียงเหมาะสม คุมจังหวะประชุมได้ดี',
-    descriptionI18n: {
+    id: 'fluency',
+    title: { th: 'ความคล่องแคล่วในการสื่อสาร', en: 'Communication Fluency', ja: 'コミュニケーションの流暢さ' },
+    description: {
       th: 'ถ่ายทอดได้ลื่นไหล น้ำเสียงเหมาะสม คุมจังหวะประชุมได้ดี',
       en: 'Delivers smoothly with appropriate tone and steady meeting pacing',
       ja: '滑らかな伝達、適切なトーン、会議のテンポ調整ができている',
     },
   },
   {
-    key: 'terminology',
-    title: '3. ความเข้าใจศัพท์เฉพาะทาง',
-    titleI18n: {
-      th: '3. ความเข้าใจศัพท์เฉพาะทาง',
-      en: '3. Domain Terminology',
-      ja: '3. 専門用語の理解',
-    },
-    description: 'เข้าใจบริบทธุรกิจและคำศัพท์เฉพาะของแผนก',
-    descriptionI18n: {
+    id: 'terminology',
+    title: { th: 'ความเข้าใจศัพท์เฉพาะทาง', en: 'Domain Terminology', ja: '専門用語の理解' },
+    description: {
       th: 'เข้าใจบริบทธุรกิจและคำศัพท์เฉพาะของแผนก',
       en: 'Understands business context and department-specific terms',
       ja: 'ビジネス文脈や各部署特有の専門用語を理解している',
     },
   },
   {
-    key: 'punctuality',
-    title: '4. ความตรงต่อเวลาและมารยาท',
-    titleI18n: {
-      th: '4. ความตรงต่อเวลาและมารยาท',
-      en: '4. Punctuality & Etiquette',
-      ja: '4. 時間厳守とマナー',
-    },
-    description: 'เข้าประชุมตรงเวลา เตรียมพร้อม และรักษาความลับได้ดี',
-    descriptionI18n: {
+    id: 'punctuality',
+    title: { th: 'ความตรงต่อเวลาและมารยาท', en: 'Punctuality & Etiquette', ja: '時間厳守とマナー' },
+    description: {
       th: 'เข้าประชุมตรงเวลา เตรียมพร้อม และรักษาความลับได้ดี',
       en: 'Joins on time, comes prepared, and upholds confidentiality',
       ja: '時間通りに参加し、事前準備と守秘義務を徹底している',
@@ -67,50 +45,14 @@ export const evaluationCriteria = [
   },
 ]
 
-export const strengthTags = [
-  'แปลแม่นยำ',
-  'ตรงต่อเวลา',
-  'สุภาพเป็นมืออาชีพ',
-  'เข้าใจศัพท์เทคนิค',
-  'สื่อสารเป็นธรรมชาติ',
-  'แก้ไขสถานการณ์ได้ดี',
+// === ตัวเลือกสิ่งที่ควรปรับปรุง (แบบประเมินเก็บเป็น id) ===
+export const improvementOptions = [
+  { id: 'terminology', label: { th: 'คำศัพท์เฉพาะทาง', en: 'Specialized terminology', ja: '専門用語の強化' } },
+  { id: 'pace', label: { th: 'ความเร็วในการแปล', en: 'Interpreting pace', ja: '通訳スピード' } },
+  { id: 'preparation', label: { th: 'การเตรียมตัวก่อนประชุม', en: 'Pre-meeting preparation', ja: '会議前の準備' } },
+  { id: 'clarity', label: { th: 'น้ำเสียงและความชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' } },
 ]
 
-export const improvementTags = [
-  'คำศัพท์เฉพาะทาง',
-  'ความเร็วในการแปล',
-  'การเตรียมตัวก่อนประชุม',
-  'น้ำเสียงและความชัดเจน',
-]
-
-const EVALUATION_TAGS_I18N = {
-  'แปลแม่นยำ': { th: 'แปลแม่นยำ', en: 'Accurate translation', ja: '正確な通訳' },
-  'ตรงต่อเวลา': { th: 'ตรงต่อเวลา', en: 'Punctual', ja: '時間厳守' },
-  'สุภาพเป็นมืออาชีพ': { th: 'สุภาพเป็นมืออาชีพ', en: 'Polite & professional', ja: '丁寧でプロフェッショナル' },
-  'เข้าใจศัพท์เทคนิค': { th: 'เข้าใจศัพท์เทคนิค', en: 'Strong technical terms', ja: '技術用語に精通' },
-  'สื่อสารเป็นธรรมชาติ': { th: 'สื่อสารเป็นธรรมชาติ', en: 'Natural communication', ja: '自然なコミュニケーション' },
-  'แก้ไขสถานการณ์ได้ดี': { th: 'แก้ไขสถานการณ์ได้ดี', en: 'Great problem-solving', ja: '臨機応変な対応' },
-  'คำศัพท์เฉพาะทาง': { th: 'คำศัพท์เฉพาะทาง', en: 'Specialized terminology', ja: '専門用語の強化' },
-  'ความเร็วในการแปล': { th: 'ความเร็วในการแปล', en: 'Interpreting pace', ja: '通訳スピード' },
-  'การเตรียมตัวก่อนประชุม': { th: 'การเตรียมตัวก่อนประชุม', en: 'Pre-meeting preparation', ja: '会議前の準備' },
-  'น้ำเสียงและความชัดเจน': { th: 'น้ำเสียงและความชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' },
-}
-
-export function localizeEvaluationTag(tag, locale = customizeLocale.value) {
-  const entry = EVALUATION_TAGS_I18N[tag]
-  return entry ? pickLocale(entry, locale) : tag
-}
-
-export function localizeCriterionTitle(criterion, locale = customizeLocale.value) {
-  if (!criterion) return ''
-  return criterion.titleI18n ? pickLocale(criterion.titleI18n, locale) : (criterion.title ?? '')
-}
-
-export function localizeCriterionDescription(criterion, locale = customizeLocale.value) {
-  if (!criterion) return ''
-  return criterion.descriptionI18n ? pickLocale(criterion.descriptionI18n, locale) : (criterion.description ?? '')
-}
-
 export function localizeSessionDateLabel(session, locale = customizeLocale.value) {
   if (!session) return ''
   return session.dateLabelI18n ? pickLocale(session.dateLabelI18n, locale) : (session.dateLabel ?? '')
@@ -155,8 +97,7 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
     evaluated: false,
     scores: { accuracy: 5, fluency: 5, terminology: 4, punctuality: 5 },
-    strengths: ['แปลแม่นยำ', 'ตรงต่อเวลา', 'สุภาพเป็นมืออาชีพ'],
-    improvements: ['คำศัพท์เฉพาะทาง'],
+    improvements: ['terminology', 'preparation'],
     comment: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
     commentI18n: {
       th: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
@@ -186,7 +127,6 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
     evaluated: false,
     scores: { accuracy: 5, fluency: 4, terminology: 5, punctuality: 5 },
-    strengths: ['เข้าใจศัพท์เทคนิค', 'ตรงต่อเวลา'],
     improvements: [],
     comment: '',
     anonymous: true,
@@ -212,7 +152,6 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
     evaluated: false,
     scores: { accuracy: 4, fluency: 5, terminology: 4, punctuality: 5 },
-    strengths: ['สุภาพเป็นมืออาชีพ'],
     improvements: [],
     comment: '',
     anonymous: true,
@@ -238,7 +177,6 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
     evaluated: true,
     scores: { accuracy: 5, fluency: 5, terminology: 5, punctuality: 5 },
-    strengths: ['แปลแม่นยำ', 'เข้าใจศัพท์เทคนิค'],
     improvements: [],
     comment: 'เข้าใจศัพท์สายผลิตและเครื่องจักรเป็นอย่างดี',
     commentI18n: {
@@ -269,7 +207,6 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
     evaluated: true,
     scores: { accuracy: 5, fluency: 4, terminology: 4, punctuality: 5 },
-    strengths: ['สื่อสารเป็นธรรมชาติ', 'ตรงต่อเวลา'],
     improvements: [],
     comment: 'ประสานงานกับลูกค้าญี่ปุ่นได้ราบรื่นมาก',
     commentI18n: {
@@ -300,7 +237,6 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
     evaluated: true,
     scores: { accuracy: 5, fluency: 5, terminology: 4, punctuality: 4 },
-    strengths: ['แปลแม่นยำ', 'แก้ไขสถานการณ์ได้ดี'],
     improvements: [],
     comment: '',
     anonymous: true,
@@ -326,8 +262,7 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '60 นาที', en: '60 min', ja: '60分' },
     evaluated: true,
     scores: { accuracy: 4, fluency: 4, terminology: 4, punctuality: 5 },
-    strengths: ['ตรงต่อเวลา'],
-    improvements: ['ความเร็วในการแปล'],
+    improvements: ['pace'],
     comment: '',
     anonymous: true,
   },
@@ -352,7 +287,6 @@ export const initialEvaluationSessions = [
     durationI18n: { th: '30 นาที', en: '30 min', ja: '30分' },
     evaluated: true,
     scores: { accuracy: 5, fluency: 5, terminology: 5, punctuality: 5 },
-    strengths: ['แปลแม่นยำ', 'สื่อสารเป็นธรรมชาติ', 'ตรงต่อเวลา'],
     improvements: [],
     comment: 'สรุปข้อตกลงได้ไวและแม่นยำ',
     commentI18n: {
```

</details>

<details>
<summary><code>interpreter-feedback/InterpreterFeedback.vue</code> [MOD] (+83 / -50)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
index 362d62e..bc04b3b 100644
--- a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
+++ b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
@@ -3,25 +3,20 @@ import { computed, ref } from 'vue'
 import Button from 'primevue/button'
 import Skeleton from 'primevue/skeleton'
 import { useToast } from 'primevue/usetoast'
-import { createTranslator, pickLocale } from '../shared/customizeLocale.js'
+import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
 import { staff } from '../shared/scheduleData.js'
 import '../shared/tokens.css'
 import FeedbackCommentsPanel from './FeedbackCommentsPanel.vue'
-import FeedbackCriteriaPanel from './FeedbackCriteriaPanel.vue'
 import FeedbackTable from './FeedbackTable.vue'
-import { buildFeedbackCsv, scoreToneMeta } from './feedbackMetrics.js'
-import {
-  defaultFeedbackMonthIndex,
-  feedbackLegend,
-  feedbackMonths,
-  localizeFeedbackMonthLabel,
-} from './feedbackSeedData.js'
+import FeedbackTrendPanel from './FeedbackTrendPanel.vue'
+import { buildFeedbackCsv, formatPeriodRange, scoreToneMeta } from './feedbackMetrics.js'
+import { feedbackLegend, feedbackPeriods } from './feedbackSeedData.js'
 
 const props = defineProps({
-  /** ชุดข้อมูลผลประเมินแยกตามเดือน */
-  months: { type: Array, default: () => feedbackMonths },
-  /** index ของเดือนเริ่มต้นที่แสดง */
-  initialMonthIndex: { type: Number, default: defaultFeedbackMonthIndex },
+  /** ชุดข้อมูลผลประเมินแยกตามช่วง (เก่าไปใหม่) */
+  periods: { type: Array, default: () => feedbackPeriods },
+  /** index ของช่วงเริ่มต้นที่แสดง (ไม่ส่งมา = ช่วงล่าสุด) */
+  initialPeriodIndex: { type: Number, default: -1 },
   /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลผลประเมินจาก API */
   loading: { type: Boolean, default: false },
 })
@@ -29,34 +24,64 @@ const props = defineProps({
 const t = createTranslator('InterpreterFeedback')
 const toast = useToast()
 
-// === สถานะเดือนที่เลือกและข้อมูลล่าม ===
+// === ช่วงเวลาที่เลือกและข้อมูลล่าม ===
 const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
-const monthIndex = ref(props.initialMonthIndex)
+const periodStep = ref(props.initialPeriodIndex)
 
-const currentMonth = computed(() => props.months[monthIndex.value] ?? props.months[0] ?? feedbackMonths[defaultFeedbackMonthIndex])
-const currentMonthLabel = computed(() => localizeFeedbackMonthLabel(currentMonth.value))
-const canPrev = computed(() => monthIndex.value > 0)
-const canNext = computed(() => monthIndex.value < props.months.length - 1)
+// ใช้เมื่อ API ยังไม่มีข้อมูลช่วงใดเลย
+const emptyPeriod = {
+  key: 'empty',
+  months: [],
+  totalReviews: 0,
+  summary: { avg: 0, accuracy: 0, fluency: 0, terminology: 0, punctuality: 0 },
+  monthlyAvg: [],
+  improvements: [],
+  rows: [],
+  comments: [],
+}
+
+const lastPeriodIndex = computed(() => props.periods.length - 1)
+const periodIndex = computed(() => (
+  periodStep.value < 0 ? lastPeriodIndex.value : Math.min(periodStep.value, lastPeriodIndex.value)
+))
+const currentPeriod = computed(() => props.periods[periodIndex.value] ?? emptyPeriod)
+const periodLabel = computed(() => {
+  const { months } = currentPeriod.value
+  return months.length
+    ? t('periodLabel', { range: formatPeriodRange(months, customizeLocale.value), count: months.length })
+    : '–'
+})
+const canPrev = computed(() => periodIndex.value > 0)
+const canNext = computed(() => periodIndex.value < lastPeriodIndex.value)
 
 const enrichedRows = computed(() =>
-  currentMonth.value.rows
+  currentPeriod.value.rows
     .map(row => ({ ...row, person: staffById[row.staffId] }))
     .filter(row => row.person),
 )
 
-const enrichedComments = computed(() =>
-  currentMonth.value.comments
+// === ล่ามที่เลือกจากตาราง (null = ภาพรวมทั้งทีม) ===
+const selectedStaffId = ref('')
+const selectedRow = computed(() => enrichedRows.value.find(row => row.staffId === selectedStaffId.value) ?? null)
+
+// ภาพรวมแสดงความคิดเห็นล่าสุด 4 รายการ ส่วนรายบุคคลแสดงทั้งหมดของคนนั้น
+const latestCommentCount = 4
+const visibleComments = computed(() => {
+  const comments = currentPeriod.value.comments
     .map(item => ({ ...item, person: staffById[item.staffId] }))
-    .filter(item => item.person),
-)
+    .filter(item => item.person)
+  return selectedRow.value
+    ? comments.filter(item => item.staffId === selectedRow.value.staffId)
+    : comments.slice(0, latestCommentCount)
+})
 
-function shiftMonth(step) {
-  monthIndex.value = Math.min(Math.max(monthIndex.value + step, 0), props.months.length - 1)
+function shiftPeriod(step) {
+  periodStep.value = Math.min(Math.max(periodIndex.value + step, 0), lastPeriodIndex.value)
 }
 
 function exportCsv() {
-  const csv = buildFeedbackCsv(currentMonth.value, staffById)
-  const fileName = `interpreter-feedback-${currentMonth.value.key}.csv`
+  const csv = buildFeedbackCsv(currentPeriod.value, staffById)
+  const fileName = `interpreter-feedback-${currentPeriod.value.key}.csv`
   const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
   const link = document.createElement('a')
   link.href = url
@@ -73,7 +98,7 @@ function exportCsv() {
 </script>
 
 <template>
-  <section class="interpreter-feedback indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria', { month: currentMonthLabel })" :aria-busy="loading">
+  <section class="interpreter-feedback indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria', { period: periodLabel })" :aria-busy="loading">
     <template v-if="loading">
       <div class="feedback-toolbar d-flex align-items-center justify-content-between flex-wrap gap-2 bg-white border rounded-3 p-2">
         <Skeleton width="12rem" height="2rem" border-radius="0.45rem" />
@@ -108,12 +133,11 @@ function exportCsv() {
               <Skeleton width="8.5rem" height="1rem" border-radius="0.35rem" />
               <Skeleton width="4rem" height="1.6rem" border-radius="0.4rem" />
             </div>
-            <div v-for="c in 4" :key="c" class="d-flex flex-column gap-1">
-              <div class="d-flex justify-content-between">
-                <Skeleton width="5.5rem" height="0.75rem" border-radius="0.3rem" />
-                <Skeleton width="2.5rem" height="0.75rem" border-radius="0.3rem" />
-              </div>
-              <Skeleton width="100%" height="0.55rem" border-radius="999px" />
+            <div class="d-flex align-items-end justify-content-between gap-3" style="height: 12.5rem">
+              <Skeleton v-for="n in 6" :key="n" width="100%" :height="`${52 + n * 7}%`" border-radius="0.35rem 0.35rem 0 0" />
+            </div>
+            <div class="d-flex flex-wrap gap-2 pt-3 border-top">
+              <Skeleton v-for="n in 4" :key="n" width="6.5rem" height="1.4rem" border-radius="999px" />
             </div>
           </div>
 
@@ -139,20 +163,20 @@ function exportCsv() {
     </template>
 
     <template v-else>
-      <!-- Toolbar รายเดือน: ตัวเลื่อนเดือน, Legend เกณฑ์คะแนน และปุ่มส่งออก CSV -->
+      <!-- Toolbar: ตัวเลื่อนช่วงเวลา, Legend เกณฑ์คะแนน และปุ่มส่งออก CSV -->
       <div class="feedback-toolbar d-flex align-items-center flex-wrap gap-2 bg-white border rounded-3 p-2">
-        <div class="feedback-month-picker d-inline-flex align-items-center border rounded-2 bg-white" role="group" :aria-label="t('monthGroupAria')">
+        <div class="feedback-period-picker d-inline-flex align-items-center border rounded-2 bg-white" role="group" :aria-label="t('periodGroupAria')">
           <Button
             icon="bi bi-chevron-left"
             text
             severity="secondary"
             size="small"
             :disabled="!canPrev"
-            :aria-label="t('prevMonth')"
-            @click="shiftMonth(-1)"
+            :aria-label="t('prevPeriod')"
+            @click="shiftPeriod(-1)"
           />
-          <span class="feedback-month-label small fw-semibold text-body-emphasis text-center text-nowrap px-2 px-sm-3">
-            {{ currentMonthLabel }}
+          <span class="feedback-period-label small fw-semibold text-body-emphasis text-center text-nowrap px-2 px-sm-3">
+            {{ periodLabel }}
           </span>
           <Button
             icon="bi bi-chevron-right"
@@ -160,8 +184,8 @@ function exportCsv() {
             severity="secondary"
             size="small"
             :disabled="!canNext"
-            :aria-label="t('nextMonth')"
-            @click="shiftMonth(1)"
+            :aria-label="t('nextPeriod')"
+            @click="shiftPeriod(1)"
           />
         </div>
 
@@ -183,14 +207,23 @@ function exportCsv() {
         </Button>
       </div>
 
-      <!-- ตารางสรุปรายบุคคล + แผงคะแนนรายด้านและความคิดเห็นล่าสุด -->
+      <!-- ตารางสรุปรายบุคคล + กราฟแนวโน้มและความคิดเห็น (ตามล่ามที่เลือก) -->
       <div class="feedback-main-grid">
         <div class="min-w-0">
-          <FeedbackTable :month="currentMonth" :rows="enrichedRows" />
+          <FeedbackTable
+            :period="currentPeriod"
+            :rows="enrichedRows"
+            :selected-staff-id="selectedRow?.staffId ?? ''"
+            @update:selected-staff-id="selectedStaffId = $event"
+          />
         </div>
         <div class="feedback-side-col d-grid gap-3 align-content-start min-w-0">
-          <FeedbackCriteriaPanel :month="currentMonth" />
-          <FeedbackCommentsPanel :comments="enrichedComments" :total-reviews="currentMonth.totalReviews" />
+          <FeedbackTrendPanel :period="currentPeriod" :row="selectedRow" />
+          <FeedbackCommentsPanel
+            :comments="visibleComments"
+            :total-reviews="selectedRow?.reviews ?? currentPeriod.totalReviews"
+            :person-name="selectedRow?.person.name ?? ''"
+          />
         </div>
       </div>
     </template>
@@ -228,8 +261,8 @@ section.interpreter-feedback {
   }
 }
 
-.feedback-month-label {
-  min-width: 9rem;
+.feedback-period-label {
+  min-width: 12rem;
 }
 
 .feedback-toolbar {
@@ -242,7 +275,7 @@ section.interpreter-feedback {
   background: var(--cz-bg, #ffffff) !important;
 }
 
-.feedback-month-picker {
+.feedback-period-picker {
   border-color: var(--cz-border) !important;
   background: var(--cz-bg-subtle) !important;
 }
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackTable.vue</code> [MOD] (+68 / -39)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackTable.vue b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
index f897f7e..7ba08ba 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackTable.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
@@ -1,35 +1,44 @@
 <script setup>
 import { computed, ref, watch } from 'vue'
 import Avatar from 'primevue/avatar'
+import Button from 'primevue/button'
 import Card from 'primevue/card'
 import Column from 'primevue/column'
 import ColumnGroup from 'primevue/columngroup'
 import DataTable from 'primevue/datatable'
 import Row from 'primevue/row'
-import { createTranslator, overlayThemeClass } from '../shared/customizeLocale.js'
+import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
 import { staffAvatarStyle } from '../shared/scheduleData.js'
-import { scoreTone, scoreToneMeta } from './feedbackMetrics.js'
-import { localizeFeedbackMonthLabel, localizeFeedbackTag } from './feedbackSeedData.js'
+import { formatImprovement, formatPeriodRange, scoreTone, scoreToneMeta } from './feedbackMetrics.js'
 
-// === Props ===
+// === Props & Events ===
 const props = defineProps({
-  month: { type: Object, required: true },
+  period: { type: Object, required: true },
   rows: { type: Array, required: true },
+  /** id ของล่ามที่เลือกดูรายบุคคล ('' = ภาพรวมทั้งทีม) */
+  selectedStaffId: { type: String, default: '' },
 })
 
+const emit = defineEmits(['update:selectedStaffId'])
+
 const t = createTranslator('FeedbackTable')
 
-const monthLabel = computed(() => localizeFeedbackMonthLabel(props.month))
+const range = computed(() => formatPeriodRange(props.period.months, customizeLocale.value))
 
 const sortableRows = computed(() =>
   props.rows.map(row => ({
     ...row,
     staffName: row.person?.name || '',
-    localizedStrength: localizeFeedbackTag(row.topStrength),
-    localizedImprovement: row.topImprovement ? localizeFeedbackTag(row.topImprovement) : '',
+    improvementLabel: formatImprovement(row.improvements[0], customizeLocale.value),
   })),
 )
 
+// คลิกแถวเพื่อดูรายบุคคล คลิกซ้ำเพื่อกลับไปภาพรวม
+const selectedRow = computed({
+  get: () => sortableRows.value.find(row => row.staffId === props.selectedStaffId) ?? null,
+  set: row => emit('update:selectedStaffId', row?.staffId ?? ''),
+})
+
 // === สถานะ Pagination ของตาราง ===
 const pageFirst = ref(0)
 const pageSize = ref(5)
@@ -42,7 +51,7 @@ const paginatorPt = computed(() => ({
 }))
 
 watch(
-  () => props.month?.key,
+  () => props.period.key,
   () => { pageFirst.value = 0 },
 )
 
@@ -74,20 +83,35 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
             <i class="bi bi-award"></i>
           </span>
           <div class="min-w-0">
-            <h3 class="feedback-card-title fw-bold mb-1">{{ t('title', { month: monthLabel }) }}</h3>
+            <h3 class="feedback-card-title fw-bold mb-1">{{ t('title', { count: period.months.length }) }}</h3>
             <p class="feedback-card-sub mb-0">
-              {{ t('subtitle') }}
+              {{ t('subtitle', { range }) }}
             </p>
           </div>
         </div>
-        <span class="feedback-count-tag border rounded-2 fw-semibold text-nowrap px-2 py-1 flex-shrink-0">
-          {{ t('totalEvaluations', { count: month.totalReviews }) }}
-        </span>
+        <div class="d-flex align-items-center justify-content-end flex-wrap gap-2 flex-shrink-0">
+          <Button
+            v-if="selectedStaffId"
+            type="button"
+            size="small"
+            class="btn-soft-primary feedback-back-btn"
+            :label="t('backToTeam')"
+            @click="emit('update:selectedStaffId', '')"
+          >
+            <template #icon><i class="bi bi-chevron-left" aria-hidden="true"></i></template>
+          </Button>
+          <span class="feedback-count-tag border rounded-2 fw-semibold text-nowrap px-2 py-1">
+            {{ t('totalEvaluations', { count: period.totalReviews }) }}
+          </span>
+        </div>
       </div>
 
       <DataTable
         v-model:first="pageFirst"
         v-model:rows="pageSize"
+        v-model:selection="selectedRow"
+        selection-mode="single"
+        :meta-key-selection="false"
         :value="sortableRows"
         data-key="staffId"
         size="small"
@@ -155,22 +179,14 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
           </template>
         </Column>
 
-        <Column field="localizedStrength" :header="t('topStrength')" sortable>
-          <template #body="{ data }">
-            <span class="feedback-tag-chip d-inline-block border rounded-2 tone-load-normal fw-semibold text-nowrap px-2 py-1">
-              {{ localizeFeedbackTag(data.topStrength) }}
-            </span>
-          </template>
-        </Column>
-
-        <Column field="localizedImprovement" :header="t('colTopImprovement')" sortable>
+        <Column field="improvementLabel" :header="t('colTopImprovement')" sortable>
           <template #body="{ data }">
             <span
-              v-if="data.topImprovement"
+              v-if="data.improvementLabel"
               class="feedback-tag-chip d-inline-block border rounded-2 fw-semibold text-nowrap px-2 py-1"
               :class="data.avg < 4.0 ? 'tone-load-high' : 'tone-load-low'"
             >
-              {{ localizeFeedbackTag(data.topImprovement) }}
+              {{ data.improvementLabel }}
             </span>
             <span v-else class="feedback-no-issue text-nowrap">{{ t('noIssues') }}</span>
           </template>
@@ -178,27 +194,22 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
 
         <ColumnGroup type="footer">
           <Row>
-            <Column :footer="t('teamFooter', { staffCount: rows.length, reviews: month.totalReviews })" footer-class="feedback-footer-label fw-semibold text-nowrap" />
+            <Column :footer="t('teamFooter', { staffCount: rows.length, reviews: period.totalReviews })" footer-class="feedback-footer-label fw-semibold text-nowrap" />
             <Column footer-class="text-center">
               <template #footer>
                 <span class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 tone-primary fw-bold text-nowrap py-1">
                   <i class="bi bi-star-fill" style="font-size: 0.58rem" aria-hidden="true"></i>
-                  {{ month.summary.avg.toFixed(2) }}
+                  {{ period.summary.avg.toFixed(2) }}
                 </span>
               </template>
             </Column>
-            <Column :footer="month.summary.accuracy.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
-            <Column :footer="month.summary.fluency.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
-            <Column :footer="month.summary.terminology.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
-            <Column :footer="month.summary.punctuality.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
-            <Column>
-              <template #footer>
-                <span class="fw-bold text-nowrap" style="font-size: 0.68rem; color: var(--load-normal-text)">{{ localizeFeedbackTag(month.summary.topStrength) }}</span>
-              </template>
-            </Column>
+            <Column :footer="period.summary.accuracy.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
+            <Column :footer="period.summary.fluency.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
+            <Column :footer="period.summary.terminology.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
+            <Column :footer="period.summary.punctuality.toFixed(2)" footer-class="text-center feedback-footer-num fw-bold" />
             <Column>
               <template #footer>
-                <span class="fw-bold text-nowrap" style="font-size: 0.68rem; color: var(--load-high-text)">{{ localizeFeedbackTag(month.summary.topImprovement) }}</span>
+                <span v-if="period.improvements.length" class="fw-bold text-nowrap" style="font-size: 0.68rem; color: var(--load-high-text)">{{ t('footerTop', { tag: formatImprovement(period.improvements[0]) }) }}</span>
               </template>
             </Column>
           </Row>
@@ -231,6 +242,14 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
   font-size: 0.69rem;
 }
 
+.feedback-back-btn.p-button {
+  gap: 0.25rem;
+  padding: 0.2rem 0.65rem;
+  border-radius: 999px;
+  font-size: 0.7rem;
+  white-space: nowrap;
+}
+
 .feedback-person-name {
   color: var(--cz-text, #0f172a);
   font-size: 0.78rem;
@@ -256,8 +275,8 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
 .sub-score-low { color: var(--load-high-text); }
 .feedback-tag-chip { font-size: 0.63rem; line-height: 1.25; padding: 0.22rem 0.42rem !important; }
 .feedback-no-issue { color: var(--cz-text-subtle, #94a3b8); font-size: 0.65rem; }
-.feedback-footer-label { color: var(--cz-text, #0f172a); font-size: 0.7rem; }
-.feedback-footer-num { color: var(--cz-text-body, #334155); font-size: 0.7rem; font-variant-numeric: tabular-nums; }
+.feedback-table :deep(.feedback-footer-label) { color: var(--cz-text, #0f172a); font-size: 0.7rem; }
+.feedback-table :deep(.feedback-footer-num) { color: var(--cz-text-body, #334155); font-size: 0.7rem; font-variant-numeric: tabular-nums; }
 
 .feedback-table {
   display: flex;
@@ -308,6 +327,16 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
   background: var(--cz-bg-hover, #f8fafc);
 }
 
+/* แถวล่ามที่เลือก: พื้น Indigo อ่อน + แถบซ้าย */
+.feedback-table :deep(.p-datatable-tbody > tr.p-datatable-row-selected) {
+  background: var(--cz-accent-soft, #eef2ff);
+  color: var(--cz-text, #0f172a);
+}
+
+.feedback-table :deep(.p-datatable-tbody > tr.p-datatable-row-selected > td:first-child) {
+  box-shadow: inset 3px 0 0 var(--p-primary-600, #4f46e5);
+}
+
 .feedback-table :deep(.p-datatable-tbody > tr > td) {
   padding: 0.68rem 0.26rem;
   border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9);
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackTrendPanel.vue</code> [NEW] (+214 / -0)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackTrendPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackTrendPanel.vue
new file mode 100644
index 0000000..11b5f76
--- /dev/null
+++ b/src/examples/customize/interpreter-feedback/FeedbackTrendPanel.vue
@@ -0,0 +1,214 @@
+<script setup>
+import { computed, ref } from 'vue'
+import Card from 'primevue/card'
+import SelectButton from 'primevue/selectbutton'
+import { LineChart } from 'echarts/charts'
+import { use } from 'echarts/core'
+import { LabelLayout } from 'echarts/features'
+import ReportChart from '../interpreter-report/ReportChart.vue'
+import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
+import {
+  aspectStyles,
+  buildAspectLineOption,
+  buildAspectStackOption,
+  buildScoreBarOption,
+  legendOrder,
+} from './feedbackChartOptions.js'
+import { excellentScore, formatMonthShort, formatPeriodRange } from './feedbackMetrics.js'
+
+// ReportChart ลงทะเบียนกราฟแท่งไว้แล้ว จึงเพิ่มเฉพาะส่วนของกราฟเส้น
+use([LineChart, LabelLayout])
+
+// === Props ===
+const props = defineProps({
+  /** ช่วงผลประเมินที่แสดงอยู่ */
+  period: { type: Object, required: true },
+  /** แถวของล่ามที่เลือก (null = ภาพรวมทั้งทีม) */
+  row: { type: Object, default: null },
+})
+
+const t = createTranslator('FeedbackTrendPanel')
+
+// === มุมมองกราฟรายบุคคล: แท่ง / แท่งซ้อน 4 ด้าน / เส้นรายด้าน ===
+const chartView = ref('bar')
+const viewOptions = computed(() => [
+  { value: 'bar', label: t('viewBar') },
+  { value: 'stacked', label: t('viewStacked') },
+  { value: 'aspects', label: t('viewAspects') },
+])
+const view = computed(() => (props.row ? chartView.value : 'overview'))
+
+const monthCount = computed(() => props.period.months.length)
+const range = computed(() => formatPeriodRange(props.period.months, customizeLocale.value))
+const monthLabels = computed(() => props.period.months.map(key => formatMonthShort(key, customizeLocale.value)))
+const personName = computed(() => props.row?.person.name ?? '')
+
+const aspectNames = computed(() => ({
+  accuracy: t('accuracy'),
+  fluency: t('fluency'),
+  terminology: t('colTerminology'),
+  punctuality: t('colPunctuality'),
+}))
+const aspects = computed(() =>
+  legendOrder.map(key => ({ key, name: aspectNames.value[key], values: props.row?.monthly[key] ?? [] })),
+)
+const aspectTotal = computed(() => legendOrder.reduce((sum, key) => sum + (props.row?.[key] ?? 0), 0).toFixed(1))
+
+// === หัวการ์ด ===
+const title = computed(() => t(`title_${view.value}`, { name: personName.value, count: monthCount.value }))
+const subtitle = computed(() => t(`subtitle_${view.value}`, {
+  range: range.value,
+  reviews: props.row?.reviews ?? props.period.totalReviews,
+  avg: props.row?.avg.toFixed(2),
+  teamAvg: props.period.summary.avg.toFixed(2),
+}))
+
+// === ข้อมูลและ option ของกราฟ ===
+const scoreValues = computed(() => props.row?.monthly.avg ?? props.period.monthlyAvg)
+
+const referenceLines = computed(() => {
+  const excellent = { value: excellentScore, color: '#6ee7b7', label: t('excellentLine', { score: excellentScore.toFixed(1) }) }
+  if (view.value !== 'bar') return [excellent]
+  const teamAvg = props.period.summary.avg
+  return [{ value: teamAvg, color: '#6366f1', label: t('teamLine', { score: teamAvg.toFixed(2) }) }, excellent]
+})
+
+const buildOption = computed(() => {
+  const labels = monthLabels.value
+  const marks = referenceLines.value
+  if (view.value === 'stacked') {
+    const data = { labels, aspects: aspects.value, unitLabel: t('scoreUnit'), totalLabel: t('totalLabel') }
+    return palette => buildAspectStackOption(data, palette)
+  }
+  if (view.value === 'aspects') {
+    const data = { labels, aspects: aspects.value, marks }
+    return palette => buildAspectLineOption(data, palette)
+  }
+  const data = { labels, values: scoreValues.value, marks }
+  return palette => buildScoreBarOption(data, palette)
+})
+
+const chartAria = computed(() => {
+  const points = monthLabels.value.map((label, index) => `${label} ${scoreValues.value[index]?.toFixed(2) ?? '–'}`)
+  return `${title.value}: ${points.join(', ')}`
+})
+
+// === แถบล่าง: สิ่งที่ควรปรับปรุง หรือคะแนนเฉลี่ยรายด้าน ===
+const showAspectLegend = computed(() => view.value === 'stacked' || view.value === 'aspects')
+const stripTitle = computed(() => t(`strip_${view.value}`, {
+  name: personName.value,
+  count: monthCount.value,
+  total: aspectTotal.value,
+  avg: props.row?.avg.toFixed(2),
+}))
+const improvements = computed(() => (props.row ?? props.period).improvements)
+</script>
+
+<template>
+  <Card class="feedback-trend-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
+    <template #content>
+      <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
+        <div class="trend-heading d-flex align-items-start gap-2 min-w-0">
+          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
+            <i class="bi bi-graph-up-arrow"></i>
+          </span>
+          <div class="min-w-0">
+            <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ title }}</h3>
+            <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ subtitle }}</p>
+          </div>
+        </div>
+
+        <SelectButton
+          v-if="row"
+          v-model="chartView"
+          :options="viewOptions"
+          option-label="label"
+          option-value="value"
+          :allow-empty="false"
+          size="small"
+          class="trend-view-switch"
+          :aria-label="t('viewAria')"
+        />
+        <span
+          v-else
+          class="d-inline-flex align-items-center gap-1 border rounded-pill tone-load-normal fw-bold text-nowrap px-3 py-1"
+          style="font-size: 0.7rem"
+        >
+          <i class="bi bi-star-fill" style="font-size: 0.58rem" aria-hidden="true"></i>
+          {{ t('avgPill', { score: period.summary.avg.toFixed(2) }) }}
+        </span>
+      </div>
+
+      <!-- คำอธิบายเส้นอ้างอิง -->
+      <div class="trend-reference d-flex flex-wrap justify-content-end column-gap-3" aria-hidden="true">
+        <template v-if="view !== 'stacked'">
+          <span v-for="line in referenceLines" :key="line.label" class="d-inline-flex align-items-center gap-1 text-nowrap">
+            <span class="reference-dash" :style="{ borderColor: line.color }"></span>{{ line.label }}
+          </span>
+        </template>
+      </div>
+
+      <ReportChart :build-option="buildOption" height="12.5rem" :aria-label="chartAria" />
+
+      <div class="trend-strip border-top mt-3 pt-3">
+        <div class="trend-strip-title fw-semibold mb-2">{{ stripTitle }}</div>
+
+        <ul v-if="showAspectLegend" class="list-unstyled d-flex flex-wrap gap-2 mb-0">
+          <li
+            v-for="key in legendOrder"
+            :key="key"
+            class="trend-chip d-inline-flex align-items-center gap-2 border rounded-pill fw-semibold text-nowrap px-3 py-1"
+            :class="aspectStyles[key].toneClass"
+          >
+            <span :class="view === 'stacked' ? 'swatch-square' : 'swatch-line'" :style="{ background: aspectStyles[key].color }" aria-hidden="true"></span>
+            {{ aspectNames[key] }} · ★ {{ row[key].toFixed(1) }}
+          </li>
+        </ul>
+
+        <ul v-else-if="improvements.length" class="list-unstyled d-flex flex-wrap gap-2 mb-0">
+          <li
+            v-for="(item, index) in improvements"
+            :key="pickLocale(item.label)"
+            class="trend-chip border rounded-pill fw-semibold text-nowrap px-2 py-1"
+            :class="index === 0 ? 'tone-load-high' : 'tone-load-low'"
+          >
+            {{ pickLocale(item.label) }} · {{ item.count }}
+          </li>
+        </ul>
+        <span v-else class="text-body-secondary" style="font-size: 0.72rem">{{ t('noIssues') }}</span>
+      </div>
+    </template>
+  </Card>
+</template>
+
+<style scoped>
+.feedback-trend-card { min-width: 0; overflow: hidden; }
+.trend-heading { flex: 1 1 14rem; }
+
+.trend-view-switch :deep(.p-togglebutton) {
+  font-size: 0.7rem;
+  white-space: nowrap;
+}
+
+.trend-reference {
+  min-height: 1rem;
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.66rem;
+}
+
+.reference-dash {
+  width: 1.1rem;
+  border-top: 2px dashed;
+}
+
+.trend-strip { border-top-color: var(--cz-border, #e2e8f0) !important; }
+
+.trend-strip-title {
+  color: var(--cz-text-body, #475569);
+  font-size: 0.72rem;
+}
+
+.trend-chip { font-size: 0.68rem; }
+.swatch-square { width: 0.6rem; height: 0.6rem; border-radius: 2px; }
+.swatch-line { width: 0.9rem; height: 0.2rem; border-radius: 2px; }
+</style>
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackCommentsPanel.vue</code> [MOD] (+24 / -23)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
index 1c2a26d..b4a6efd 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
@@ -3,15 +3,16 @@ import { computed, ref, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import Card from 'primevue/card'
 import Paginator from 'primevue/paginator'
-import { createTranslator } from '../shared/customizeLocale.js'
+import { createTranslator, pickLocale } from '../shared/customizeLocale.js'
 import { staffAvatarStyle } from '../shared/scheduleData.js'
 import { formatCommentContext, formatCommentMeta, scoreTone, scoreToneMeta } from './feedbackMetrics.js'
-import { localizeFeedbackCommentText, localizeFeedbackTag } from './feedbackSeedData.js'
 
 // === Props ===
 const props = defineProps({
   comments: { type: Array, required: true },
   totalReviews: { type: Number, required: true },
+  /** ชื่อล่ามเมื่อดูรายบุคคล ('' = ภาพรวมทั้งทีม) */
+  personName: { type: String, default: '' },
 })
 
 const t = createTranslator('FeedbackCommentsPanel')
@@ -40,18 +41,22 @@ watch(
             <i class="bi bi-chat-quote"></i>
           </span>
           <div class="min-w-0">
-            <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
+            <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ personName ? t('titlePerson', { name: personName }) : t('title') }}</h3>
             <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
               {{ t('subtitle') }}
             </p>
           </div>
         </div>
         <span class="border rounded-2 tone-primary fw-semibold text-nowrap px-2 py-1" style="font-size: 0.7rem">
-          {{ t('latestBadge', { shown: comments.length, total: totalReviews }) }}
+          {{ t(personName ? 'personBadge' : 'latestBadge', { name: personName, shown: comments.length, total: totalReviews }) }}
         </span>
       </div>
 
-      <div class="feedback-comments-list d-grid gap-2">
+      <div v-if="!comments.length" class="feedback-comments-empty rounded-3 text-center py-4 px-2">
+        {{ personName ? t('emptyPerson', { name: personName }) : t('emptyTeam') }}
+      </div>
+
+      <div v-else class="feedback-comments-list d-grid gap-2">
         <article
           v-for="item in pagedComments"
           :key="item.id"
@@ -82,28 +87,19 @@ watch(
           </div>
 
           <p class="text-body mb-2" style="font-size: 0.78rem; line-height: 1.5">
-            {{ t('quote', { text: localizeFeedbackCommentText(item) }) }}
+            {{ t('quote', { text: pickLocale(item.text) }) }}
           </p>
 
           <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
             <span class="text-body-secondary" style="font-size: 0.68rem">{{ formatCommentMeta(item) }}</span>
-            <div class="d-flex flex-wrap gap-1">
-              <span
-                v-if="item.strengthTag"
-                class="border rounded-2 tone-load-normal fw-semibold px-2 py-0"
-                style="font-size: 0.66rem; line-height: 1.65"
-              >
-                ✓ {{ localizeFeedbackTag(item.strengthTag) }}
-              </span>
-              <span
-                v-if="item.improvementTag"
-                class="border rounded-2 fw-semibold px-2 py-0"
-                :class="item.score < 4.0 ? 'tone-load-high' : 'tone-load-low'"
-                style="font-size: 0.66rem; line-height: 1.65"
-              >
-                {{ t('improvePrefix', { tag: localizeFeedbackTag(item.improvementTag) }) }}
-              </span>
-            </div>
+            <span
+              v-if="item.improvement"
+              class="border rounded-2 fw-semibold px-2 py-0"
+              :class="item.score < 4.0 ? 'tone-load-high' : 'tone-load-low'"
+              style="font-size: 0.66rem; line-height: 1.65"
+            >
+              {{ t('improvePrefix', { tag: pickLocale(item.improvement) }) }}
+            </span>
           </div>
         </article>
       </div>
@@ -130,6 +126,11 @@ watch(
 .feedback-comments-list {
   grid-template-columns: minmax(0, 1fr);
 }
+.feedback-comments-empty {
+  border: 1px dashed var(--cz-border-strong, #cbd5e1);
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.78rem;
+}
 article.feedback-comment-item {
   display: block;
   min-width: 0;
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackCriteriaPanel.vue</code> [DEL] (+0 / -107)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackCriteriaPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackCriteriaPanel.vue
deleted file mode 100644
index 99ba1c6..0000000
--- a/src/examples/customize/interpreter-feedback/FeedbackCriteriaPanel.vue
+++ /dev/null
@@ -1,107 +0,0 @@
-<script setup>
-import { computed } from 'vue'
-import Card from 'primevue/card'
-import ProgressBar from 'primevue/progressbar'
-import { createTranslator } from '../shared/customizeLocale.js'
-import { scoreTone, scoreToneMeta } from './feedbackMetrics.js'
-import {
-  localizeFeedbackCriterion,
-  localizeFeedbackMonthLabel,
-  localizeFeedbackTag,
-} from './feedbackSeedData.js'
-
-// === Props ===
-const props = defineProps({
-  month: { type: Object, required: true },
-})
-
-const t = createTranslator('FeedbackCriteriaPanel')
-
-const monthLabel = computed(() => localizeFeedbackMonthLabel(props.month))
-
-const barPt = (score) => ({
-  value: { style: { background: scoreToneMeta[scoreTone(score)].solid } },
-})
-const scoreColor = (score) => scoreToneMeta[scoreTone(score)].solid
-</script>
-
-<template>
-  <Card class="feedback-criteria-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
-    <template #content>
-      <div class="d-flex align-items-start gap-2 mb-3">
-        <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
-          <i class="bi bi-sliders2"></i>
-        </span>
-        <div class="min-w-0">
-          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
-          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
-            {{ t('subtitle', { count: month.totalReviews, month: monthLabel }) }}
-          </p>
-        </div>
-      </div>
-
-      <div class="d-grid gap-2 pb-3 border-bottom">
-        <div v-for="item in month.criteria" :key="item.key" class="d-flex align-items-center gap-3">
-          <span class="criterion-name text-body text-truncate" style="font-size: 0.75rem">{{ localizeFeedbackCriterion(item) }}</span>
-          <ProgressBar
-            :value="Math.round((item.score / 5) * 100)"
-            :show-value="false"
-            :pt="barPt(item.score)"
-            class="feedback-progress flex-fill"
-            style="height: 0.65rem"
-            :aria-label="t('scoreAria', { label: localizeFeedbackCriterion(item), score: item.score.toFixed(2) })"
-          />
-          <span class="fw-bold text-end text-nowrap" style="min-width: 2.2rem; font-size: 0.78rem" :style="{ color: scoreColor(item.score) }">
-            {{ item.score.toFixed(2) }}
-          </span>
-        </div>
-      </div>
-
-      <div class="pt-3 d-grid gap-3">
-        <div>
-          <div class="d-flex align-items-center gap-1 fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-normal-text)">
-            <i class="bi bi-hand-thumbs-up-fill" aria-hidden="true"></i>
-            <span>{{ t('topStrengthsTitle') }}</span>
-          </div>
-          <div class="d-flex flex-wrap gap-1">
-            <span
-              v-for="tag in month.topStrengthTags"
-              :key="tag.label"
-              class="d-inline-flex align-items-center gap-1 border rounded-pill tone-load-normal fw-semibold px-2 py-1 text-nowrap"
-              style="font-size: 0.68rem"
-            >
-              ✓ {{ localizeFeedbackTag(tag.label) }} · {{ tag.count }}
-            </span>
-          </div>
-        </div>
-
-        <div>
-          <div class="d-flex align-items-center gap-1 fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-high-text)">
-            <i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
-            <span>{{ t('topImprovementsTitle') }}</span>
-          </div>
-          <div class="d-flex flex-wrap gap-1">
-            <span
-              v-for="tag in month.topImprovementTags"
-              :key="tag.label"
-              class="d-inline-flex align-items-center gap-1 border rounded-pill fw-semibold px-2 py-1 text-nowrap"
-              :class="tag.urgent ? 'tone-load-high' : 'tone-load-low'"
-              style="font-size: 0.68rem"
-            >
-              {{ localizeFeedbackTag(tag.label) }} · {{ tag.count }}
-            </span>
-          </div>
-        </div>
-      </div>
-    </template>
-  </Card>
-</template>
-
-<style scoped>
-.criterion-name { width: 11.25rem; flex-shrink: 0; }
-.feedback-progress :deep(.p-progressbar) { background: var(--cz-bg-muted); }
-.feedback-criteria-card :deep(.p-progressbar) { background: var(--cz-bg-muted); }
-@media (max-width: 576px) {
-  .criterion-name { width: 8.5rem; }
-}
-</style>
```

</details>

<details>
<summary><code>interpreter-feedback/feedbackChartOptions.js</code> [NEW] (+216 / -0)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/feedbackChartOptions.js b/src/examples/customize/interpreter-feedback/feedbackChartOptions.js
new file mode 100644
index 0000000..486e21b
--- /dev/null
+++ b/src/examples/customize/interpreter-feedback/feedbackChartOptions.js
@@ -0,0 +1,216 @@
+import { excellentScore, scoreTone } from './feedbackMetrics.js'
+
+// === สร้าง ECharts option ของกราฟแนวโน้มผลประเมิน (pure function, สีพื้นฐานอ่านจาก Design Token) ===
+
+// ด้านประเมิน: เรียงจากล่างขึ้นบนใน Stacked Bar
+// toneClass ใช้กับป้าย Legend ส่วน color ใช้กับแท่ง/เส้นในกราฟ (primary อ่านจากธีม)
+export const aspectStyles = {
+  terminology: { color: '#e11d48', toneClass: 'tone-load-high' },
+  fluency: { color: '#d97706', toneClass: 'tone-load-low' },
+  accuracy: { color: '#0d9488', toneClass: 'tone-ot' },
+  punctuality: { color: 'var(--p-primary-600, #4f46e5)', toneClass: 'tone-primary' },
+}
+
+export const stackOrder = ['terminology', 'fluency', 'accuracy', 'punctuality']
+export const legendOrder = ['punctuality', 'accuracy', 'fluency', 'terminology']
+
+const aspectColor = (key, palette) => (key === 'punctuality' ? palette.primary.solid : aspectStyles[key].color)
+
+// คะแนนยิ่งสูง เขียวยิ่งเข้ม · ต่ำกว่าเกณฑ์ดีมากเป็นเหลืองอำพัน · ต่ำกว่า 4.0 เป็นแดง
+function scoreBarColor(score) {
+  if (score >= 4.65) return '#059669'
+  if (score >= 4.6) return '#10b981'
+  if (score >= excellentScore) return '#34d399'
+  return scoreTone(score) === 'mid' ? '#f59e0b' : '#ef4444'
+}
+
+const toneTextKey = { high: 'normal', mid: 'low', low: 'high' }
+const scoreTextColor = (score, palette) => palette[toneTextKey[scoreTone(score)]].text
+
+const fixed = (value, digits) => (value == null ? '–' : value.toFixed(digits))
+
+// จุดเริ่มแกน Y ตามดีไซน์ แต่ลดลงทีละ 0.5 ถ้ามีคะแนนต่ำกว่านั้น
+const axisMin = (values, preferred) =>
+  Math.min(preferred, ...values.filter(value => value != null).map(value => Math.floor(value * 2) / 2))
+
+function baseOption(labels, palette) {
+  return {
+    animationDuration: 400,
+    textStyle: { fontFamily: palette.fontFamily, fontSize: 11, color: palette.labelText },
+    grid: { left: 2, right: 8, top: 20, bottom: 6, containLabel: true },
+    xAxis: {
+      type: 'category',
+      data: labels.map((value, index) => (
+        index === labels.length - 1
+          ? { value, textStyle: { fontWeight: 700, color: palette.labelText } }
+          : value
+      )),
+      axisTick: { show: false },
+      axisLine: { lineStyle: { color: palette.grid } },
+      axisLabel: { interval: 0, color: palette.axisText, fontSize: 11 },
+    },
+  }
+}
+
+function valueAxis(palette, min, max, interval, digits) {
+  return {
+    type: 'value',
+    min,
+    max,
+    interval,
+    axisLabel: { color: palette.axisText, fontSize: 10, formatter: value => value.toFixed(digits) },
+    splitLine: { lineStyle: { color: palette.grid } },
+  }
+}
+
+function tooltip(palette, formatter, pointer = 'shadow') {
+  return {
+    trigger: 'axis',
+    axisPointer: { type: pointer },
+    backgroundColor: palette.tooltipBg,
+    borderColor: palette.tooltipBorder,
+    borderWidth: 1,
+    textStyle: { color: palette.tooltipText, fontFamily: palette.fontFamily, fontSize: 12 },
+    formatter,
+  }
+}
+
+// เส้นอ้างอิงอยู่หลังแท่ง/เส้นและตัวเลข (ป้ายชื่อเส้นแสดงเหนือกราฟ)
+const markLine = marks => ({
+  z: 1,
+  symbol: 'none',
+  silent: true,
+  animation: false,
+  data: marks.map(mark => ({
+    yAxis: mark.value,
+    label: { show: false },
+    lineStyle: { color: mark.color, width: 1.5, type: 'dashed' },
+  })),
+})
+
+const tooltipRow = (marker, name, value) =>
+  `<div style="display:flex;gap:12px;justify-content:space-between"><span>${marker}${name}</span><b>${value}</b></div>`
+
+/** กราฟแท่งคะแนนเฉลี่ยรายเดือน พร้อมเส้นอ้างอิง (marks: { value, color }[]) */
+export function buildScoreBarOption({ labels, values, marks }, palette) {
+  return {
+    ...baseOption(labels, palette),
+    tooltip: tooltip(palette, params => `${params[0].name}<br/><b>★ ${fixed(values[params[0].dataIndex], 2)}</b>`),
+    yAxis: valueAxis(palette, axisMin(values, 3), 5, 0.5, 1),
+    series: [
+      {
+        type: 'bar',
+        z: 3,
+        barMaxWidth: 44,
+        data: values.map(value => ({
+          value,
+          itemStyle: { color: scoreBarColor(value ?? 0), borderRadius: [4, 4, 0, 0] },
+          label: {
+            show: value != null,
+            position: 'top',
+            formatter: fixed(value, 2),
+            color: scoreTextColor(value ?? 0, palette),
+            fontSize: 11,
+            fontWeight: 700,
+            backgroundColor: palette.labelBacking,
+            padding: [1, 3],
+            borderRadius: 3,
+          },
+        })),
+        markLine: markLine(marks),
+      },
+    ],
+  }
+}
+
+/** กราฟแท่งซ้อนคะแนน 4 ด้านต่อเดือน (เต็ม 20) aspects: { key, name, values }[] */
+export function buildAspectStackOption({ labels, aspects, unitLabel, totalLabel }, palette) {
+  const totals = labels.map((_, index) => aspects.reduce((sum, item) => sum + (item.values[index] ?? 0), 0))
+  const byKey = Object.fromEntries(aspects.map(item => [item.key, item]))
+  const base = baseOption(labels, palette)
+
+  return {
+    ...base,
+    grid: { ...base.grid, top: 26 },
+    tooltip: tooltip(palette, (params) => {
+      const rows = params.filter(item => item.seriesName !== totalLabel).reverse()
+      return [
+        params[0].name,
+        ...rows.map(item => tooltipRow(item.marker, item.seriesName, fixed(item.value, 1))),
+        tooltipRow('', totalLabel, `${totals[params[0].dataIndex].toFixed(1)} / 20`),
+      ].join('')
+    }),
+    yAxis: {
+      ...valueAxis(palette, 0, 20, 5, 0),
+      name: unitLabel,
+      nameGap: 10,
+      nameTextStyle: { color: palette.axisText, fontSize: 9, align: 'right' },
+    },
+    series: [
+      ...stackOrder.map((key, index) => ({
+        name: byKey[key].name,
+        type: 'bar',
+        stack: 'aspects',
+        barMaxWidth: 44,
+        data: byKey[key].values,
+        itemStyle: {
+          color: aspectColor(key, palette),
+          borderColor: palette.tooltipBg,
+          borderWidth: 1,
+          borderRadius: index === stackOrder.length - 1 ? [4, 4, 0, 0] : 0,
+        },
+        label: { show: true, color: '#ffffff', fontSize: 10, fontWeight: 600, formatter: item => fixed(item.value, 1) },
+      })),
+      // ชุดข้อมูลความสูง 0 สำหรับวางป้ายคะแนนรวมเหนือแท่ง
+      {
+        name: totalLabel,
+        type: 'bar',
+        stack: 'aspects',
+        data: totals.map(() => 0),
+        label: {
+          show: true,
+          position: 'top',
+          color: palette.labelText,
+          fontSize: 11,
+          fontWeight: 700,
+          formatter: item => totals[item.dataIndex].toFixed(1),
+        },
+      },
+    ],
+  }
+}
+
+/** กราฟเส้นเปรียบเทียบ 4 ด้านรายเดือน พร้อมป้ายคะแนนเดือนล่าสุดที่ปลายเส้น */
+export function buildAspectLineOption({ labels, aspects, marks }, palette) {
+  const base = baseOption(labels, palette)
+  const allValues = aspects.flatMap(item => item.values)
+
+  return {
+    ...base,
+    tooltip: tooltip(palette, params => [
+      params[0].name,
+      ...params.map(item => tooltipRow(item.marker, item.seriesName, fixed(item.value, 1))),
+    ].join(''), 'line'),
+    yAxis: valueAxis(palette, axisMin(allValues, 3.5), 5, 0.5, 1),
+    series: aspects.map((item, index) => ({
+      name: item.name,
+      type: 'line',
+      z: 3,
+      data: item.values,
+      symbol: 'circle',
+      symbolSize: 8,
+      lineStyle: { width: 2 },
+      itemStyle: { color: aspectColor(item.key, palette), borderColor: palette.tooltipBg, borderWidth: 1.5 },
+      endLabel: {
+        show: true,
+        distance: 6,
+        color: palette.labelText,
+        fontSize: 10,
+        fontWeight: 700,
+        formatter: point => fixed(point.value, 1),
+      },
+      labelLayout: { moveOverlap: 'shiftY' },
+      markLine: index === 0 ? markLine(marks) : undefined,
+    })),
+  }
+}
```

</details>

<details>
<summary><code>interpreter-feedback/feedbackMetrics.js</code> [MOD] (+61 / -30)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/feedbackMetrics.js b/src/examples/customize/interpreter-feedback/feedbackMetrics.js
index df268de..8c1fdba 100644
--- a/src/examples/customize/interpreter-feedback/feedbackMetrics.js
+++ b/src/examples/customize/interpreter-feedback/feedbackMetrics.js
@@ -1,22 +1,24 @@
 import { createTranslator, customizeLocale, pickLocale } from '../shared/customizeLocale.js'
+import { getShortMonths, monthDayFormat, parseDateKey } from '../shared/dateUtils.js'
 import { getLocalizedMeetingService } from '../shared/scheduleData.js'
-import {
-  localizeExtraFeedbackService,
-  localizeFeedbackDate,
-  localizeFeedbackTag,
-} from './feedbackSeedData.js'
 
 // === Pure helpers สำหรับสรุปผลประเมินล่าม (ไม่มี state, ทดสอบได้ตรงๆ) ===
 
 const t = createTranslator('feedbackMetrics')
 
+// ด้านที่ให้คะแนน เรียงตามคอลัมน์ในตาราง
+export const aspectKeys = ['accuracy', 'fluency', 'terminology', 'punctuality']
+
+/** เกณฑ์ "ดีมาก" ที่ใช้เป็นเส้นอ้างอิงในกราฟ */
+export const excellentScore = 4.5
+
 /**
  * แปลงคะแนนเฉลี่ยเป็นโทนสี: high (≥ 4.5 เขียว) · mid (4.0–4.4 เหลืองอำพัน) · low (< 4.0 แดง)
  * @param {number} score
  * @returns {'high'|'mid'|'low'}
  */
 export function scoreTone(score) {
-  if (score >= 4.5) return 'high'
+  if (score >= excellentScore) return 'high'
   if (score >= 4.0) return 'mid'
   return 'low'
 }
@@ -48,29 +50,67 @@ export function getScoreToneLabel(tone, locale = customizeLocale.value) {
   return entry ? pickLocale(entry.labelI18n, locale) : ''
 }
 
+// === ป้ายเดือนและช่วงเวลา (monthKey = 'YYYY-MM') ===
+const monthIndexOf = monthKey => Number(monthKey.slice(5, 7)) - 1
+
+function monthYearLabel(monthKey, locale) {
+  const year = Number(monthKey.slice(0, 4))
+  const month = getShortMonths(locale)[monthIndexOf(monthKey)]
+  if (locale === 'ja') return `${year}年${month}`
+  return `${month} ${locale === 'th' ? year + 543 : year}`
+}
+
+export function formatMonthShort(monthKey, locale = customizeLocale.value) {
+  return getShortMonths(locale)[monthIndexOf(monthKey)]
+}
+
+/** เช่น "มิ.ย. – พ.ย. 2569" (แสดงปีทั้งสองฝั่งเมื่อคร่อมปี) */
+export function formatPeriodRange(months, locale = customizeLocale.value) {
+  if (!months?.length) return ''
+  const first = months[0]
+  const last = months[months.length - 1]
+  if (first === last) return monthYearLabel(first, locale)
+  if (first.slice(0, 4) !== last.slice(0, 4)) {
+    return `${monthYearLabel(first, locale)} – ${monthYearLabel(last, locale)}`
+  }
+  return locale === 'ja'
+    ? `${monthYearLabel(first, locale)} – ${formatMonthShort(last, locale)}`
+    : `${formatMonthShort(first, locale)} – ${monthYearLabel(last, locale)}`
+}
+
+// === ความคิดเห็นจากลูกค้า ===
 export function formatCommentMeta(comment, locale = customizeLocale.value) {
   const who = comment.anonymous
     ? `${t('anonymous', null, locale)} (${comment.department})`
     : `${comment.evaluator} (${comment.department})`
-  const date = localizeFeedbackDate(comment.dateLabel, locale)
+  const date = monthDayFormat.format(parseDateKey(comment.date), locale)
   return t('evaluatorMeta', { who, date }, locale)
 }
 
 export function formatCommentContext(comment, locale = customizeLocale.value) {
-  const service = localizeExtraFeedbackService(comment.service, locale)
-    ?? getLocalizedMeetingService(comment.service, locale)
-  return comment.anonymous ? `· ${service}` : `· ${service} (${comment.code})`
+  const service = typeof comment.service === 'object'
+    ? pickLocale(comment.service, locale)
+    : getLocalizedMeetingService(comment.service, locale)
+  return comment.anonymous || !comment.code ? `· ${service}` : `· ${service} (${comment.code})`
+}
+
+// === สิ่งที่ควรปรับปรุง ===
+/** เช่น "คำศัพท์เฉพาะทาง (96)" หรือ '' ถ้าไม่มีรายการ */
+export function formatImprovement(item, locale = customizeLocale.value) {
+  return item ? `${pickLocale(item.label, locale)} (${item.count})` : ''
 }
 
+// === ส่งออก CSV ===
 function csvEscape(value) {
   const text = String(value ?? '')
   return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
 }
 
 /**
- * สร้าง CSV (UTF-8 BOM) ของตารางสรุปผลประเมินรายบุคคลประจำเดือน
+ * สร้าง CSV (UTF-8 BOM) ของตารางสรุปผลประเมินรายบุคคลในช่วงที่เลือก
  */
-export function buildFeedbackCsv(month, staffById, locale = customizeLocale.value) {
+export function buildFeedbackCsv(period, staffById, locale = customizeLocale.value) {
+  const noIssues = t('noIssues', null, locale)
   const header = [
     t('interpreter', null, locale),
     t('colReviews', null, locale),
@@ -79,30 +119,21 @@ export function buildFeedbackCsv(month, staffById, locale = customizeLocale.valu
     t('fluency', null, locale),
     t('colTerminology', null, locale),
     t('colPunctuality', null, locale),
-    t('topStrength', null, locale),
     t('colTopImprovement', null, locale),
   ]
-  const body = month.rows.map(row => [
+  const body = period.rows.map(row => [
     staffById[row.staffId]?.name ?? row.staffId,
     row.reviews,
     row.avg.toFixed(2),
-    row.accuracy.toFixed(1),
-    row.fluency.toFixed(1),
-    row.terminology.toFixed(1),
-    row.punctuality.toFixed(1),
-    localizeFeedbackTag(row.topStrength, locale),
-    row.topImprovement ? localizeFeedbackTag(row.topImprovement, locale) : t('noIssues', null, locale),
+    ...aspectKeys.map(key => row[key].toFixed(1)),
+    formatImprovement(row.improvements[0], locale) || noIssues,
   ])
   const footer = [
-    t('teamAvgCsv', { count: month.rows.length }, locale),
-    month.totalReviews,
-    month.summary.avg.toFixed(2),
-    month.summary.accuracy.toFixed(2),
-    month.summary.fluency.toFixed(2),
-    month.summary.terminology.toFixed(2),
-    month.summary.punctuality.toFixed(2),
-    localizeFeedbackTag(month.summary.topStrength, locale),
-    localizeFeedbackTag(month.summary.topImprovement, locale),
+    t('teamAvgCsv', { count: period.rows.length }, locale),
+    period.totalReviews,
+    period.summary.avg.toFixed(2),
+    ...aspectKeys.map(key => period.summary[key].toFixed(2)),
+    formatImprovement(period.improvements[0], locale) || noIssues,
   ]
-  return `\uFEFF${[header, ...body, footer].map(line => line.map(csvEscape).join(',')).join('\n')}`
+  return `﻿${[header, ...body, footer].map(line => line.map(csvEscape).join(',')).join('\n')}`
 }
```

</details>

<details>
<summary><code>interpreter-feedback/feedbackSeedData.js</code> [MOD] (+257 / -293)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/feedbackSeedData.js b/src/examples/customize/interpreter-feedback/feedbackSeedData.js
index 21ab1e5..194847b 100644
--- a/src/examples/customize/interpreter-feedback/feedbackSeedData.js
+++ b/src/examples/customize/interpreter-feedback/feedbackSeedData.js
@@ -1,6 +1,5 @@
-import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'
-
 // === Seed data หน้าสรุปผลประเมินและ Feedback ล่าม (อ้างอิง Penpot: Manager · Feedback) ===
+// ข้อความทุกช่อง (label, service, text) ใส่เป็นข้อความธรรมดา หรือ { th, en, ja } ก็ได้
 
 export const feedbackLegend = [
   {
@@ -20,286 +19,209 @@ export const feedbackLegend = [
   },
 ]
 
-const FEEDBACK_MONTH_LABELS_I18N = {
-  '2026-10': { th: 'ตุลาคม 2026', en: 'October 2026', ja: '2026年10月' },
-  '2026-11': { th: 'พฤศจิกายน 2026', en: 'November 2026', ja: '2026年11月' },
-}
-
-const FEEDBACK_CRITERIA_I18N = {
-  punctuality: { th: '4. ตรงต่อเวลาและมารยาท', en: '4. Punctuality & Etiquette', ja: '4. 時間厳守・マナー' },
-  accuracy: { th: '1. ความถูกต้องของเนื้อหา', en: '1. Content Accuracy', ja: '1. 内容の正確さ' },
-  fluency: { th: '2. ความคล่องแคล่วในการสื่อสาร', en: '2. Communication Fluency', ja: '2. コミュニケーションの流暢さ' },
-  terminology: { th: '3. ความเข้าใจศัพท์เฉพาะทาง', en: '3. Domain Terminology', ja: '3. 専門用語の理解' },
-}
-
-const FEEDBACK_TAGS_I18N = {
-  'แปลแม่นยำ': { th: 'แปลแม่นยำ', en: 'Accurate translation', ja: '正確な通訳' },
-  'ตรงต่อเวลา': { th: 'ตรงต่อเวลา', en: 'Punctual', ja: '時間厳守' },
-  'สุภาพเป็นมืออาชีพ': { th: 'สุภาพเป็นมืออาชีพ', en: 'Polite & professional', ja: '丁寧でプロフェッショナル' },
-  'เข้าใจศัพท์เทคนิค': { th: 'เข้าใจศัพท์เทคนิค', en: 'Strong technical terms', ja: '技術用語に精通' },
-  'สื่อสารเป็นธรรมชาติ': { th: 'สื่อสารเป็นธรรมชาติ', en: 'Natural communication', ja: '自然なコミュニケーション' },
-  'แก้ไขสถานการณ์ได้ดี': { th: 'แก้ไขสถานการณ์ได้ดี', en: 'Great problem-solving', ja: '臨機応変な対応' },
-  'คำศัพท์เฉพาะทาง': { th: 'คำศัพท์เฉพาะทาง', en: 'Specialized terminology', ja: '専門用語の強化' },
-  'ความเร็วในการแปล': { th: 'ความเร็วในการแปล', en: 'Interpreting pace', ja: '通訳スピード' },
-  'การเตรียมตัว': { th: 'การเตรียมตัว', en: 'Preparation', ja: '事前準備' },
-  'การเตรียมตัวก่อนประชุม': { th: 'การเตรียมตัวก่อนประชุม', en: 'Pre-meeting preparation', ja: '会議前の準備' },
-  'น้ำเสียงและชัดเจน': { th: 'น้ำเสียงและชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' },
-  'น้ำเสียงและความชัดเจน': { th: 'น้ำเสียงและความชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' },
-}
-
-const FEEDBACK_DATES_I18N = {
-  '29 ต.ค.': { th: '29 ต.ค.', en: 'Oct 29', ja: '10月29日' },
-  '24 ต.ค.': { th: '24 ต.ค.', en: 'Oct 24', ja: '10月24日' },
-  '18 ต.ค.': { th: '18 ต.ค.', en: 'Oct 18', ja: '10月18日' },
-  '12 ต.ค.': { th: '12 ต.ค.', en: 'Oct 12', ja: '10月12日' },
-  '24 พ.ย.': { th: '24 พ.ย.', en: 'Nov 24', ja: '11月24日' },
-  '22 พ.ย.': { th: '22 พ.ย.', en: 'Nov 22', ja: '11月22日' },
-  '23 พ.ย.': { th: '23 พ.ย.', en: 'Nov 23', ja: '11月23日' },
-  '20 พ.ย.': { th: '20 พ.ย.', en: 'Nov 20', ja: '11月20日' },
-}
-
-const EXTRA_FEEDBACK_SERVICES_I18N = {
-  'ตรวจเยี่ยมสายการผลิต': {
-    th: 'ตรวจเยี่ยมสายการผลิต',
-    en: 'Production Line Inspection',
-    ja: '生産ライン視察',
-  },
-}
-
-const TOP_PREFIX_I18N = { th: 'Top', en: 'Top', ja: '最多' }
-
-export function localizeFeedbackMonthLabel(month, locale = customizeLocale.value) {
-  if (!month) return ''
-  if (month.labelI18n) return pickLocale(month.labelI18n, locale)
-  const entry = FEEDBACK_MONTH_LABELS_I18N[month.key]
-  return entry ? pickLocale(entry, locale) : (month.label ?? '')
-}
-
-export function localizeFeedbackCriterion(item, locale = customizeLocale.value) {
-  if (!item) return ''
-  if (item.labelI18n) return pickLocale(item.labelI18n, locale)
-  const entry = FEEDBACK_CRITERIA_I18N[item.key]
-  return entry ? pickLocale(entry, locale) : (item.label ?? '')
-}
-
-export function localizeFeedbackTag(value, locale = customizeLocale.value) {
-  if (!value) return value
-  const raw = String(value)
-
-  const direct = FEEDBACK_TAGS_I18N[raw]
-  if (direct) return pickLocale(direct, locale)
-
-  const topMatch = raw.match(/^Top:\s*(.+?)\s*\((\d+)\)$/)
-  if (topMatch) {
-    const [, tag, count] = topMatch
-    const translated = FEEDBACK_TAGS_I18N[tag] ? pickLocale(FEEDBACK_TAGS_I18N[tag], locale) : tag
-    return `${pickLocale(TOP_PREFIX_I18N, locale)}: ${translated} (${count})`
-  }
-
-  const countMatch = raw.match(/^(.+?)\s*\((\d+)\)$/)
-  if (countMatch) {
-    const [, tag, count] = countMatch
-    const translated = FEEDBACK_TAGS_I18N[tag] ? pickLocale(FEEDBACK_TAGS_I18N[tag], locale) : tag
-    return `${translated} (${count})`
-  }
-
-  return raw
-}
-
-export function localizeFeedbackDate(dateLabel, locale = customizeLocale.value) {
-  if (!dateLabel) return ''
-  const entry = FEEDBACK_DATES_I18N[dateLabel]
-  return entry ? pickLocale(entry, locale) : dateLabel
-}
+// === สิ่งที่ควรปรับปรุง (ชุดเดียวกับตัวเลือกในแบบประเมิน) ===
+const TERMINOLOGY = { th: 'คำศัพท์เฉพาะทาง', en: 'Specialized terminology', ja: '専門用語の強化' }
+const PACE = { th: 'ความเร็วในการแปล', en: 'Interpreting pace', ja: '通訳スピード' }
+const PREPARATION = { th: 'การเตรียมตัวก่อนประชุม', en: 'Pre-meeting preparation', ja: '会議前の準備' }
+const CLARITY = { th: 'น้ำเสียงและความชัดเจน', en: 'Tone & clarity', ja: '声のトーンと明瞭さ' }
 
-export function localizeExtraFeedbackService(service, locale = customizeLocale.value) {
-  const entry = EXTRA_FEEDBACK_SERVICES_I18N[service]
-  return entry ? pickLocale(entry, locale) : null
-}
-
-export function localizeFeedbackCommentText(comment, locale = customizeLocale.value) {
-  if (!comment) return ''
-  if (comment.textI18n) return pickLocale(comment.textI18n, locale)
-  return comment.text ?? ''
-}
-
-export const feedbackMonths = [
+// === ผลประเมินแยกตามช่วง (ช่วงละ 6 เดือน) ===
+// monthlyAvg และ monthly.* เรียงตาม months (เดือนที่ไม่มีแบบประเมินใส่ null)
+// improvements เรียงจากมากไปน้อย (ตัวแรกแสดงในตาราง)
+export const feedbackPeriods = [
   {
-    key: '2026-10',
-    label: 'ตุลาคม 2026',
-    labelI18n: FEEDBACK_MONTH_LABELS_I18N['2026-10'],
-    totalReviews: 128,
-    rows: [
-      { staffId: 'maya', reviews: 16, avg: 4.84, accuracy: 4.9, fluency: 4.8, terminology: 4.7, punctuality: 4.9, topStrength: 'แปลแม่นยำ (12)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
-      { staffId: 'kai', reviews: 17, avg: 4.80, accuracy: 4.8, fluency: 4.8, terminology: 4.8, punctuality: 4.8, topStrength: 'สุภาพเป็นมืออาชีพ (12)', topImprovement: 'ความเร็วในการแปล (1)' },
-      { staffId: 'iris', reviews: 14, avg: 4.76, accuracy: 4.8, fluency: 4.7, terminology: 4.8, punctuality: 4.8, topStrength: 'เข้าใจศัพท์เทคนิค (10)', topImprovement: null },
-      { staffId: 'rosa', reviews: 14, avg: 4.71, accuracy: 4.7, fluency: 4.8, terminology: 4.5, punctuality: 4.8, topStrength: 'สื่อสารเป็นธรรมชาติ (10)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
-      { staffId: 'leah', reviews: 13, avg: 4.66, accuracy: 4.7, fluency: 4.6, terminology: 4.6, punctuality: 4.7, topStrength: 'ตรงต่อเวลา (9)', topImprovement: 'การเตรียมตัว (1)' },
-      { staffId: 'theo', reviews: 12, avg: 4.62, accuracy: 4.6, fluency: 4.6, terminology: 4.5, punctuality: 4.8, topStrength: 'ตรงต่อเวลา (9)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
-      { staffId: 'nia', reviews: 12, avg: 4.54, accuracy: 4.5, fluency: 4.6, terminology: 4.4, punctuality: 4.7, topStrength: 'แก้ไขสถานการณ์ได้ดี (7)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
-      { staffId: 'leo', reviews: 11, avg: 4.38, accuracy: 4.4, fluency: 4.4, terminology: 4.2, punctuality: 4.5, topStrength: 'ตรงต่อเวลา (8)', topImprovement: 'ความเร็วในการแปล (3)' },
-      { staffId: 'owen', reviews: 10, avg: 4.31, accuracy: 4.3, fluency: 4.3, terminology: 4.1, punctuality: 4.5, topStrength: 'สุภาพเป็นมืออาชีพ (6)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
-      { staffId: 'zara', reviews: 9, avg: 4.02, accuracy: 4.1, fluency: 4.0, terminology: 3.8, punctuality: 4.2, topStrength: 'สุภาพเป็นมืออาชีพ (5)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
-    ],
-    summary: {
-      avg: 4.62,
-      accuracy: 4.64,
-      fluency: 4.60,
-      terminology: 4.45,
-      punctuality: 4.79,
-      topStrength: 'Top: แปลแม่นยำ (55)',
-      topImprovement: 'Top: คำศัพท์เฉพาะทาง (16)',
-    },
-    criteria: [
-      { key: 'punctuality', label: '4. ตรงต่อเวลาและมารยาท', score: 4.79 },
-      { key: 'accuracy', label: '1. ความถูกต้องของเนื้อหา', score: 4.64 },
-      { key: 'fluency', label: '2. ความคล่องแคล่วในการสื่อสาร', score: 4.60 },
-      { key: 'terminology', label: '3. ความเข้าใจศัพท์เฉพาะทาง', score: 4.45 },
+    key: '2026-06_2026-11',
+    months: ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'],
+    totalReviews: 812,
+    summary: { avg: 4.68, accuracy: 4.69, fluency: 4.64, terminology: 4.47, punctuality: 4.85 },
+    monthlyAvg: [4.52, 4.56, 4.61, 4.64, 4.66, 4.68],
+    improvements: [
+      { label: TERMINOLOGY, count: 96 },
+      { label: PACE, count: 58 },
+      { label: PREPARATION, count: 39 },
+      { label: CLARITY, count: 24 },
     ],
-    topStrengthTags: [
-      { label: 'แปลแม่นยำ', count: 55 },
-      { label: 'ตรงต่อเวลา', count: 51 },
-      { label: 'สุภาพเป็นมืออาชีพ', count: 44 },
-      { label: 'เข้าใจศัพท์เทคนิค', count: 34 },
-    ],
-    topImprovementTags: [
-      { label: 'คำศัพท์เฉพาะทาง', count: 16, urgent: true },
-      { label: 'ความเร็วในการแปล', count: 9, urgent: false },
-      { label: 'การเตรียมตัวก่อนประชุม', count: 6, urgent: false },
-      { label: 'น้ำเสียงและชัดเจน', count: 3, urgent: false },
-    ],
-    comments: [
+    rows: [
+      {
+        staffId: 'maya',
+        reviews: 108,
+        avg: 4.88,
+        accuracy: 4.9,
+        fluency: 4.9,
+        terminology: 4.7,
+        punctuality: 5.0,
+        improvements: [{ label: TERMINOLOGY, count: 9 }, { label: PACE, count: 4 }, { label: PREPARATION, count: 2 }, { label: CLARITY, count: 1 }],
+        monthly: {
+          avg: [4.80, 4.86, 4.88, 4.88, 4.91, 4.96],
+          accuracy: [4.8, 4.9, 4.9, 4.9, 4.9, 5.0],
+          fluency: [4.8, 4.9, 4.9, 4.9, 4.9, 5.0],
+          terminology: [4.6, 4.6, 4.7, 4.7, 4.8, 4.8],
+          punctuality: [5.0, 5.0, 5.0, 5.0, 5.0, 5.0],
+        },
+      },
+      {
+        staffId: 'iris',
+        reviews: 92,
+        avg: 4.82,
+        accuracy: 4.9,
+        fluency: 4.8,
+        terminology: 4.8,
+        punctuality: 4.8,
+        improvements: [],
+        monthly: {
+          avg: [4.75, 4.77, 4.82, 4.85, 4.84, 4.90],
+          accuracy: [4.8, 4.9, 4.9, 4.9, 4.9, 5.0],
+          fluency: [4.8, 4.7, 4.8, 4.9, 4.8, 4.8],
+          terminology: [4.7, 4.7, 4.8, 4.8, 4.9, 4.9],
+          punctuality: [4.7, 4.8, 4.8, 4.8, 4.8, 4.9],
+        },
+      },
       {
-        id: 'fb-oct-1',
         staffId: 'kai',
-        service: 'ประชุมทีมวิศวกรรม',
-        code: '#INT-2026-0761',
-        score: 4.9,
-        text: 'แปลศัพท์เทคนิคฝ่ายวิศวกรรมได้แม่นยำมาก ช่วยให้การตัดสินใจในห้องประชุมเดินหน้าได้เร็วครับ',
-        textI18n: {
-          th: 'แปลศัพท์เทคนิคฝ่ายวิศวกรรมได้แม่นยำมาก ช่วยให้การตัดสินใจในห้องประชุมเดินหน้าได้เร็วครับ',
-          en: 'Translated engineering technical terms with high precision, helping the team reach decisions much faster.',
-          ja: 'エンジニアリングの専門用語を非常に正確に訳していただき、会議での意思決定がスムーズに進みました。',
+        reviews: 104,
+        avg: 4.78,
+        accuracy: 4.8,
+        fluency: 4.8,
+        terminology: 4.7,
+        punctuality: 4.8,
+        improvements: [{ label: PACE, count: 8 }, { label: TERMINOLOGY, count: 2 }, { label: PREPARATION, count: 2 }, { label: CLARITY, count: 2 }],
+        monthly: {
+          avg: [4.68, 4.71, 4.78, 4.81, 4.83, 4.88],
+          accuracy: [4.7, 4.7, 4.8, 4.8, 4.9, 4.9],
+          fluency: [4.7, 4.8, 4.8, 4.8, 4.8, 4.9],
+          terminology: [4.5, 4.6, 4.7, 4.7, 4.8, 4.9],
+          punctuality: [4.8, 4.7, 4.8, 4.9, 4.8, 4.8],
         },
-        anonymous: false,
-        evaluator: 'Morgan Tate',
-        department: 'Engineering',
-        dateLabel: '29 ต.ค.',
-        strengthTag: 'เข้าใจศัพท์เทคนิค',
-        improvementTag: null,
       },
       {
-        id: 'fb-oct-2',
-        staffId: 'maya',
-        service: 'เจรจาสัญญาคู่ค้า',
-        code: '#INT-2026-0754',
-        score: 4.8,
-        text: 'น้ำเสียงชัดเจน คุมจังหวะการแปลระหว่างสองฝ่ายได้อย่างเป็นธรรมชาติมากครับ',
-        textI18n: {
-          th: 'น้ำเสียงชัดเจน คุมจังหวะการแปลระหว่างสองฝ่ายได้อย่างเป็นธรรมชาติมากครับ',
-          en: 'Clear voice and very natural pacing when mediating interpretation between both parties.',
-          ja: '声が明瞭で、双方のやり取りのテンポをとても自然にコントロールしてくれました。',
+        staffId: 'rosa',
+        reviews: 88,
+        avg: 4.75,
+        accuracy: 4.8,
+        fluency: 4.8,
+        terminology: 4.5,
+        punctuality: 4.9,
+        improvements: [{ label: TERMINOLOGY, count: 10 }, { label: PACE, count: 4 }, { label: PREPARATION, count: 4 }, { label: CLARITY, count: 2 }],
+        monthly: {
+          avg: [4.63, 4.70, 4.75, 4.75, 4.80, 4.88],
+          accuracy: [4.7, 4.8, 4.8, 4.8, 4.8, 4.9],
+          fluency: [4.7, 4.7, 4.8, 4.8, 4.9, 4.9],
+          terminology: [4.3, 4.4, 4.5, 4.5, 4.6, 4.7],
+          punctuality: [4.8, 4.9, 4.9, 4.9, 4.9, 5.0],
+        },
+      },
+      {
+        staffId: 'leah',
+        reviews: 84,
+        avg: 4.70,
+        accuracy: 4.7,
+        fluency: 4.7,
+        terminology: 4.6,
+        punctuality: 4.8,
+        improvements: [{ label: PREPARATION, count: 6 }, { label: PACE, count: 3 }, { label: CLARITY, count: 2 }, { label: TERMINOLOGY, count: 1 }],
+        monthly: {
+          avg: [4.60, 4.62, 4.70, 4.73, 4.75, 4.80],
+          accuracy: [4.6, 4.6, 4.7, 4.7, 4.8, 4.8],
+          fluency: [4.5, 4.6, 4.7, 4.7, 4.8, 4.9],
+          terminology: [4.5, 4.6, 4.6, 4.6, 4.6, 4.7],
+          punctuality: [4.8, 4.7, 4.8, 4.9, 4.8, 4.8],
+        },
+      },
+      {
+        staffId: 'theo',
+        reviews: 78,
+        avg: 4.65,
+        accuracy: 4.7,
+        fluency: 4.6,
+        terminology: 4.5,
+        punctuality: 4.8,
+        improvements: [{ label: TERMINOLOGY, count: 13 }, { label: PACE, count: 4 }, { label: PREPARATION, count: 4 }, { label: CLARITY, count: 3 }],
+        monthly: {
+          avg: [4.53, 4.60, 4.65, 4.65, 4.70, 4.78],
+          accuracy: [4.6, 4.7, 4.7, 4.7, 4.7, 4.8],
+          fluency: [4.5, 4.5, 4.6, 4.6, 4.7, 4.7],
+          terminology: [4.3, 4.4, 4.5, 4.5, 4.6, 4.7],
+          punctuality: [4.7, 4.8, 4.8, 4.8, 4.8, 4.9],
+        },
+      },
+      {
+        staffId: 'nia',
+        reviews: 74,
+        avg: 4.58,
+        accuracy: 4.6,
+        fluency: 4.6,
+        terminology: 4.4,
+        punctuality: 4.7,
+        improvements: [{ label: TERMINOLOGY, count: 14 }, { label: PACE, count: 5 }, { label: PREPARATION, count: 5 }, { label: CLARITY, count: 4 }],
+        monthly: {
+          avg: [4.43, 4.50, 4.58, 4.58, 4.66, 4.73],
+          accuracy: [4.4, 4.5, 4.6, 4.6, 4.7, 4.8],
+          fluency: [4.5, 4.5, 4.6, 4.6, 4.7, 4.7],
+          terminology: [4.2, 4.3, 4.4, 4.4, 4.5, 4.6],
+          punctuality: [4.6, 4.7, 4.7, 4.7, 4.7, 4.8],
+        },
+      },
+      {
+        staffId: 'leo',
+        reviews: 68,
+        avg: 4.42,
+        accuracy: 4.5,
+        fluency: 4.4,
+        terminology: 4.2,
+        punctuality: 4.6,
+        improvements: [{ label: PACE, count: 16 }, { label: TERMINOLOGY, count: 7 }, { label: PREPARATION, count: 4 }],
+        monthly: {
+          avg: [4.18, 4.26, 4.34, 4.45, 4.54, 4.62],
+          accuracy: [4.3, 4.4, 4.5, 4.5, 4.6, 4.7],
+          fluency: [4.2, 4.2, 4.3, 4.4, 4.5, 4.6],
+          terminology: [3.9, 4.0, 4.1, 4.2, 4.4, 4.5],
+          punctuality: [4.5, 4.5, 4.6, 4.6, 4.7, 4.8],
         },
-        anonymous: true,
-        evaluator: null,
-        department: 'Legal',
-        dateLabel: '24 ต.ค.',
-        strengthTag: 'แปลแม่นยำ',
-        improvementTag: null,
       },
       {
-        id: 'fb-oct-3',
         staffId: 'owen',
-        service: 'ประชุมออนไลน์',
-        code: '#INT-2026-0742',
-        score: 4.2,
-        text: 'เข้าประชุมตรงเวลาและสุภาพ หากเพิ่มความคุ้นเคยกับคำศัพท์เฉพาะสายขายจะดียิ่งขึ้นครับ',
-        textI18n: {
-          th: 'เข้าประชุมตรงเวลาและสุภาพ หากเพิ่มความคุ้นเคยกับคำศัพท์เฉพาะสายขายจะดียิ่งขึ้นครับ',
-          en: 'Punctual and polite throughout. Greater familiarity with sales-specific terminology would make it even better.',
-          ja: '時間厳守で丁寧な対応でした。営業特有の専門用語にさらに慣れていただけると一層良くなると思います。',
+        reviews: 62,
+        avg: 4.35,
+        accuracy: 4.4,
+        fluency: 4.3,
+        terminology: 4.1,
+        punctuality: 4.6,
+        improvements: [{ label: TERMINOLOGY, count: 18 }, { label: PACE, count: 6 }, { label: PREPARATION, count: 5 }, { label: CLARITY, count: 4 }],
+        monthly: {
+          avg: [4.25, 4.28, 4.35, 4.38, 4.40, 4.45],
+          accuracy: [4.3, 4.4, 4.4, 4.4, 4.4, 4.5],
+          fluency: [4.1, 4.2, 4.3, 4.3, 4.4, 4.5],
+          terminology: [4.0, 4.0, 4.1, 4.1, 4.2, 4.2],
+          punctuality: [4.6, 4.5, 4.6, 4.7, 4.6, 4.6],
         },
-        anonymous: false,
-        evaluator: 'Tessa Chen',
-        department: 'Sales',
-        dateLabel: '18 ต.ค.',
-        strengthTag: 'ตรงต่อเวลา',
-        improvementTag: 'คำศัพท์เฉพาะทาง',
       },
       {
-        id: 'fb-oct-4',
         staffId: 'zara',
-        service: 'ตรวจเยี่ยมโรงงาน',
-        code: '#INT-2026-0730',
-        score: 3.9,
-        text: 'อัธยาศัยดี แต่บางช่วงหน้างานเสียงดังและคำศัพท์เครื่องจักรเฉพาะทางยังมีสะดุดเล็กน้อย',
-        textI18n: {
-          th: 'อัธยาศัยดี แต่บางช่วงหน้างานเสียงดังและคำศัพท์เครื่องจักรเฉพาะทางยังมีสะดุดเล็กน้อย',
-          en: 'Friendly attitude, though noisy shop-floor sections and specialized machinery terms caused a few hesitations.',
-          ja: '人当たりは良いのですが、現場の騒音が大きい場面や機械の専門用語で少し詰まる箇所がありました。',
+        reviews: 54,
+        avg: 3.92,
+        accuracy: 4.0,
+        fluency: 3.8,
+        terminology: 3.7,
+        punctuality: 4.2,
+        improvements: [{ label: TERMINOLOGY, count: 22 }, { label: PACE, count: 8 }, { label: PREPARATION, count: 7 }, { label: CLARITY, count: 6 }],
+        monthly: {
+          avg: [3.94, 3.95, 3.92, 3.95, 3.87, 3.89],
+          accuracy: [4.1, 4.1, 4.0, 4.0, 3.9, 3.9],
+          fluency: [3.8, 3.7, 3.8, 3.9, 3.8, 3.8],
+          terminology: [3.8, 3.8, 3.7, 3.7, 3.6, 3.6],
+          punctuality: [4.1, 4.2, 4.2, 4.2, 4.2, 4.3],
         },
-        anonymous: true,
-        evaluator: null,
-        department: 'Operations',
-        dateLabel: '12 ต.ค.',
-        strengthTag: null,
-        improvementTag: 'คำศัพท์เฉพาะทาง',
       },
     ],
-  },
-  {
-    key: '2026-11',
-    label: 'พฤศจิกายน 2026',
-    labelI18n: FEEDBACK_MONTH_LABELS_I18N['2026-11'],
-    totalReviews: 142,
-    rows: [
-      { staffId: 'maya', reviews: 18, avg: 4.88, accuracy: 4.9, fluency: 4.9, terminology: 4.7, punctuality: 5.0, topStrength: 'แปลแม่นยำ (14)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
-      { staffId: 'iris', reviews: 15, avg: 4.82, accuracy: 4.9, fluency: 4.8, terminology: 4.8, punctuality: 4.8, topStrength: 'เข้าใจศัพท์เทคนิค (11)', topImprovement: null },
-      { staffId: 'kai', reviews: 19, avg: 4.78, accuracy: 4.8, fluency: 4.8, terminology: 4.7, punctuality: 4.8, topStrength: 'สุภาพเป็นมืออาชีพ (13)', topImprovement: 'ความเร็วในการแปล (2)' },
-      { staffId: 'rosa', reviews: 16, avg: 4.75, accuracy: 4.8, fluency: 4.8, terminology: 4.5, punctuality: 4.9, topStrength: 'สื่อสารเป็นธรรมชาติ (12)', topImprovement: 'คำศัพท์เฉพาะทาง (2)' },
-      { staffId: 'leah', reviews: 15, avg: 4.70, accuracy: 4.7, fluency: 4.7, terminology: 4.6, punctuality: 4.8, topStrength: 'ตรงต่อเวลา (11)', topImprovement: 'การเตรียมตัว (1)' },
-      { staffId: 'theo', reviews: 14, avg: 4.65, accuracy: 4.7, fluency: 4.6, terminology: 4.5, punctuality: 4.8, topStrength: 'ตรงต่อเวลา (10)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
-      { staffId: 'nia', reviews: 13, avg: 4.58, accuracy: 4.6, fluency: 4.6, terminology: 4.4, punctuality: 4.7, topStrength: 'แก้ไขสถานการณ์ได้ดี (8)', topImprovement: 'คำศัพท์เฉพาะทาง (3)' },
-      { staffId: 'leo', reviews: 12, avg: 4.42, accuracy: 4.5, fluency: 4.4, terminology: 4.2, punctuality: 4.6, topStrength: 'ตรงต่อเวลา (9)', topImprovement: 'ความเร็วในการแปล (4)' },
-      { staffId: 'owen', reviews: 11, avg: 4.35, accuracy: 4.4, fluency: 4.3, terminology: 4.1, punctuality: 4.6, topStrength: 'สุภาพเป็นมืออาชีพ (7)', topImprovement: 'คำศัพท์เฉพาะทาง (4)' },
-      { staffId: 'zara', reviews: 9, avg: 3.92, accuracy: 4.0, fluency: 3.8, terminology: 3.7, punctuality: 4.2, topStrength: 'สุภาพเป็นมืออาชีพ (5)', topImprovement: 'คำศัพท์เฉพาะทาง (4)' },
-    ],
-    summary: {
-      avg: 4.68,
-      accuracy: 4.69,
-      fluency: 4.64,
-      terminology: 4.47,
-      punctuality: 4.85,
-      topStrength: 'Top: แปลแม่นยำ (64)',
-      topImprovement: 'Top: คำศัพท์เฉพาะทาง (18)',
-    },
-    criteria: [
-      { key: 'punctuality', label: '4. ตรงต่อเวลาและมารยาท', score: 4.85 },
-      { key: 'accuracy', label: '1. ความถูกต้องของเนื้อหา', score: 4.69 },
-      { key: 'fluency', label: '2. ความคล่องแคล่วในการสื่อสาร', score: 4.64 },
-      { key: 'terminology', label: '3. ความเข้าใจศัพท์เฉพาะทาง', score: 4.47 },
-    ],
-    topStrengthTags: [
-      { label: 'แปลแม่นยำ', count: 64 },
-      { label: 'ตรงต่อเวลา', count: 58 },
-      { label: 'สุภาพเป็นมืออาชีพ', count: 51 },
-      { label: 'เข้าใจศัพท์เทคนิค', count: 39 },
-    ],
-    topImprovementTags: [
-      { label: 'คำศัพท์เฉพาะทาง', count: 18, urgent: true },
-      { label: 'ความเร็วในการแปล', count: 11, urgent: false },
-      { label: 'การเตรียมตัวก่อนประชุม', count: 7, urgent: false },
-      { label: 'น้ำเสียงและชัดเจน', count: 4, urgent: false },
-    ],
+    // เรียงจากล่าสุดไปเก่าสุด
     comments: [
       {
-        id: 'fb-nov-1',
+        id: 'fb-1',
         staffId: 'maya',
         service: 'ประชุมแผนการตลาด',
         code: '#INT-2026-0842',
         score: 4.8,
-        text: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
-        textI18n: {
+        text: {
           th: 'ล่ามเตรียมตัวมาดีมาก เข้าใจสไลด์แผนการตลาด Q4 และช่วยสรุปประเด็นสำคัญกับคู่ค้าได้ชัดเจนครับ',
           en: 'Very well prepared—understood the Q4 marketing slides thoroughly and summarized key points clearly for our partner.',
           ja: '事前準備がとても丁寧で、Q4マーケティング計画のスライドをしっかり理解し、取引先へ要点を明確に伝えてくれました。',
@@ -307,37 +229,16 @@ export const feedbackMonths = [
         anonymous: true,
         evaluator: null,
         department: 'Marketing',
-        dateLabel: '24 พ.ย.',
-        strengthTag: 'แปลแม่นยำ',
-        improvementTag: 'คำศัพท์เฉพาะทาง',
+        date: '2026-11-24',
+        improvement: TERMINOLOGY,
       },
       {
-        id: 'fb-nov-2',
-        staffId: 'zara',
-        service: 'ตรวจเยี่ยมสายการผลิต',
-        code: '#INT-2026-0839',
-        score: 3.8,
-        text: 'สุภาพและให้ความร่วมมือดี แต่อยากให้ทบทวนคำศัพท์เทคนิคฝ่ายผลิตล่วงหน้าเพื่อลดการสะดุดระหว่างแปล',
-        textI18n: {
-          th: 'สุภาพและให้ความร่วมมือดี แต่อยากให้ทบทวนคำศัพท์เทคนิคฝ่ายผลิตล่วงหน้าเพื่อลดการสะดุดระหว่างแปล',
-          en: 'Polite and cooperative, but reviewing production technical terms beforehand would help reduce pauses during interpretation.',
-          ja: '丁寧で協力的でしたが、通訳中の途切れを減らすため、製造部門の技術用語を事前に予習していただけると助かります。',
-        },
-        anonymous: true,
-        evaluator: null,
-        department: 'Operations',
-        dateLabel: '22 พ.ย.',
-        strengthTag: null,
-        improvementTag: 'คำศัพท์เฉพาะทาง',
-      },
-      {
-        id: 'fb-nov-3',
+        id: 'fb-2',
         staffId: 'leo',
         service: 'ตรวจเยี่ยมโรงงาน',
         code: '#INT-2026-0835',
         score: 4.4,
-        text: 'ตรงต่อเวลาและประสานงานหน้างานได้ดีมาก ถ้าเร่งจังหวะการสรุปช่วงถาม-ตอบได้อีกนิดจะสมบูรณ์แบบครับ',
-        textI18n: {
+        text: {
           th: 'ตรงต่อเวลาและประสานงานหน้างานได้ดีมาก ถ้าเร่งจังหวะการสรุปช่วงถาม-ตอบได้อีกนิดจะสมบูรณ์แบบครับ',
           en: 'Punctual and great at on-site coordination. Slightly faster summarizing during Q&A would make it seamless.',
           ja: '時間厳守で現場での連携も素晴らしかったです。質疑応答のまとめのテンポがもう少し速ければ完璧です。',
@@ -345,18 +246,33 @@ export const feedbackMonths = [
         anonymous: false,
         evaluator: 'Drew Adams',
         department: 'Operations',
-        dateLabel: '23 พ.ย.',
-        strengthTag: 'ตรงต่อเวลา',
-        improvementTag: 'ความเร็วในการแปล',
+        date: '2026-11-23',
+        improvement: PACE,
       },
       {
-        id: 'fb-nov-4',
+        id: 'fb-3',
+        staffId: 'zara',
+        service: { th: 'ตรวจเยี่ยมสายการผลิต', en: 'Production Line Inspection', ja: '生産ライン視察' },
+        code: '#INT-2026-0839',
+        score: 3.8,
+        text: {
+          th: 'สุภาพและให้ความร่วมมือดี แต่อยากให้ทบทวนคำศัพท์เทคนิคฝ่ายผลิตล่วงหน้าเพื่อลดการสะดุดระหว่างแปล',
+          en: 'Polite and cooperative, but reviewing production technical terms beforehand would help reduce pauses during interpretation.',
+          ja: '丁寧で協力的でしたが、通訳中の途切れを減らすため、製造部門の技術用語を事前に予習していただけると助かります。',
+        },
+        anonymous: true,
+        evaluator: null,
+        department: 'Operations',
+        date: '2026-11-22',
+        improvement: TERMINOLOGY,
+      },
+      {
+        id: 'fb-4',
         staffId: 'nia',
         service: 'เจรจาสัญญาคู่ค้า',
         code: '#INT-2026-0821',
         score: 4.6,
-        text: 'คุมบรรยากาศการเจรจากับคู่ค้าได้ดี แก้ไขสถานการณ์เฉพาะหน้าได้คล่องแคล่วและเป็นมืออาชีพครับ',
-        textI18n: {
+        text: {
           th: 'คุมบรรยากาศการเจรจากับคู่ค้าได้ดี แก้ไขสถานการณ์เฉพาะหน้าได้คล่องแคล่วและเป็นมืออาชีพครับ',
           en: 'Managed the negotiation tone with our partner well and handled unexpected turns smoothly and professionally.',
           ja: '取引先との交渉の雰囲気を上手に保ち、突発的な場面でもプロらしく柔軟に対応してくれました。',
@@ -364,12 +280,60 @@ export const feedbackMonths = [
         anonymous: false,
         evaluator: 'Elena Rossi',
         department: 'Sales',
-        dateLabel: '20 พ.ย.',
-        strengthTag: 'แก้ไขสถานการณ์ได้ดี',
-        improvementTag: 'คำศัพท์เฉพาะทาง',
+        date: '2026-11-20',
+        improvement: TERMINOLOGY,
+      },
+      {
+        id: 'fb-5',
+        staffId: 'leo',
+        service: { th: 'ประชุมทีมขายและคู่ค้า', en: 'Sales & Partner Meeting', ja: '営業・パートナー会議' },
+        code: '#INT-2026-0814',
+        score: 4.6,
+        text: {
+          th: 'แปลเนื้อหาการขายได้ลื่นไหลและชัดเจนมาก ช่วยสื่อสารเงื่อนไขราคากับลูกค้าต่างประเทศได้อย่างแม่นยำครับ',
+          en: 'Very smooth and clear on the sales content, and conveyed pricing terms to our overseas customer accurately.',
+          ja: '営業内容をとても滑らかで明瞭に訳し、海外のお客様へ価格条件を正確に伝えてくれました。',
+        },
+        anonymous: true,
+        evaluator: null,
+        department: 'Sales',
+        date: '2026-11-18',
+        improvement: PACE,
+      },
+      {
+        id: 'fb-6',
+        staffId: 'leo',
+        service: { th: 'ตรวจสายการผลิต Plant A', en: 'Plant A Line Inspection', ja: 'Plant A 生産ライン点検' },
+        code: '#INT-2026-0776',
+        score: 4.5,
+        text: {
+          th: 'มีความตั้งใจและปรับตัวเข้ากับทีมวิศวกรได้ดี หากทบทวนคำศัพท์เทคนิคเครื่องจักรล่วงหน้าจะดียิ่งขึ้นครับ',
+          en: 'Committed and worked well with the engineering team. Reviewing machinery terms beforehand would make it even better.',
+          ja: '意欲的でエンジニアチームにもよく馴染んでいました。機械の技術用語を事前に確認しておくとさらに良くなります。',
+        },
+        anonymous: true,
+        evaluator: null,
+        department: 'Operations',
+        date: '2026-11-06',
+        improvement: TERMINOLOGY,
+      },
+      {
+        id: 'fb-7',
+        staffId: 'leo',
+        service: { th: 'สรุปยอดขายประจำไตรมาส', en: 'Quarterly Sales Review', ja: '四半期売上報告' },
+        code: '#INT-2026-0742',
+        score: 4.2,
+        text: {
+          th: 'สื่อสารสุภาพและตรงเวลา แต่อยากให้ช่วยกระชับช่วงแปลรายงานตัวเลขเพื่อให้การประชุมจบตามเวลาครับ',
+          en: 'Polite and punctual. Tightening the interpretation of the figures would help the meeting finish on time.',
+          ja: '丁寧で時間も守っていました。数値報告の通訳をもう少し簡潔にすると、会議が時間通りに終わると思います。',
+        },
+        anonymous: false,
+        evaluator: 'Elena Rossi',
+        department: 'Sales',
+        date: '2026-10-28',
+        improvement: PREPARATION,
       },
     ],
   },
 ]
-
-export const defaultFeedbackMonthIndex = 1
```

</details>

<details>
<summary><code>appointment-calendar/AppointmentEditorDialog.vue</code> [MOD] (+119 / -138)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/AppointmentEditorDialog.vue b/src/examples/customize/appointment-calendar/AppointmentEditorDialog.vue
index 5cb0e88..65770bf 100644
--- a/src/examples/customize/appointment-calendar/AppointmentEditorDialog.vue
+++ b/src/examples/customize/appointment-calendar/AppointmentEditorDialog.vue
@@ -9,7 +9,7 @@ import SelectButton from 'primevue/selectbutton'
 import Textarea from 'primevue/textarea'
 import ToggleSwitch from 'primevue/toggleswitch'
 import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale'
-import { addDays, dateKey, formatRange, formatTime, longThaiDate, parseDateKey, shortThaiDate } from '../shared/dateUtils'
+import { addDays, dateKey, formatDurationCompact, formatTime, longThaiDate, parseDateKey, shortThaiDate } from '../shared/dateUtils'
 import {
   bookingStatuses,
   departments,
@@ -40,8 +40,6 @@ const draft = ref(null)
 const error = ref('')
 
 const selectOverlayPt = computed(() => ({ overlay: { class: overlayThemeClass() } }))
-const startTimeOptions = times.slice(0, -1).map(value => ({ label: formatTime(value), value }))
-const endTimeOptions = times.slice(1).map(value => ({ label: formatTime(value), value }))
 const statusOptions = computed(() =>
   bookingStatuses.map(value => ({ label: getStatusLabel(value), value })),
 )
@@ -51,14 +49,12 @@ const staffOptions = computed(() =>
     customerLabel: `${person.name} · ${getLocalizedRoleLabel(person.roleLabel)}`,
   })),
 )
-const localizedMeetingTopics = computed(() => {
-  const locale = customizeLocale.value
-  const unit = locale === 'en' ? 'min' : locale === 'ja' ? '分' : 'นาที'
-  return meetingTopics.map(item => ({
-    ...item,
-    label: `${getLocalizedMeetingService(item.service, locale)} · ${item.duration} ${unit}`,
-  }))
-})
+const topicOptions = computed(() =>
+  meetingTopics.map(item => ({
+    value: item.service,
+    label: getLocalizedMeetingService(item.service, customizeLocale.value),
+  })),
+)
 
 watch(
   () => [props.visible, props.initialDraft],
@@ -110,35 +106,37 @@ const dateOptions = computed(() => {
   })
 })
 
-// === ช่วงเวลาสำหรับฟอร์มลูกค้า (ตามระยะเวลาของหัวข้อ ไม่คร่อมพักเที่ยง) ===
-const topicDuration = computed(() =>
-  meetingTopics.find(item => item.service === draft.value?.service)?.duration ?? 60,
-)
+// === เวลาเริ่ม / เวลาสิ้นสุด (เวลาสิ้นสุดอยู่หลังเวลาเริ่มเสมอ และไม่คร่อมพักเที่ยง) ===
+const latestEndFor = start => (start < lunchStart ? lunchStart : lastMinute)
 
-const timeRangeOptions = computed(() => {
-  const duration = topicDuration.value
-  return times
-    .filter(start => start % 30 === 0 && start + duration <= lastMinute)
-    .filter(start => start + duration <= lunchStart || start >= lunchEnd)
-    .map(start => ({ label: formatRange(start, start + duration), value: start }))
+// เวลาเดิมของรายการที่ไม่ลงช่องพอดียังต้องเลือกค้างไว้ได้ จึงรวมเข้าไปในตัวเลือกด้วย
+const withCurrent = (values, current) =>
+  [...new Set([...values, current])].filter(Number.isFinite).sort((a, b) => a - b)
+
+const startTimeOptions = computed(() => {
+  const values = times.filter(value => value < lastMinute && (value < lunchStart || value >= lunchEnd))
+  return withCurrent(values, draft.value?.start).map(value => ({ label: formatTime(value), value }))
 })
 
-function onTimeRangeChange(start) {
-  draft.value.start = start
-  draft.value.end = start + topicDuration.value
-}
+const endTimeOptions = computed(() => {
+  if (!draft.value) return []
+  const { start, end } = draft.value
+  const values = times.filter(value => value > start && value <= latestEndFor(start))
+  return withCurrent(values, end).map(value => ({
+    label: formatTime(value),
+    duration: formatDurationCompact(value - start, customizeLocale.value),
+    value,
+  }))
+})
 
-// === การส่งข้อมูลและปรับเวลาอัตโนมัติ ===
-function onTopicChange(service) {
-  if (!draft.value) return
-  draft.value.service = service
-  const match = meetingTopics.find(item => item.service === service)
-  if (match) {
-    const cap = draft.value.start < lunchStart ? lunchStart : lastMinute
-    draft.value.end = Math.min(cap, draft.value.start + match.duration)
-  }
+// เลื่อนเวลาเริ่มแล้วคงระยะเวลาเดิมไว้ (ไม่เกินพักเที่ยงหรือเวลาปิดให้บริการ)
+function onStartChange(start) {
+  const duration = draft.value.end - draft.value.start
+  draft.value.start = start
+  draft.value.end = Math.min(latestEndFor(start), start + duration)
 }
 
+// === การส่งข้อมูล ===
 function submit() {
   if (!draft.value) return
   const result = props.onSave({
@@ -191,46 +189,108 @@ function submit() {
         <label class="form-label" :for="`${uid}-topic`">{{ t('topicLabel') }}</label>
         <Select
           :input-id="`${uid}-topic`"
-          :model-value="draft.service"
-          :options="localizedMeetingTopics"
+          v-model="draft.service"
+          :options="topicOptions"
           option-label="label"
-          option-value="service"
+          option-value="value"
           :pt="selectOverlayPt"
           fluid
-          @update:model-value="onTopicChange"
         />
       </div>
 
-      <!-- ฟอร์มลูกค้า: วันที่ + ช่วงเวลา, ล่ามที่ต้องการ, หมายเหตุ -->
-      <template v-if="isCustomerForm">
-        <div class="row g-3">
+      <div v-if="!isBlock && !isCustomerForm">
+        <label class="form-label" :for="`${uid}-name`">{{ t('requesterNameLabel') }}</label>
+        <InputText
+          :id="`${uid}-name`"
+          v-model="draft.name"
+          fluid
+          :placeholder="t('requesterNamePlaceholder')"
+          required
+        />
+      </div>
+
+      <!-- วันที่ ล่าม และเวลา (ฟอร์มลูกค้า: วันที่เต็มแถว แล้วเลือกล่ามด้านล่าง) -->
+      <div class="row g-3">
+        <div :class="isCustomerForm ? 'col-12' : 'col-6'">
+          <label class="form-label" :for="`${uid}-date`">{{ t('date') }}</label>
+          <Select
+            :input-id="`${uid}-date`"
+            v-model="draft.date"
+            :options="dateOptions"
+            option-label="label"
+            option-value="value"
+            :pt="selectOverlayPt"
+            fluid
+          />
+        </div>
+        <div v-if="!isCustomerForm" class="col-6">
+          <label class="form-label" :for="`${uid}-staff`">{{ t('interpreter') }}</label>
+          <Select
+            :input-id="`${uid}-staff`"
+            v-model="draft.staffId"
+            :options="staff"
+            option-label="name"
+            option-value="id"
+            :pt="selectOverlayPt"
+            fluid
+          />
+        </div>
+        <div class="col-6">
+          <label class="form-label" :for="`${uid}-start`">{{ t('startTimeLabel') }}</label>
+          <Select
+            :input-id="`${uid}-start`"
+            :model-value="draft.start"
+            :options="startTimeOptions"
+            option-label="label"
+            option-value="value"
+            :pt="selectOverlayPt"
+            fluid
+            @update:model-value="onStartChange"
+          />
+        </div>
+        <div class="col-6">
+          <label class="form-label" :for="`${uid}-end`">{{ t('endTimeLabel') }}</label>
+          <Select
+            :input-id="`${uid}-end`"
+            v-model="draft.end"
+            :options="endTimeOptions"
+            option-label="label"
+            option-value="value"
+            :pt="selectOverlayPt"
+            fluid
+          >
+            <template #option="{ option, selected }">
+              <span class="d-flex align-items-center justify-content-between gap-3 w-100">
+                <span :class="{ 'fw-semibold': selected }">{{ option.label }}</span>
+                <span class="small" :class="selected ? 'fw-semibold' : 'text-body-secondary'">
+                  {{ option.duration }}
+                  <i v-if="selected" class="bi bi-check-lg ms-1" aria-hidden="true"></i>
+                </span>
+              </span>
+            </template>
+          </Select>
+        </div>
+
+        <template v-if="!isBlock && !isCustomerForm">
           <div class="col-6">
-            <label class="form-label" :for="`${uid}-date`">{{ t('date') }}</label>
+            <label class="form-label" :for="`${uid}-department`">{{ t('departmentLabel') }}</label>
             <Select
-              :input-id="`${uid}-date`"
-              v-model="draft.date"
-              :options="dateOptions"
-              option-label="label"
-              option-value="value"
+              :input-id="`${uid}-department`"
+              v-model="draft.department"
+              :options="departments"
               :pt="selectOverlayPt"
               fluid
             />
           </div>
           <div class="col-6">
-            <label class="form-label" :for="`${uid}-range`">{{ t('timeSlot') }}</label>
-            <Select
-              :input-id="`${uid}-range`"
-              :model-value="draft.start"
-              :options="timeRangeOptions"
-              option-label="label"
-              option-value="value"
-              :pt="selectOverlayPt"
-              fluid
-              @update:model-value="onTimeRangeChange"
-            />
+            <label class="form-label" :for="`${uid}-location`">{{ t('locationLabel') }}</label>
+            <InputText :id="`${uid}-location`" v-model="draft.location" fluid placeholder="ROOM101" />
           </div>
-        </div>
+        </template>
+      </div>
 
+      <!-- ฟอร์มลูกค้า: ล่ามที่ต้องการ และหมายเหตุ -->
+      <template v-if="isCustomerForm">
         <div>
           <label class="form-label" :for="`${uid}-staff`">{{ t('preferredStaffLabel') }}</label>
           <Select
@@ -257,85 +317,6 @@ function submit() {
       </template>
 
       <template v-else>
-        <div v-if="!isBlock">
-          <label class="form-label" :for="`${uid}-name`">{{ t('requesterNameLabel') }}</label>
-          <InputText
-            :id="`${uid}-name`"
-            v-model="draft.name"
-            fluid
-            :placeholder="t('requesterNamePlaceholder')"
-            required
-          />
-        </div>
-
-        <div class="row g-3">
-          <div class="col-6">
-            <label class="form-label" :for="`${uid}-date`">{{ t('date') }}</label>
-            <Select
-              :input-id="`${uid}-date`"
-              v-model="draft.date"
-              :options="dateOptions"
-              option-label="label"
-              option-value="value"
-              :pt="selectOverlayPt"
-              fluid
-            />
-          </div>
-          <div class="col-6">
-            <label class="form-label" :for="`${uid}-staff`">{{ t('interpreter') }}</label>
-            <Select
-              :input-id="`${uid}-staff`"
-              v-model="draft.staffId"
-              :options="staff"
-              option-label="name"
-              option-value="id"
-              :pt="selectOverlayPt"
-              fluid
-            />
-          </div>
-          <div class="col-6">
-            <label class="form-label" :for="`${uid}-start`">{{ t('startTimeLabel') }}</label>
-            <Select
-              :input-id="`${uid}-start`"
-              v-model="draft.start"
-              :options="startTimeOptions"
-              option-label="label"
-              option-value="value"
-              :pt="selectOverlayPt"
-              fluid
-            />
-          </div>
-          <div class="col-6">
-            <label class="form-label" :for="`${uid}-end`">{{ t('endTimeLabel') }}</label>
-            <Select
-              :input-id="`${uid}-end`"
-              v-model="draft.end"
-              :options="endTimeOptions"
-              option-label="label"
-              option-value="value"
-              :pt="selectOverlayPt"
-              fluid
-            />
-          </div>
-
-          <template v-if="!isBlock">
-            <div class="col-6">
-              <label class="form-label" :for="`${uid}-department`">{{ t('departmentLabel') }}</label>
-              <Select
-                :input-id="`${uid}-department`"
-                v-model="draft.department"
-                :options="departments"
-                :pt="selectOverlayPt"
-                fluid
-              />
-            </div>
-            <div class="col-6">
-              <label class="form-label" :for="`${uid}-location`">{{ t('locationLabel') }}</label>
-              <InputText :id="`${uid}-location`" v-model="draft.location" fluid placeholder="ROOM101" />
-            </div>
-          </template>
-        </div>
-
         <p v-if="isBlock" class="mb-0" style="color: var(--cz-text-muted); font-size: 0.69rem">
           {{ t('blockHelpNote') }}
         </p>
```

</details>

<details>
<summary><code>appointment-calendar/CalendarDayView.vue</code> [MOD] (+13 / -12)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/CalendarDayView.vue b/src/examples/customize/appointment-calendar/CalendarDayView.vue
index a11003d..8836f87 100644
--- a/src/examples/customize/appointment-calendar/CalendarDayView.vue
+++ b/src/examples/customize/appointment-calendar/CalendarDayView.vue
@@ -11,6 +11,7 @@ import {
   elapsedRatio,
   entryLabel,
   formatHoursShort,
+  gridRowFor,
   isElapsedFull,
   isElapsedPartial,
   localizeCalendarText,
@@ -110,7 +111,7 @@ const balanceArrows = computed(() => {
 
       // เลือกทิศโค้งหลบการ์ดด้านล่าง: คิวที่เริ่มติดหลังพักเที่ยงโค้งขึ้นสู่พื้นที่ว่างพักเที่ยง และคิวที่เวลาซ้อนกันโค้งคนละฝั่ง
       let arcDir
-      if (move.start >= lunchEnd && move.start <= lunchEnd + 15) {
+      if (move.start >= lunchEnd && move.start < lunchEnd + slotMinutes) {
         arcDir = -1
       } else if (move.start < prevEnd) {
         arcDir = -prevDir
@@ -282,7 +283,7 @@ const footerHint = computed(() => {
           v-for="(band, bandIdx) in offShiftBandsFor(person, person.isToday)"
           :key="`off-${bandIdx}`"
           class="off-shift-band"
-          :style="{ gridRow: `${rowAt(band.start)} / ${rowAt(band.end)}` }"
+          :style="{ gridRow: gridRowFor(band.start, band.end) }"
           aria-hidden="true"
         ></div>
 
@@ -308,7 +309,7 @@ const footerHint = computed(() => {
             type="button"
             class="open-slot-target"
             :class="{ 'is-drag-over': dragHoverTarget === `${person.id}-${slotStart}` }"
-            :style="{ gridRow: `${rowAt(slotStart)} / ${rowAt(slotStart + slotMinutes)}` }"
+            :style="{ gridRow: gridRowFor(slotStart, slotStart + slotMinutes) }"
             :aria-label="t('bookSlotAria', { name: person.name, time: formatTime(slotStart) })"
             @click="!isDragDraft && emit('select-slot', person.id, slotStart)"
             @dragover.prevent="roleMode === 'manager' && emit('drag-hover', `${person.id}-${slotStart}`)"
@@ -322,7 +323,7 @@ const footerHint = computed(() => {
           <div
             v-if="isDragDraft"
             class="balance-ghost is-drag-ghost d-flex flex-column align-items-center justify-content-center text-center px-1"
-            :style="{ gridRow: `${rowAt(ghost.start)} / ${rowAt(ghost.end)}` }"
+            :style="{ gridRow: gridRowFor(ghost.start, ghost.end) }"
             aria-hidden="true"
           >
             <span class="fw-semibold" style="font-size: 0.62rem; color: var(--cz-accent-text)">{{ t('previousSlot') }}</span>
@@ -336,7 +337,7 @@ const footerHint = computed(() => {
               'is-focused': activeMoveId === ghost.entryId,
               'is-muted': activeMoveId && activeMoveId !== ghost.entryId,
             }"
-            :style="{ gridRow: `${rowAt(ghost.start)} / ${rowAt(ghost.end)}` }"
+            :style="{ gridRow: gridRowFor(ghost.start, ghost.end) }"
             :aria-pressed="pinnedMoveId === ghost.entryId"
             @mouseenter="hoveredMoveId = ghost.entryId"
             @mouseleave="hoveredMoveId = null"
@@ -365,7 +366,7 @@ const footerHint = computed(() => {
           :data-status="displayStatus(entry)"
           :data-masked="isMaskedForCustomer(entry) || null"
           :data-own="isOwnEntry(entry) || null"
-          :style="{ gridRow: `${rowAt(entry.start)} / ${rowAt(entry.end)}` }"
+          :style="{ gridRow: gridRowFor(entry.start, entry.end) }"
           :aria-label="isMaskedForCustomer(entry) ? t('busyAria', { range: formatRange(entry.start, entry.end) }) : entryLabel(entry, todayKey, now)"
           @click.stop="!isMaskedForCustomer(entry) && emit('inspect-entry', entry)"
           @mouseenter="previewOverlay.active && previewOverlay.movedFrom[entry.id] && (hoveredMoveId = entry.id)"
@@ -565,7 +566,7 @@ const footerHint = computed(() => {
   display: grid;
   grid-template-columns: minmax(0, 1fr);
   /* แถวสุดท้ายคือแถวปิดท้าย 18:00 (นอกเวลาให้บริการ) */
-  grid-template-rows: repeat(var(--slot-count), var(--sched-slot-height)) minmax(var(--sched-slot-height), auto);
+  grid-template-rows: repeat(var(--slot-count), var(--sched-slot-height)) minmax(calc(var(--sched-slot-height) / 2), auto);
   border-right: 1px solid var(--p-surface-200, #e2e8f0);
 }
 
@@ -585,7 +586,7 @@ const footerHint = computed(() => {
 
 .staff-lane {
   background:
-    repeating-linear-gradient(to bottom, var(--p-surface-200, #e2e8f0) 0 1px, transparent 1px calc(4 * var(--sched-slot-height))),
+    repeating-linear-gradient(to bottom, var(--p-surface-200, #e2e8f0) 0 1px, transparent 1px calc(2 * var(--sched-slot-height))),
     repeating-linear-gradient(to bottom, var(--p-surface-100, #f1f5f9) 0 1px, transparent 1px var(--sched-slot-height)),
     #fff;
 }
@@ -616,7 +617,7 @@ const footerHint = computed(() => {
 }
 
 .leave-full-band.is-customer {
-  padding-top: calc(8 * var(--sched-slot-height)) !important;
+  padding-top: calc(4 * var(--sched-slot-height)) !important;
   border-color: #fecaca;
   background: rgb(254 242 242 / 0.95);
 }
@@ -629,14 +630,14 @@ const footerHint = computed(() => {
 :global(.customize-dark .leave-customer-sub) { color: #fecaca; }
 .customer-mini-avatar { color: #0f172a; }
 
-/* === ช่วงพักเที่ยงและเส้นเวลาปัจจุบัน (เริ่ม 07:00 → พัก 12:00 ที่ช่อง 20) === */
+/* === ช่วงพักเที่ยงและเส้นเวลาปัจจุบัน (เริ่ม 07:00 → พัก 12:00 ที่ช่อง 10) === */
 .lunch-break-band {
   position: relative;
   z-index: 2;
   grid-row: 2;
   align-self: start;
-  margin-top: calc(20 * var(--sched-slot-height));
-  height: calc(4 * var(--sched-slot-height));
+  margin-top: calc(10 * var(--sched-slot-height));
+  height: calc(2 * var(--sched-slot-height));
   border-block: 1px solid #94a3b8;
   border-left: 3px solid #475569;
   background: repeating-linear-gradient(135deg, #e2e8f0 0 6px, var(--sched-hour-line) 6px 7px);
```

</details>

<details>
<summary><code>appointment-calendar/calendarSeedData.js</code> [MOD] (+2 / -2)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/calendarSeedData.js b/src/examples/customize/appointment-calendar/calendarSeedData.js
index ad2b3cf..7e7eae4 100644
--- a/src/examples/customize/appointment-calendar/calendarSeedData.js
+++ b/src/examples/customize/appointment-calendar/calendarSeedData.js
@@ -8,7 +8,7 @@ export const regularStartMinute = 8 * 60
 export const regularEndMinute = 17 * 60
 export const lunchStart = 12 * 60
 export const lunchEnd = 13 * 60
-export const slotMinutes = 15
+export const slotMinutes = 30
 export const slots = (lastMinute - firstMinute) / slotMinutes
 export const times = Array.from({ length: slots + 1 }, (_, index) => firstMinute + index * slotMinutes)
 export const hourMarks = times.filter(time => time % 60 === 0 && time <= lastMinute)
@@ -18,7 +18,7 @@ export const defaultSlotDuration = 60
 // [staffId, start, end, name, service, status, department, location, phone, note, isPrivate, isOt]
 export const todaySeedEntries = [
   ['maya', 570, 630, 'Jordan Lee', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', '089-412-8831', 'ประชุมวางแผนการตลาดไตรมาส 4 มีสไลด์นำเสนอประกอบ', true, false],
-  ['maya', 645, 675, 'Avery Shaw', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', '081-234-5678', '', false, false],
+  ['maya', 660, 690, 'Avery Shaw', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM204', '081-234-5678', '', false, false],
   ['maya', 780, 840, 'Elena Rossi', 'นำเที่ยวชมเมือง', 'pending', 'Tourism', 'Lobby', '081-552-9041', 'พาแขกต่างชาติเที่ยวชมสถานที่สำคัญรอบเมือง', false, false],
   ['maya', 900, 1020, 'Noah Banks', 'ประชุมแผนการตลาด', 'confirmed', 'Marketing', 'ROOM101', '082-991-4432', '', false, false],
   ['leo', 480, 510, 'Charlie Kim', 'ประชุมด่วนทีมขาย', 'confirmed', 'Sales', 'ROOM105', '084-112-3345', '', false, false],
```

</details>

<details>
<summary><code>appointment-calendar/scheduleLayout.js</code> [MOD] (+7 / -1)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/scheduleLayout.js b/src/examples/customize/appointment-calendar/scheduleLayout.js
index b1b054c..f3b3b69 100644
--- a/src/examples/customize/appointment-calendar/scheduleLayout.js
+++ b/src/examples/customize/appointment-calendar/scheduleLayout.js
@@ -46,6 +46,11 @@ export function rowAt(minutes) {
   return (minutes - firstMinute) / slotMinutes + 1
 }
 
+/** ค่า grid-row ของช่วงเวลา (เวลาที่ไม่ลงช่องพอดีจะขยายให้เต็มช่อง) */
+export function gridRowFor(start, end) {
+  return `${Math.floor(rowAt(start))} / ${Math.ceil(rowAt(end))}`
+}
+
 export function effectiveStatus(entry, todayKey, nowDate) {
   if (entry.isOt) return 'ot'
   if (entry.status === 'blocked') return 'blocked'
@@ -106,7 +111,8 @@ export function openSlotsFor(person, isToday = false) {
     taken.add(minute)
   }
   for (const item of person.entries) {
-    for (let minute = item.start; minute < item.end; minute += slotMinutes) {
+    const firstSlot = firstMinute + Math.floor((item.start - firstMinute) / slotMinutes) * slotMinutes
+    for (let minute = firstSlot; minute < item.end; minute += slotMinutes) {
       taken.add(minute)
     }
   }
```

</details>

<details>
<summary><code>appointment-calendar/useCalendarSchedule.js</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/useCalendarSchedule.js b/src/examples/customize/appointment-calendar/useCalendarSchedule.js
index bb770cc..2a4b714 100644
--- a/src/examples/customize/appointment-calendar/useCalendarSchedule.js
+++ b/src/examples/customize/appointment-calendar/useCalendarSchedule.js
@@ -513,7 +513,7 @@ export function useCalendarSchedule({ initialRole = 'manager', initialView = 'da
   }
 
   // === สร้าง แก้ไข อนุมัติ และลบรายการจอง ===
-  function buildNewDraft(status, staffId = staff[0].id, start = 645, end = 705) {
+  function buildNewDraft(status, staffId = staff[0].id, start = 660, end = 720) {
     const targetStatus = roleMode.value === 'customer' ? 'pending' : status
     const bounds = shiftBoundsFor(staffId, selectedDateKey.value, todayKey.value)
     const safeStart = Math.max(bounds.start, start >= lunchStart && start < lunchEnd ? lunchEnd : start)
```

</details>

<details>
<summary><code>workspace-app-shell/shellSeedData.js</code> [MOD] (+9 / -0)</summary>

```diff
diff --git a/src/examples/customize/workspace-app-shell/shellSeedData.js b/src/examples/customize/workspace-app-shell/shellSeedData.js
index c9272bc..b4776bd 100644
--- a/src/examples/customize/workspace-app-shell/shellSeedData.js
+++ b/src/examples/customize/workspace-app-shell/shellSeedData.js
@@ -11,6 +11,7 @@ export const managerNavItems = [
 
 export const customerNavItems = [
   { id: 'schedule', label: 'หน้าหลัก', icon: 'bi-house', breadcrumb: 'หน้าหลัก / ตารางจองล่าม' },
+  { id: 'bookings', label: 'รายการจอง', icon: 'bi-calendar2-check', breadcrumb: 'หน้าหลัก / การจองของฉัน' },
   { id: 'evaluate', label: 'ประเมินล่าม', icon: 'bi-star-fill', badgeCount: 3, breadcrumb: 'หน้าหลัก / ประเมินล่าม' },
 ]
 
@@ -90,6 +91,14 @@ const NAV_I18N = {
       ja: 'ホーム / システム設定',
     },
   },
+  bookings: {
+    label: { th: 'รายการจอง', en: 'Bookings', ja: '予約一覧' },
+    breadcrumb: {
+      th: 'หน้าหลัก / การจองของฉัน',
+      en: 'Home / My Bookings',
+      ja: 'ホーム / 自分の予約',
+    },
+  },
   evaluate: {
     label: { th: 'ประเมินล่าม', en: 'Evaluate', ja: '通訳評価' },
     breadcrumb: {
```

</details>

</details>

## 2026-12-24: เพิ่ม Pagination ด้วย PrimeVue ครบทุกตารางและรายการข้อมูลใน Customize

Commit: `0d27936..c76e4d8` · รวม `+494 / -21` (13 ไฟล์)

**ไฟล์ที่เปลี่ยน (13 ไฟล์)**

- `shared/tokens.css` (`+174 / -0`)
- `shared/locales/th.json` (`+2 / -0`)
- `shared/locales/en.json` (`+2 / -0`)
- `shared/locales/ja.json` (`+2 / -0`)
- `interpreter-management/DirectoryTabPanel.vue` (`+34 / -1`)
- `interpreter-management/OtFlexTabPanel.vue` (`+30 / -2`)
- `interpreter-management/LeaveTabPanel.vue` (`+51 / -3`)
- `interpreter-report/ReportHoursTable.vue` (`+35 / -3`)
- `interpreter-feedback/FeedbackTable.vue` (`+35 / -3`)
- `interpreter-feedback/FeedbackCommentsPanel.vue` (`+27 / -2`)
- `interpreter-evaluation/MeetingQueuePanel.vue` (`+39 / -3`)
- `interpreter-settings/SpecialHolidaysCard.vue` (`+30 / -2`)
- `workspace-app-shell/NotificationPopover.vue` (`+33 / -2`)

**มีอะไรใหม่**

- เปิด Pagination บน PrimeVue DataTable ทั้ง 5 ตาราง (DirectoryTabPanel, OtFlexTabPanel, LeaveTabPanel, ReportHoursTable, FeedbackTable) ค่าเริ่มต้น 5 แถว/หน้า ปรับได้ 5/10/20 พร้อมรีเซ็ตและกันหน้าว่างอัตโนมัติ
- เพิ่ม PrimeVue Paginator แบบกะทัดรัด (.cz-paginator-compact) ให้คิวประเมิน (MeetingQueuePanel พร้อมเลื่อนตามรายการที่เลือกอัตโนมัติ), ความคิดเห็นลูกค้า (FeedbackCommentsPanel), รายการวันหยุดพิเศษ (SpecialHolidaysCard), ภาพรวมวันลา (LeaveTabPanel) และการแจ้งเตือน (NotificationPopover)
- เพิ่มสไตล์ Paginator ทั้ง Light & Dark Theme ใน shared/tokens.css และข้อความสรุปหน้า 3 ภาษา (paginatorReport / paginatorCompactReport) ใน shared/locales/{th,en,ja}.json

**ต้องแก้ฝั่งเว็บ:** ก็อปไฟล์ที่เปลี่ยนด้านบนไปวางทับได้เลย ไม่ต้องลงแพ็กเกจเพิ่ม (ใช้ primevue/paginator ที่มากับ PrimeVue v4 อยู่แล้ว)

<details>
<summary>ดู Git Diff รายไฟล์ (+494 / -21 · 13 ไฟล์)</summary>

<details>
<summary><code>shared/tokens.css</code> [MOD] (+174 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/tokens.css b/src/examples/customize/shared/tokens.css
index e7c7860..e05c5b0 100644
--- a/src/examples/customize/shared/tokens.css
+++ b/src/examples/customize/shared/tokens.css
@@ -1245,6 +1245,180 @@
   color: #a5b4fc !important;
 }
 
+/* === สไตล์ PrimeVue Paginator (ทั้งใน DataTable และ Paginator แบบเดี่ยว) === */
+.p-datatable.flex-fill .p-datatable-table-container {
+  flex: 1 1 auto;
+}
+
+.p-datatable .p-datatable-paginator-bottom {
+  border-top: 1px solid var(--cz-border, #e2e8f0);
+  background: var(--cz-bg, #ffffff);
+}
+
+.p-paginator {
+  --p-paginator-background: transparent;
+  --p-paginator-border-radius: 0;
+  --p-paginator-color: var(--cz-text-body, #334155);
+  --p-paginator-nav-button-color: var(--cz-text-body, #334155);
+  --p-paginator-nav-button-hover-background: var(--cz-bg-subtle, #f8fafc);
+  --p-paginator-nav-button-hover-color: var(--cz-text, #0f172a);
+  --p-paginator-nav-button-selected-background: var(--cz-accent-soft, #eef2ff);
+  --p-paginator-nav-button-selected-color: var(--cz-accent-text, #4338ca);
+  padding: 0.5rem 0.875rem !important;
+  border: 0 !important;
+  border-radius: 0 !important;
+  background: transparent !important;
+  color: var(--cz-text-body, #334155) !important;
+  font-size: 0.72rem;
+}
+
+.p-paginator .p-paginator-content {
+  width: 100%;
+  gap: 0.25rem;
+  flex-wrap: wrap;
+}
+
+.p-paginator .p-paginator-current {
+  margin-right: auto;
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.7rem;
+  font-weight: 500;
+  font-variant-numeric: tabular-nums;
+  white-space: nowrap;
+}
+
+.p-paginator .p-paginator-first,
+.p-paginator .p-paginator-prev,
+.p-paginator .p-paginator-next,
+.p-paginator .p-paginator-last,
+.p-paginator .p-paginator-page {
+  min-width: 1.8rem;
+  height: 1.8rem;
+  padding: 0 0.35rem;
+  border: 1px solid transparent;
+  border-radius: 0.42rem;
+  background: transparent;
+  color: var(--cz-text-body, #334155);
+  font-size: 0.72rem;
+  font-weight: 600;
+  font-variant-numeric: tabular-nums;
+  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
+}
+
+.p-paginator .p-paginator-first:not(:disabled):hover,
+.p-paginator .p-paginator-prev:not(:disabled):hover,
+.p-paginator .p-paginator-next:not(:disabled):hover,
+.p-paginator .p-paginator-last:not(:disabled):hover,
+.p-paginator .p-paginator-page:not(:disabled):hover {
+  border-color: var(--cz-border, #e2e8f0);
+  background: var(--cz-bg-subtle, #f8fafc);
+  color: var(--cz-text, #0f172a);
+}
+
+.p-paginator .p-paginator-page.p-paginator-page-selected {
+  border-color: var(--cz-accent-border, #c7d2fe);
+  background: var(--cz-accent-soft, #eef2ff);
+  color: var(--cz-accent-text, #4338ca);
+}
+
+.p-paginator .p-paginator-rpp-dropdown {
+  min-height: 1.8rem;
+  height: 1.8rem;
+  margin-left: 0.25rem;
+  border-color: var(--cz-border, #e2e8f0);
+  border-radius: 0.42rem;
+  background: var(--cz-bg, #ffffff);
+  font-size: 0.7rem;
+}
+
+.p-paginator .p-paginator-rpp-dropdown .p-select-label {
+  display: flex;
+  align-items: center;
+  padding: 0 0.4rem 0 0.55rem;
+  color: var(--cz-text-body, #334155);
+  font-size: 0.7rem;
+  font-weight: 600;
+  font-variant-numeric: tabular-nums;
+}
+
+.p-paginator .p-paginator-rpp-dropdown .p-select-dropdown {
+  width: 1.55rem;
+}
+
+/* Paginator แบบกะทัดรัดสำหรับการ์ดรายการ (คิวประเมิน, ความคิดเห็น, วันหยุดพิเศษ, แจ้งเตือน) */
+.cz-paginator-compact.p-paginator {
+  padding: 0.55rem 0 0 !important;
+  border-top: 1px solid var(--cz-border, #e2e8f0) !important;
+}
+
+.cz-paginator-compact.p-paginator .p-paginator-current {
+  font-size: 0.68rem;
+}
+
+.cz-paginator-compact.p-paginator .p-paginator-first,
+.cz-paginator-compact.p-paginator .p-paginator-prev,
+.cz-paginator-compact.p-paginator .p-paginator-next,
+.cz-paginator-compact.p-paginator .p-paginator-last,
+.cz-paginator-compact.p-paginator .p-paginator-page {
+  min-width: 1.65rem;
+  height: 1.65rem;
+  font-size: 0.69rem;
+}
+
+.customize-dark .p-datatable .p-datatable-paginator-bottom {
+  border-top-color: var(--cz-border) !important;
+  background: var(--cz-bg) !important;
+}
+
+.customize-dark .p-paginator {
+  --p-paginator-background: transparent;
+  --p-paginator-color: var(--cz-text-body);
+  --p-paginator-nav-button-color: var(--cz-text-body);
+  --p-paginator-nav-button-hover-background: var(--cz-bg-hover);
+  --p-paginator-nav-button-hover-color: var(--cz-text);
+  --p-paginator-nav-button-selected-background: var(--cz-accent-soft);
+  --p-paginator-nav-button-selected-color: var(--cz-accent-text);
+  background: transparent !important;
+  color: var(--cz-text-body) !important;
+}
+
+.customize-dark .p-paginator .p-paginator-current {
+  color: var(--cz-text-muted) !important;
+}
+
+.customize-dark .p-paginator .p-paginator-first,
+.customize-dark .p-paginator .p-paginator-prev,
+.customize-dark .p-paginator .p-paginator-next,
+.customize-dark .p-paginator .p-paginator-last,
+.customize-dark .p-paginator .p-paginator-page {
+  color: var(--cz-text-body);
+}
+
+.customize-dark .p-paginator .p-paginator-first:not(:disabled):hover,
+.customize-dark .p-paginator .p-paginator-prev:not(:disabled):hover,
+.customize-dark .p-paginator .p-paginator-next:not(:disabled):hover,
+.customize-dark .p-paginator .p-paginator-last:not(:disabled):hover,
+.customize-dark .p-paginator .p-paginator-page:not(:disabled):hover {
+  border-color: var(--cz-border-strong);
+  background: var(--cz-bg-hover);
+  color: var(--cz-text);
+}
+
+.customize-dark .p-paginator .p-paginator-page.p-paginator-page-selected {
+  border-color: var(--cz-accent-border);
+  background: var(--cz-accent-soft);
+  color: var(--cz-accent-text);
+}
+
+.customize-dark .p-paginator .p-paginator-rpp-dropdown {
+  border-color: var(--cz-border) !important;
+  background: var(--cz-bg-subtle) !important;
+}
+
+.customize-dark .p-paginator .p-paginator-rpp-dropdown .p-select-label {
+  color: var(--cz-text) !important;
+}
+
 /* Inline hardcoded slate text fallback inside dark previews */
 .customize-dark [style*='color: #0f172a'] { color: var(--cz-text) !important; }
 .customize-dark [style*='color: #334155'] { color: var(--cz-text-body) !important; }
```

</details>

<details>
<summary><code>shared/locales/th.json</code> [MOD] (+2 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/th.json b/src/examples/customize/shared/locales/th.json
index b79320c..803bb88 100644
--- a/src/examples/customize/shared/locales/th.json
+++ b/src/examples/customize/shared/locales/th.json
@@ -14,6 +14,8 @@
     "interpreter": "ล่าม",
     "interpreterColumn": "ล่าม",
     "nextMonth": "เดือนถัดไป",
+    "paginatorCompactReport": "{first}–{last} / {totalRecords}",
+    "paginatorReport": "แสดง {first}–{last} จาก {totalRecords} รายการ",
     "peopleCount": "{count} คน",
     "prevMonth": "เดือนก่อนหน้า",
     "regularShift": "กะปกติ",
```

</details>

<details>
<summary><code>shared/locales/en.json</code> [MOD] (+2 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/en.json b/src/examples/customize/shared/locales/en.json
index f3c46b7..15f8739 100644
--- a/src/examples/customize/shared/locales/en.json
+++ b/src/examples/customize/shared/locales/en.json
@@ -14,6 +14,8 @@
     "interpreter": "Interpreter",
     "interpreterColumn": "Interpreter",
     "nextMonth": "Next month",
+    "paginatorCompactReport": "{first}–{last} / {totalRecords}",
+    "paginatorReport": "Showing {first}–{last} of {totalRecords}",
     "peopleCount": "{count} staff",
     "prevMonth": "Previous month",
     "regularShift": "Regular Shift",
```

</details>

<details>
<summary><code>shared/locales/ja.json</code> [MOD] (+2 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/ja.json b/src/examples/customize/shared/locales/ja.json
index 389f5df..844cd35 100644
--- a/src/examples/customize/shared/locales/ja.json
+++ b/src/examples/customize/shared/locales/ja.json
@@ -14,6 +14,8 @@
     "interpreter": "通訳者",
     "interpreterColumn": "通訳",
     "nextMonth": "翌月",
+    "paginatorCompactReport": "{first}–{last} / {totalRecords}件",
+    "paginatorReport": "{totalRecords}件中 {first}–{last}件",
     "peopleCount": "{count}名",
     "prevMonth": "前月",
     "regularShift": "通常シフト",
```

</details>

<details>
<summary><code>interpreter-management/DirectoryTabPanel.vue</code> [MOD] (+34 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/DirectoryTabPanel.vue b/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
index cf145fd..27adce8 100644
--- a/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
+++ b/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
@@ -1,5 +1,5 @@
 <script setup>
-import { computed, useId } from 'vue'
+import { computed, ref, useId, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import Button from 'primevue/button'
 import Column from 'primevue/column'
@@ -51,6 +51,31 @@ const sortableInterpreters = computed(() =>
   })),
 )
 
+// === สถานะ Pagination ของตาราง ===
+const first = ref(0)
+const rows = ref(5)
+const paginatorPt = computed(() => ({
+  pcPaginator: {
+    pcRowPerPageDropdown: {
+      overlay: { class: overlayThemeClass() },
+    },
+  },
+}))
+
+watch(
+  [() => props.searchQuery, () => props.shiftFilter, () => props.statusFilter],
+  () => { first.value = 0 },
+)
+
+watch(
+  () => sortableInterpreters.value.length,
+  (len) => {
+    if (first.value >= len) {
+      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
+    }
+  },
+)
+
 function rowClass(person) {
   return {
     'is-selected': props.selectedInterpreter?.id === person.id,
@@ -158,11 +183,19 @@ function queueDot(queue) {
         </div>
 
         <DataTable
+          v-model:first="first"
+          v-model:rows="rows"
           :value="sortableInterpreters"
           data-key="id"
           size="small"
           scrollable
           removable-sort
+          :paginator="sortableInterpreters.length > 0"
+          :rows-per-page-options="[5, 10, 20]"
+          :page-link-size="5"
+          paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
+          :current-page-report-template="t('paginatorReport')"
+          :pt="paginatorPt"
           :row-class="rowClass"
           class="directory-table flex-fill"
           @row-click="onRowClick"
```

</details>

<details>
<summary><code>interpreter-management/OtFlexTabPanel.vue</code> [MOD] (+30 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/OtFlexTabPanel.vue b/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
index 6703d2a..7f87194 100644
--- a/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
+++ b/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
@@ -1,12 +1,12 @@
 <script setup>
-import { computed } from 'vue'
+import { computed, ref, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import Button from 'primevue/button'
 import Column from 'primevue/column'
 import DataTable from 'primevue/datatable'
 import ProgressBar from 'primevue/progressbar'
 import Tag from 'primevue/tag'
-import { createTranslator } from '../shared/customizeLocale'
+import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
 import { staffAvatarStyle } from '../shared/scheduleData'
 
 const t = createTranslator('OtFlexTabPanel')
@@ -66,6 +66,26 @@ const sortableOtRows = computed(() =>
     sortDate: item.dateKey || item.dateLabel || '',
   })),
 )
+
+// === สถานะ Pagination ของตาราง ===
+const first = ref(0)
+const rows = ref(5)
+const paginatorPt = computed(() => ({
+  pcPaginator: {
+    pcRowPerPageDropdown: {
+      overlay: { class: overlayThemeClass() },
+    },
+  },
+}))
+
+watch(
+  () => sortableOtRows.value.length,
+  (len) => {
+    if (first.value >= len) {
+      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
+    }
+  },
+)
 </script>
 
 <template>
@@ -83,11 +103,19 @@ const sortableOtRows = computed(() =>
         </h3>
 
         <DataTable
+          v-model:first="first"
+          v-model:rows="rows"
           :value="sortableOtRows"
           data-key="id"
           size="small"
           scrollable
           removable-sort
+          :paginator="sortableOtRows.length > 0"
+          :rows-per-page-options="[5, 10, 20]"
+          :page-link-size="5"
+          paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
+          :current-page-report-template="t('paginatorReport')"
+          :pt="paginatorPt"
           class="panel-table flex-fill"
         >
           <Column field="staffName" :header="t('interpreterColumn')" sortable>
```

</details>

<details>
<summary><code>interpreter-management/LeaveTabPanel.vue</code> [MOD] (+51 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/LeaveTabPanel.vue b/src/examples/customize/interpreter-management/LeaveTabPanel.vue
index 72091e0..1e280ec 100644
--- a/src/examples/customize/interpreter-management/LeaveTabPanel.vue
+++ b/src/examples/customize/interpreter-management/LeaveTabPanel.vue
@@ -1,11 +1,12 @@
 <script setup>
-import { computed } from 'vue'
+import { computed, ref, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import Button from 'primevue/button'
 import Column from 'primevue/column'
 import DataTable from 'primevue/datatable'
+import Paginator from 'primevue/paginator'
 import Tag from 'primevue/tag'
-import { createTranslator } from '../shared/customizeLocale'
+import { createTranslator, overlayThemeClass } from '../shared/customizeLocale'
 import { staffAvatarStyle } from '../shared/scheduleData'
 
 const t = createTranslator('LeaveTabPanel')
@@ -26,6 +27,35 @@ const sortableLeaves = computed(() =>
     sortDate: item.dateKey || item.dateLabel || '',
   })),
 )
+
+// === สถานะ Pagination ของตารางและแผงภาพรวมด้านขวา ===
+const first = ref(0)
+const rows = ref(5)
+const paginatorPt = computed(() => ({
+  pcPaginator: {
+    pcRowPerPageDropdown: {
+      overlay: { class: overlayThemeClass() },
+    },
+  },
+}))
+
+const overviewFirst = ref(0)
+const overviewRows = 4
+const pagedOverviewLeaves = computed(() =>
+  props.approvedLeaves.slice(overviewFirst.value, overviewFirst.value + overviewRows),
+)
+
+watch(
+  () => sortableLeaves.value.length,
+  (len) => {
+    if (first.value >= len) {
+      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
+    }
+    if (overviewFirst.value >= len) {
+      overviewFirst.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / overviewRows) * overviewRows)
+    }
+  },
+)
 </script>
 
 <template>
@@ -43,11 +73,19 @@ const sortableLeaves = computed(() =>
         </h3>
 
         <DataTable
+          v-model:first="first"
+          v-model:rows="rows"
           :value="sortableLeaves"
           data-key="id"
           size="small"
           scrollable
           removable-sort
+          :paginator="sortableLeaves.length > 0"
+          :rows-per-page-options="[5, 10, 20]"
+          :page-link-size="5"
+          paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
+          :current-page-report-template="t('paginatorReport')"
+          :pt="paginatorPt"
           class="panel-table flex-fill"
         >
           <Column field="staffName" :header="t('interpreterColumn')" sortable>
@@ -121,7 +159,7 @@ const sortableLeaves = computed(() =>
 
         <div class="d-grid gap-3 p-3">
           <div
-            v-for="item in approvedLeaves"
+            v-for="item in pagedOverviewLeaves"
             :key="item.id"
             class="leave-card d-flex align-items-center gap-3 rounded-3 p-2 px-3"
           >
@@ -143,6 +181,16 @@ const sortableLeaves = computed(() =>
               </div>
             </div>
           </div>
+          <Paginator
+            v-if="approvedLeaves.length > overviewRows"
+            v-model:first="overviewFirst"
+            :rows="overviewRows"
+            :total-records="approvedLeaves.length"
+            :page-link-size="3"
+            template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
+            :current-page-report-template="t('paginatorCompactReport')"
+            class="cz-paginator-compact"
+          />
           <div v-if="!approvedLeaves.length" class="soft-box rounded-3 p-3 empty-overview">
             {{ t('emptyOverview') }}
           </div>
```

</details>

<details>
<summary><code>interpreter-report/ReportHoursTable.vue</code> [MOD] (+35 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/ReportHoursTable.vue b/src/examples/customize/interpreter-report/ReportHoursTable.vue
index d562d73..854e221 100644
--- a/src/examples/customize/interpreter-report/ReportHoursTable.vue
+++ b/src/examples/customize/interpreter-report/ReportHoursTable.vue
@@ -1,5 +1,5 @@
 <script setup>
-import { computed } from 'vue'
+import { computed, ref, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import Button from 'primevue/button'
 import Card from 'primevue/card'
@@ -8,7 +8,7 @@ import ColumnGroup from 'primevue/columngroup'
 import DataTable from 'primevue/datatable'
 import ProgressBar from 'primevue/progressbar'
 import Row from 'primevue/row'
-import { createTranslator } from '../shared/customizeLocale.js'
+import { createTranslator, overlayThemeClass } from '../shared/customizeLocale.js'
 import { toneMeta } from './reportMetrics.js'
 
 // === Props ===
@@ -23,6 +23,31 @@ const t = createTranslator('ReportHoursTable')
 
 const footerColumns = computed(() => props.table.columns.slice(props.table.footer.span))
 
+// === สถานะ Pagination ของตาราง ===
+const first = ref(0)
+const rows = ref(5)
+const paginatorPt = computed(() => ({
+  pcPaginator: {
+    pcRowPerPageDropdown: {
+      overlay: { class: overlayThemeClass() },
+    },
+  },
+}))
+
+watch(
+  () => props.table.title,
+  () => { first.value = 0 },
+)
+
+watch(
+  () => props.table.rows.length,
+  (len) => {
+    if (first.value >= len) {
+      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows.value) * rows.value)
+    }
+  },
+)
+
 const alignClass = (align) => (align === 'end' ? 'text-end' : align === 'center' ? 'text-center' : '')
 
 function chipClass(cell) {
@@ -59,11 +84,19 @@ const columnPt = (align) => ({
       </div>
 
       <DataTable
+        v-model:first="first"
+        v-model:rows="rows"
         :value="table.rows"
         data-key="id"
         size="small"
         scrollable
         removable-sort
+        :paginator="table.rows.length > 0"
+        :rows-per-page-options="[5, 10, 20]"
+        :page-link-size="5"
+        paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
+        :current-page-report-template="t('paginatorReport')"
+        :pt="paginatorPt"
         class="report-table flex-fill"
       >
         <Column
@@ -229,7 +262,6 @@ const columnPt = (align) => ({
 
 .report-table :deep(.p-datatable-table) {
   width: 100%;
-  height: 100%;
   border-collapse: collapse;
 }
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackTable.vue</code> [MOD] (+35 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackTable.vue b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
index f649fa0..f897f7e 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackTable.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
@@ -1,12 +1,12 @@
 <script setup>
-import { computed } from 'vue'
+import { computed, ref, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import Card from 'primevue/card'
 import Column from 'primevue/column'
 import ColumnGroup from 'primevue/columngroup'
 import DataTable from 'primevue/datatable'
 import Row from 'primevue/row'
-import { createTranslator } from '../shared/customizeLocale.js'
+import { createTranslator, overlayThemeClass } from '../shared/customizeLocale.js'
 import { staffAvatarStyle } from '../shared/scheduleData.js'
 import { scoreTone, scoreToneMeta } from './feedbackMetrics.js'
 import { localizeFeedbackMonthLabel, localizeFeedbackTag } from './feedbackSeedData.js'
@@ -30,6 +30,31 @@ const sortableRows = computed(() =>
   })),
 )
 
+// === สถานะ Pagination ของตาราง ===
+const pageFirst = ref(0)
+const pageSize = ref(5)
+const paginatorPt = computed(() => ({
+  pcPaginator: {
+    pcRowPerPageDropdown: {
+      overlay: { class: overlayThemeClass() },
+    },
+  },
+}))
+
+watch(
+  () => props.month?.key,
+  () => { pageFirst.value = 0 },
+)
+
+watch(
+  () => sortableRows.value.length,
+  (len) => {
+    if (pageFirst.value >= len) {
+      pageFirst.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / pageSize.value) * pageSize.value)
+    }
+  },
+)
+
 const centerPt = {
   headerCell: { class: 'text-center' },
   columnHeaderContent: { class: 'justify-content-center' },
@@ -61,11 +86,19 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
       </div>
 
       <DataTable
+        v-model:first="pageFirst"
+        v-model:rows="pageSize"
         :value="sortableRows"
         data-key="staffId"
         size="small"
         scrollable
         removable-sort
+        :paginator="sortableRows.length > 0"
+        :rows-per-page-options="[5, 10, 20]"
+        :page-link-size="5"
+        paginator-template="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
+        :current-page-report-template="t('paginatorReport')"
+        :pt="paginatorPt"
         class="feedback-table flex-fill"
       >
         <Column field="staffName" :header="t('interpreter')" sortable>
@@ -239,7 +272,6 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
 
 .feedback-table :deep(.p-datatable-table) {
   width: 100%;
-  height: 100%;
   border-collapse: collapse;
 }
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackCommentsPanel.vue</code> [MOD] (+27 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
index 61f7d19..1c2a26d 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
@@ -1,13 +1,15 @@
 <script setup>
+import { computed, ref, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import Card from 'primevue/card'
+import Paginator from 'primevue/paginator'
 import { createTranslator } from '../shared/customizeLocale.js'
 import { staffAvatarStyle } from '../shared/scheduleData.js'
 import { formatCommentContext, formatCommentMeta, scoreTone, scoreToneMeta } from './feedbackMetrics.js'
 import { localizeFeedbackCommentText, localizeFeedbackTag } from './feedbackSeedData.js'
 
 // === Props ===
-defineProps({
+const props = defineProps({
   comments: { type: Array, required: true },
   totalReviews: { type: Number, required: true },
 })
@@ -15,6 +17,18 @@ defineProps({
 const t = createTranslator('FeedbackCommentsPanel')
 
 const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className
+
+// === สถานะ Pagination ของความคิดเห็น ===
+const first = ref(0)
+const rows = 3
+const pagedComments = computed(() =>
+  props.comments.slice(first.value, first.value + rows),
+)
+
+watch(
+  () => props.comments,
+  () => { first.value = 0 },
+)
 </script>
 
 <template>
@@ -39,7 +53,7 @@ const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className
 
       <div class="feedback-comments-list d-grid gap-2">
         <article
-          v-for="item in comments"
+          v-for="item in pagedComments"
           :key="item.id"
           class="feedback-comment-item border rounded-3 p-3"
           :class="{ 'is-alert': item.score < 4.0 }"
@@ -93,6 +107,17 @@ const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className
           </div>
         </article>
       </div>
+
+      <Paginator
+        v-if="comments.length > 0"
+        v-model:first="first"
+        :rows="rows"
+        :total-records="comments.length"
+        :page-link-size="3"
+        template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
+        :current-page-report-template="t('paginatorCompactReport')"
+        class="cz-paginator-compact mt-3"
+      />
     </template>
   </Card>
 </template>
```

</details>

<details>
<summary><code>interpreter-evaluation/MeetingQueuePanel.vue</code> [MOD] (+39 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue b/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue
index 2d69897..88e1c2e 100644
--- a/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue
+++ b/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue
@@ -1,9 +1,10 @@
 <script setup>
-import { computed, useId } from 'vue'
+import { computed, ref, useId, watch } from 'vue'
 import Avatar from 'primevue/avatar'
 import IconField from 'primevue/iconfield'
 import InputIcon from 'primevue/inputicon'
 import InputText from 'primevue/inputtext'
+import Paginator from 'primevue/paginator'
 import SelectButton from 'primevue/selectbutton'
 import Tag from 'primevue/tag'
 import { createTranslator } from '../shared/customizeLocale.js'
@@ -35,6 +36,30 @@ function averageScoreFor(session) {
   if (!values.length) return '0.0'
   return (values.reduce((sum, val) => sum + val, 0) / values.length).toFixed(1)
 }
+
+// === สถานะ Pagination ของคิวรายการประชุม ===
+const first = ref(0)
+const rows = 4
+const pagedSessions = computed(() =>
+  props.sessions.slice(first.value, first.value + rows),
+)
+
+watch([() => props.activeTab, () => props.searchQuery], () => {
+  first.value = 0
+})
+
+watch(
+  [() => props.selectedId, () => props.sessions],
+  ([id, list]) => {
+    const idx = list.findIndex(item => item.id === id)
+    if (idx >= 0) {
+      const targetFirst = Math.floor(idx / rows) * rows
+      if (targetFirst !== first.value) first.value = targetFirst
+    } else if (first.value >= list.length) {
+      first.value = Math.max(0, Math.floor(Math.max(list.length - 1, 0) / rows) * rows)
+    }
+  },
+)
 </script>
 
 <template>
@@ -74,9 +99,9 @@ function averageScoreFor(session) {
       />
     </IconField>
 
-    <div class="d-grid gap-2 overflow-auto" style="max-height: 29rem">
+    <div class="d-grid gap-2">
       <button
-        v-for="session in sessions"
+        v-for="session in pagedSessions"
         :key="session.id"
         type="button"
         class="queue-card w-100 text-start rounded-3 px-3 py-2"
@@ -122,6 +147,17 @@ function averageScoreFor(session) {
       </div>
     </div>
 
+    <Paginator
+      v-if="sessions.length > 0"
+      v-model:first="first"
+      :rows="rows"
+      :total-records="sessions.length"
+      :page-link-size="3"
+      template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
+      :current-page-report-template="t('paginatorCompactReport')"
+      class="cz-paginator-compact mt-auto"
+    />
+
     <div class="queue-hint rounded-3 px-3 py-2">
       <div class="queue-body fw-semibold" style="font-size: 0.72rem">
         {{ t('hintRemaining', { count: pendingCount }) }}
```

</details>

<details>
<summary><code>interpreter-settings/SpecialHolidaysCard.vue</code> [MOD] (+30 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
index 6fa9a17..a99450e 100644
--- a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
+++ b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
@@ -1,8 +1,9 @@
 <script setup>
-import { computed } from 'vue'
+import { computed, ref, watch } from 'vue'
 import Button from 'primevue/button'
 import DatePicker from 'primevue/datepicker'
 import InputText from 'primevue/inputtext'
+import Paginator from 'primevue/paginator'
 import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
@@ -40,6 +41,22 @@ const localizedHolidays = computed(() =>
     badge: formatHolidayDateBadge(item.dateKey, customizeLocale.value),
   })),
 )
+
+// === สถานะ Pagination ของรายการวันหยุดพิเศษ ===
+const first = ref(0)
+const rows = 4
+const pagedHolidays = computed(() =>
+  localizedHolidays.value.slice(first.value, first.value + rows),
+)
+
+watch(
+  () => localizedHolidays.value.length,
+  (len) => {
+    if (first.value >= len) {
+      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows) * rows)
+    }
+  },
+)
 </script>
 
 <template>
@@ -124,7 +141,7 @@ const localizedHolidays = computed(() =>
       <!-- รายการวันหยุดพิเศษ (2 คอลัมน์บนจอกว้าง / 1 คอลัมน์บนจอแคบ) -->
       <div v-if="localizedHolidays.length" class="holiday-list-grid">
         <div
-          v-for="item in localizedHolidays"
+          v-for="item in pagedHolidays"
           :key="item.id"
           class="holiday-item d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2 min-w-0"
         >
@@ -157,6 +174,17 @@ const localizedHolidays = computed(() =>
       <div v-else class="holiday-empty rounded-3 text-center py-3 px-2">
         {{ t('emptyState') }}
       </div>
+
+      <Paginator
+        v-if="localizedHolidays.length > 0"
+        v-model:first="first"
+        :rows="rows"
+        :total-records="localizedHolidays.length"
+        :page-link-size="3"
+        template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
+        :current-page-report-template="t('paginatorCompactReport')"
+        class="cz-paginator-compact mt-3"
+      />
     </template>
   </section>
 </template>
```

</details>

<details>
<summary><code>workspace-app-shell/NotificationPopover.vue</code> [MOD] (+33 / -2)</summary>

```diff
diff --git a/src/examples/customize/workspace-app-shell/NotificationPopover.vue b/src/examples/customize/workspace-app-shell/NotificationPopover.vue
index 3e1a5bc..d3504bc 100644
--- a/src/examples/customize/workspace-app-shell/NotificationPopover.vue
+++ b/src/examples/customize/workspace-app-shell/NotificationPopover.vue
@@ -1,6 +1,7 @@
 <script setup>
-import { computed, ref } from 'vue'
+import { computed, ref, watch } from 'vue'
 import Button from 'primevue/button'
+import Paginator from 'primevue/paginator'
 import Popover from 'primevue/popover'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale'
@@ -21,6 +22,22 @@ const localizedNotifications = computed(() =>
 )
 const pendingCount = computed(() => props.notifications.filter(item => item.severity === 'warn').length)
 
+// === สถานะ Pagination ของรายการแจ้งเตือน ===
+const first = ref(0)
+const rows = 4
+const pagedNotifications = computed(() =>
+  localizedNotifications.value.slice(first.value, first.value + rows),
+)
+
+watch(
+  () => localizedNotifications.value.length,
+  (len) => {
+    if (first.value >= len) {
+      first.value = Math.max(0, Math.floor(Math.max(len - 1, 0) / rows) * rows)
+    }
+  },
+)
+
 function toggle(event) {
   popoverRef.value?.toggle(event)
 }
@@ -57,7 +74,7 @@ defineExpose({ toggle, hide })
 
       <div class="d-grid gap-2 p-3">
         <button
-          v-for="item in localizedNotifications"
+          v-for="item in pagedNotifications"
           :key="item.id"
           type="button"
           class="notif-card d-flex align-items-start gap-2 rounded-3 px-3 py-2 text-start"
@@ -77,6 +94,17 @@ defineExpose({ toggle, hide })
         </button>
       </div>
 
+      <Paginator
+        v-if="localizedNotifications.length > rows"
+        v-model:first="first"
+        :rows="rows"
+        :total-records="localizedNotifications.length"
+        :page-link-size="3"
+        template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
+        :current-page-report-template="t('paginatorCompactReport')"
+        class="cz-paginator-compact notif-paginator"
+      />
+
       <div class="popover-footer d-flex align-items-center justify-content-between gap-2 px-3">
         <Button text size="small" :label="t('markAllRead')" class="footer-link is-muted" @click="emit('mark-all-read')" />
         <Button text size="small" :label="t('viewAll')" class="footer-link" @click="emit('open-all'); hide()" />
@@ -113,6 +141,9 @@ defineExpose({ toggle, hide })
   border-top: 1px solid var(--cz-border, #e2e8f0);
   background: var(--cz-bg-subtle, #f8fafc);
 }
+.notif-paginator.p-paginator {
+  padding: 0.45rem 1rem !important;
+}
 .footer-link.p-button { padding: 0.25rem 0; color: #4f46e5; font-size: 0.75rem; font-weight: 600; }
 .footer-link.is-muted.p-button { color: var(--cz-text-muted, #64748b); font-weight: 500; }
```

</details>

</details>

## 2026-12-22: เพิ่ม Dialog ยืนยันก่อนลบหรือดำเนินการที่อันตรายทุกจุด

Commit: `fccaacc..21e88d2` · รวม `+476 / -23` (7 ไฟล์)

**ไฟล์ที่เปลี่ยน (7 ไฟล์)**

- `shared/ConfirmActionDialog.vue` _(ใหม่)_ (`+164 / -0`)
- `shared/locales/th.json` (`+36 / -2`)
- `shared/locales/en.json` (`+36 / -2`)
- `shared/locales/ja.json` (`+36 / -2`)
- `interpreter-settings/InterpreterSettings.vue` (`+98 / -5`)
- `appointment-calendar/AppointmentCalendar.vue` (`+95 / -8`)
- `interpreter-management/DeleteInterpreterDialog.vue` (`+11 / -4`)

**มีอะไรใหม่**

- สร้าง shared/ConfirmActionDialog.vue (PrimeVue Dialog + Button) ใช้ร่วมกัน รองรับ async loading ระหว่างรอ API, โหมดมืด (.customize-dark) และ 3 ภาษา (TH / EN / JA)
- หน้า Settings: เด้งยืนยันก่อนลบวันหยุดพิเศษ, ยกเลิกผู้จัดการชั่วคราว และลบรูปโปรไฟล์ พร้อมแสดงรายละเอียดเป้าหมายที่จะลบ
- หน้า AppointmentCalendar: เด้งยืนยันก่อนยกเลิกการจอง, ลบช่วงไม่ว่าง, ปฏิเสธคำขอจอง และยกเลิกการย้ายคิวที่ยังไม่ได้บันทึก
- ปรับหัวข้อ DeleteInterpreterDialog.vue ให้มีไอคอนเตือนและปุ่มลบที่เป็นมาตรฐานเดียวกัน

**ต้องแก้ฝั่งเว็บ:** ก็อปไฟล์ใหม่ shared/ConfirmActionDialog.vue และวางทับไฟล์ที่เปลี่ยนด้านบน (หน้า Settings เป็น 14 ไฟล์ ไม่ต้องลง plugin เพิ่ม)

<details>
<summary>ดู Git Diff รายไฟล์ (+476 / -23 · 7 ไฟล์)</summary>

<details>
<summary><code>shared/ConfirmActionDialog.vue</code> [NEW] (+164 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/ConfirmActionDialog.vue b/src/examples/customize/shared/ConfirmActionDialog.vue
new file mode 100644
index 0000000..1e9b073
--- /dev/null
+++ b/src/examples/customize/shared/ConfirmActionDialog.vue
@@ -0,0 +1,164 @@
+<script setup>
+import Button from 'primevue/button'
+import Dialog from 'primevue/dialog'
+import { createTranslator, overlayThemeClass } from './customizeLocale.js'
+
+const props = defineProps({
+  /** เปิด/ปิด Dialog ยืนยัน */
+  visible: { type: Boolean, required: true },
+  /** หัวข้อหลักของ Dialog */
+  title: { type: String, required: true },
+  /** คำอธิบายย่อยใต้หัวข้อ */
+  subtitle: { type: String, default: '' },
+  /** ชื่อเป้าหมายที่จะลบหรือดำเนินการ (แสดงในกล่องไฮไลต์สีแดง/เหลือง) */
+  targetTitle: { type: String, default: '' },
+  /** รายละเอียดประกอบของเป้าหมาย เช่น วันที่, ช่วงเวลา, รหัสการจอง */
+  targetMeta: { type: String, default: '' },
+  /** ไอคอน Bootstrap Icons ประจำเป้าหมาย */
+  targetIcon: { type: String, default: 'bi-exclamation-triangle' },
+  /** หัวข้อคำเตือน */
+  warningTitle: { type: String, default: '' },
+  /** รายละเอียดผลกระทบหลังยืนยัน */
+  warningDesc: { type: String, default: '' },
+  /** ข้อความปุ่มยืนยัน */
+  confirmLabel: { type: String, default: '' },
+  /** ข้อความปุ่มยกเลิก */
+  cancelLabel: { type: String, default: '' },
+  /** ระดับความอันตราย ('danger' | 'warn') */
+  severity: { type: String, default: 'danger' },
+  /** กำลังรอคำสั่ง async จาก server */
+  loading: { type: Boolean, default: false },
+})
+
+const emit = defineEmits(['update:visible', 'confirm', 'cancel'])
+
+const t = createTranslator('ConfirmActionDialog')
+
+function closeDialog() {
+  if (props.loading) return
+  emit('cancel')
+  emit('update:visible', false)
+}
+
+function handleVisibleChange(next) {
+  if (!next && props.loading) return
+  if (!next) emit('cancel')
+  emit('update:visible', next)
+}
+</script>
+
+<template>
+  <Dialog
+    :visible="visible"
+    modal
+    :closable="!loading"
+    :dismissable-mask="!loading"
+    :close-on-escape="!loading"
+    :class="['sched-dialog', overlayThemeClass()]"
+    :style="{ width: 'min(29rem, 94vw)' }"
+    @update:visible="handleVisibleChange"
+  >
+    <template #header>
+      <div class="d-flex align-items-start gap-2 pe-3">
+        <span
+          class="cz-section-icon mt-1"
+          :data-tone="severity === 'warn' ? 'pending' : 'holiday'"
+          aria-hidden="true"
+        >
+          <i class="bi" :class="severity === 'warn' ? 'bi-exclamation-circle' : 'bi-exclamation-triangle'"></i>
+        </span>
+        <div class="min-w-0">
+          <div class="dialog-title">{{ title }}</div>
+          <div v-if="subtitle" class="dialog-subtitle mt-1">{{ subtitle }}</div>
+        </div>
+      </div>
+    </template>
+
+    <div class="d-grid gap-3">
+      <div
+        v-if="targetTitle"
+        class="confirm-target d-flex align-items-center gap-3 rounded-3 px-3 py-3"
+        :data-severity="severity"
+      >
+        <span
+          class="cz-section-icon cz-section-icon-sm"
+          :data-tone="severity === 'warn' ? 'pending' : 'holiday'"
+          aria-hidden="true"
+        >
+          <i class="bi" :class="targetIcon"></i>
+        </span>
+        <div class="min-w-0">
+          <div class="fw-bold confirm-target-title text-break">{{ targetTitle }}</div>
+          <div v-if="targetMeta" class="confirm-target-meta mt-1">{{ targetMeta }}</div>
+        </div>
+      </div>
+
+      <div v-if="warningTitle || warningDesc" style="font-size: 0.78rem">
+        <div v-if="warningTitle" class="fw-semibold mb-1 confirm-warning-title">{{ warningTitle }}</div>
+        <div v-if="warningDesc" class="confirm-warning-desc">{{ warningDesc }}</div>
+      </div>
+    </div>
+
+    <template #footer>
+      <Button
+        type="button"
+        size="small"
+        class="btn-plain"
+        :label="cancelLabel || t('cancel')"
+        :disabled="loading"
+        @click="closeDialog"
+      />
+      <Button
+        type="button"
+        size="small"
+        class="btn-solid-danger"
+        :label="confirmLabel || t('confirm')"
+        :loading="loading"
+        @click="emit('confirm')"
+      >
+        <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
+      </Button>
+    </template>
+  </Dialog>
+</template>
+
+<style scoped>
+.confirm-target {
+  border: 1px solid #fecaca;
+  background: #fef2f2;
+}
+
+.confirm-target[data-severity='warn'] {
+  border-color: #fde68a;
+  background: #fffbeb;
+}
+
+.confirm-target-title {
+  color: var(--cz-text, #0f172a);
+  font-size: 0.85rem;
+}
+
+.confirm-target-meta {
+  color: var(--cz-text-body, #475569);
+  font-size: 0.74rem;
+}
+
+.confirm-warning-title {
+  color: var(--cz-text-body, #334155);
+}
+
+.confirm-warning-desc {
+  color: var(--cz-text-muted, #64748b);
+  line-height: 1.5;
+}
+
+:global(.customize-dark .confirm-target) {
+  border-color: rgba(248, 113, 113, 0.3);
+  background: rgba(239, 68, 68, 0.12);
+}
+
+:global(.customize-dark .confirm-target[data-severity='warn']) {
+  border-color: rgba(251, 191, 36, 0.32);
+  background: rgba(245, 158, 11, 0.12);
+}
+</style>
```

</details>

<details>
<summary><code>shared/locales/th.json</code> [MOD] (+36 / -2)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/th.json b/src/examples/customize/shared/locales/th.json
index 7967c56..b79320c 100644
--- a/src/examples/customize/shared/locales/th.json
+++ b/src/examples/customize/shared/locales/th.json
@@ -62,7 +62,27 @@
     "blockTime": "ปิดช่วงเวลา",
     "newBooking": "+ จองล่ามใหม่",
     "undo": "เลิกทำ",
-    "closeToast": "ปิดการแจ้งเตือน"
+    "closeToast": "ปิดการแจ้งเตือน",
+    "confirmDeleteBookingTitle": "ยืนยันการยกเลิกการจอง",
+    "confirmDeleteBookingSub": "รายการจองจะถูกลบออกจากตารางนัดหมายทันที",
+    "confirmDeleteBookingDesc": "ช่วงเวลาของล่ามจะกลับมาว่างและเปิดรับการจองใหม่ได้",
+    "confirmDeleteBookingBtn": "ยกเลิกการจอง",
+    "confirmDeleteBlockTitle": "ยืนยันการลบช่วงไม่ว่าง",
+    "confirmDeleteBlockSub": "ช่วงเวลาที่ปิดไว้จะถูกนำออกจากตาราง",
+    "confirmDeleteBlockDesc": "ช่วงเวลานี้จะกลับมาพร้อมรับคิวงานตามกะปกติของล่าม",
+    "confirmDeleteBlockBtn": "ลบช่วงไม่ว่าง",
+    "confirmRejectTitle": "ยืนยันการปฏิเสธคำขอจอง",
+    "confirmRejectSub": "คำขอจองนี้จะถูกปฏิเสธและนำออกจากตาราง",
+    "confirmRejectDesc": "ผู้จองจะต้องส่งคำขอเข้ามาใหม่หากยังต้องการใช้บริการล่าม",
+    "confirmRejectBtn": "ปฏิเสธคำขอ",
+    "confirmDiscardTitle": "ยกเลิกการย้ายคิวที่ยังไม่ได้บันทึก",
+    "confirmDiscardSub": "การปรับตารางทั้งหมดที่ยังไม่ได้กดบันทึกจะถูกย้อนกลับ",
+    "confirmDiscardTarget": "มีรายการย้ายคิวรอการบันทึก {count} รายการ",
+    "confirmDiscardDesc": "รายการทั้งหมดจะกลับไปอยู่ตำแหน่งเดิมก่อนเริ่มลากย้าย",
+    "confirmDiscardBtn": "ยกเลิกการเปลี่ยนแปลง"
+  },
+  "ConfirmActionDialog": {
+    "confirm": "ยืนยัน"
   },
   "AppointmentDetailsDialog": {
     "titleBlock": "รายละเอียดช่วงไม่ว่าง",
@@ -685,7 +705,21 @@
     "profileNameRequired": "กรุณาระบุชื่อที่จะแสดงผล",
     "profileSavedNotice": "บันทึกโปรไฟล์ของ {name} เรียบร้อยแล้ว",
     "updatedJustNow": "วันนี้ {time} น.",
-    "actionFailedNotice": "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
+    "actionFailedNotice": "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
+    "confirmRemoveHolidayTitle": "ยืนยันการลบวันหยุดพิเศษ",
+    "confirmRemoveHolidaySub": "วันหยุดนี้จะถูกลบออกจากรายการและปฏิทินการจอง",
+    "confirmRemoveHolidayDesc": "ระบบจะเปิดรับการจองตามปกติในวันดังกล่าวทันทีหลังยืนยัน",
+    "confirmRemoveHolidayBtn": "ลบวันหยุด",
+    "confirmRevokeTitle": "ยืนยันการยกเลิกผู้จัดการชั่วคราว",
+    "confirmRevokeSub": "สิทธิ์ผู้จัดการชั่วคราวจะถูกเพิกถอนทันที",
+    "confirmRevokeMeta": "{range} ({days} วัน)",
+    "confirmRevokeDesc": "ล่ามที่รับมอบหมายจะกลับมามีสิทธิ์ใช้งานตามบทบาทปกติทันที",
+    "confirmRevokeBtn": "ยกเลิกการมอบหมาย",
+    "confirmRemovePhotoTitle": "ยืนยันการลบรูปโปรไฟล์",
+    "confirmRemovePhotoSub": "รูปโปรไฟล์ปัจจุบันจะถูกนำออก",
+    "confirmRemovePhotoMeta": "จะแสดงอักษรย่อแทนรูปภาพเมื่อกดบันทึกโปรไฟล์",
+    "confirmRemovePhotoDesc": "คุณสามารถอัปโหลดรูปโปรไฟล์ใหม่ได้ทุกเมื่อ หรือกดยกเลิกก่อนบันทึกเพื่อคืนค่ารูปเดิม",
+    "confirmRemovePhotoBtn": "ลบรูปภาพ"
   },
   "LunchSlotCard": {
     "heading": "จัดการเวลาพักกลางวัน",
```

</details>

<details>
<summary><code>shared/locales/en.json</code> [MOD] (+36 / -2)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/en.json b/src/examples/customize/shared/locales/en.json
index 1873024..f3c46b7 100644
--- a/src/examples/customize/shared/locales/en.json
+++ b/src/examples/customize/shared/locales/en.json
@@ -62,7 +62,27 @@
     "blockTime": "Block Time",
     "newBooking": "+ New Booking",
     "undo": "Undo",
-    "closeToast": "Dismiss notification"
+    "closeToast": "Dismiss notification",
+    "confirmDeleteBookingTitle": "Cancel Booking?",
+    "confirmDeleteBookingSub": "This booking will be removed from the schedule immediately.",
+    "confirmDeleteBookingDesc": "The interpreter's time slot will become available for new bookings.",
+    "confirmDeleteBookingBtn": "Cancel Booking",
+    "confirmDeleteBlockTitle": "Delete Blocked Time?",
+    "confirmDeleteBlockSub": "This unavailable block will be removed from the schedule.",
+    "confirmDeleteBlockDesc": "The interpreter will be open for assignments during this window.",
+    "confirmDeleteBlockBtn": "Delete Block",
+    "confirmRejectTitle": "Reject Booking Request?",
+    "confirmRejectSub": "This pending request will be rejected and removed.",
+    "confirmRejectDesc": "The requester will need to submit a new booking request if still needed.",
+    "confirmRejectBtn": "Reject Request",
+    "confirmDiscardTitle": "Discard Unsaved Schedule Moves?",
+    "confirmDiscardSub": "All unsaved drag-and-drop adjustments will be reverted.",
+    "confirmDiscardTarget": "{count} unsaved booking moves",
+    "confirmDiscardDesc": "Every moved booking will return to its previous slot before editing.",
+    "confirmDiscardBtn": "Discard Changes"
+  },
+  "ConfirmActionDialog": {
+    "confirm": "Confirm"
   },
   "AppointmentDetailsDialog": {
     "titleBlock": "Blocked Time Details",
@@ -685,7 +705,21 @@
     "profileNameRequired": "Please enter a display name.",
     "profileSavedNotice": "Saved profile for {name}.",
     "updatedJustNow": "Today {time}",
-    "actionFailedNotice": "Could not save. Please try again."
+    "actionFailedNotice": "Could not save. Please try again.",
+    "confirmRemoveHolidayTitle": "Remove Special Holiday?",
+    "confirmRemoveHolidaySub": "This date will be removed from the special holidays list and calendar.",
+    "confirmRemoveHolidayDesc": "Bookings will reopen for this date immediately once confirmed.",
+    "confirmRemoveHolidayBtn": "Remove Holiday",
+    "confirmRevokeTitle": "Revoke Acting Manager Delegation?",
+    "confirmRevokeSub": "Temporary manager permissions will be revoked immediately.",
+    "confirmRevokeMeta": "{range} ({days} days)",
+    "confirmRevokeDesc": "The assigned interpreter will immediately return to standard interpreter permissions.",
+    "confirmRevokeBtn": "Revoke Delegation",
+    "confirmRemovePhotoTitle": "Remove Profile Photo?",
+    "confirmRemovePhotoSub": "The current profile photo will be cleared.",
+    "confirmRemovePhotoMeta": "Your initials avatar will be displayed after saving the profile.",
+    "confirmRemovePhotoDesc": "You can upload a new photo anytime, or cancel before saving to keep the previous image.",
+    "confirmRemovePhotoBtn": "Remove Photo"
   },
   "LunchSlotCard": {
     "heading": "Lunch Slot",
```

</details>

<details>
<summary><code>shared/locales/ja.json</code> [MOD] (+36 / -2)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/ja.json b/src/examples/customize/shared/locales/ja.json
index 8e025a9..389f5df 100644
--- a/src/examples/customize/shared/locales/ja.json
+++ b/src/examples/customize/shared/locales/ja.json
@@ -62,7 +62,27 @@
     "blockTime": "時間ブロック",
     "newBooking": "+ 新規予約",
     "undo": "元に戻す",
-    "closeToast": "通知を閉じる"
+    "closeToast": "通知を閉じる",
+    "confirmDeleteBookingTitle": "予約をキャンセルしますか？",
+    "confirmDeleteBookingSub": "この予約はスケジュールから直ちに削除されます。",
+    "confirmDeleteBookingDesc": "通訳者の該当時間帯は再び予約可能になります。",
+    "confirmDeleteBookingBtn": "予約をキャンセル",
+    "confirmDeleteBlockTitle": "ブロック時間を削除しますか？",
+    "confirmDeleteBlockSub": "設定されたブロック時間がスケジュールから解除されます。",
+    "confirmDeleteBlockDesc": "この時間帯は通常シフトとして予約を受け付けられるようになります。",
+    "confirmDeleteBlockBtn": "ブロックを削除",
+    "confirmRejectTitle": "予約リクエストを却下しますか？",
+    "confirmRejectSub": "承認待ちのリクエストが却下され、一覧から削除されます。",
+    "confirmRejectDesc": "必要な場合は依頼者から再度予約リクエストを送信してもらう必要があります。",
+    "confirmRejectBtn": "却下する",
+    "confirmDiscardTitle": "未保存の移動を破棄しますか？",
+    "confirmDiscardSub": "保存されていないドラッグ移動はすべて元に戻されます。",
+    "confirmDiscardTarget": "未保存の移動が {count} 件あります",
+    "confirmDiscardDesc": "移動した予約は編集前の枠へ戻ります。",
+    "confirmDiscardBtn": "変更を破棄"
+  },
+  "ConfirmActionDialog": {
+    "confirm": "確認"
   },
   "AppointmentDetailsDialog": {
     "titleBlock": "ブロック時間の詳細",
@@ -685,7 +705,21 @@
     "profileNameRequired": "表示名を入力してください",
     "profileSavedNotice": "{name} のプロフィールを保存しました",
     "updatedJustNow": "本日 {time}",
-    "actionFailedNotice": "保存できませんでした。もう一度お試しください。"
+    "actionFailedNotice": "保存できませんでした。もう一度お試しください。",
+    "confirmRemoveHolidayTitle": "特別休日を削除しますか？",
+    "confirmRemoveHolidaySub": "この日付は特別休日リストとカレンダーから削除されます。",
+    "confirmRemoveHolidayDesc": "確定すると、この日付の通常予約が再び可能になります。",
+    "confirmRemoveHolidayBtn": "特別休日を削除",
+    "confirmRevokeTitle": "一時管理者の委任を取り消しますか？",
+    "confirmRevokeSub": "一時管理者権限は直ちに解除されます。",
+    "confirmRevokeMeta": "{range}（{days}日間）",
+    "confirmRevokeDesc": "委任されていた通訳者は直ちに通常権限へ戻ります。",
+    "confirmRevokeBtn": "委任を取り消す",
+    "confirmRemovePhotoTitle": "プロフィール写真を削除しますか？",
+    "confirmRemovePhotoSub": "現在のプロフィール写真がクリアされます。",
+    "confirmRemovePhotoMeta": "プロフィールを保存するとイニシャルアバターが表示されます。",
+    "confirmRemovePhotoDesc": "いつでも新しい写真をアップロードできます。保存前にキャンセルすれば元の画像に戻せます。",
+    "confirmRemovePhotoBtn": "写真を削除"
   },
   "LunchSlotCard": {
     "heading": "昼休み枠の管理",
```

</details>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+98 / -5)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index 4f7e186..d318133 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -1,12 +1,14 @@
 <script setup>
-import { toRef, watch } from 'vue'
+import { computed, ref, toRef, watch } from 'vue'
 import { useToast } from 'primevue/usetoast'
-import { createTranslator } from '../shared/customizeLocale.js'
+import ConfirmActionDialog from '../shared/ConfirmActionDialog.vue'
+import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
 import '../shared/tokens.css'
 import ActingManagerCard from './ActingManagerCard.vue'
 import LunchSlotCard from './LunchSlotCard.vue'
 import ProfileSettingsCard from './ProfileSettingsCard.vue'
 import SpecialHolidaysCard from './SpecialHolidaysCard.vue'
+import { formatHolidayDateBadge, formatShortDateRange, resolveLocalizedText } from './settingsHelpers.js'
 import { useInterpreterSettings } from './useInterpreterSettings.js'
 
 const props = defineProps({
@@ -129,6 +131,84 @@ watch(notice, (next) => {
   clearNotice()
 })
 
+// === Dialog ยืนยันก่อนดำเนินการที่อันตราย (ลบวันหยุด / ยกเลิกผู้จัดการชั่วคราว / ลบรูปโปรไฟล์) ===
+const pendingConfirm = ref(null) // { kind: 'remove-holiday' | 'revoke-delegation' | 'remove-photo', id?, title, subtitle, targetTitle, targetMeta, targetIcon, warningDesc, confirmLabel }
+const confirmVisible = computed({
+  get: () => Boolean(pendingConfirm.value),
+  set: (value) => {
+    if (!value) pendingConfirm.value = null
+  },
+})
+const confirmLoading = computed(() => {
+  const kind = pendingConfirm.value?.kind
+  if (kind === 'remove-holiday') return Boolean(pending.holidayRemoveId)
+  if (kind === 'revoke-delegation') return pending.delegation
+  return false
+})
+
+function requestRemoveHoliday(id) {
+  const target = sortedHolidays.value.find(item => item.id === id)
+  if (!target) return
+  const badge = formatHolidayDateBadge(target.dateKey, customizeLocale.value)
+  pendingConfirm.value = {
+    kind: 'remove-holiday',
+    id,
+    title: t('confirmRemoveHolidayTitle'),
+    subtitle: t('confirmRemoveHolidaySub'),
+    targetTitle: resolveLocalizedText(target.name, customizeLocale.value),
+    targetMeta: badge.fullDate,
+    targetIcon: 'bi-calendar-event',
+    warningDesc: t('confirmRemoveHolidayDesc'),
+    confirmLabel: t('confirmRemoveHolidayBtn'),
+  }
+}
+
+function requestRevokeDelegation() {
+  if (!activeDelegation.value) return
+  const range = formatShortDateRange(
+    activeDelegation.value.startDateKey,
+    activeDelegation.value.endDateKey,
+    customizeLocale.value,
+  )
+  pendingConfirm.value = {
+    kind: 'revoke-delegation',
+    title: t('confirmRevokeTitle'),
+    subtitle: t('confirmRevokeSub'),
+    targetTitle: activeDelegationStaff.value?.name || activeDelegation.value.staffId,
+    targetMeta: t('confirmRevokeMeta', { range, days: activeDelegationDays.value }),
+    targetIcon: 'bi-person-badge',
+    warningDesc: t('confirmRevokeDesc'),
+    confirmLabel: t('confirmRevokeBtn'),
+  }
+}
+
+function requestRemoveProfilePhoto() {
+  if (!draftPhotoUrl.value) return
+  pendingConfirm.value = {
+    kind: 'remove-photo',
+    title: t('confirmRemovePhotoTitle'),
+    subtitle: t('confirmRemovePhotoSub'),
+    targetTitle: draftDisplayName.value.trim() || savedProfile.value.displayName || t('confirmRemovePhotoTitle'),
+    targetMeta: t('confirmRemovePhotoMeta'),
+    targetIcon: 'bi-person-circle',
+    warningDesc: t('confirmRemovePhotoDesc'),
+    confirmLabel: t('confirmRemovePhotoBtn'),
+  }
+}
+
+async function executePendingConfirm() {
+  const current = pendingConfirm.value
+  if (!current) return
+  if (current.kind === 'remove-holiday') {
+    await removeHoliday(current.id)
+  } else if (current.kind === 'revoke-delegation') {
+    await revokeDelegation()
+  } else if (current.kind === 'remove-photo') {
+    removeProfilePhoto()
+  }
+  pendingConfirm.value = null
+}
+
 // เมื่อโหลดข้อมูลเสร็จ (loading: true → false) ให้ซิงก์ค่า initial-* ที่เพิ่งได้รับจาก API เข้าสู่ state
 watch(() => props.loading, (isLoading, wasLoading) => {
   if (wasLoading && !isLoading) {
@@ -166,7 +246,7 @@ watch(() => props.loading, (isLoading, wasLoading) => {
           :removing-id="pending.holidayRemoveId"
           :loading="loading"
           @add="addHoliday"
-          @remove="removeHoliday"
+          @remove="requestRemoveHoliday"
         />
 
         <ActingManagerCard
@@ -183,7 +263,7 @@ watch(() => props.loading, (isLoading, wasLoading) => {
           :loading="loading"
           @save="saveDelegation"
           @reset="resetDelegationForm"
-          @revoke="revokeDelegation"
+          @revoke="requestRevokeDelegation"
         />
       </div>
 
@@ -199,10 +279,23 @@ watch(() => props.loading, (isLoading, wasLoading) => {
           @save="saveProfile"
           @cancel="cancelProfileDraft"
           @upload-photo="setProfilePhoto"
-          @remove-photo="removeProfilePhoto"
+          @remove-photo="requestRemoveProfilePhoto"
         />
       </div>
     </div>
+
+    <ConfirmActionDialog
+      v-model:visible="confirmVisible"
+      :title="pendingConfirm?.title || ''"
+      :subtitle="pendingConfirm?.subtitle || ''"
+      :target-title="pendingConfirm?.targetTitle || ''"
+      :target-meta="pendingConfirm?.targetMeta || ''"
+      :target-icon="pendingConfirm?.targetIcon || 'bi-exclamation-triangle'"
+      :warning-desc="pendingConfirm?.warningDesc || ''"
+      :confirm-label="pendingConfirm?.confirmLabel || ''"
+      :loading="confirmLoading"
+      @confirm="executePendingConfirm"
+    />
   </section>
 </template>
```

</details>

<details>
<summary><code>appointment-calendar/AppointmentCalendar.vue</code> [MOD] (+95 / -8)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/AppointmentCalendar.vue b/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
index 08ca84b..7b99d74 100644
--- a/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
+++ b/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
@@ -4,7 +4,9 @@ import Button from 'primevue/button'
 import SelectButton from 'primevue/selectbutton'
 import Skeleton from 'primevue/skeleton'
 import { useToast } from 'primevue/usetoast'
+import ConfirmActionDialog from '../shared/ConfirmActionDialog.vue'
 import { createTranslator } from '../shared/customizeLocale'
+import { formatRange } from '../shared/dateUtils'
 import '../shared/tokens.css'
 import AppointmentDetailsDialog from './AppointmentDetailsDialog.vue'
 import AppointmentEditorDialog from './AppointmentEditorDialog.vue'
@@ -12,7 +14,7 @@ import CalendarDayView from './CalendarDayView.vue'
 import CalendarMonthView from './CalendarMonthView.vue'
 import CalendarOverviewView from './CalendarOverviewView.vue'
 import CalendarWeekView from './CalendarWeekView.vue'
-import { effectiveStatus } from './scheduleLayout'
+import { effectiveStatus, localizeCalendarText } from './scheduleLayout'
 import { useCalendarSchedule } from './useCalendarSchedule'
 
 // === คำแปล 3 ภาษา (TH / EN / JA) ===
@@ -156,16 +158,88 @@ function approveFromDetails(id) {
   inspectedEntry.value = null
 }
 
+// === Dialog ยืนยันก่อนดำเนินการที่อันตราย (ยกเลิกการจอง / ลบช่วงไม่ว่าง / ปฏิเสธคำขอ / ยกเลิกการย้ายคิว) ===
+const pendingConfirm = ref(null)
+const confirmVisible = computed({
+  get: () => Boolean(pendingConfirm.value),
+  set: (value) => {
+    if (!value) pendingConfirm.value = null
+  },
+})
+
+function entryConfirmSummary(entry) {
+  const isBlock = entry?.status === 'blocked'
+  const title = localizeCalendarText(isBlock ? entry.name : (entry.service || entry.name))
+  const person = staffMap[entry.staffId]?.name
+  const timeRange = formatRange(entry.start, entry.end)
+  const meta = [person, timeRange, entry.code].filter(Boolean).join(' · ')
+  return { isBlock, title, meta }
+}
+
 function rejectFromDetails(id) {
-  rejectEntry(id)
-  detailsVisible.value = false
-  inspectedEntry.value = null
+  const entry = inspectedEntry.value?.id === id ? inspectedEntry.value : null
+  const summary = entry ? entryConfirmSummary(entry) : { title: id, meta: '' }
+  pendingConfirm.value = {
+    kind: 'reject',
+    id,
+    severity: 'danger',
+    title: t('confirmRejectTitle'),
+    subtitle: t('confirmRejectSub'),
+    targetTitle: summary.title,
+    targetMeta: summary.meta,
+    targetIcon: 'bi-x-octagon',
+    warningDesc: t('confirmRejectDesc'),
+    confirmLabel: t('confirmRejectBtn'),
+  }
 }
 
 function deleteFromDetails(id) {
-  deleteEntry(id)
-  detailsVisible.value = false
-  inspectedEntry.value = null
+  const entry = inspectedEntry.value?.id === id ? inspectedEntry.value : null
+  const summary = entry ? entryConfirmSummary(entry) : { isBlock: false, title: id, meta: '' }
+  pendingConfirm.value = {
+    kind: 'delete',
+    id,
+    severity: 'danger',
+    title: summary.isBlock ? t('confirmDeleteBlockTitle') : t('confirmDeleteBookingTitle'),
+    subtitle: summary.isBlock ? t('confirmDeleteBlockSub') : t('confirmDeleteBookingSub'),
+    targetTitle: summary.title,
+    targetMeta: summary.meta,
+    targetIcon: summary.isBlock ? 'bi-slash-circle' : 'bi-calendar-x',
+    warningDesc: summary.isBlock ? t('confirmDeleteBlockDesc') : t('confirmDeleteBookingDesc'),
+    confirmLabel: summary.isBlock ? t('confirmDeleteBlockBtn') : t('confirmDeleteBookingBtn'),
+  }
+}
+
+function requestDiscardDragDraft() {
+  if (!hasPendingDrag.value) return
+  pendingConfirm.value = {
+    kind: 'discard-drag',
+    severity: 'warn',
+    title: t('confirmDiscardTitle'),
+    subtitle: t('confirmDiscardSub'),
+    targetTitle: t('confirmDiscardTarget', { count: pendingDragCount.value }),
+    targetMeta: dateLabel.value,
+    targetIcon: 'bi-arrow-counterclockwise',
+    warningDesc: t('confirmDiscardDesc'),
+    confirmLabel: t('confirmDiscardBtn'),
+  }
+}
+
+function executePendingConfirm() {
+  const current = pendingConfirm.value
+  if (!current) return
+  if (current.kind === 'reject') {
+    rejectEntry(current.id)
+    detailsVisible.value = false
+    inspectedEntry.value = null
+  } else if (current.kind === 'delete') {
+    deleteEntry(current.id)
+    detailsVisible.value = false
+    inspectedEntry.value = null
+  } else if (current.kind === 'discard-drag') {
+    discardDragDraft()
+  }
+  pendingConfirm.value = null
 }
 </script>
 
@@ -274,7 +348,7 @@ function deleteFromDetails(id) {
         <Button class="btn-plain" size="small" :label="t('undo')" @click="undoDragStep">
           <template #icon><i class="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i></template>
         </Button>
-        <Button class="btn-plain" size="small" :label="t('discard')" @click="discardDragDraft" />
+        <Button class="btn-plain" size="small" :label="t('discard')" @click="requestDiscardDragDraft" />
         <Button size="small" class="fw-bold px-4" :label="t('saveSchedule')" @click="applyDragDraft" />
       </div>
     </div>
@@ -466,6 +540,19 @@ function deleteFromDetails(id) {
       :on-save="saveEntry"
       :role-mode="roleMode"
     />
+
+    <ConfirmActionDialog
+      v-model:visible="confirmVisible"
+      :title="pendingConfirm?.title || ''"
+      :subtitle="pendingConfirm?.subtitle || ''"
+      :target-title="pendingConfirm?.targetTitle || ''"
+      :target-meta="pendingConfirm?.targetMeta || ''"
+      :target-icon="pendingConfirm?.targetIcon || 'bi-exclamation-triangle'"
+      :warning-desc="pendingConfirm?.warningDesc || ''"
+      :confirm-label="pendingConfirm?.confirmLabel || ''"
+      :severity="pendingConfirm?.severity || 'danger'"
+      @confirm="executePendingConfirm"
+    />
     </template>
   </section>
 </template>
```

</details>

<details>
<summary><code>interpreter-management/DeleteInterpreterDialog.vue</code> [MOD] (+11 / -4)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/DeleteInterpreterDialog.vue b/src/examples/customize/interpreter-management/DeleteInterpreterDialog.vue
index 1dbc2d1..ed052f4 100644
--- a/src/examples/customize/interpreter-management/DeleteInterpreterDialog.vue
+++ b/src/examples/customize/interpreter-management/DeleteInterpreterDialog.vue
@@ -31,9 +31,14 @@ function confirmDelete() {
     @update:visible="emit('update:visible', $event)"
   >
     <template #header>
-      <div>
-        <div class="dialog-title">{{ t('title') }}</div>
-        <div class="dialog-subtitle mt-1">{{ t('subtitle') }}</div>
+      <div class="d-flex align-items-start gap-2 pe-3">
+        <span class="cz-section-icon mt-1" data-tone="holiday" aria-hidden="true">
+          <i class="bi bi-exclamation-triangle"></i>
+        </span>
+        <div class="min-w-0">
+          <div class="dialog-title">{{ t('title') }}</div>
+          <div class="dialog-subtitle mt-1">{{ t('subtitle') }}</div>
+        </div>
       </div>
     </template>
 
@@ -57,7 +62,9 @@ function confirmDelete() {
 
     <template #footer>
       <Button type="button" size="small" class="btn-plain" :label="t('cancel')" @click="emit('update:visible', false)" />
-      <Button type="button" size="small" class="btn-solid-danger" :label="t('btnConfirm')" @click="confirmDelete" />
+      <Button type="button" size="small" class="btn-solid-danger" :label="t('btnConfirm')" @click="confirmDelete">
+        <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
+      </Button>
     </template>
   </Dialog>
 </template>
```

</details>

</details>

## 2026-12-22: แปลงวันเวลา UTC (no offset) ↔ เวลาไทย (+07:00)

Commit: `256208b..5c2710a` · รวม `+353 / -31` (5 ไฟล์)

**ไฟล์ที่เปลี่ยน (5 ไฟล์)**

- `shared/dateUtils.js` (`+253 / -1`)
- `interpreter-settings/useInterpreterSettings.js` (`+90 / -23`)
- `appointment-calendar/useCalendarSchedule.js` (`+5 / -4`)
- `interpreter-schedule/InterpreterSchedule.vue` (`+2 / -1`)
- `mini-calendar/MiniCalendar.vue` (`+3 / -2`)

**มีอะไรใหม่**

- เพิ่มชุด helper ใน shared/dateUtils.js: รับ UTC แบบไม่มี offset (เช่น 2026-12-22T05:30:00) → แปลงเป็นเวลาไทยมี offset (+07:00) และตอนส่งเข้า server แปลงกลับเป็น UTC แบบไม่มี offset (toServerUtcNoOffset / thaiWallTimeToServerUtcNoOffset)
- useInterpreterSettings.js แปลงวันหยุด, ช่วงผู้จัดการชั่วคราว และ profile.updatedAt จาก UTC no-offset เป็นเวลาไทยอัตโนมัติ พร้อมส่ง dateUtc / startAtUtc / endAtUtc / updatedAtUtc ใน payload ของ actions
- นาฬิกาเวลาปัจจุบันในตารางนัดหมายและ MiniCalendar อ้างอิงเขตเวลาไทย (Asia/Bangkok, +07:00) เสมอ

**ต้องแก้ฝั่งเว็บ:** ใช้ helper จาก shared/dateUtils.js ใน settingsMapper.js และส่ง dateUtc / startAtUtc / endAtUtc ใน settingsService.js ตามตัวอย่างด้านล่าง

<details>
<summary>ดู Git Diff รายไฟล์ (+353 / -31 · 5 ไฟล์)</summary>

<details>
<summary><code>shared/dateUtils.js</code> [MOD] (+253 / -1)</summary>

```diff
diff --git a/src/examples/customize/shared/dateUtils.js b/src/examples/customize/shared/dateUtils.js
index 1af543f..5f5a929 100644
--- a/src/examples/customize/shared/dateUtils.js
+++ b/src/examples/customize/shared/dateUtils.js
@@ -119,7 +119,16 @@ export function dateKey(date) {
 }
 
 export function parseDateKey(key) {
-  const [year, month, day] = key.split('-').map(Number)
+  if (key instanceof Date && !Number.isNaN(key.getTime())) {
+    return new Date(key.getFullYear(), key.getMonth(), key.getDate())
+  }
+  const raw = String(key ?? '').trim()
+  if (!raw) return new Date(Number.NaN)
+  if (raw.includes('T') || raw.includes(' ')) {
+    const parts = fromServerUtcToThaiParts(raw)
+    if (parts) return new Date(parts.year, parts.month - 1, parts.day)
+  }
+  const [year, month, day] = raw.split('-').map(Number)
   return new Date(year, month - 1, day)
 }
 
@@ -184,3 +193,246 @@ export function weekdayDayLabel(date, locale = customizeLocale.value) {
   if (locale === 'ja') return `${date.getDate()}日(${wd})`
   return `${wd} ${date.getDate()}`
 }
+
+// =====================================================================
+// แปลงวันเวลาระหว่าง Server (UTC with no offset) ↔ เวลาไทย (Asia/Bangkok, +07:00)
+// - รับจากหลังบ้าน: '2026-12-22T05:30:00' (UTC no offset) → '2026-12-22T12:30:00+07:00'
+// - ส่งเข้าหลังบ้าน: '2026-12-22T12:30:00+07:00' (เวลาไทย) → '2026-12-22T05:30:00' (UTC no offset)
+// =====================================================================
+export const THAILAND_TIMEZONE = 'Asia/Bangkok'
+export const THAILAND_UTC_OFFSET = '+07:00'
+export const THAILAND_OFFSET_MINUTES = 7 * 60
+const THAILAND_OFFSET_MS = THAILAND_OFFSET_MINUTES * 60 * 1000
+
+const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/
+const HAS_TZ_SUFFIX_RE = /(?:Z|[+-]\d{2}:?\d{2})$/i
+const DATETIME_SPACE_RE = /^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(.*)$/
+
+const pad2 = n => String(n).padStart(2, '0')
+const pad3 = n => String(n).padStart(3, '0')
+
+function normalizeIsoText(raw) {
+  let str = String(raw ?? '').trim()
+  if (!str) return ''
+  const spaceMatch = str.match(DATETIME_SPACE_RE)
+  if (spaceMatch) {
+    str = `${spaceMatch[1]}T${spaceMatch[2]}${spaceMatch[3]}`
+  }
+  // ตัดทศนิยมวินาทีเกิน 3 หลัก (เช่น .123456 จาก Python/Postgres) ให้ JS Date.parse อ่านได้ตรงทุกเบราว์เซอร์
+  str = str.replace(/\.(\d{3})\d+/, '.$1')
+  return str
+}
+
+function formatUtcComponents(date, { includeSeconds = true, includeMs = false, suffix = '' } = {}) {
+  const y = date.getUTCFullYear()
+  const mo = pad2(date.getUTCMonth() + 1)
+  const d = pad2(date.getUTCDate())
+  const h = pad2(date.getUTCHours())
+  const mi = pad2(date.getUTCMinutes())
+  const s = pad2(date.getUTCSeconds())
+  const ms = pad3(date.getUTCMilliseconds())
+  let out = `${y}-${mo}-${d}T${h}:${mi}`
+  if (includeSeconds) out += `:${s}`
+  if (includeMs) out += `.${ms}`
+  return `${out}${suffix}`
+}
+
+function normalizeWallTime(time = '00:00:00') {
+  if (typeof time === 'number' && Number.isFinite(time)) {
+    const clamped = Math.max(0, Math.min(1439, Math.floor(time)))
+    return { hour: Math.floor(clamped / 60), minute: clamped % 60, second: 0 }
+  }
+  const clean = String(time ?? '00:00:00').trim().replace(/\./g, ':')
+  const [h = 0, m = 0, s = 0] = clean.split(':').map(Number)
+  return {
+    hour: Number.isFinite(h) ? h : 0,
+    minute: Number.isFinite(m) ? m : 0,
+    second: Number.isFinite(s) ? s : 0,
+  }
+}
+
+/**
+ * แปลงค่าวันเวลาจากหลังบ้าน (UTC with no offset เช่น '2026-12-22T05:30:00' หรือ '2026-12-22 05:30:00')
+ * ให้เป็น JS Date โดยตีความค่าที่ไม่มี offset ว่าเป็น UTC เสมอ (ไม่ปล่อยให้ JS ตีความเป็นเวลาเครื่อง)
+ */
+export function parseServerUtc(value) {
+  if (value == null || value === '') return null
+  if (value instanceof Date) {
+    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime())
+  }
+  if (typeof value === 'number') {
+    const d = new Date(value)
+    return Number.isNaN(d.getTime()) ? null : d
+  }
+  const str = normalizeIsoText(value)
+  if (!str) return null
+  let iso = str
+  if (DATE_ONLY_RE.test(str)) {
+    iso = `${str}T00:00:00Z`
+  } else if (!HAS_TZ_SUFFIX_RE.test(str)) {
+    iso = `${str}Z`
+  }
+  const parsed = new Date(iso)
+  return Number.isNaN(parsed.getTime()) ? null : parsed
+}
+
+/**
+ * แปลงวันเวลา UTC จากหลังบ้าน เป็นองค์ประกอบเวลาไทย (+07:00)
+ * คืนค่า { year, month, day, hour, minute, second, ms, dateKey, time, timeWithSeconds, minutesOfDay, iso, date, utcDate }
+ */
+export function fromServerUtcToThaiParts(value) {
+  const utcDate = parseServerUtc(value)
+  if (!utcDate) return null
+  const shifted = new Date(utcDate.getTime() + THAILAND_OFFSET_MS)
+  const year = shifted.getUTCFullYear()
+  const month = shifted.getUTCMonth() + 1
+  const day = shifted.getUTCDate()
+  const hour = shifted.getUTCHours()
+  const minute = shifted.getUTCMinutes()
+  const second = shifted.getUTCSeconds()
+  const ms = shifted.getUTCMilliseconds()
+  const dKey = `${year}-${pad2(month)}-${pad2(day)}`
+  const time = `${pad2(hour)}:${pad2(minute)}`
+  const timeWithSeconds = `${time}:${pad2(second)}`
+  return {
+    year,
+    month,
+    day,
+    hour,
+    minute,
+    second,
+    ms,
+    dateKey: dKey,
+    time,
+    timeWithSeconds,
+    minutesOfDay: hour * 60 + minute,
+    iso: `${dKey}T${timeWithSeconds}${THAILAND_UTC_OFFSET}`,
+    date: new Date(year, month - 1, day, hour, minute, second, ms),
+    utcDate,
+  }
+}
+
+/**
+ * รับจากหลังบ้าน (UTC no offset) → แปลงเป็น ISO เวลาไทยแบบมี offset (+07:00)
+ * ตัวอย่าง: '2026-12-22T05:30:00' → '2026-12-22T12:30:00+07:00'
+ */
+export function fromServerUtcToThaiIso(value, { includeSeconds = true, includeMs = false } = {}) {
+  const utcDate = parseServerUtc(value)
+  if (!utcDate) return ''
+  const shifted = new Date(utcDate.getTime() + THAILAND_OFFSET_MS)
+  return formatUtcComponents(shifted, { includeSeconds, includeMs, suffix: THAILAND_UTC_OFFSET })
+}
+
+/**
+ * รับจากหลังบ้าน (UTC no offset) → แปลงเป็น Date ที่วันและเวลาตรงตามเวลาไทย (เหมาะสำหรับ bind PrimeVue DatePicker)
+ */
+export function fromServerUtcToThaiDate(value) {
+  return fromServerUtcToThaiParts(value)?.date ?? null
+}
+
+/**
+ * รับจากหลังบ้าน (UTC no offset หรือ 'YYYY-MM-DD') → แปลงเป็นคีย์วันที่เวลาไทย 'YYYY-MM-DD'
+ * ตัวอย่าง: '2026-12-21T17:00:00' (UTC) → '2026-12-22' (เวลาไทย)
+ */
+export function fromServerUtcToThaiDateKey(value) {
+  if (value == null || value === '') return ''
+  if (typeof value === 'string' && DATE_ONLY_RE.test(value.trim())) {
+    return value.trim()
+  }
+  return fromServerUtcToThaiParts(value)?.dateKey ?? ''
+}
+
+/**
+ * แปลงวันที่ (Date หรือ 'YYYY-MM-DD') + เวลาไทย ('09:30' / '09.30' / 570 นาที) → ISO เวลาไทยมี offset (+07:00)
+ */
+export function thaiWallTimeToThaiIso(dateOrKey, time = '00:00:00', { includeSeconds = true, includeMs = false } = {}) {
+  const key = dateOrKey instanceof Date
+    ? dateKey(dateOrKey)
+    : fromServerUtcToThaiDateKey(dateOrKey)
+  if (!key || !DATE_ONLY_RE.test(key)) return ''
+  const { hour, minute, second } = normalizeWallTime(time)
+  let out = `${key}T${pad2(hour)}:${pad2(minute)}`
+  if (includeSeconds) out += `:${pad2(second)}`
+  if (includeMs) out += '.000'
+  return `${out}${THAILAND_UTC_OFFSET}`
+}
+
+/**
+ * ส่งเข้า Server → แปลงเวลาไทย (ISO มี +07:00, สตริงเวลาไทย, หรือ Date) เป็น UTC with NO offset
+ * ตัวอย่าง: '2026-12-22T12:30:00+07:00' → '2026-12-22T05:30:00' (ไม่มี Z / ไม่มี +00:00)
+ */
+export function toServerUtcNoOffset(value, { includeSeconds = true, includeMs = false, treatDateAsThaiWallTime = false } = {}) {
+  if (value == null || value === '') return ''
+  let instant = null
+
+  if (value instanceof Date) {
+    if (Number.isNaN(value.getTime())) return ''
+    instant = treatDateAsThaiWallTime
+      ? new Date(Date.UTC(
+          value.getFullYear(),
+          value.getMonth(),
+          value.getDate(),
+          value.getHours(),
+          value.getMinutes(),
+          value.getSeconds(),
+          value.getMilliseconds(),
+        ) - THAILAND_OFFSET_MS)
+      : value
+  } else if (typeof value === 'number') {
+    const d = new Date(value)
+    if (!Number.isNaN(d.getTime())) instant = d
+  } else {
+    const str = normalizeIsoText(value)
+    if (!str) return ''
+    let iso = str
+    if (DATE_ONLY_RE.test(str)) {
+      iso = `${str}T00:00:00${THAILAND_UTC_OFFSET}`
+    } else if (!HAS_TZ_SUFFIX_RE.test(str)) {
+      // ค่าที่ผู้ใช้กรอกฝั่งหน้าบ้านโดยไม่มี offset ให้ถือว่าเป็นเวลาไทย (+07:00)
+      iso = `${str}${THAILAND_UTC_OFFSET}`
+    }
+    const parsed = new Date(iso)
+    if (!Number.isNaN(parsed.getTime())) instant = parsed
+  }
+
+  if (!instant) return ''
+  return formatUtcComponents(instant, { includeSeconds, includeMs, suffix: '' })
+}
+
+/**
+ * ส่งเข้า Server → แปลงวันที่จากหน้าจอ (DatePicker / 'YYYY-MM-DD') + เวลาไทย เป็น UTC with NO offset
+ * ตัวอย่าง: ('2026-12-22', '00:00:00') → '2026-12-21T17:00:00'
+ * ตัวอย่าง: ('2026-12-22', '09:30') → '2026-12-22T02:30:00'
+ */
+export function thaiWallTimeToServerUtcNoOffset(dateOrKey, time = '00:00:00', options = {}) {
+  const thaiIso = thaiWallTimeToThaiIso(dateOrKey, time, options)
+  return thaiIso ? toServerUtcNoOffset(thaiIso, options) : ''
+}
+
+/**
+ * แปลงวันเวลา UTC จากหลังบ้าน เป็นเวลา HH:mm ตามเวลาไทย (เช่น '12:30')
+ */
+export function formatServerUtcThaiTime(value) {
+  return fromServerUtcToThaiParts(value)?.time ?? ''
+}
+
+/**
+ * แปลงวันเวลา UTC จากหลังบ้าน เป็นข้อความวันเวลาตามภาษา UI (TH / EN / JA) ในเขตเวลาไทย (Asia/Bangkok)
+ */
+export function formatServerUtcThaiDateTime(value, locale = customizeLocale.value) {
+  const utcDate = parseServerUtc(value)
+  if (!utcDate) return ''
+  return new Intl.DateTimeFormat(getIntl(locale), {
+    timeZone: THAILAND_TIMEZONE,
+    dateStyle: 'medium',
+    timeStyle: 'short',
+    hour12: false,
+  }).format(utcDate)
+}
+
+/**
+ * เวลาปัจจุบันในเขตเวลาไทย (Asia/Bangkok, +07:00) ไม่ขึ้นกับ timezone ของเครื่องผู้ใช้
+ */
+export function getThaiNow() {
+  return fromServerUtcToThaiParts(new Date())
+}
```

</details>

<details>
<summary><code>interpreter-settings/useInterpreterSettings.js</code> [MOD] (+90 / -23)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/useInterpreterSettings.js b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
index dd0be24..f05b7c5 100644
--- a/src/examples/customize/interpreter-settings/useInterpreterSettings.js
+++ b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
@@ -1,6 +1,16 @@
 import { computed, reactive, ref, unref } from 'vue'
 import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
-import { parseDateKey } from '../shared/dateUtils.js'
+import {
+  formatServerUtcThaiDateTime,
+  formatServerUtcThaiTime,
+  fromServerUtcToThaiDateKey,
+  fromServerUtcToThaiIso,
+  getThaiNow,
+  parseDateKey,
+  thaiWallTimeToServerUtcNoOffset,
+  thaiWallTimeToThaiIso,
+  toServerUtcNoOffset,
+} from '../shared/dateUtils.js'
 import {
   calculateInclusiveDays,
   formatLunchRange,
@@ -11,14 +21,48 @@ import {
 } from './settingsHelpers.js'
 
 function normalizeProfile(profile) {
-  return {
+  const merged = {
     displayName: '',
     email: '',
     role: '',
     photoUrl: '',
+    updatedAt: '',
     updatedTimeLabel: '',
     ...(profile && typeof profile === 'object' ? profile : {}),
   }
+  return {
+    ...merged,
+    updatedAtThaiIso: merged.updatedAt ? fromServerUtcToThaiIso(merged.updatedAt) : '',
+  }
+}
+
+function normalizeHolidayRecord(item) {
+  if (!item || typeof item !== 'object') return item
+  const rawDate = item.dateKey ?? item.dateUtc ?? item.date ?? ''
+  const dateKey = fromServerUtcToThaiDateKey(rawDate)
+  const hasTime = typeof rawDate === 'string' && (rawDate.includes('T') || rawDate.includes(' '))
+  const dateThaiIso = item.dateThaiIso
+    || (hasTime ? fromServerUtcToThaiIso(rawDate) : thaiWallTimeToThaiIso(dateKey, '00:00:00'))
+  return { ...item, dateKey, dateThaiIso }
+}
+
+function normalizeDelegationRecord(item) {
+  if (!item || typeof item !== 'object') return null
+  const rawStart = item.startDateKey ?? item.startAtUtc ?? item.startAt ?? ''
+  const rawEnd = item.endDateKey ?? item.endAtUtc ?? item.endAt ?? ''
+  const startDateKey = fromServerUtcToThaiDateKey(rawStart)
+  const endDateKey = fromServerUtcToThaiDateKey(rawEnd)
+  const startHasTime = typeof rawStart === 'string' && (rawStart.includes('T') || rawStart.includes(' '))
+  const endHasTime = typeof rawEnd === 'string' && (rawEnd.includes('T') || rawEnd.includes(' '))
+  return {
+    ...item,
+    startDateKey,
+    endDateKey,
+    startAtThaiIso: item.startAtThaiIso
+      || (startHasTime ? fromServerUtcToThaiIso(rawStart) : thaiWallTimeToThaiIso(startDateKey, '00:00:00')),
+    endAtThaiIso: item.endAtThaiIso
+      || (endHasTime ? fromServerUtcToThaiIso(rawEnd) : thaiWallTimeToThaiIso(endDateKey, '23:59:59')),
+  }
 }
 
 /**
@@ -105,10 +149,13 @@ export function useInterpreterSettings(options = {}) {
 
   // === 2. จัดการวันหยุดพิเศษ (Special Holidays) ===
   const holidays = ref(
-    (Array.isArray(options.initialHolidays) ? options.initialHolidays : []).map(item => ({ ...item })),
+    (Array.isArray(options.initialHolidays) ? options.initialHolidays : []).map(normalizeHolidayRecord),
   )
+  const thaiToday = getThaiNow().date
   const newHolidayDate = ref(
-    formDefaults.holidayDateKey ? parseDateKey(formDefaults.holidayDateKey) : new Date(),
+    formDefaults.holidayDateKey
+      ? parseDateKey(formDefaults.holidayDateKey)
+      : new Date(thaiToday.getFullYear(), thaiToday.getMonth(), thaiToday.getDate()),
   )
   const newHolidayName = ref('')
 
@@ -129,18 +176,24 @@ export function useInterpreterSettings(options = {}) {
       return false
     }
 
+    const payload = {
+      dateKey: key,
+      dateThaiIso: thaiWallTimeToThaiIso(key, '00:00:00'),
+      dateUtc: thaiWallTimeToServerUtcNoOffset(key, '00:00:00'),
+      name: trimmedName,
+    }
+
     pending.holidayAdd = true
-    const { ok, result } = await runAction('addHoliday', { dateKey: key, name: trimmedName })
+    const { ok, result } = await runAction('addHoliday', payload)
     pending.holidayAdd = false
     if (!ok) return false
 
-    // ถ้า action คืนข้อมูลที่บันทึกแล้ว (เช่นมี id จริงจาก DB) ให้ใช้ค่านั้น
-    const created = {
+    // ถ้า action คืนข้อมูลที่บันทึกแล้ว (เช่นมี id จริงจาก DB หรือวันเวลา UTC จากหลังบ้าน) ให้แปลงเป็นเวลาไทย
+    const created = normalizeHolidayRecord({
       id: `hol-${key}-${Date.now()}`,
-      dateKey: key,
-      name: trimmedName,
+      ...payload,
       ...(result && typeof result === 'object' ? result : {}),
-    }
+    })
     holidays.value = [...holidays.value, created]
     newHolidayName.value = ''
     showNotice('success', 'holidayAddedNotice', { name: trimmedName })
@@ -167,7 +220,7 @@ export function useInterpreterSettings(options = {}) {
 
   // === 3. มอบหมายผู้จัดการชั่วคราว (Acting Manager Delegation) ===
   const activeDelegation = ref(
-    options.initialDelegation ? { ...options.initialDelegation } : null,
+    normalizeDelegationRecord(options.initialDelegation),
   )
 
   const delegationDraft = formDefaults.delegation ?? {}
@@ -211,10 +264,16 @@ export function useInterpreterSettings(options = {}) {
       return false
     }
     const person = staffById.value[delegationStaffId.value]
+    const startKey = normalizeDateKey(delegationStartDate.value)
+    const endKey = normalizeDateKey(delegationEndDate.value)
     const draft = {
       staffId: delegationStaffId.value,
-      startDateKey: normalizeDateKey(delegationStartDate.value),
-      endDateKey: normalizeDateKey(delegationEndDate.value),
+      startDateKey: startKey,
+      endDateKey: endKey,
+      startAtThaiIso: thaiWallTimeToThaiIso(startKey, '00:00:00'),
+      endAtThaiIso: thaiWallTimeToThaiIso(endKey, '23:59:59'),
+      startAtUtc: thaiWallTimeToServerUtcNoOffset(startKey, '00:00:00'),
+      endAtUtc: thaiWallTimeToServerUtcNoOffset(endKey, '23:59:59'),
       note: delegationNote.value.trim(),
     }
 
@@ -223,7 +282,7 @@ export function useInterpreterSettings(options = {}) {
     pending.delegation = false
     if (!ok) return false
 
-    const next = { ...draft, ...(result && typeof result === 'object' ? result : {}) }
+    const next = normalizeDelegationRecord({ ...draft, ...(result && typeof result === 'object' ? result : {}) })
     activeDelegation.value = next
     showNotice('success', 'delegationSavedNotice', {
       name: person?.name ?? next.staffId,
@@ -265,10 +324,14 @@ export function useInterpreterSettings(options = {}) {
 
   const updatedLabel = computed(() => {
     if (!lastUpdatedAt.value) {
-      return resolveLocalizedText(savedProfile.value.updatedTimeLabel, customizeLocale.value)
+      const explicitLabel = resolveLocalizedText(savedProfile.value.updatedTimeLabel, customizeLocale.value)
+      if (explicitLabel) return explicitLabel
+      if (savedProfile.value.updatedAt) {
+        return formatServerUtcThaiDateTime(savedProfile.value.updatedAt, customizeLocale.value)
+      }
+      return ''
     }
-    const tag = customizeLocale.value === 'ja' ? 'ja-JP' : customizeLocale.value === 'en' ? 'en-US' : 'th-TH'
-    const hhmm = new Intl.DateTimeFormat(tag, { hour: '2-digit', minute: '2-digit', hour12: false }).format(lastUpdatedAt.value)
+    const hhmm = formatServerUtcThaiTime(lastUpdatedAt.value)
     return t('updatedJustNow', { time: hhmm })
   })
 
@@ -296,10 +359,13 @@ export function useInterpreterSettings(options = {}) {
       showNotice('warn', 'profileNameRequired')
       return false
     }
+    const nowInstant = new Date()
     const payload = {
       displayName: cleanName,
       photoUrl: draftPhotoUrl.value,
       photoFile: draftPhotoFile.value,
+      updatedAtUtc: toServerUtcNoOffset(nowInstant),
+      updatedAtThaiIso: fromServerUtcToThaiIso(nowInstant),
     }
 
     pending.profile = true
@@ -307,18 +373,19 @@ export function useInterpreterSettings(options = {}) {
     pending.profile = false
     if (!ok) return false
 
-    // action คืน { photoUrl } (URL จริงหลังอัปโหลด) หรือข้อมูลโปรไฟล์ที่บันทึกแล้วได้
+    // action คืน { photoUrl, updatedAt } (URL จริงและเวลา UTC จาก server) ได้
     const serverProfile = result && typeof result === 'object' ? result : {}
-    savedProfile.value = {
+    savedProfile.value = normalizeProfile({
       ...savedProfile.value,
       displayName: cleanName,
       photoUrl: draftPhotoUrl.value,
+      updatedAt: serverProfile.updatedAt ?? payload.updatedAtUtc,
       ...serverProfile,
-    }
+    })
     draftDisplayName.value = savedProfile.value.displayName
     draftPhotoUrl.value = savedProfile.value.photoUrl || ''
     draftPhotoFile.value = null
-    lastUpdatedAt.value = new Date()
+    lastUpdatedAt.value = serverProfile.updatedAt ?? nowInstant
     showNotice('success', 'profileSavedNotice', { name: savedProfile.value.displayName })
     options.onSaveProfile?.({ ...savedProfile.value })
     return true
@@ -333,10 +400,10 @@ export function useInterpreterSettings(options = {}) {
     selectedLunchSlotId.value = lunchId
 
     const nextHolidays = Array.isArray(next.initialHolidays) ? next.initialHolidays : []
-    holidays.value = nextHolidays.map(item => ({ ...item }))
+    holidays.value = nextHolidays.map(normalizeHolidayRecord)
 
     const nextDelegation = next.initialDelegation ?? null
-    activeDelegation.value = nextDelegation ? { ...nextDelegation } : null
+    activeDelegation.value = normalizeDelegationRecord(nextDelegation)
 
     const nextProfile = normalizeProfile(next.initialProfile)
     savedProfile.value = nextProfile
```

</details>

<details>
<summary><code>appointment-calendar/useCalendarSchedule.js</code> [MOD] (+5 / -4)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/useCalendarSchedule.js b/src/examples/customize/appointment-calendar/useCalendarSchedule.js
index 152b7fb..bb770cc 100644
--- a/src/examples/customize/appointment-calendar/useCalendarSchedule.js
+++ b/src/examples/customize/appointment-calendar/useCalendarSchedule.js
@@ -7,6 +7,7 @@ import {
   formatRange,
   getLongMonths,
   getSpecialHolidayKeys,
+  getThaiNow,
   isWeekend,
   monthDayFormat,
   monthTitleFormat,
@@ -62,8 +63,8 @@ function formatDateRangeLabel(firstDay, lastDay, locale) {
 }
 
 export function useCalendarSchedule({ initialRole = 'manager', initialView = 'day', filters = null } = {}) {
-  // === สถานะหลักของปฏิทินและบทบาทผู้ใช้ ===
-  const now = ref(new Date())
+  // === สถานะหลักของปฏิทินและบทบาทผู้ใช้ (อ้างอิงเวลาไทย Asia/Bangkok +07:00 เสมอ) ===
+  const now = ref(getThaiNow().date)
   const initialToday = new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate())
   const selectedDate = ref(new Date(initialToday))
   const viewMode = ref(initialView)
@@ -130,7 +131,7 @@ export function useCalendarSchedule({ initialRole = 'manager', initialView = 'da
   if (getCurrentInstance()) {
     onMounted(() => {
       clock = setInterval(() => {
-        now.value = new Date()
+        now.value = getThaiNow().date
       }, 60_000)
     })
     onUnmounted(() => {
@@ -502,7 +503,7 @@ export function useCalendarSchedule({ initialRole = 'manager', initialView = 'da
   }
 
   function jumpToToday() {
-    now.value = new Date()
+    now.value = getThaiNow().date
     selectDate(new Date(now.value.getFullYear(), now.value.getMonth(), now.value.getDate()))
   }
```

</details>

<details>
<summary><code>interpreter-schedule/InterpreterSchedule.vue</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue b/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue
index 332235a..d390ba4 100644
--- a/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue
+++ b/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue
@@ -8,6 +8,7 @@ import MiniCalendar from '../mini-calendar/MiniCalendar.vue'
 import ScheduleFilterPanel from '../schedule-filter-panel/ScheduleFilterPanel.vue'
 import ScheduleKpiCards from '../schedule-kpi-cards/ScheduleKpiCards.vue'
 import { createTranslator } from '../shared/customizeLocale'
+import { getThaiNow } from '../shared/dateUtils'
 import { staff, statusItems } from '../shared/scheduleData'
 
 const t = createTranslator('InterpreterSchedule')
@@ -28,7 +29,7 @@ const props = defineProps({
   loading: { type: Boolean, default: false },
 })
 
-const now = new Date()
+const now = getThaiNow().date
 const selectedDate = ref(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
 const roleMode = ref(props.initialRole)
 const viewMode = ref(props.initialView)
```

</details>

<details>
<summary><code>mini-calendar/MiniCalendar.vue</code> [MOD] (+3 / -2)</summary>

```diff
diff --git a/src/examples/customize/mini-calendar/MiniCalendar.vue b/src/examples/customize/mini-calendar/MiniCalendar.vue
index 25e47d5..00caf15 100644
--- a/src/examples/customize/mini-calendar/MiniCalendar.vue
+++ b/src/examples/customize/mini-calendar/MiniCalendar.vue
@@ -14,6 +14,7 @@ import {
   getMonWeekdays,
   getShortMonths,
   getSpecialHolidayKeys,
+  getThaiNow,
   isWeekend,
   monthTitleFormat,
   parseDateKey,
@@ -31,7 +32,7 @@ const pickerModes = computed(() => [
 const shortMonths = computed(() => getShortMonths(customizeLocale.value))
 const monWeekdays = computed(() => getMonWeekdays(customizeLocale.value))
 
-const now = new Date()
+const now = getThaiNow().date
 const initialToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
 
 const props = defineProps({
@@ -51,7 +52,7 @@ const props = defineProps({
 const selectedDate = defineModel({
   type: Date,
   default: () => {
-    const today = new Date()
+    const today = getThaiNow().date
     return new Date(today.getFullYear(), today.getMonth(), today.getDate())
   },
 })
```

</details>

</details>

## 2026-12-22: หน้า Settings & Shared: แจ้งเตือนด้วย useToast(), เพิ่มไอคอนหัวข้อ และสไตล์หัวตาราง Sort

Commit: `763a858..256208b` · รวม `+249 / -40` (9 ไฟล์)

**ไฟล์ที่เปลี่ยน (9 ไฟล์)**

- `shared/tokens.css` (`+153 / -0`)
- `shared/locales/th.json` (`+4 / -0`)
- `shared/locales/en.json` (`+4 / -0`)
- `shared/locales/ja.json` (`+4 / -0`)
- `interpreter-settings/InterpreterSettings.vue` (`+21 / -13`)
- `interpreter-settings/LunchSlotCard.vue` (`+17 / -7`)
- `interpreter-settings/SpecialHolidaysCard.vue` (`+14 / -6`)
- `interpreter-settings/ActingManagerCard.vue` (`+17 / -7`)
- `interpreter-settings/ProfileSettingsCard.vue` (`+15 / -7`)

**มีอะไรใหม่**

- เปลี่ยนการแจ้งเตือนหน้า Settings จาก <Message> เป็น useToast() จาก primevue/usetoast พร้อมหัวข้อ 3 ภาษา (toastSuccess / toastWarn / toastError / toastInfo)
- เพิ่ม token ไอคอนหัวข้อ (.cz-section-icon) และสไตล์หัวคอลัมน์ DataTable แบบ Sort ทั้ง Light & Dark ใน shared/tokens.css
- ใส่ไอคอนหัวข้อและไอคอนช่วยอ่านครบทั้ง 4 การ์ดหน้า Settings (รวมถึงโครงร่าง Skeleton)

**ต้องแก้ฝั่งเว็บ:** ลงทะเบียน ToastService ใน src/plugin/primevue.js และวาง <Toast position="top-right" /> ใน src/App.vue (ถ้ายังไม่มี)

<details>
<summary>ดู Git Diff รายไฟล์ (+249 / -40 · 9 ไฟล์)</summary>

<details>
<summary><code>shared/tokens.css</code> [MOD] (+153 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/tokens.css b/src/examples/customize/shared/tokens.css
index 52d0df8..e7c7860 100644
--- a/src/examples/customize/shared/tokens.css
+++ b/src/examples/customize/shared/tokens.css
@@ -1092,6 +1092,159 @@
 .customize-dark .kpi-icon[data-kpi-tone='amber'],
 .customize-dark .kpi-icon[data-tone='warn'] { background: rgba(245, 158, 11, 0.12) !important; color: #fbbf24 !important; }
 
+/* === ไอคอนประจำหัวข้อส่วนสำคัญ (.cz-section-icon) === */
+.cz-section-icon {
+  display: inline-flex;
+  align-items: center;
+  justify-content: center;
+  flex-shrink: 0;
+  width: 2rem;
+  height: 2rem;
+  border: 1px solid var(--cz-icon-border, var(--cz-accent-border, #c7d2fe));
+  border-radius: 0.5rem;
+  background: var(--cz-icon-bg, var(--cz-accent-soft, #eef2ff));
+  color: var(--cz-icon-fg, var(--cz-accent-text, #4338ca));
+  font-size: 0.92rem;
+  line-height: 1;
+}
+
+.cz-section-icon-sm {
+  width: 1.6rem;
+  height: 1.6rem;
+  border-radius: 0.42rem;
+  font-size: 0.78rem;
+}
+
+.cz-section-icon[data-tone='primary'] {
+  --cz-icon-bg: #eef2ff;
+  --cz-icon-border: #c7d2fe;
+  --cz-icon-fg: #4338ca;
+}
+
+.cz-section-icon[data-tone='info'] {
+  --cz-icon-bg: #f0f9ff;
+  --cz-icon-border: #bae6fd;
+  --cz-icon-fg: #0369a1;
+}
+
+.cz-section-icon[data-tone='ot'] {
+  --cz-icon-bg: var(--ot-fill, #f0fdfa);
+  --cz-icon-border: var(--ot-border, #99f6e4);
+  --cz-icon-fg: var(--ot-text, #0f766e);
+}
+
+.cz-section-icon[data-tone='holiday'] {
+  --cz-icon-bg: #fef2f2;
+  --cz-icon-border: #fecaca;
+  --cz-icon-fg: #dc2626;
+}
+
+.cz-section-icon[data-tone='pending'] {
+  --cz-icon-bg: #fffbeb;
+  --cz-icon-border: #fde68a;
+  --cz-icon-fg: #d97706;
+}
+
+.cz-section-icon[data-tone='available'] {
+  --cz-icon-bg: #ecfdf5;
+  --cz-icon-border: #a7f3d0;
+  --cz-icon-fg: #059669;
+}
+
+.cz-section-icon[data-tone='neutral'] {
+  --cz-icon-bg: var(--cz-bg-muted, #f1f5f9);
+  --cz-icon-border: var(--cz-border, #e2e8f0);
+  --cz-icon-fg: var(--cz-text-body, #475569);
+}
+
+.customize-dark .cz-section-icon[data-tone='primary'] {
+  --cz-icon-bg: rgba(99, 102, 241, 0.16);
+  --cz-icon-border: rgba(129, 140, 248, 0.34);
+  --cz-icon-fg: #a5b4fc;
+}
+
+.customize-dark .cz-section-icon[data-tone='info'] {
+  --cz-icon-bg: rgba(14, 165, 233, 0.14);
+  --cz-icon-border: rgba(56, 189, 248, 0.3);
+  --cz-icon-fg: #7dd3fc;
+}
+
+.customize-dark .cz-section-icon[data-tone='ot'] {
+  --cz-icon-bg: rgba(20, 184, 166, 0.14);
+  --cz-icon-border: rgba(45, 212, 191, 0.32);
+  --cz-icon-fg: #5eead4;
+}
+
+.customize-dark .cz-section-icon[data-tone='holiday'] {
+  --cz-icon-bg: rgba(239, 68, 68, 0.14);
+  --cz-icon-border: rgba(248, 113, 113, 0.3);
+  --cz-icon-fg: #fca5a5;
+}
+
+.customize-dark .cz-section-icon[data-tone='pending'] {
+  --cz-icon-bg: rgba(245, 158, 11, 0.14);
+  --cz-icon-border: rgba(251, 191, 36, 0.3);
+  --cz-icon-fg: #fcd34d;
+}
+
+.customize-dark .cz-section-icon[data-tone='available'] {
+  --cz-icon-bg: rgba(16, 185, 129, 0.14);
+  --cz-icon-border: rgba(52, 211, 153, 0.3);
+  --cz-icon-fg: #6ee7b7;
+}
+
+.customize-dark .cz-section-icon[data-tone='neutral'] {
+  --cz-icon-bg: rgba(255, 255, 255, 0.06);
+  --cz-icon-border: rgba(255, 255, 255, 0.12);
+  --cz-icon-fg: #d4d4d8;
+}
+
+/* === สไตล์หัวคอลัมน์ DataTable ที่รองรับการ Sort === */
+.p-datatable .p-datatable-thead > tr > th.p-datatable-sortable-column {
+  cursor: pointer;
+  user-select: none;
+  transition: background-color 0.12s ease, color 0.12s ease;
+}
+
+.p-datatable .p-datatable-thead > tr > th.p-datatable-sortable-column:hover {
+  background: var(--cz-bg-muted, #f1f5f9);
+  color: var(--cz-text, #0f172a);
+}
+
+.p-datatable .p-datatable-thead > tr > th.p-datatable-column-sorted {
+  background: var(--cz-accent-soft, #eef2ff);
+  color: var(--cz-accent-text, #4338ca);
+}
+
+.p-datatable .p-datatable-column-header-content {
+  gap: 0.3rem;
+}
+
+.p-datatable .p-datatable-sort-icon {
+  width: 0.72rem;
+  height: 0.72rem;
+  opacity: 0.6;
+}
+
+.p-datatable .p-datatable-column-sorted .p-datatable-sort-icon {
+  color: var(--cz-accent-text, #4338ca);
+  opacity: 1;
+}
+
+.customize-dark .p-datatable .p-datatable-thead > tr > th.p-datatable-sortable-column:hover {
+  background: #2a2d37 !important;
+  color: #f4f4f5 !important;
+}
+
+.customize-dark .p-datatable .p-datatable-thead > tr > th.p-datatable-column-sorted {
+  background: rgba(99, 102, 241, 0.16) !important;
+  color: #c7d2fe !important;
+}
+
+.customize-dark .p-datatable .p-datatable-column-sorted .p-datatable-sort-icon {
+  color: #a5b4fc !important;
+}
+
 /* Inline hardcoded slate text fallback inside dark previews */
 .customize-dark [style*='color: #0f172a'] { color: var(--cz-text) !important; }
 .customize-dark [style*='color: #334155'] { color: var(--cz-text-body) !important; }
```

</details>

<details>
<summary><code>shared/locales/th.json</code> [MOD] (+4 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/th.json b/src/examples/customize/shared/locales/th.json
index fea54f0..7967c56 100644
--- a/src/examples/customize/shared/locales/th.json
+++ b/src/examples/customize/shared/locales/th.json
@@ -23,6 +23,10 @@
     "specialHoliday": "วันหยุดพิเศษ",
     "time": "เวลา",
     "timeSlot": "ช่วงเวลา",
+    "toastError": "เกิดข้อผิดพลาด",
+    "toastInfo": "ข้อมูล",
+    "toastSuccess": "สำเร็จ",
+    "toastWarn": "แจ้งเตือน",
     "today": "วันนี้",
     "topStrength": "จุดเด่นหลัก",
     "underFiveHoursPerDay": "< 5 ชม./วัน",
```

</details>

<details>
<summary><code>shared/locales/en.json</code> [MOD] (+4 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/en.json b/src/examples/customize/shared/locales/en.json
index 14bb021..1873024 100644
--- a/src/examples/customize/shared/locales/en.json
+++ b/src/examples/customize/shared/locales/en.json
@@ -23,6 +23,10 @@
     "specialHoliday": "Special Holiday",
     "time": "Time",
     "timeSlot": "Time Slot",
+    "toastError": "Error",
+    "toastInfo": "Notice",
+    "toastSuccess": "Success",
+    "toastWarn": "Warning",
     "today": "Today",
     "topStrength": "Top Strength",
     "underFiveHoursPerDay": "< 5 hrs/day",
```

</details>

<details>
<summary><code>shared/locales/ja.json</code> [MOD] (+4 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/ja.json b/src/examples/customize/shared/locales/ja.json
index 35bbe05..8e025a9 100644
--- a/src/examples/customize/shared/locales/ja.json
+++ b/src/examples/customize/shared/locales/ja.json
@@ -23,6 +23,10 @@
     "specialHoliday": "特別休日",
     "time": "時間",
     "timeSlot": "時間帯",
+    "toastError": "エラー",
+    "toastInfo": "お知らせ",
+    "toastSuccess": "完了",
+    "toastWarn": "注意",
     "today": "今日",
     "topStrength": "主な強み",
     "underFiveHoursPerDay": "5時間未満/日",
```

</details>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+21 / -13)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index eb1bbc9..4f7e186 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -1,6 +1,6 @@
 <script setup>
 import { toRef, watch } from 'vue'
-import Message from 'primevue/message'
+import { useToast } from 'primevue/usetoast'
 import { createTranslator } from '../shared/customizeLocale.js'
 import '../shared/tokens.css'
 import ActingManagerCard from './ActingManagerCard.vue'
@@ -52,6 +52,14 @@ const emit = defineEmits([
 ])
 
 const t = createTranslator('InterpreterSettings')
+const toast = useToast()
+
+function toastSummaryFor(severity) {
+  if (severity === 'error') return t('toastError')
+  if (severity === 'warn') return t('toastWarn')
+  if (severity === 'info') return t('toastInfo')
+  return t('toastSuccess')
+}
 
 const {
   staffOptions,
@@ -109,6 +117,18 @@ const {
   onActionError: payload => emit('action-error', payload),
 })
 
+// แสดงการแจ้งเตือนผ่าน PrimeVue Toast (useToast) ทุกครั้งที่บันทึกหรือเกิดข้อผิดพลาด
+watch(notice, (next) => {
+  if (!next || !noticeText.value) return
+  toast.add({
+    severity: next.severity || 'info',
+    summary: toastSummaryFor(next.severity),
+    detail: noticeText.value,
+    life: next.severity === 'error' ? 4500 : 3200,
+  })
+  clearNotice()
+})
+
 // เมื่อโหลดข้อมูลเสร็จ (loading: true → false) ให้ซิงก์ค่า initial-* ที่เพิ่งได้รับจาก API เข้าสู่ state
 watch(() => props.loading, (isLoading, wasLoading) => {
   if (wasLoading && !isLoading) {
@@ -124,10 +144,6 @@ watch(() => props.loading, (isLoading, wasLoading) => {
 
 <template>
   <section class="interpreter-settings indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria')" :aria-busy="loading">
-    <Message v-if="noticeText && !loading" :severity="notice.severity" closable @close="clearNotice">
-      {{ noticeText }}
-    </Message>
-
     <!-- กริด 2 คอลัมน์เต็มหน้าตาม Penpot: ซ้าย 3 การ์ดระบบงาน / ขวา การ์ดโปรไฟล์ (รองรับ Container Query ทุกขนาด) -->
     <div class="settings-layout">
       <div class="settings-main-col min-w-0 d-flex flex-column gap-3">
@@ -228,14 +244,6 @@ section.interpreter-settings {
   }
 }
 
-.interpreter-settings :deep(.p-message),
-.interpreter-settings :deep(.p-message-content),
-.interpreter-settings :deep(.p-message-text) {
-  min-width: 0;
-  max-width: 100%;
-  overflow-wrap: anywhere;
-}
-
 /* ขนาดฟอนต์และความสูงมาตรฐานของ Input / Select / DatePicker ให้สมดุลกับหัวข้อและช่องอ่านอย่างเดียว */
 .interpreter-settings :deep(.p-inputtext),
 .interpreter-settings :deep(.p-select),
```

</details>

<details>
<summary><code>interpreter-settings/LunchSlotCard.vue</code> [MOD] (+17 / -7)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/LunchSlotCard.vue b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
index 176b0a6..4b2ba10 100644
--- a/src/examples/customize/interpreter-settings/LunchSlotCard.vue
+++ b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
@@ -35,9 +35,12 @@ function savedRangeText(savedId) {
     <template v-if="loading">
       <div class="lunch-card-body">
         <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
-          <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
-            <Skeleton width="11rem" height="1.15rem" border-radius="0.4rem" />
-            <Skeleton width="min(22rem, 90%)" height="0.82rem" border-radius="0.35rem" />
+          <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
+            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
+            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+              <Skeleton width="11rem" height="1.15rem" border-radius="0.4rem" />
+              <Skeleton width="min(22rem, 90%)" height="0.82rem" border-radius="0.35rem" />
+            </div>
           </div>
           <Skeleton width="8.5rem" height="1.55rem" border-radius="999px" />
         </div>
@@ -65,9 +68,14 @@ function savedRangeText(savedId) {
     <template v-else>
       <div class="lunch-card-body">
         <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
-          <div class="min-w-0">
-            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+          <div class="d-flex align-items-start gap-2 min-w-0">
+            <span class="cz-section-icon" data-tone="primary" aria-hidden="true">
+              <i class="bi bi-clock-history"></i>
+            </span>
+            <div class="min-w-0">
+              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+            </div>
           </div>
           <Tag
             v-if="savedRangeText(savedId)"
@@ -109,7 +117,9 @@ function savedRangeText(savedId) {
       </div>
 
       <div class="settings-card-footer lunch-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
-        <span class="settings-footer-note lunch-footer-note min-w-0">{{ t('footerNote') }}</span>
+        <span class="settings-footer-note lunch-footer-note min-w-0">
+          <i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerNote') }}
+        </span>
         <Button
           type="button"
           size="small"
```

</details>

<details>
<summary><code>interpreter-settings/SpecialHolidaysCard.vue</code> [MOD] (+14 / -6)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
index 0956d02..6fa9a17 100644
--- a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
+++ b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
@@ -46,9 +46,12 @@ const localizedHolidays = computed(() =>
   <section class="settings-card holidays-card bg-white border rounded-3" :aria-label="t('heading')" :aria-busy="loading">
     <template v-if="loading">
       <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
-        <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
-          <Skeleton width="9.5rem" height="1.15rem" border-radius="0.4rem" />
-          <Skeleton width="min(23rem, 90%)" height="0.82rem" border-radius="0.35rem" />
+        <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
+          <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
+          <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+            <Skeleton width="9.5rem" height="1.15rem" border-radius="0.4rem" />
+            <Skeleton width="min(23rem, 90%)" height="0.82rem" border-radius="0.35rem" />
+          </div>
         </div>
         <Skeleton width="7.5rem" height="1.55rem" border-radius="999px" />
       </div>
@@ -79,9 +82,14 @@ const localizedHolidays = computed(() =>
 
     <template v-else>
       <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
-        <div class="min-w-0">
-          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+        <div class="d-flex align-items-start gap-2 min-w-0">
+          <span class="cz-section-icon" data-tone="holiday" aria-hidden="true">
+            <i class="bi bi-calendar-event"></i>
+          </span>
+          <div class="min-w-0">
+            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+          </div>
         </div>
         <Tag
           :value="t('countBadge', { year: yearLabel, count: holidays.length })"
```

</details>

<details>
<summary><code>interpreter-settings/ActingManagerCard.vue</code> [MOD] (+17 / -7)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ActingManagerCard.vue b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
index b951fa7..e6d11a0 100644
--- a/src/examples/customize/interpreter-settings/ActingManagerCard.vue
+++ b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
@@ -60,9 +60,12 @@ const selectedStaffOption = computed(() =>
     <template v-if="loading">
       <div class="acting-card-body d-flex flex-column gap-3">
         <div class="d-flex align-items-start justify-content-between flex-wrap gap-2">
-          <div class="acting-header-copy d-flex flex-column gap-2 min-w-0">
-            <Skeleton width="11.5rem" height="1.15rem" border-radius="0.4rem" />
-            <Skeleton width="min(26rem, 92%)" height="0.82rem" border-radius="0.35rem" />
+          <div class="acting-header-copy d-flex align-items-start gap-2 min-w-0">
+            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
+            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+              <Skeleton width="11.5rem" height="1.15rem" border-radius="0.4rem" />
+              <Skeleton width="min(26rem, 92%)" height="0.82rem" border-radius="0.35rem" />
+            </div>
           </div>
           <Skeleton width="9rem" height="1.55rem" border-radius="999px" />
         </div>
@@ -115,9 +118,14 @@ const selectedStaffOption = computed(() =>
       <div class="acting-card-body d-flex flex-column gap-3">
         <!-- หัวข้อการ์ด -->
         <div class="d-flex align-items-start justify-content-between flex-wrap gap-2">
-          <div class="acting-header-copy min-w-0">
-            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+          <div class="acting-header-copy d-flex align-items-start gap-2 min-w-0">
+            <span class="cz-section-icon" data-tone="available" aria-hidden="true">
+              <i class="bi bi-person-badge"></i>
+            </span>
+            <div class="min-w-0">
+              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+            </div>
           </div>
           <Tag
             :value="activeDelegation ? t('activeCountBadge') : t('noneActiveBadge')"
@@ -282,7 +290,9 @@ const selectedStaffOption = computed(() =>
       </div>
 
       <div class="settings-card-footer acting-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
-        <span class="settings-footer-note acting-footer-note min-w-0">{{ t('footerNote') }}</span>
+        <span class="settings-footer-note acting-footer-note min-w-0">
+          <i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerNote') }}
+        </span>
         <div class="acting-footer-actions d-flex align-items-center gap-2 flex-shrink-0 ms-auto">
           <Button type="button" size="small" :label="t('clearBtn')" class="btn-plain" @click="emit('reset')" />
           <Button type="button" size="small" :label="t('saveBtn')" class="acting-save-btn" :loading="saving" @click="emit('save')">
```

</details>

<details>
<summary><code>interpreter-settings/ProfileSettingsCard.vue</code> [MOD] (+15 / -7)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
index 814ec9c..282e6a7 100644
--- a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
+++ b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
@@ -55,9 +55,12 @@ function handleFileChange(event) {
     <template v-if="loading">
       <div class="profile-card-body d-flex flex-column gap-3">
         <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
-          <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
-            <Skeleton width="8.5rem" height="1.15rem" border-radius="0.4rem" />
-            <Skeleton width="min(14rem, 90%)" height="0.8rem" border-radius="0.35rem" />
+          <div class="d-flex align-items-start gap-2 flex-grow-1 min-w-0">
+            <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
+            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+              <Skeleton width="8.5rem" height="1.15rem" border-radius="0.4rem" />
+              <Skeleton width="min(14rem, 90%)" height="0.8rem" border-radius="0.35rem" />
+            </div>
           </div>
           <Skeleton width="5.5rem" height="1.5rem" border-radius="999px" />
         </div>
@@ -97,9 +100,14 @@ function handleFileChange(event) {
       <div class="profile-card-body d-flex flex-column gap-3">
         <!-- หัวข้อการ์ด -->
         <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
-          <div class="min-w-0">
-            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+          <div class="d-flex align-items-start gap-2 min-w-0">
+            <span class="cz-section-icon" data-tone="primary" aria-hidden="true">
+              <i class="bi bi-person-circle"></i>
+            </span>
+            <div class="min-w-0">
+              <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+              <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+            </div>
           </div>
           <Tag :value="t('primaryRoleBadge')" class="status-pill flex-shrink-0" data-tone="primary" data-dot="false" />
         </div>
@@ -199,7 +207,7 @@ function handleFileChange(event) {
           />
         </div>
         <div v-if="updatedLabel" class="profile-updated-note">
-          {{ t('updatedPrefix', { time: updatedLabel }) }}
+          <i class="bi bi-clock me-1" aria-hidden="true"></i>{{ t('updatedPrefix', { time: updatedLabel }) }}
         </div>
       </div>
     </template>
```

</details>

</details>

## 2026-12-22: หน้า Management: อัปเกรดตารางทั้ง 3 แท็บเป็น DataTable รองรับ Sort, เพิ่มไอคอน และใช้ useToast()

Commit: `763a858..256208b` · รวม `+373 / -203` (5 ไฟล์)

**ไฟล์ที่เปลี่ยน (5 ไฟล์)**

- `interpreter-management/InterpreterManagement.vue` (`+15 / -6`)
- `interpreter-management/ManagementTabs.vue` (`+18 / -3`)
- `interpreter-management/DirectoryTabPanel.vue` (`+142 / -85`)
- `interpreter-management/OtFlexTabPanel.vue` (`+102 / -54`)
- `interpreter-management/LeaveTabPanel.vue` (`+96 / -55`)

**มีอะไรใหม่**

- เปลี่ยนตารางทั้ง 3 แท็บ (รายชื่อล่าม, OT & Flex, วันลา) จาก <table> ธรรมดาเป็น PrimeVue DataTable รองรับ Sort ครบทุกคอลัมน์พร้อม removable-sort
- เพิ่มไอคอนบนแท็บ, ปุ่ม action, หัวข้อ Inspector และหัวข้อย่อยกะงาน/วันลา/คิวงานวันนี้
- เปลี่ยนข้อความแจ้งเตือนผลการทำงานใน InterpreterManagement.vue เป็น useToast()

**ต้องแก้ฝั่งเว็บ:** ไม่ต้องตั้งค่าเพิ่ม (ใช้ primevue/datatable และ ToastService ที่มีอยู่แล้ว)

<details>
<summary>ดู Git Diff รายไฟล์ (+373 / -203 · 5 ไฟล์)</summary>

<details>
<summary><code>interpreter-management/InterpreterManagement.vue</code> [MOD] (+15 / -6)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/InterpreterManagement.vue b/src/examples/customize/interpreter-management/InterpreterManagement.vue
index 32e79f0..3144afc 100644
--- a/src/examples/customize/interpreter-management/InterpreterManagement.vue
+++ b/src/examples/customize/interpreter-management/InterpreterManagement.vue
@@ -1,7 +1,7 @@
 <script setup>
-import { computed, ref } from 'vue'
-import Message from 'primevue/message'
+import { computed, ref, watch } from 'vue'
 import Skeleton from 'primevue/skeleton'
+import { useToast } from 'primevue/usetoast'
 import { createTranslator } from '../shared/customizeLocale'
 import DeleteInterpreterDialog from './DeleteInterpreterDialog.vue'
 import DirectoryTabPanel from './DirectoryTabPanel.vue'
@@ -15,6 +15,7 @@ import { useInterpreterManagement } from './useInterpreterManagement'
 import '../shared/tokens.css'
 
 const t = createTranslator('InterpreterManagement')
+const toast = useToast()
 
 const props = defineProps({
   /** แท็บเริ่มต้น ('directory' | 'ot-flex' | 'leave') */
@@ -51,6 +52,18 @@ const {
   saveShiftOrLeave,
 } = actions
 
+// แจ้งเตือนผลการจัดการล่ามผ่าน PrimeVue Toast
+watch(feedbackMessage, (message) => {
+  if (!message) return
+  toast.add({
+    severity: 'success',
+    summary: t('toastSuccess'),
+    detail: message,
+    life: 3200,
+  })
+  feedbackMessage.value = ''
+})
+
 // === แท็บหัวการ์ด (รายชื่อล่าม / OT & Flex / วันลา) ===
 const tabs = computed(() => [
   { value: 'directory', label: t('tabDirectory'), count: interpreters.value.length },
@@ -167,10 +180,6 @@ function openDeleteDialog(person) {
         :ot-hours-approved="otHoursApproved"
       />
 
-      <Message v-if="feedbackMessage" severity="success" class="mb-3" closable @close="feedbackMessage = ''">
-        {{ feedbackMessage }}
-      </Message>
-
       <DirectoryTabPanel
         v-if="activeTab === 'directory'"
         :interpreters="filteredInterpreters"
```

</details>

<details>
<summary><code>interpreter-management/ManagementTabs.vue</code> [MOD] (+18 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/ManagementTabs.vue b/src/examples/customize/interpreter-management/ManagementTabs.vue
index 92ec539..bdb87d0 100644
--- a/src/examples/customize/interpreter-management/ManagementTabs.vue
+++ b/src/examples/customize/interpreter-management/ManagementTabs.vue
@@ -14,6 +14,12 @@ defineProps({
 })
 
 const emit = defineEmits(['update:activeTab', 'open-shift', 'open-add'])
+
+const tabIcons = {
+  directory: 'bi-people',
+  'ot-flex': 'bi-clock-history',
+  leave: 'bi-calendar-x',
+}
 </script>
 
 <template>
@@ -21,13 +27,22 @@ const emit = defineEmits(['update:activeTab', 'open-shift', 'open-add'])
   <div class="management-toolbar management-tabs d-flex align-items-center justify-content-between flex-wrap gap-2">
     <Tabs :value="activeTab" class="management-tablist-wrap min-w-0" @update:value="emit('update:activeTab', $event)">
       <TabList :aria-label="t('tabsAria')">
-        <Tab v-for="tab in tabs" :key="tab.value" :value="tab.value">{{ tab.label }} {{ tab.count }}</Tab>
+        <Tab v-for="tab in tabs" :key="tab.value" :value="tab.value">
+          <span class="d-inline-flex align-items-center gap-2">
+            <i v-if="tabIcons[tab.value]" class="bi" :class="tabIcons[tab.value]" aria-hidden="true"></i>
+            <span>{{ tab.label }} {{ tab.count }}</span>
+          </span>
+        </Tab>
       </TabList>
     </Tabs>
 
     <div class="d-flex flex-wrap align-items-center gap-2 px-3 py-2">
-      <Button size="small" class="btn-plain px-3 px-sm-4" :label="t('btnShift')" @click="emit('open-shift')" />
-      <Button size="small" class="px-3 px-sm-4" :label="t('btnAdd')" @click="emit('open-add')" />
+      <Button size="small" class="btn-plain px-3 px-sm-4" :label="t('btnShift')" @click="emit('open-shift')">
+        <template #icon><i class="bi bi-sliders me-1" aria-hidden="true"></i></template>
+      </Button>
+      <Button size="small" class="px-3 px-sm-4" :label="t('btnAdd')" @click="emit('open-add')">
+        <template #icon><i class="bi bi-person-plus me-1" aria-hidden="true"></i></template>
+      </Button>
     </div>
   </div>
 </template>
```

</details>

<details>
<summary><code>interpreter-management/DirectoryTabPanel.vue</code> [MOD] (+142 / -85)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/DirectoryTabPanel.vue b/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
index 80126e3..cf145fd 100644
--- a/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
+++ b/src/examples/customize/interpreter-management/DirectoryTabPanel.vue
@@ -2,6 +2,8 @@
 import { computed, useId } from 'vue'
 import Avatar from 'primevue/avatar'
 import Button from 'primevue/button'
+import Column from 'primevue/column'
+import DataTable from 'primevue/datatable'
 import IconField from 'primevue/iconfield'
 import InputIcon from 'primevue/inputicon'
 import InputText from 'primevue/inputtext'
@@ -15,7 +17,7 @@ import { getShiftFilterOptions, getStatusFilterOptions, resolveText } from './ma
 const t = createTranslator('DirectoryTabPanel')
 
 // === Props & Events ===
-defineProps({
+const props = defineProps({
   interpreters: { type: Array, required: true },
   totalCount: { type: Number, required: true },
   searchQuery: { type: String, required: true },
@@ -40,6 +42,26 @@ const uid = useId()
 const shiftOptions = computed(() => getShiftFilterOptions(customizeLocale.value))
 const statusOptions = computed(() => getStatusFilterOptions(customizeLocale.value))
 
+const sortableInterpreters = computed(() =>
+  props.interpreters.map(person => ({
+    ...person,
+    shiftSortKey: `${person.shiftLabel || ''} ${person.shiftType || ''}`,
+    statusSortRank: person.status === 'leave' ? 0 : 1,
+    hoursSort: Number(person.hoursToday || 0),
+  })),
+)
+
+function rowClass(person) {
+  return {
+    'is-selected': props.selectedInterpreter?.id === person.id,
+    'is-leave': person.status === 'leave',
+  }
+}
+
+function onRowClick(event) {
+  if (event?.data?.id) emit('select', event.data.id)
+}
+
 function otRangeCompact(otInfo) {
   const start = formatTime(otInfo?.start ?? 1020)
   const end = formatTime(otInfo?.end ?? 1080)
@@ -135,75 +157,79 @@ function queueDot(queue) {
           <span class="fw-medium count-label">{{ t('showingCount', { shown: interpreters.length, total: totalCount }) }}</span>
         </div>
 
-        <div class="table-responsive flex-fill">
-          <table class="directory-table w-100 mb-0">
-            <thead>
-              <tr>
-                <th>{{ t('interpreterColumn') }}</th>
-                <th>{{ t('colShift') }}</th>
-                <th>{{ t('colStatus') }}</th>
-                <th>{{ t('colWorkload') }}</th>
-                <th class="position-relative" style="width: 2.5rem"><span class="visually-hidden">{{ t('colDetails') }}</span></th>
-              </tr>
-            </thead>
-            <tbody>
-              <tr
-                v-for="person in interpreters"
-                :key="person.id"
-                :class="{ 'is-selected': selectedInterpreter?.id === person.id, 'is-leave': person.status === 'leave' }"
-                :aria-selected="selectedInterpreter?.id === person.id"
-                tabindex="0"
-                @click="emit('select', person.id)"
-                @keydown.enter="emit('select', person.id)"
-              >
-                <td>
-                  <div class="d-flex align-items-center gap-3">
-                    <Avatar :label="person.initials" shape="circle" class="staff-avatar" :style="staffAvatarStyle(person, '2.125rem', '0.69rem')" />
-                    <span class="person-name">{{ person.name }}</span>
-                  </div>
-                </td>
-                <td>
-                  <div class="d-flex align-items-center flex-wrap gap-3">
-                    <span class="fw-medium shift-time-text">{{ person.shiftLabel }}</span>
-                    <Tag
-                      v-if="shiftTagFor(person)"
-                      :value="shiftTagFor(person).label"
-                      class="status-pill status-pill-xs px-3"
-                      :data-tone="shiftTagFor(person).tone"
-                      data-dot="false"
-                    />
-                    <span v-else class="regular-shift-note">{{ t('regularShiftDot') }}</span>
-                  </div>
-                </td>
-                <td>
-                  <Tag
-                    :value="getStatusLabel(person.status === 'leave' ? 'leave' : 'available')"
-                    class="status-pill px-3 py-1"
-                    :data-tone="person.status === 'leave' ? 'leave' : 'available'"
-                    data-variant="soft"
-                  />
-                </td>
-                <td>
-                  <div class="fw-medium" :class="person.status === 'leave' ? 'workload-muted' : 'workload-active'">
-                    {{ t('workloadCell', { queues: person.count, hours: hoursLabel(person.hoursToday) }) }}
-                  </div>
-                  <div class="workload-track mt-1" aria-hidden="true">
-                    <span :style="{ width: `${workloadPct(person)}%` }"></span>
-                  </div>
-                </td>
-                <td class="text-end">
-                  <span class="row-chevron" aria-hidden="true">›</span>
-                </td>
-              </tr>
-              <tr v-if="!interpreters.length">
-                <td colspan="5" class="text-center py-4 empty-cell">{{ t('emptyRows') }}</td>
-              </tr>
-            </tbody>
-          </table>
-        </div>
+        <DataTable
+          :value="sortableInterpreters"
+          data-key="id"
+          size="small"
+          scrollable
+          removable-sort
+          :row-class="rowClass"
+          class="directory-table flex-fill"
+          @row-click="onRowClick"
+        >
+          <Column field="name" :header="t('interpreterColumn')" sortable>
+            <template #body="{ data: person }">
+              <div class="d-flex align-items-center gap-3">
+                <Avatar :label="person.initials" shape="circle" class="staff-avatar" :style="staffAvatarStyle(person, '2.125rem', '0.69rem')" />
+                <span class="person-name">{{ person.name }}</span>
+              </div>
+            </template>
+          </Column>
+
+          <Column field="shiftSortKey" :header="t('colShift')" sortable>
+            <template #body="{ data: person }">
+              <div class="d-flex align-items-center flex-wrap gap-3">
+                <span class="fw-medium shift-time-text">{{ person.shiftLabel }}</span>
+                <Tag
+                  v-if="shiftTagFor(person)"
+                  :value="shiftTagFor(person).label"
+                  class="status-pill status-pill-xs px-3"
+                  :data-tone="shiftTagFor(person).tone"
+                  data-dot="false"
+                />
+                <span v-else class="regular-shift-note">{{ t('regularShiftDot') }}</span>
+              </div>
+            </template>
+          </Column>
+
+          <Column field="statusSortRank" :header="t('colStatus')" sortable>
+            <template #body="{ data: person }">
+              <Tag
+                :value="getStatusLabel(person.status === 'leave' ? 'leave' : 'available')"
+                class="status-pill px-3 py-1"
+                :data-tone="person.status === 'leave' ? 'leave' : 'available'"
+                data-variant="soft"
+              />
+            </template>
+          </Column>
+
+          <Column field="hoursSort" :header="t('colWorkload')" sortable>
+            <template #body="{ data: person }">
+              <div class="fw-medium" :class="person.status === 'leave' ? 'workload-muted' : 'workload-active'">
+                {{ t('workloadCell', { queues: person.count, hours: hoursLabel(person.hoursToday) }) }}
+              </div>
+              <div class="workload-track mt-1" aria-hidden="true">
+                <span :style="{ width: `${workloadPct(person)}%` }"></span>
+              </div>
+            </template>
+          </Column>
+
+          <Column :pt="{ headerCell: { style: 'width: 2.5rem' }, bodyCell: { class: 'text-end' } }">
+            <template #header>
+              <span class="visually-hidden">{{ t('colDetails') }}</span>
+            </template>
+            <template #body>
+              <span class="row-chevron" aria-hidden="true">›</span>
+            </template>
+          </Column>
+
+          <template #empty>
+            <div class="text-center py-4 empty-cell">{{ t('emptyRows') }}</div>
+          </template>
+        </DataTable>
 
         <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
-          <span>{{ t('footerHint') }}</span>
+          <span><i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerHint') }}</span>
           <span class="fw-semibold footer-link">{{ t('viewFullSchedule') }}</span>
         </div>
       </div>
@@ -213,7 +239,12 @@ function queueDot(queue) {
     <div class="col-12 col-xl-4">
       <div v-if="selectedInterpreter" class="inspector-card panel-card h-100">
         <div class="panel-header d-flex align-items-center justify-content-between px-3">
-          <h3 class="fw-bold mb-0 panel-heading">{{ t('inspectorTitle') }}</h3>
+          <h3 class="fw-bold mb-0 panel-heading d-flex align-items-center gap-2">
+            <span class="cz-section-icon cz-section-icon-sm" data-tone="primary" aria-hidden="true">
+              <i class="bi bi-person-vcard"></i>
+            </span>
+            <span>{{ t('inspectorTitle') }}</span>
+          </h3>
           <Tag :value="selectedInterpreter.code" class="status-pill" data-tone="primary" data-dot="false" />
         </div>
 
@@ -260,7 +291,10 @@ function queueDot(queue) {
           </div>
 
           <div>
-            <div class="section-title mb-1">{{ t('shiftSectionTitle') }}</div>
+            <div class="section-title d-flex align-items-center gap-2 mb-1">
+              <i class="bi bi-clock text-primary" aria-hidden="true"></i>
+              <span>{{ t('shiftSectionTitle') }}</span>
+            </div>
             <div class="mb-2 shift-detail-line">
               {{
                 t('standardShiftLine', {
@@ -283,7 +317,10 @@ function queueDot(queue) {
           </div>
 
           <div v-if="selectedInterpreter.annualLeave && selectedInterpreter.personalLeave" class="border-top pt-3">
-            <div class="section-title mb-2">{{ t('leaveQuotaTitle') }}</div>
+            <div class="section-title d-flex align-items-center gap-2 mb-2">
+              <i class="bi bi-calendar2-check text-primary" aria-hidden="true"></i>
+              <span>{{ t('leaveQuotaTitle') }}</span>
+            </div>
             <div class="row g-2">
               <div class="col-6">
                 <div class="stat-box rounded-2 px-3 py-2 d-flex align-items-center justify-content-between gap-2">
@@ -305,7 +342,10 @@ function queueDot(queue) {
           </div>
 
           <div class="border-top pt-3">
-            <div class="section-title mb-2">{{ t('todayQueuesTitle') }}</div>
+            <div class="section-title d-flex align-items-center gap-2 mb-2">
+              <i class="bi bi-list-task text-primary" aria-hidden="true"></i>
+              <span>{{ t('todayQueuesTitle') }}</span>
+            </div>
             <div v-if="selectedQueues.length" class="d-grid gap-2">
               <div
                 v-for="(queue, idx) in selectedQueues"
@@ -321,9 +361,15 @@ function queueDot(queue) {
           </div>
 
           <div class="d-grid gap-2 border-top pt-3">
-            <Button class="inspector-action" style="min-height: 2.5rem" :label="t('btnManageShift')" @click="emit('open-shift', selectedInterpreter.id)" />
-            <Button size="small" class="btn-plain inspector-action" style="min-height: 2.375rem" :label="t('editInterpreter')" @click="emit('open-edit', selectedInterpreter)" />
-            <Button size="small" class="btn-outline-danger-soft inspector-action is-minor" style="min-height: 2.25rem" :label="t('btnDelete')" @click="emit('open-delete', selectedInterpreter)" />
+            <Button class="inspector-action" style="min-height: 2.5rem" :label="t('btnManageShift')" @click="emit('open-shift', selectedInterpreter.id)">
+              <template #icon><i class="bi bi-sliders me-1" aria-hidden="true"></i></template>
+            </Button>
+            <Button size="small" class="btn-plain inspector-action" style="min-height: 2.375rem" :label="t('editInterpreter')" @click="emit('open-edit', selectedInterpreter)">
+              <template #icon><i class="bi bi-pencil me-1" aria-hidden="true"></i></template>
+            </Button>
+            <Button size="small" class="btn-outline-danger-soft inspector-action is-minor" style="min-height: 2.25rem" :label="t('btnDelete')" @click="emit('open-delete', selectedInterpreter)">
+              <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
+            </Button>
           </div>
         </div>
       </div>
@@ -358,24 +404,35 @@ function queueDot(queue) {
 .filter-chip { min-width: 8.25rem; }
 .count-label { color: var(--cz-text-muted, #64748b); font-size: 0.69rem; }
 
-/* ตารางรายชื่อล่าม */
-.directory-table { border-collapse: collapse; font-size: 0.75rem; }
-.directory-table th {
+/* ตารางรายชื่อล่าม (PrimeVue DataTable) */
+.directory-table {
+  display: flex;
+  flex-direction: column;
+  font-size: 0.75rem;
+}
+.directory-table :deep(.p-datatable-table) { width: 100%; border-collapse: collapse; }
+.directory-table :deep(.p-datatable-thead > tr > th) {
   padding: 0.7rem 1.25rem;
   border-block: 1px solid var(--cz-border, #e2e8f0);
   background: var(--cz-bg-muted, #f1f5f9);
   color: var(--cz-text-muted, #64748b);
+  font-size: 0.75rem;
   font-weight: 600;
   white-space: nowrap;
 }
-.directory-table td { height: 3.75rem; padding: 0.5rem 1.25rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); }
-.directory-table tbody tr { cursor: pointer; }
-.directory-table tbody tr:hover { background: var(--cz-bg-hover, #f8fafc); }
-.directory-table tbody tr.is-leave { background: var(--cz-bg-subtle, #f8fafc); }
-.directory-table tbody tr.is-selected { box-shadow: inset 3px 0 0 var(--bs-primary, #4f46e5); background: #f5f7ff; }
-.directory-table tbody tr:focus-visible { outline: 2px solid var(--bs-primary, #4f46e5); outline-offset: -2px; }
+.directory-table :deep(.p-datatable-tbody > tr > td) {
+  height: 3.75rem;
+  padding: 0.5rem 1.25rem;
+  border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9);
+  vertical-align: middle;
+}
+.directory-table :deep(.p-datatable-tbody > tr) { cursor: pointer; }
+.directory-table :deep(.p-datatable-tbody > tr:hover) { background: var(--cz-bg-hover, #f8fafc); }
+.directory-table :deep(.p-datatable-tbody > tr.is-leave) { background: var(--cz-bg-subtle, #f8fafc); }
+.directory-table :deep(.p-datatable-tbody > tr.is-selected) { box-shadow: inset 3px 0 0 var(--bs-primary, #4f46e5); background: #f5f7ff; }
+.directory-table :deep(.p-datatable-tbody > tr:focus-visible) { outline: 2px solid var(--bs-primary, #4f46e5); outline-offset: -2px; }
 .person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; font-weight: 600; }
-.is-selected .person-name { color: #312e81; font-weight: 700; }
+.directory-table :deep(tr.is-selected) .person-name { color: #312e81; font-weight: 700; }
 :global(.customize-dark .directory-table tbody tr.is-selected .person-name) { color: #e0e7ff !important; }
 .shift-time-text { color: var(--cz-text, #0f172a); }
 .regular-shift-note { color: var(--cz-text-subtle, #94a3b8); font-size: 0.69rem; }
```

</details>

<details>
<summary><code>interpreter-management/OtFlexTabPanel.vue</code> [MOD] (+102 / -54)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/OtFlexTabPanel.vue b/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
index 1853f86..6703d2a 100644
--- a/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
+++ b/src/examples/customize/interpreter-management/OtFlexTabPanel.vue
@@ -2,6 +2,8 @@
 import { computed } from 'vue'
 import Avatar from 'primevue/avatar'
 import Button from 'primevue/button'
+import Column from 'primevue/column'
+import DataTable from 'primevue/datatable'
 import ProgressBar from 'primevue/progressbar'
 import Tag from 'primevue/tag'
 import { createTranslator } from '../shared/customizeLocale'
@@ -56,6 +58,14 @@ const quotaSummary = computed(() => {
   }
   return t('quotaSummaryNamed', { used: props.otHoursApproved, names: otStaffNames.value, left })
 })
+
+const sortableOtRows = computed(() =>
+  props.activeOtFlex.map(item => ({
+    ...item,
+    staffName: props.interpreterMap[item.staffId]?.name || '',
+    sortDate: item.dateKey || item.dateLabel || '',
+  })),
+)
 </script>
 
 <template>
@@ -65,55 +75,73 @@ const quotaSummary = computed(() => {
       <div class="panel-card h-100 d-flex flex-column">
         <slot name="tabs" />
 
-        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading">
-          {{ t('heading', { count: activeOtFlex.length }) }}
+        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading d-flex align-items-center gap-2">
+          <span class="cz-section-icon cz-section-icon-sm" data-tone="ot" aria-hidden="true">
+            <i class="bi bi-clock-history"></i>
+          </span>
+          <span>{{ t('heading', { count: activeOtFlex.length }) }}</span>
         </h3>
 
-        <div class="table-responsive flex-fill">
-          <table class="panel-table w-100 mb-0">
-            <thead>
-              <tr>
-                <th>{{ t('interpreterColumn') }}</th>
-                <th>{{ t('colType') }}</th>
-                <th>{{ t('colDate') }}</th>
-                <th>{{ t('timeSlot') }}</th>
-                <th>{{ t('colDetails') }}</th>
-                <th>{{ t('action') }}</th>
-              </tr>
-            </thead>
-            <tbody>
-              <tr v-for="item in activeOtFlex" :key="item.id">
-                <td>
-                  <div class="d-flex align-items-center gap-3">
-                    <Avatar
-                      v-if="interpreterMap[item.staffId]"
-                      :label="interpreterMap[item.staffId].initials"
-                      shape="circle"
-                      class="staff-avatar"
-                      :style="staffAvatarStyle(interpreterMap[item.staffId], '2.125rem', '0.69rem')"
-                    />
-                    <span class="fw-semibold person-name">{{ interpreterMap[item.staffId]?.name }}</span>
-                  </div>
-                </td>
-                <td>
-                  <Tag :value="item.badgeLabel" class="status-pill status-pill-xs px-3" :data-tone="item.kind" data-dot="false" />
-                </td>
-                <td class="fw-medium cell-body">{{ item.dateLabel }}</td>
-                <td class="fw-semibold cell-strong">{{ item.timeLabel }}</td>
-                <td class="cell-wrap cell-body">{{ item.note }}</td>
-                <td>
-                  <Button size="small" class="btn-soft-primary table-action" :label="t('btnEdit')" @click="emit('open-shift', item.staffId)" />
-                </td>
-              </tr>
-              <tr v-if="!activeOtFlex.length">
-                <td colspan="6" class="text-center py-4 empty-cell">{{ t('emptyRows') }}</td>
-              </tr>
-            </tbody>
-          </table>
-        </div>
+        <DataTable
+          :value="sortableOtRows"
+          data-key="id"
+          size="small"
+          scrollable
+          removable-sort
+          class="panel-table flex-fill"
+        >
+          <Column field="staffName" :header="t('interpreterColumn')" sortable>
+            <template #body="{ data: item }">
+              <div class="d-flex align-items-center gap-3">
+                <Avatar
+                  v-if="interpreterMap[item.staffId]"
+                  :label="interpreterMap[item.staffId].initials"
+                  shape="circle"
+                  class="staff-avatar"
+                  :style="staffAvatarStyle(interpreterMap[item.staffId], '2.125rem', '0.69rem')"
+                />
+                <span class="fw-semibold person-name">{{ item.staffName }}</span>
+              </div>
+            </template>
+          </Column>
+
+          <Column field="badgeLabel" :header="t('colType')" sortable>
+            <template #body="{ data: item }">
+              <Tag :value="item.badgeLabel" class="status-pill status-pill-xs px-3" :data-tone="item.kind" data-dot="false" />
+            </template>
+          </Column>
+
+          <Column field="sortDate" :header="t('colDate')" sortable>
+            <template #body="{ data: item }">
+              <span class="fw-medium cell-body">{{ item.dateLabel }}</span>
+            </template>
+          </Column>
+
+          <Column field="timeLabel" :header="t('timeSlot')" sortable>
+            <template #body="{ data: item }">
+              <span class="fw-semibold cell-strong">{{ item.timeLabel }}</span>
+            </template>
+          </Column>
+
+          <Column field="note" :header="t('colDetails')" sortable :pt="{ bodyCell: { class: 'cell-wrap cell-body' } }">
+            <template #body="{ data: item }">
+              {{ item.note }}
+            </template>
+          </Column>
+
+          <Column :header="t('action')">
+            <template #body="{ data: item }">
+              <Button size="small" class="btn-soft-primary table-action" :label="t('btnEdit')" @click="emit('open-shift', item.staffId)" />
+            </template>
+          </Column>
+
+          <template #empty>
+            <div class="text-center py-4 empty-cell">{{ t('emptyRows') }}</div>
+          </template>
+        </DataTable>
 
         <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
-          <span>{{ t('footerHint') }}</span>
+          <span><i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerHint') }}</span>
           <span class="fw-semibold footer-link">{{ t('viewFullSchedule') }}</span>
         </div>
       </div>
@@ -123,13 +151,21 @@ const quotaSummary = computed(() => {
     <div class="col-12 col-xl-4">
       <div class="panel-card h-100">
         <div class="panel-header d-flex align-items-center px-3">
-          <h3 class="fw-bold mb-0 panel-heading">{{ t('panelTitle') }}</h3>
+          <h3 class="fw-bold mb-0 panel-heading d-flex align-items-center gap-2">
+            <span class="cz-section-icon cz-section-icon-sm" data-tone="primary" aria-hidden="true">
+              <i class="bi bi-bar-chart-steps"></i>
+            </span>
+            <span>{{ t('panelTitle') }}</span>
+          </h3>
         </div>
 
         <div class="d-grid gap-4 p-3">
           <div class="soft-box rounded-3 p-3">
             <div class="d-flex align-items-center justify-content-between gap-2 mb-3" style="font-size: 0.75rem">
-              <span class="fw-semibold cell-strong">{{ t('quotaTitle') }}</span>
+              <span class="fw-semibold cell-strong d-inline-flex align-items-center gap-2">
+                <i class="bi bi-speedometer2 text-primary" aria-hidden="true"></i>
+                <span>{{ t('quotaTitle') }}</span>
+              </span>
               <span class="fw-bold accent-text">
                 {{
                   t('quotaValue', {
@@ -150,7 +186,10 @@ const quotaSummary = computed(() => {
           </div>
 
           <div>
-            <div class="fw-bold mb-3 section-heading">{{ t('timelineTitle') }}</div>
+            <div class="fw-bold mb-3 section-heading d-flex align-items-center gap-2">
+              <i class="bi bi-calendar-range text-primary" aria-hidden="true"></i>
+              <span>{{ t('timelineTitle') }}</span>
+            </div>
             <div class="timeline-grid">
               <span></span>
               <div class="position-relative fw-medium timeline-axis" aria-hidden="true">
@@ -183,7 +222,10 @@ const quotaSummary = computed(() => {
           </div>
 
           <div class="soft-box rounded-3 p-3">
-            <div class="fw-bold mb-2 policy-heading">{{ t('policyTitle') }}</div>
+            <div class="fw-bold mb-2 policy-heading d-flex align-items-center gap-2">
+              <i class="bi bi-shield-check text-primary" aria-hidden="true"></i>
+              <span>{{ t('policyTitle') }}</span>
+            </div>
             <ul class="list-unstyled d-grid gap-2 mb-0 policy-list">
               <li>{{ t('policy1') }}</li>
               <li>{{ t('policy2') }}</li>
@@ -205,11 +247,17 @@ const quotaSummary = computed(() => {
 .footer-link { color: var(--bs-primary, #4f46e5); font-size: 0.75rem; }
 .soft-box { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
 
-.panel-table { border-collapse: collapse; font-size: 0.75rem; }
-.panel-table th { padding: 0.7rem 0.875rem; border-block: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-muted, #f1f5f9); color: var(--cz-text-muted, #64748b); font-weight: 600; white-space: nowrap; }
-.panel-table td { height: 4.25rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); white-space: nowrap; }
-.panel-table td.cell-wrap { min-width: 14.5rem; white-space: normal; }
-.panel-table :is(th, td):first-child { padding-left: 1.25rem; }
+.panel-table {
+  display: flex;
+  flex-direction: column;
+  font-size: 0.75rem;
+}
+.panel-table :deep(.p-datatable-table) { width: 100%; border-collapse: collapse; }
+.panel-table :deep(.p-datatable-thead > tr > th) { padding: 0.7rem 0.875rem; border-block: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-muted, #f1f5f9); color: var(--cz-text-muted, #64748b); font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
+.panel-table :deep(.p-datatable-tbody > tr > td) { height: 4.25rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); white-space: nowrap; vertical-align: middle; }
+.panel-table :deep(.p-datatable-tbody > tr > td.cell-wrap) { min-width: 14.5rem; white-space: normal; }
+.panel-table :deep(.p-datatable-thead > tr > th:first-child),
+.panel-table :deep(.p-datatable-tbody > tr > td:first-child) { padding-left: 1.25rem; }
 .table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }
 
 .person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
```

</details>

<details>
<summary><code>interpreter-management/LeaveTabPanel.vue</code> [MOD] (+96 / -55)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/LeaveTabPanel.vue b/src/examples/customize/interpreter-management/LeaveTabPanel.vue
index e0f3441..72091e0 100644
--- a/src/examples/customize/interpreter-management/LeaveTabPanel.vue
+++ b/src/examples/customize/interpreter-management/LeaveTabPanel.vue
@@ -1,6 +1,9 @@
 <script setup>
+import { computed } from 'vue'
 import Avatar from 'primevue/avatar'
 import Button from 'primevue/button'
+import Column from 'primevue/column'
+import DataTable from 'primevue/datatable'
 import Tag from 'primevue/tag'
 import { createTranslator } from '../shared/customizeLocale'
 import { staffAvatarStyle } from '../shared/scheduleData'
@@ -8,13 +11,21 @@ import { staffAvatarStyle } from '../shared/scheduleData'
 const t = createTranslator('LeaveTabPanel')
 
 // === Props & Events ===
-defineProps({
+const props = defineProps({
   interpreterMap: { type: Object, required: true },
   approvedLeaves: { type: Array, required: true },
   totalStaffCount: { type: Number, required: true },
 })
 
 const emit = defineEmits(['open-shift'])
+
+const sortableLeaves = computed(() =>
+  props.approvedLeaves.map(item => ({
+    ...item,
+    staffName: props.interpreterMap[item.staffId]?.name || '',
+    sortDate: item.dateKey || item.dateLabel || '',
+  })),
+)
 </script>
 
 <template>
@@ -24,57 +35,73 @@ const emit = defineEmits(['open-shift'])
       <div class="panel-card h-100 d-flex flex-column">
         <slot name="tabs" />
 
-        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading">
-          {{ t('heading', { count: approvedLeaves.length }) }}
+        <h3 class="fw-bold mb-0 px-3 py-3 panel-heading d-flex align-items-center gap-2">
+          <span class="cz-section-icon cz-section-icon-sm" data-tone="holiday" aria-hidden="true">
+            <i class="bi bi-calendar-x"></i>
+          </span>
+          <span>{{ t('heading', { count: approvedLeaves.length }) }}</span>
         </h3>
 
-        <div class="table-responsive flex-fill">
-          <table class="panel-table w-100 mb-0">
-            <thead>
-              <tr>
-                <th>{{ t('interpreterColumn') }}</th>
-                <th>{{ t('colLeaveType') }}</th>
-                <th>{{ t('colDate') }}</th>
-                <th>{{ t('colScheduleStatus') }}</th>
-                <th>{{ t('colNote') }}</th>
-                <th>{{ t('action') }}</th>
-              </tr>
-            </thead>
-            <tbody>
-              <tr v-for="item in approvedLeaves" :key="item.id">
-                <td>
-                  <div class="d-flex align-items-center gap-3">
-                    <Avatar
-                      v-if="interpreterMap[item.staffId]"
-                      :label="interpreterMap[item.staffId].initials"
-                      shape="circle"
-                      class="staff-avatar"
-                      :style="staffAvatarStyle(interpreterMap[item.staffId], '2.125rem', '0.69rem')"
-                    />
-                    <span class="fw-semibold person-name">{{ interpreterMap[item.staffId]?.name }}</span>
-                  </div>
-                </td>
-                <td>
-                  <Tag :value="item.leaveType" class="status-pill status-pill-xs px-3" data-tone="leave" data-dot="false" />
-                </td>
-                <td class="fw-medium cell-body">{{ item.dateLabel }}</td>
-                <td>
-                  <Tag :value="`● ${item.scheduleStatus}`" class="status-pill px-3" data-tone="neutral" data-variant="soft" data-dot="false" />
-                </td>
-                <td class="cell-wrap cell-body">{{ item.note }}</td>
-                <td>
-                  <Button size="small" class="btn-soft-primary table-action" :label="t('btnEdit')" @click="emit('open-shift', item.staffId)" />
-                </td>
-              </tr>
-              <tr v-if="!approvedLeaves.length">
-                <td colspan="6" class="text-center py-4 empty-cell">{{ t('emptyRows') }}</td>
-              </tr>
-            </tbody>
-          </table>
-        </div>
+        <DataTable
+          :value="sortableLeaves"
+          data-key="id"
+          size="small"
+          scrollable
+          removable-sort
+          class="panel-table flex-fill"
+        >
+          <Column field="staffName" :header="t('interpreterColumn')" sortable>
+            <template #body="{ data: item }">
+              <div class="d-flex align-items-center gap-3">
+                <Avatar
+                  v-if="interpreterMap[item.staffId]"
+                  :label="interpreterMap[item.staffId].initials"
+                  shape="circle"
+                  class="staff-avatar"
+                  :style="staffAvatarStyle(interpreterMap[item.staffId], '2.125rem', '0.69rem')"
+                />
+                <span class="fw-semibold person-name">{{ item.staffName }}</span>
+              </div>
+            </template>
+          </Column>
+
+          <Column field="leaveType" :header="t('colLeaveType')" sortable>
+            <template #body="{ data: item }">
+              <Tag :value="item.leaveType" class="status-pill status-pill-xs px-3" data-tone="leave" data-dot="false" />
+            </template>
+          </Column>
+
+          <Column field="sortDate" :header="t('colDate')" sortable>
+            <template #body="{ data: item }">
+              <span class="fw-medium cell-body">{{ item.dateLabel }}</span>
+            </template>
+          </Column>
+
+          <Column field="scheduleStatus" :header="t('colScheduleStatus')" sortable>
+            <template #body="{ data: item }">
+              <Tag :value="`● ${item.scheduleStatus}`" class="status-pill px-3" data-tone="neutral" data-variant="soft" data-dot="false" />
+            </template>
+          </Column>
+
+          <Column field="note" :header="t('colNote')" sortable :pt="{ bodyCell: { class: 'cell-wrap cell-body' } }">
+            <template #body="{ data: item }">
+              {{ item.note }}
+            </template>
+          </Column>
+
+          <Column :header="t('action')">
+            <template #body="{ data: item }">
+              <Button size="small" class="btn-soft-primary table-action" :label="t('btnEdit')" @click="emit('open-shift', item.staffId)" />
+            </template>
+          </Column>
+
+          <template #empty>
+            <div class="text-center py-4 empty-cell">{{ t('emptyRows') }}</div>
+          </template>
+        </DataTable>
 
         <div class="panel-footer d-flex align-items-center justify-content-between flex-wrap gap-2 px-3 py-2">
-          <span>{{ t('footerHint') }}</span>
+          <span><i class="bi bi-info-circle me-1" aria-hidden="true"></i>{{ t('footerHint') }}</span>
           <span class="fw-semibold footer-link">{{ t('viewFullSchedule') }}</span>
         </div>
       </div>
@@ -84,7 +111,12 @@ const emit = defineEmits(['open-shift'])
     <div class="col-12 col-xl-4">
       <div class="panel-card h-100">
         <div class="panel-header d-flex align-items-center px-3">
-          <h3 class="fw-bold mb-0 panel-heading">{{ t('overviewTitle') }}</h3>
+          <h3 class="fw-bold mb-0 panel-heading d-flex align-items-center gap-2">
+            <span class="cz-section-icon cz-section-icon-sm" data-tone="holiday" aria-hidden="true">
+              <i class="bi bi-calendar2-week"></i>
+            </span>
+            <span>{{ t('overviewTitle') }}</span>
+          </h3>
         </div>
 
         <div class="d-grid gap-3 p-3">
@@ -116,7 +148,10 @@ const emit = defineEmits(['open-shift'])
           </div>
 
           <div class="soft-box rounded-3 p-3">
-            <div class="fw-bold mb-2 sync-heading">{{ t('syncTitle') }}</div>
+            <div class="fw-bold mb-2 sync-heading d-flex align-items-center gap-2">
+              <i class="bi bi-arrow-repeat text-primary" aria-hidden="true"></i>
+              <span>{{ t('syncTitle') }}</span>
+            </div>
             <ul class="list-unstyled d-grid gap-2 mb-3 sync-list">
               <li>{{ t('syncBullet1') }}</li>
               <li>{{ t('syncBullet2') }}</li>
@@ -137,11 +172,17 @@ const emit = defineEmits(['open-shift'])
 .footer-link { color: var(--bs-primary, #4f46e5); font-size: 0.75rem; }
 .soft-box { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-subtle, #f8fafc); }
 
-.panel-table { border-collapse: collapse; font-size: 0.75rem; }
-.panel-table th { padding: 0.7rem 0.875rem; border-block: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-muted, #f1f5f9); color: var(--cz-text-muted, #64748b); font-weight: 600; white-space: nowrap; }
-.panel-table td { height: 4.25rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); white-space: nowrap; }
-.panel-table td.cell-wrap { min-width: 9rem; white-space: normal; }
-.panel-table :is(th, td):first-child { padding-left: 1.25rem; }
+.panel-table {
+  display: flex;
+  flex-direction: column;
+  font-size: 0.75rem;
+}
+.panel-table :deep(.p-datatable-table) { width: 100%; border-collapse: collapse; }
+.panel-table :deep(.p-datatable-thead > tr > th) { padding: 0.7rem 0.875rem; border-block: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg-muted, #f1f5f9); color: var(--cz-text-muted, #64748b); font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
+.panel-table :deep(.p-datatable-tbody > tr > td) { height: 4.25rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid var(--cz-bg-muted, #f1f5f9); white-space: nowrap; vertical-align: middle; }
+.panel-table :deep(.p-datatable-tbody > tr > td.cell-wrap) { min-width: 9rem; white-space: normal; }
+.panel-table :deep(.p-datatable-thead > tr > th:first-child),
+.panel-table :deep(.p-datatable-tbody > tr > td:first-child) { padding-left: 1.25rem; }
 .table-action.p-button { padding: 0.35rem 1rem; border-radius: 0.375rem; font-size: 0.69rem; font-weight: 600; }
 
 .person-name { color: var(--cz-text, #0f172a); font-size: 0.8rem; }
```

</details>

</details>

## 2026-12-22: หน้า Report & Feedback: เปิด Sort ครบทุกคอลัมน์, เพิ่มไอคอนหัวข้อ และใช้ useToast()

Commit: `763a858..256208b` · รวม `+127 / -53` (8 ไฟล์)

**ไฟล์ที่เปลี่ยน (8 ไฟล์)**

- `interpreter-report/InterpreterReport.vue` (`+24 / -8`)
- `interpreter-report/ReportHoursTable.vue` (`+11 / -3`)
- `interpreter-report/ReportInsightPanel.vue` (`+9 / -2`)
- `interpreter-report/reportMetrics.js` (`+16 / -3`)
- `interpreter-feedback/InterpreterFeedback.vue` (`+9 / -12`)
- `interpreter-feedback/FeedbackTable.vue` (`+29 / -14`)
- `interpreter-feedback/FeedbackCriteriaPanel.vue` (`+19 / -6`)
- `interpreter-feedback/FeedbackCommentsPanel.vue` (`+10 / -5`)

**มีอะไรใหม่**

- เพิ่มค่า sort เชิงตัวเลข/ข้อความใน reportMetrics.js ครบทั้ง 4 ช่วงเวลา (รายวัน, รายสัปดาห์, รายเดือน, ทั้งหมด) และเปิด sortable + removable-sort ใน ReportHoursTable และ FeedbackTable
- เพิ่มไอคอนหัวข้อ (.cz-section-icon) ให้การ์ดตาราง, กราฟแท่ง, แผงสรุป, คะแนนรายด้าน และความคิดเห็นล่าสุด
- เปลี่ยนการแจ้งเตือนหลังส่งออก CSV / ย้ายคิว เป็น useToast()

**ต้องแก้ฝั่งเว็บ:** ไม่ต้องแก้ฝั่งเว็บ

<details>
<summary>ดู Git Diff รายไฟล์ (+127 / -53 · 8 ไฟล์)</summary>

<details>
<summary><code>interpreter-report/InterpreterReport.vue</code> [MOD] (+24 / -8)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/InterpreterReport.vue b/src/examples/customize/interpreter-report/InterpreterReport.vue
index f4c1b6d..b3e4b6f 100644
--- a/src/examples/customize/interpreter-report/InterpreterReport.vue
+++ b/src/examples/customize/interpreter-report/InterpreterReport.vue
@@ -1,8 +1,8 @@
 <script setup>
-import { computed } from 'vue'
+import { computed, watch } from 'vue'
 import Card from 'primevue/card'
-import Message from 'primevue/message'
 import Skeleton from 'primevue/skeleton'
+import { useToast } from 'primevue/usetoast'
 import { createTranslator } from '../shared/customizeLocale.js'
 import InterpreterActionsDrawer from './InterpreterActionsDrawer.vue'
 import ReportChart from './ReportChart.vue'
@@ -23,6 +23,7 @@ const props = defineProps({
 })
 
 const t = createTranslator('InterpreterReport')
+const toast = useToast()
 
 // === สถานะและตัวควบคุมจาก Composable ===
 const { state, views, actions } = useInterpreterReport({ initialPeriod: props.initialPeriod })
@@ -30,6 +31,18 @@ const { period, selectedIds, feedbackMessage, drawerVisible } = state
 const { report, canPrev, canNext, interpreterOptions, activePersonSummary, activePersonQueues } = views
 const { shiftRange, setSelectedIds, openDrawer, reassignQueue, balanceSchedule, handleQuickAction, exportCsv } = actions
 
+// แจ้งเตือนผลการทำงานของรายงานผ่าน PrimeVue Toast
+watch(feedbackMessage, (message) => {
+  if (!message) return
+  toast.add({
+    severity: 'success',
+    summary: t('toastSuccess'),
+    detail: message,
+    life: 3200,
+  })
+  feedbackMessage.value = ''
+})
+
 // สร้างฟังก์ชันใหม่ทุกครั้งที่รายงานเปลี่ยน เพื่อให้ ReportChart วาดกราฟใหม่
 const barOption = computed(() => {
   const chart = report.value.barChart
@@ -123,10 +136,6 @@ const barOption = computed(() => {
         @balance="balanceSchedule"
       />
 
-      <Message v-if="feedbackMessage" severity="success" closable @close="feedbackMessage = ''">
-        {{ feedbackMessage }}
-      </Message>
-
       <div class="report-main-grid">
         <div class="min-w-0">
           <ReportHoursTable :table="report.table" @manage-person="openDrawer" />
@@ -135,8 +144,15 @@ const barOption = computed(() => {
         <div class="report-side-col d-grid gap-3 align-content-start min-w-0">
           <Card class="border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
             <template #content>
-              <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ report.barChart.title }}</h3>
-              <p class="text-body-secondary mb-2" style="font-size: 0.72rem">{{ report.barChart.subtitle }}</p>
+              <div class="d-flex align-items-start gap-2 mb-2">
+                <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
+                  <i class="bi bi-bar-chart-line"></i>
+                </span>
+                <div class="min-w-0">
+                  <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ report.barChart.title }}</h3>
+                  <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ report.barChart.subtitle }}</p>
+                </div>
+              </div>
               <ReportChart :build-option="barOption" :aria-label="report.barChart.ariaLabel" height="20.5rem" />
             </template>
           </Card>
```

</details>

<details>
<summary><code>interpreter-report/ReportHoursTable.vue</code> [MOD] (+11 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/ReportHoursTable.vue b/src/examples/customize/interpreter-report/ReportHoursTable.vue
index 46e53b7..d562d73 100644
--- a/src/examples/customize/interpreter-report/ReportHoursTable.vue
+++ b/src/examples/customize/interpreter-report/ReportHoursTable.vue
@@ -44,9 +44,14 @@ const columnPt = (align) => ({
   <Card class="report-table-card h-100 border shadow-none rounded-3 overflow-hidden" :pt="{ body: { class: 'p-0 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
     <template #content>
       <div class="report-card-header d-flex align-items-start justify-content-between gap-2 px-3 px-sm-4 pt-3 pb-3">
-        <div class="min-w-0">
-          <h3 class="report-card-title fw-bold mb-1">{{ table.title }}</h3>
-          <p class="report-card-sub mb-0">{{ table.subtitle }}</p>
+        <div class="d-flex align-items-start gap-2 min-w-0">
+          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
+            <i class="bi bi-table"></i>
+          </span>
+          <div class="min-w-0">
+            <h3 class="report-card-title fw-bold mb-1">{{ table.title }}</h3>
+            <p class="report-card-sub mb-0">{{ table.subtitle }}</p>
+          </div>
         </div>
         <span class="report-count-tag border rounded-2 fw-semibold text-nowrap px-2 py-1 flex-shrink-0">
           {{ table.tag }}
@@ -58,12 +63,15 @@ const columnPt = (align) => ({
         data-key="id"
         size="small"
         scrollable
+        removable-sort
         class="report-table flex-fill"
       >
         <Column
           v-for="column in table.columns"
           :key="column.field"
           :field="column.field"
+          :sort-field="`sort.${column.field}`"
+          :sortable="column.sortable !== false"
           :header="column.header"
           :pt="columnPt(column.align)"
         >
```

</details>

<details>
<summary><code>interpreter-report/ReportInsightPanel.vue</code> [MOD] (+9 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/ReportInsightPanel.vue b/src/examples/customize/interpreter-report/ReportInsightPanel.vue
index 9769829..c6ccf13 100644
--- a/src/examples/customize/interpreter-report/ReportInsightPanel.vue
+++ b/src/examples/customize/interpreter-report/ReportInsightPanel.vue
@@ -27,8 +27,15 @@ const segments = computed(() => (props.insight.groups || []).filter((group) => g
 <template>
   <Card class="h-100 border shadow-none rounded-3" :pt="{ body: { class: 'p-3 h-100' } }">
     <template #content>
-      <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ insight.title }}</h3>
-      <p class="text-body-secondary mb-2" style="font-size: 0.72rem">{{ insight.subtitle }}</p>
+      <div class="d-flex align-items-start gap-2 mb-2">
+        <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="info" aria-hidden="true">
+          <i class="bi bi-pie-chart"></i>
+        </span>
+        <div class="min-w-0">
+          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ insight.title }}</h3>
+          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">{{ insight.subtitle }}</p>
+        </div>
+      </div>
       <ReportMarkLegend v-if="insight.chart?.ref" :marks="[insight.chart.ref]" />
 
       <!-- รายวัน: แถบสัดส่วน 3 ระดับ + การ์ดสรุป -->
```

</details>

<details>
<summary><code>interpreter-report/reportMetrics.js</code> [MOD] (+16 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/reportMetrics.js b/src/examples/customize/interpreter-report/reportMetrics.js
index 3f88fcb..f8e5a3d 100644
--- a/src/examples/customize/interpreter-report/reportMetrics.js
+++ b/src/examples/customize/interpreter-report/reportMetrics.js
@@ -226,13 +226,22 @@ function buildDailyReport(people, { dayIndex, adjustments = {}, locale }) {
     { field: 'hours', header: isDefaultDay ? t('colHoursToday', null, locale) : t('colHoursWork', null, locale), align: 'center' },
     { field: 'ratio', header: t('colRatio8h', null, locale) },
     { field: 'status', header: t('colStatus', null, locale) },
-    { field: 'action', header: t('manage', null, locale), align: 'center', exportable: false },
+    { field: 'action', header: t('manage', null, locale), align: 'center', exportable: false, sortable: false },
   ]
 
   const tableRows = rows.map((row) => {
     const ratio = Math.round(workloadPercent(row.hours, thresholds.hoursPerDay))
+    const statusRank = row.onLeave ? -1 : row.tone === 'high' ? 3 : row.tone === 'normal' ? 2 : 1
     return {
       id: row.id,
+      sort: {
+        person: row.person.name,
+        shift: row.shift.text,
+        queues: row.queues,
+        hours: row.hours,
+        ratio,
+        status: statusRank,
+      },
       cells: {
         person: personCell(row.person),
         shift: { kind: 'tag', text: row.shift.text, className: row.shift.className },
@@ -387,14 +396,16 @@ function buildWeeklyReport(people, { locale }) {
 
   const tableRows = rows.map((row) => {
     const cells = { person: personCell(row.person) }
+    const sort = { person: row.person.name, total: row.total, wl: row.wl }
     row.days.forEach((hours, index) => {
+      sort[`d${index}`] = hours == null ? -1 : hours
       cells[`d${index}`] = hours == null
         ? { kind: 'chip', text: t('leaveShort', null, locale), tone: 'low', compact: true }
         : { kind: 'chip', text: formatNumber(hours), tone: dailyTone(hours), compact: true }
     })
     cells.total = { kind: 'strong', text: formatHours(row.total, 1, locale) }
     cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: row.tone, wide: true }
-    return { id: row.id, cells }
+    return { id: row.id, sort, cells }
   })
 
   const footerCells = {}
@@ -484,13 +495,15 @@ function periodTable(rows, { partHeaders, totalHeader, digits, footerLabel, work
 
   const tableRows = rows.map((row) => {
     const cells = { person: personCell(row.person) }
+    const sort = { person: row.person.name, total: row.total, avg: row.avgPerDay, wl: row.wl }
     row.parts.forEach((hours, index) => {
+      sort[`p${index}`] = hours
       cells[`p${index}`] = { kind: 'text', text: formatNumber(hours, digits) }
     })
     cells.total = { kind: 'strong', text: formatHours(row.total, digits, locale) }
     cells.avg = { kind: 'chip', text: formatHours(row.avgPerDay, 2, locale), tone: dailyTone(row.avgPerDay) }
     cells.wl = { kind: 'chip', text: formatPercent(row.wl), tone: wlTone(row.wl) }
-    return { id: row.id, cells }
+    return { id: row.id, sort, cells }
   })
 
   const footerCells = {}
```

</details>

<details>
<summary><code>interpreter-feedback/InterpreterFeedback.vue</code> [MOD] (+9 / -12)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
index d33cf24..362d62e 100644
--- a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
+++ b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
@@ -1,8 +1,8 @@
 <script setup>
 import { computed, ref } from 'vue'
 import Button from 'primevue/button'
-import Message from 'primevue/message'
 import Skeleton from 'primevue/skeleton'
+import { useToast } from 'primevue/usetoast'
 import { createTranslator, pickLocale } from '../shared/customizeLocale.js'
 import { staff } from '../shared/scheduleData.js'
 import '../shared/tokens.css'
@@ -27,21 +27,17 @@ const props = defineProps({
 })
 
 const t = createTranslator('InterpreterFeedback')
+const toast = useToast()
 
-// === สถานะเดือนที่เลือกและข้อความแจ้งเตือน ===
+// === สถานะเดือนที่เลือกและข้อมูลล่าม ===
 const staffById = Object.fromEntries(staff.map(person => [person.id, person]))
 const monthIndex = ref(props.initialMonthIndex)
-const lastExport = ref(null)
 
 const currentMonth = computed(() => props.months[monthIndex.value] ?? props.months[0] ?? feedbackMonths[defaultFeedbackMonthIndex])
 const currentMonthLabel = computed(() => localizeFeedbackMonthLabel(currentMonth.value))
 const canPrev = computed(() => monthIndex.value > 0)
 const canNext = computed(() => monthIndex.value < props.months.length - 1)
 
-const noticeMessage = computed(() => (
-  lastExport.value ? t('exportNotice', lastExport.value) : ''
-))
-
 const enrichedRows = computed(() =>
   currentMonth.value.rows
     .map(row => ({ ...row, person: staffById[row.staffId] }))
@@ -67,7 +63,12 @@ function exportCsv() {
   link.download = fileName
   link.click()
   URL.revokeObjectURL(url)
-  lastExport.value = { fileName, count: enrichedRows.value.length }
+  toast.add({
+    severity: 'success',
+    summary: t('toastSuccess'),
+    detail: t('exportNotice', { fileName, count: enrichedRows.value.length }),
+    life: 3200,
+  })
 }
 </script>
 
@@ -182,10 +183,6 @@ function exportCsv() {
         </Button>
       </div>
 
-      <Message v-if="noticeMessage" severity="success" closable @close="lastExport = null">
-        {{ noticeMessage }}
-      </Message>
-
       <!-- ตารางสรุปรายบุคคล + แผงคะแนนรายด้านและความคิดเห็นล่าสุด -->
       <div class="feedback-main-grid">
         <div class="min-w-0">
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackTable.vue</code> [MOD] (+29 / -14)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackTable.vue b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
index 0e3b726..f649fa0 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackTable.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackTable.vue
@@ -21,6 +21,15 @@ const t = createTranslator('FeedbackTable')
 
 const monthLabel = computed(() => localizeFeedbackMonthLabel(props.month))
 
+const sortableRows = computed(() =>
+  props.rows.map(row => ({
+    ...row,
+    staffName: row.person?.name || '',
+    localizedStrength: localizeFeedbackTag(row.topStrength),
+    localizedImprovement: row.topImprovement ? localizeFeedbackTag(row.topImprovement) : '',
+  })),
+)
+
 const centerPt = {
   headerCell: { class: 'text-center' },
   columnHeaderContent: { class: 'justify-content-center' },
@@ -35,11 +44,16 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
   <Card class="feedback-table-card h-100 border shadow-none rounded-3 overflow-hidden" :pt="{ body: { class: 'p-0 h-100' }, content: { class: 'h-100 d-flex flex-column' } }">
     <template #content>
       <div class="d-flex align-items-start justify-content-between gap-2 px-3 px-sm-4 pt-3 pb-3">
-        <div class="min-w-0">
-          <h3 class="feedback-card-title fw-bold mb-1">{{ t('title', { month: monthLabel }) }}</h3>
-          <p class="feedback-card-sub mb-0">
-            {{ t('subtitle') }}
-          </p>
+        <div class="d-flex align-items-start gap-2 min-w-0">
+          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
+            <i class="bi bi-award"></i>
+          </span>
+          <div class="min-w-0">
+            <h3 class="feedback-card-title fw-bold mb-1">{{ t('title', { month: monthLabel }) }}</h3>
+            <p class="feedback-card-sub mb-0">
+              {{ t('subtitle') }}
+            </p>
+          </div>
         </div>
         <span class="feedback-count-tag border rounded-2 fw-semibold text-nowrap px-2 py-1 flex-shrink-0">
           {{ t('totalEvaluations', { count: month.totalReviews }) }}
@@ -47,13 +61,14 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
       </div>
 
       <DataTable
-        :value="rows"
+        :value="sortableRows"
         data-key="staffId"
         size="small"
         scrollable
+        removable-sort
         class="feedback-table flex-fill"
       >
-        <Column field="staffId" :header="t('interpreter')">
+        <Column field="staffName" :header="t('interpreter')" sortable>
           <template #body="{ data }">
             <div class="d-flex align-items-center gap-2 text-nowrap">
               <Avatar
@@ -71,7 +86,7 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
           </template>
         </Column>
 
-        <Column field="avg" :header="t('avgScore')" :pt="centerPt">
+        <Column field="avg" :header="t('avgScore')" sortable :pt="centerPt">
           <template #body="{ data }">
             <span
               class="feedback-score-chip d-inline-flex align-items-center justify-content-center gap-1 border rounded-2 fw-bold text-nowrap py-1"
@@ -83,31 +98,31 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
           </template>
         </Column>
 
-        <Column field="accuracy" :header="t('accuracy')" :pt="centerPt">
+        <Column field="accuracy" :header="t('accuracy')" sortable :pt="centerPt">
           <template #body="{ data }">
             <span class="feedback-sub-score" :class="subScoreClass(data.accuracy)">{{ data.accuracy.toFixed(1) }}</span>
           </template>
         </Column>
 
-        <Column field="fluency" :header="t('fluency')" :pt="centerPt">
+        <Column field="fluency" :header="t('fluency')" sortable :pt="centerPt">
           <template #body="{ data }">
             <span class="feedback-sub-score" :class="subScoreClass(data.fluency)">{{ data.fluency.toFixed(1) }}</span>
           </template>
         </Column>
 
-        <Column field="terminology" :header="t('colTerminology')" :pt="centerPt">
+        <Column field="terminology" :header="t('colTerminology')" sortable :pt="centerPt">
           <template #body="{ data }">
             <span class="feedback-sub-score" :class="subScoreClass(data.terminology)">{{ data.terminology.toFixed(1) }}</span>
           </template>
         </Column>
 
-        <Column field="punctuality" :header="t('colPunctuality')" :pt="centerPt">
+        <Column field="punctuality" :header="t('colPunctuality')" sortable :pt="centerPt">
           <template #body="{ data }">
             <span class="feedback-sub-score" :class="subScoreClass(data.punctuality)">{{ data.punctuality.toFixed(1) }}</span>
           </template>
         </Column>
 
-        <Column field="topStrength" :header="t('topStrength')">
+        <Column field="localizedStrength" :header="t('topStrength')" sortable>
           <template #body="{ data }">
             <span class="feedback-tag-chip d-inline-block border rounded-2 tone-load-normal fw-semibold text-nowrap px-2 py-1">
               {{ localizeFeedbackTag(data.topStrength) }}
@@ -115,7 +130,7 @@ const subScoreClass = (score) => (score < 4.0 ? 'fw-semibold sub-score-low' : 'f
           </template>
         </Column>
 
-        <Column field="topImprovement" :header="t('colTopImprovement')">
+        <Column field="localizedImprovement" :header="t('colTopImprovement')" sortable>
           <template #body="{ data }">
             <span
               v-if="data.topImprovement"
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackCriteriaPanel.vue</code> [MOD] (+19 / -6)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackCriteriaPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackCriteriaPanel.vue
index 9f3cc7d..99ba1c6 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackCriteriaPanel.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackCriteriaPanel.vue
@@ -28,10 +28,17 @@ const scoreColor = (score) => scoreToneMeta[scoreTone(score)].solid
 <template>
   <Card class="feedback-criteria-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
     <template #content>
-      <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
-      <p class="text-body-secondary mb-3" style="font-size: 0.72rem">
-        {{ t('subtitle', { count: month.totalReviews, month: monthLabel }) }}
-      </p>
+      <div class="d-flex align-items-start gap-2 mb-3">
+        <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
+          <i class="bi bi-sliders2"></i>
+        </span>
+        <div class="min-w-0">
+          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
+          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
+            {{ t('subtitle', { count: month.totalReviews, month: monthLabel }) }}
+          </p>
+        </div>
+      </div>
 
       <div class="d-grid gap-2 pb-3 border-bottom">
         <div v-for="item in month.criteria" :key="item.key" class="d-flex align-items-center gap-3">
@@ -52,7 +59,10 @@ const scoreColor = (score) => scoreToneMeta[scoreTone(score)].solid
 
       <div class="pt-3 d-grid gap-3">
         <div>
-          <div class="fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-normal-text)">{{ t('topStrengthsTitle') }}</div>
+          <div class="d-flex align-items-center gap-1 fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-normal-text)">
+            <i class="bi bi-hand-thumbs-up-fill" aria-hidden="true"></i>
+            <span>{{ t('topStrengthsTitle') }}</span>
+          </div>
           <div class="d-flex flex-wrap gap-1">
             <span
               v-for="tag in month.topStrengthTags"
@@ -66,7 +76,10 @@ const scoreColor = (score) => scoreToneMeta[scoreTone(score)].solid
         </div>
 
         <div>
-          <div class="fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-high-text)">{{ t('topImprovementsTitle') }}</div>
+          <div class="d-flex align-items-center gap-1 fw-semibold mb-2" style="font-size: 0.74rem; color: var(--load-high-text)">
+            <i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
+            <span>{{ t('topImprovementsTitle') }}</span>
+          </div>
           <div class="d-flex flex-wrap gap-1">
             <span
               v-for="tag in month.topImprovementTags"
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackCommentsPanel.vue</code> [MOD] (+10 / -5)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
index 2fac312..61f7d19 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
@@ -21,11 +21,16 @@ const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className
   <Card class="feedback-comments-card border shadow-none rounded-3" :pt="{ body: { class: 'p-3' } }">
     <template #content>
       <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
-        <div>
-          <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
-          <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
-            {{ t('subtitle') }}
-          </p>
+        <div class="d-flex align-items-start gap-2 min-w-0">
+          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="info" aria-hidden="true">
+            <i class="bi bi-chat-quote"></i>
+          </span>
+          <div class="min-w-0">
+            <h3 class="fs-6 fw-semibold text-body-emphasis mb-1">{{ t('title') }}</h3>
+            <p class="text-body-secondary mb-0" style="font-size: 0.72rem">
+              {{ t('subtitle') }}
+            </p>
+          </div>
         </div>
         <span class="border rounded-2 tone-primary fw-semibold text-nowrap px-2 py-1" style="font-size: 0.7rem">
           {{ t('latestBadge', { shown: comments.length, total: totalReviews }) }}
```

</details>

</details>

## 2026-12-22: หน้า Evaluation & Schedule: ใช้ useToast() และเพิ่มไอคอนหัวข้อ/ตัวกรอง

Commit: `763a858..256208b` · รวม `+77 / -64` (5 ไฟล์)

**ไฟล์ที่เปลี่ยน (5 ไฟล์)**

- `interpreter-evaluation/InterpreterEvaluation.vue` (`+11 / -16`)
- `interpreter-evaluation/MeetingQueuePanel.vue` (`+8 / -3`)
- `interpreter-evaluation/EvaluationFormCard.vue` (`+33 / -13`)
- `appointment-calendar/AppointmentCalendar.vue` (`+13 / -29`)
- `schedule-filter-panel/ScheduleFilterPanel.vue` (`+12 / -3`)

**มีอะไรใหม่**

- เปลี่ยนแจ้งเตือนการส่งผลประเมินใน InterpreterEvaluation และเปลี่ยน custom toast ใน AppointmentCalendar มาใช้ PrimeVue useToast()
- เพิ่มไอคอนหัวข้อในคิวประเมิน, ฟอร์มประเมิน 4 ด้าน และแถบตัวกรอง ScheduleFilterPanel

**ต้องแก้ฝั่งเว็บ:** ไม่ต้องแก้ฝั่งเว็บ

<details>
<summary>ดู Git Diff รายไฟล์ (+77 / -64 · 5 ไฟล์)</summary>

<details>
<summary><code>interpreter-evaluation/InterpreterEvaluation.vue</code> [MOD] (+11 / -16)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue b/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
index 1e01bdd..e3279a0 100644
--- a/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
+++ b/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
@@ -1,7 +1,7 @@
 <script setup>
 import { computed, ref } from 'vue'
-import Message from 'primevue/message'
 import Skeleton from 'primevue/skeleton'
+import { useToast } from 'primevue/usetoast'
 import { createTranslator } from '../shared/customizeLocale.js'
 import { getLocalizedMeetingService } from '../shared/scheduleData.js'
 import '../shared/tokens.css'
@@ -19,22 +19,13 @@ const props = defineProps({
 const emit = defineEmits(['submit'])
 
 const t = createTranslator('InterpreterEvaluation')
+const toast = useToast()
 
 // === สถานะรายการประชุมและการส่งผลประเมิน ===
 const sessions = ref(props.initialSessions.map(item => ({ ...item, scores: { ...item.scores } })))
 const activeTab = ref('pending')
 const searchQuery = ref('')
 const selectedId = ref(sessions.value[0].id)
-const lastSubmitted = ref(null)
-
-const feedbackBanner = computed(() => (
-  lastSubmitted.value
-    ? t('submittedBanner', {
-        service: getLocalizedMeetingService(lastSubmitted.value.service),
-        staff: lastSubmitted.value.staffName,
-      })
-    : ''
-))
 
 const pendingCount = computed(() => sessions.value.filter(item => !item.evaluated).length)
 const evaluatedCount = computed(() => sessions.value.filter(item => item.evaluated).length)
@@ -84,7 +75,15 @@ function submitEvaluation(payload) {
   }
   const target = sessions.value[index]
   emit('submit', payload)
-  lastSubmitted.value = { service: target.service, staffName: target.staff.name }
+  toast.add({
+    severity: 'success',
+    summary: t('toastSuccess'),
+    detail: t('submittedBanner', {
+      service: getLocalizedMeetingService(target.service),
+      staff: target.staff.name,
+    }),
+    life: 3500,
+  })
 
   const nextPending = sessions.value.find(item => !item.evaluated)
   if (nextPending) {
@@ -178,10 +177,6 @@ function skipToNext() {
     </template>
 
     <template v-else>
-      <Message v-if="feedbackBanner" severity="success" class="mb-3" closable @close="lastSubmitted = null">
-        {{ feedbackBanner }}
-      </Message>
-
       <div class="eval-layout">
         <div class="min-w-0">
           <MeetingQueuePanel
```

</details>

<details>
<summary><code>interpreter-evaluation/MeetingQueuePanel.vue</code> [MOD] (+8 / -3)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue b/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue
index ae27e19..2d69897 100644
--- a/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue
+++ b/src/examples/customize/interpreter-evaluation/MeetingQueuePanel.vue
@@ -39,9 +39,14 @@ function averageScoreFor(session) {
 
 <template>
   <div class="evaluation-queue-panel queue-panel h-100 d-flex flex-column gap-3 p-3 p-xl-4">
-    <div>
-      <h2 class="queue-heading fw-bold mb-1" style="font-size: 1rem">{{ t('title') }}</h2>
-      <p class="queue-muted mb-0" style="font-size: 0.75rem">{{ t('subtitle') }}</p>
+    <div class="d-flex align-items-start gap-2">
+      <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="primary" aria-hidden="true">
+        <i class="bi bi-clipboard2-check"></i>
+      </span>
+      <div class="min-w-0">
+        <h2 class="queue-heading fw-bold mb-1" style="font-size: 1rem">{{ t('title') }}</h2>
+        <p class="queue-muted mb-0" style="font-size: 0.75rem">{{ t('subtitle') }}</p>
+      </div>
     </div>
 
     <SelectButton
```

</details>

<details>
<summary><code>interpreter-evaluation/EvaluationFormCard.vue</code> [MOD] (+33 / -13)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue b/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue
index 48cec96..3c9b44e 100644
--- a/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue
+++ b/src/examples/customize/interpreter-evaluation/EvaluationFormCard.vue
@@ -130,20 +130,30 @@ function submitForm() {
     <!-- Evaluation Form Card -->
     <form class="evaluation-form-card eval-card d-grid gap-3 p-3 p-xl-4" @submit.prevent="submitForm">
       <div class="eval-divider d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
-        <div>
-          <h3 class="eval-heading fw-bold mb-1" style="font-size: 1rem">{{ t('formTitle') }}</h3>
-          <p class="eval-muted mb-0" style="font-size: 0.75rem">
-            {{ t('formSubtitle') }}
-          </p>
+        <div class="d-flex align-items-start gap-2 min-w-0">
+          <span class="cz-section-icon" data-tone="pending" aria-hidden="true">
+            <i class="bi bi-star-half"></i>
+          </span>
+          <div class="min-w-0">
+            <h3 class="eval-heading fw-bold mb-1" style="font-size: 1rem">{{ t('formTitle') }}</h3>
+            <p class="eval-muted mb-0" style="font-size: 0.75rem">
+              {{ t('formSubtitle') }}
+            </p>
+          </div>
         </div>
         <Tag v-if="session.evaluated" :value="t('submittedTag')" class="status-pill px-3" data-tone="available" data-variant="soft" data-dot="false" />
       </div>
 
       <!-- ความพึงพอใจโดยรวม (คำนวณอัตโนมัติ) -->
       <div class="soft-box d-flex align-items-center justify-content-between flex-wrap gap-3 rounded-3 px-3 px-sm-4 py-3">
-        <div>
-          <div class="eval-heading fw-bold" style="font-size: 0.875rem">{{ t('overallTitle') }}</div>
-          <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ t('overallSubtitle') }}</div>
+        <div class="d-flex align-items-start gap-2">
+          <span class="cz-section-icon cz-section-icon-sm mt-1" data-tone="pending" aria-hidden="true">
+            <i class="bi bi-award"></i>
+          </span>
+          <div>
+            <div class="eval-heading fw-bold" style="font-size: 0.875rem">{{ t('overallTitle') }}</div>
+            <div class="eval-muted mt-1" style="font-size: 0.75rem">{{ t('overallSubtitle') }}</div>
+          </div>
         </div>
         <div class="d-flex flex-wrap align-items-center gap-3">
           <Rating :model-value="Math.round(overallScore)" readonly class="star-rating star-rating-lg" :aria-label="t('overallAria')">
@@ -156,7 +166,10 @@ function submitForm() {
 
       <!-- ประเมินรายด้าน 4 หัวข้อ -->
       <div>
-        <div class="section-label mb-2">{{ t('criteriaHeading') }}</div>
+        <div class="section-label d-flex align-items-center gap-2 mb-2">
+          <i class="bi bi-ui-checks-grid text-primary" aria-hidden="true"></i>
+          <span>{{ t('criteriaHeading') }}</span>
+        </div>
         <div class="row g-3">
           <div v-for="criterion in evaluationCriteria" :key="criterion.key" class="col-12 col-md-6">
             <div class="criterion-card h-100 rounded-3 px-3 py-3">
@@ -176,7 +189,10 @@ function submitForm() {
 
       <!-- จุดเด่นที่ประทับใจ -->
       <div>
-        <div class="section-label mb-2">{{ t('strengthsHeading') }}</div>
+        <div class="section-label d-flex align-items-center gap-2 mb-2">
+          <i class="bi bi-hand-thumbs-up" style="color: var(--load-normal-solid)" aria-hidden="true"></i>
+          <span>{{ t('strengthsHeading') }}</span>
+        </div>
         <div class="d-flex flex-wrap gap-2">
           <Button
             v-for="tag in strengthTags"
@@ -194,7 +210,10 @@ function submitForm() {
 
       <!-- สิ่งที่ควรปรับปรุง -->
       <div>
-        <div class="section-label mb-2">{{ t('improvementsHeading') }}</div>
+        <div class="section-label d-flex align-items-center gap-2 mb-2">
+          <i class="bi bi-lightbulb" style="color: var(--load-low-solid)" aria-hidden="true"></i>
+          <span>{{ t('improvementsHeading') }}</span>
+        </div>
         <div class="d-flex flex-wrap gap-2">
           <Button
             v-for="tag in improvementTags"
@@ -212,8 +231,9 @@ function submitForm() {
 
       <!-- ความคิดเห็นเพิ่มเติม (ตัวนับอักษรอยู่มุมขวาล่างของช่อง) -->
       <div>
-        <label class="section-label d-block mb-2" :for="`${uid}-comment`">
-          {{ t('commentHeading') }}
+        <label class="section-label d-flex align-items-center gap-2 mb-2" :for="`${uid}-comment`">
+          <i class="bi bi-chat-left-text text-primary" aria-hidden="true"></i>
+          <span>{{ t('commentHeading') }}</span>
         </label>
         <div class="position-relative">
           <Textarea
```

</details>

<details>
<summary><code>appointment-calendar/AppointmentCalendar.vue</code> [MOD] (+13 / -29)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/AppointmentCalendar.vue b/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
index 94ee993..08ca84b 100644
--- a/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
+++ b/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
@@ -3,6 +3,7 @@ import { computed, ref, watch } from 'vue'
 import Button from 'primevue/button'
 import SelectButton from 'primevue/selectbutton'
 import Skeleton from 'primevue/skeleton'
+import { useToast } from 'primevue/usetoast'
 import { createTranslator } from '../shared/customizeLocale'
 import '../shared/tokens.css'
 import AppointmentDetailsDialog from './AppointmentDetailsDialog.vue'
@@ -16,6 +17,7 @@ import { useCalendarSchedule } from './useCalendarSchedule'
 
 // === คำแปล 3 ภาษา (TH / EN / JA) ===
 const t = createTranslator('AppointmentCalendar')
+const toast = useToast()
 
 // === สถานะและข้อมูลจาก Composable ===
 const roleOptions = computed(() => [
@@ -67,7 +69,6 @@ const {
   rejectEntry,
   deleteEntry,
   dismissToast,
-  undoLastMove,
   undoDragStep,
   discardDragDraft,
   applyDragDraft,
@@ -76,6 +77,17 @@ const {
   applyAutoBalance,
 } = actions
 
+watch(toastMessage, (next) => {
+  if (!next) return
+  toast.add({
+    severity: 'success',
+    summary: next.title,
+    detail: next.subtitle,
+    life: 3500,
+  })
+  dismissToast()
+})
+
 watch(() => props.initialRole, next => {
   if (next && next !== roleMode.value) roleMode.value = next
 })
@@ -454,34 +466,6 @@ function deleteFromDetails(id) {
       :on-save="saveEntry"
       :role-mode="roleMode"
     />
-
-    <!-- Dark Slate Toast Notification -->
-    <div
-      v-if="toastMessage"
-      role="status"
-      aria-live="polite"
-      class="position-fixed bottom-0 end-0 m-3 d-flex align-items-center gap-3 rounded-3 bg-dark text-white px-3 py-2 shadow-lg border border-secondary-subtle"
-      style="z-index: 1080; max-width: 26rem"
-    >
-      <span class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success text-white flex-shrink-0" style="width: 1.5rem; height: 1.5rem">
-        <i class="bi bi-check2" aria-hidden="true"></i>
-      </span>
-      <div class="min-w-0 flex-fill">
-        <div class="fw-semibold" style="font-size: 0.82rem">{{ toastMessage.title }}</div>
-        <div class="text-white-50 text-truncate" style="font-size: 0.72rem">{{ toastMessage.subtitle }}</div>
-      </div>
-      <Button
-        v-if="toastMessage.canUndo"
-        size="small"
-        severity="secondary"
-        class="fw-semibold px-2 py-1 text-nowrap"
-        :label="t('undo')"
-        @click="undoLastMove"
-      />
-      <Button text rounded size="small" class="text-white-50 p-1" :aria-label="t('closeToast')" @click="dismissToast">
-        <template #icon><i class="bi bi-x-lg" aria-hidden="true"></i></template>
-      </Button>
-    </div>
     </template>
   </section>
 </template>
```

</details>

<details>
<summary><code>schedule-filter-panel/ScheduleFilterPanel.vue</code> [MOD] (+12 / -3)</summary>

```diff
diff --git a/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue b/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue
index fbb0fb3..1d5fced 100644
--- a/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue
+++ b/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue
@@ -143,7 +143,10 @@ function resetFilters() {
 
       <div class="filter-card d-grid gap-2 p-3">
         <div>
-          <label class="filter-heading d-block mb-2" :for="`${uid}-search`">{{ t('searchLabel') }}</label>
+          <label class="filter-heading d-flex align-items-center gap-1 mb-2" :for="`${uid}-search`">
+            <i class="bi bi-search" aria-hidden="true"></i>
+            <span>{{ t('searchLabel') }}</span>
+          </label>
           <IconField class="sidebar-search">
             <InputIcon class="bi bi-search" />
             <InputText
@@ -161,7 +164,10 @@ function resetFilters() {
 
         <div>
           <div class="d-flex align-items-center justify-content-between mb-2">
-            <span class="filter-heading">{{ t('statusHeading') }}</span>
+            <span class="filter-heading d-inline-flex align-items-center gap-1">
+              <i class="bi bi-funnel" aria-hidden="true"></i>
+              <span>{{ t('statusHeading') }}</span>
+            </span>
             <Button text size="small" :label="t('reset')" class="filter-link" @click="resetFilters" />
           </div>
           <div class="d-grid gap-2">
@@ -184,7 +190,10 @@ function resetFilters() {
 
         <div>
           <div class="d-flex align-items-center justify-content-between mb-2">
-            <span class="filter-heading">{{ t('staffHeading') }}</span>
+            <span class="filter-heading d-inline-flex align-items-center gap-1">
+              <i class="bi bi-people" aria-hidden="true"></i>
+              <span>{{ t('staffHeading') }}</span>
+            </span>
             <Button
               text
               size="small"
```

</details>

</details>

## 2026-12-22: ป้องกัน CSS จากเว็บปลายทางชนเลย์เอาต์การ์ด (section / article scoped lock)

Commit: `7e71b88..763a858` · รวม `+67 / -14` (18 ไฟล์)

**ไฟล์ที่เปลี่ยน (18 ไฟล์)**

- `interpreter-settings/InterpreterSettings.vue` (`+2 / -1`)
- `interpreter-settings/LunchSlotCard.vue` (`+5 / -1`)
- `interpreter-settings/SpecialHolidaysCard.vue` (`+5 / -1`)
- `interpreter-settings/ActingManagerCard.vue` (`+5 / -1`)
- `interpreter-settings/ProfileSettingsCard.vue` (`+6 / -1`)
- `appointment-calendar/AppointmentCalendar.vue` (`+3 / -1`)
- `appointment-calendar/CalendarOverviewView.vue` (`+8 / -1`)
- `interpreter-schedule/InterpreterSchedule.vue` (`+2 / -1`)
- `mini-calendar/MiniCalendar.vue` (`+5 / -0`)
- `schedule-filter-panel/ScheduleFilterPanel.vue` (`+4 / -0`)
- `schedule-kpi-cards/ScheduleKpiCards.vue` (`+4 / -0`)
- `interpreter-management/InterpreterManagement.vue` (`+3 / -1`)
- `interpreter-evaluation/InterpreterEvaluation.vue` (`+3 / -1`)
- `interpreter-report/InterpreterReport.vue` (`+2 / -1`)
- `interpreter-report/InterpreterActionsDrawer.vue` (`+1 / -1`)
- `interpreter-feedback/InterpreterFeedback.vue` (`+2 / -1`)
- `interpreter-feedback/FeedbackCommentsPanel.vue` (`+2 / -1`)
- `workspace-app-shell/WorkspaceAppShell.vue` (`+5 / -0`)

**มีอะไรใหม่**

- ล็อก display (flex column / grid / block) และ min-width: 0 ด้วย selector แบบเจาะจง (section.settings-card[data-v-...]) ครบทั้ง 18 ไฟล์
- ป้องกันปัญหา global CSS ของเว็บปลายทาง (เช่น section { display: flex; }) ทำให้ส่วนเนื้อหาและปุ่มบันทึกไปยืนคู่กันในบรรทัดเดียว

**ต้องแก้ฝั่งเว็บ:** ไม่ต้องแก้ฝั่งเว็บ (ช่วยป้องกันซ้อน 2 ชั้นคู่กับการเคลียร์ global CSS ในโปรเจกต์ปลายทาง)

<details>
<summary>ดู Git Diff รายไฟล์ (+67 / -14 · 18 ไฟล์)</summary>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index a5baed9..eb1bbc9 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -191,7 +191,8 @@ watch(() => props.loading, (isLoading, wasLoading) => {
 </template>
 
 <style scoped>
-.interpreter-settings {
+section.interpreter-settings {
+  display: grid;
   container-type: inline-size;
   container-name: settings-page;
   grid-template-columns: minmax(0, 1fr);
```

</details>

<details>
<summary><code>interpreter-settings/LunchSlotCard.vue</code> [MOD] (+5 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/LunchSlotCard.vue b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
index acb7005..176b0a6 100644
--- a/src/examples/customize/interpreter-settings/LunchSlotCard.vue
+++ b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
@@ -127,7 +127,11 @@ function savedRangeText(savedId) {
 </template>
 
 <style scoped>
-.settings-card {
+section.settings-card {
+  display: flex;
+  flex-direction: column;
+  width: 100%;
+  min-width: 0;
   border-color: var(--cz-border, #e2e8f0) !important;
   background: var(--cz-bg, #ffffff);
 }
```

</details>

<details>
<summary><code>interpreter-settings/SpecialHolidaysCard.vue</code> [MOD] (+5 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
index ea51f3c..0956d02 100644
--- a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
+++ b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
@@ -154,7 +154,11 @@ const localizedHolidays = computed(() =>
 </template>
 
 <style scoped>
-.settings-card {
+section.settings-card {
+  display: flex;
+  flex-direction: column;
+  width: 100%;
+  min-width: 0;
   border-color: var(--cz-border, #e2e8f0) !important;
   background: var(--cz-bg, #ffffff);
 }
```

</details>

<details>
<summary><code>interpreter-settings/ActingManagerCard.vue</code> [MOD] (+5 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ActingManagerCard.vue b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
index 44c8161..b951fa7 100644
--- a/src/examples/customize/interpreter-settings/ActingManagerCard.vue
+++ b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
@@ -295,7 +295,11 @@ const selectedStaffOption = computed(() =>
 </template>
 
 <style scoped>
-.settings-card {
+section.settings-card {
+  display: flex;
+  flex-direction: column;
+  width: 100%;
+  min-width: 0;
   border-color: var(--cz-border, #e2e8f0) !important;
   background: var(--cz-bg, #ffffff);
 }
```

</details>

<details>
<summary><code>interpreter-settings/ProfileSettingsCard.vue</code> [MOD] (+6 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
index 800206b..814ec9c 100644
--- a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
+++ b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
@@ -207,7 +207,12 @@ function handleFileChange(event) {
 </template>
 
 <style scoped>
-.settings-card {
+section.settings-card {
+  display: flex;
+  flex-direction: column;
+  justify-content: space-between;
+  width: 100%;
+  min-width: 0;
   border-color: var(--cz-border, #e2e8f0) !important;
   background: var(--cz-bg, #ffffff);
 }
```

</details>

<details>
<summary><code>appointment-calendar/AppointmentCalendar.vue</code> [MOD] (+3 / -1)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/AppointmentCalendar.vue b/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
index 0f183fa..94ee993 100644
--- a/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
+++ b/src/examples/customize/appointment-calendar/AppointmentCalendar.vue
@@ -493,7 +493,9 @@ function deleteFromDetails(id) {
   gap: 0.65rem;
   align-items: start;
 }
-.appointment-calendar {
+section.appointment-calendar {
+  display: block;
+  min-width: 0;
   container-type: inline-size;
   container-name: calendar;
 }
```

</details>

<details>
<summary><code>appointment-calendar/CalendarOverviewView.vue</code> [MOD] (+8 / -1)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/CalendarOverviewView.vue b/src/examples/customize/appointment-calendar/CalendarOverviewView.vue
index cbd4356..e2106e6 100644
--- a/src/examples/customize/appointment-calendar/CalendarOverviewView.vue
+++ b/src/examples/customize/appointment-calendar/CalendarOverviewView.vue
@@ -309,8 +309,15 @@ function daySummaryText(day) {
   gap: 1rem;
 }
 
+section.overview-week {
+  display: block;
+  min-width: 0;
+}
+
 /* === การ์ดตารางรายวันแต่ละวัน === */
-.overview-day-card {
+article.overview-day-card {
+  display: flex;
+  flex-direction: column;
   border: 1px solid var(--cz-border);
   border-radius: 0.625rem;
   background: var(--cz-bg);
```

</details>

<details>
<summary><code>interpreter-schedule/InterpreterSchedule.vue</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue b/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue
index 17e86b8..332235a 100644
--- a/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue
+++ b/src/examples/customize/interpreter-schedule/InterpreterSchedule.vue
@@ -239,7 +239,8 @@ function toggleSidebar() {
 </template>
 
 <style scoped>
-.interpreter-schedule-page {
+section.interpreter-schedule-page {
+  display: grid;
   grid-template-columns: minmax(0, 1fr);
   min-width: 0;
   container-type: inline-size;
```

</details>

<details>
<summary><code>mini-calendar/MiniCalendar.vue</code> [MOD] (+5 / -0)</summary>

```diff
diff --git a/src/examples/customize/mini-calendar/MiniCalendar.vue b/src/examples/customize/mini-calendar/MiniCalendar.vue
index 4d49512..25e47d5 100644
--- a/src/examples/customize/mini-calendar/MiniCalendar.vue
+++ b/src/examples/customize/mini-calendar/MiniCalendar.vue
@@ -252,6 +252,11 @@ function selectMonthIndex(monthIndex) {
 </template>
 
 <style scoped>
+section.mini-calendar-wrap {
+  display: block;
+  min-width: 0;
+}
+
 /* === การ์ดปฏิทิน: ขอบ #e2e8f0 มุม 12px === */
 .mini-card.p-card {
   border: 1px solid var(--cz-border, #e2e8f0);
```

</details>

<details>
<summary><code>schedule-filter-panel/ScheduleFilterPanel.vue</code> [MOD] (+4 / -0)</summary>

```diff
diff --git a/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue b/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue
index 1545923..fbb0fb3 100644
--- a/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue
+++ b/src/examples/customize/schedule-filter-panel/ScheduleFilterPanel.vue
@@ -217,6 +217,10 @@ function resetFilters() {
 </template>
 
 <style scoped>
+section.filter-panel-wrap {
+  display: block;
+  min-width: 0;
+}
 .filter-card {
   border: 1px solid var(--cz-border, #e2e8f0);
   border-radius: 0.75rem;
```

</details>

<details>
<summary><code>schedule-kpi-cards/ScheduleKpiCards.vue</code> [MOD] (+4 / -0)</summary>

```diff
diff --git a/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue b/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue
index 6e958d8..2e66af7 100644
--- a/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue
+++ b/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue
@@ -172,6 +172,10 @@ const progressPt = computed(() => (
 </template>
 
 <style scoped>
+section.schedule-kpi-section {
+  display: block;
+  min-width: 0;
+}
 .kpi-card { border: 1px solid var(--cz-border, #e2e8f0); background: var(--cz-bg, #fff); }
 .kpi-heading { color: var(--cz-text-muted, #64748b); font-size: 0.75rem; }
 .kpi-title { color: var(--cz-text-muted, #64748b); font-size: 0.75rem; font-weight: 500; }
```

</details>

<details>
<summary><code>interpreter-management/InterpreterManagement.vue</code> [MOD] (+3 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/InterpreterManagement.vue b/src/examples/customize/interpreter-management/InterpreterManagement.vue
index 92bb22f..32e79f0 100644
--- a/src/examples/customize/interpreter-management/InterpreterManagement.vue
+++ b/src/examples/customize/interpreter-management/InterpreterManagement.vue
@@ -242,7 +242,9 @@ function openDeleteDialog(person) {
 </template>
 
 <style scoped>
-.interpreter-management {
+section.interpreter-management {
+  display: block;
+  min-width: 0;
   container-type: inline-size;
   container-name: mgmt-page;
 }
```

</details>

<details>
<summary><code>interpreter-evaluation/InterpreterEvaluation.vue</code> [MOD] (+3 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue b/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
index bbae529..1e01bdd 100644
--- a/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
+++ b/src/examples/customize/interpreter-evaluation/InterpreterEvaluation.vue
@@ -210,7 +210,9 @@ function skipToNext() {
 </template>
 
 <style scoped>
-.interpreter-evaluation {
+section.interpreter-evaluation {
+  display: block;
+  min-width: 0;
   container-type: inline-size;
   container-name: eval-page;
 }
```

</details>

<details>
<summary><code>interpreter-report/InterpreterReport.vue</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/InterpreterReport.vue b/src/examples/customize/interpreter-report/InterpreterReport.vue
index 1da28b5..f4c1b6d 100644
--- a/src/examples/customize/interpreter-report/InterpreterReport.vue
+++ b/src/examples/customize/interpreter-report/InterpreterReport.vue
@@ -158,7 +158,8 @@ const barOption = computed(() => {
 </template>
 
 <style scoped>
-.interpreter-report {
+section.interpreter-report {
+  display: grid;
   container-type: inline-size;
   grid-template-columns: minmax(0, 1fr);
   min-width: 0;
```

</details>

<details>
<summary><code>interpreter-report/InterpreterActionsDrawer.vue</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-report/InterpreterActionsDrawer.vue b/src/examples/customize/interpreter-report/InterpreterActionsDrawer.vue
index 2715c2b..c699daf 100644
--- a/src/examples/customize/interpreter-report/InterpreterActionsDrawer.vue
+++ b/src/examples/customize/interpreter-report/InterpreterActionsDrawer.vue
@@ -265,7 +265,7 @@ function projectedTone(hours) {
 </template>
 
 <style scoped>
-.queue-card { border-color: var(--cz-border, #e2e8f0); border-left-width: 3px; }
+article.queue-card { display: block; border-color: var(--cz-border, #e2e8f0); border-left-width: 3px; }
 .queue-card.is-confirmed { border-left-color: var(--load-normal-solid, #059669); }
 .queue-card.is-pending { border-left-color: var(--load-low-solid, #d97706); }
 .queue-card.is-expanded { border-color: var(--cz-accent-border, #c7d2fe); border-left-color: var(--load-normal-solid, #059669); }
```

</details>

<details>
<summary><code>interpreter-feedback/InterpreterFeedback.vue</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
index af197bf..d33cf24 100644
--- a/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
+++ b/src/examples/customize/interpreter-feedback/InterpreterFeedback.vue
@@ -201,7 +201,8 @@ function exportCsv() {
 </template>
 
 <style scoped>
-.interpreter-feedback {
+section.interpreter-feedback {
+  display: grid;
   container-type: inline-size;
   grid-template-columns: minmax(0, 1fr);
   min-width: 0;
```

</details>

<details>
<summary><code>interpreter-feedback/FeedbackCommentsPanel.vue</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
index 98c3270..2fac312 100644
--- a/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
+++ b/src/examples/customize/interpreter-feedback/FeedbackCommentsPanel.vue
@@ -100,7 +100,8 @@ const scoreClass = (score) => scoreToneMeta[scoreTone(score)].className
 .feedback-comments-list {
   grid-template-columns: minmax(0, 1fr);
 }
-.feedback-comment-item {
+article.feedback-comment-item {
+  display: block;
   min-width: 0;
   border-color: var(--cz-border) !important;
   background: var(--cz-bg-subtle);
```

</details>

<details>
<summary><code>workspace-app-shell/WorkspaceAppShell.vue</code> [MOD] (+5 / -0)</summary>

```diff
diff --git a/src/examples/customize/workspace-app-shell/WorkspaceAppShell.vue b/src/examples/customize/workspace-app-shell/WorkspaceAppShell.vue
index b42ca48..e7ee991 100644
--- a/src/examples/customize/workspace-app-shell/WorkspaceAppShell.vue
+++ b/src/examples/customize/workspace-app-shell/WorkspaceAppShell.vue
@@ -279,6 +279,11 @@ function openManagementFromNotifications() {
 </template>
 
 <style scoped>
+section.workspace-app-shell {
+  display: block;
+  min-width: 0;
+}
+
 /* === Topbar: ปุ่มไอคอน 36px พื้น #1e293b ขอบ #cbd5e1 === */
 .topbar-icon-button.p-button {
   width: 2.25rem;
```

</details>

</details>

## 2026-12-22: ปรับโทน Dark Theme เป็น Neutral Graphite (สบายตาและคอนทราสต์คมชัดขึ้น)

Commit: `e7e650c..7e71b88` · รวม `+299 / -242` (4 ไฟล์)

**ไฟล์ที่เปลี่ยน (4 ไฟล์)**

- `shared/tokens.css` (`+283 / -226`)
- `appointment-calendar/CalendarDayView.vue` (`+3 / -3`)
- `interpreter-management/ManagementKpiCards.vue` (`+4 / -4`)
- `schedule-kpi-cards/ScheduleKpiCards.vue` (`+9 / -9`)

**มีอะไรใหม่**

- เปลี่ยนพาเลตต์ .customize-dark จากโทนน้ำเงินเข้ม (Navy) เป็น Neutral Graphite (Canvas #141519 → Card #1b1d23 → Subtle #22252d → Muted #2a2d37)
- ปรับปุ่ม Primary ในโหมดมืดเป็น Indigo #6366f1 ตัวอักษรขาวคมชัด, ปรับสีสถานะเป็น RGBA โปร่งแสง และลดความแสบตาของอวาตาร์สีพาสเทล
- ปรับเส้นตาราง, KPI badges และฮาโลของลูกศร Auto-Balance ให้กลืนกับพื้นหลังโหมดมืด

**ต้องแก้ฝั่งเว็บ:** ไม่ต้องแก้ฝั่งเว็บ — แค่ก็อป shared/tokens.css (และไฟล์ KPI/Calendar ถ้าใช้งาน) วางทับ

<details>
<summary>ดู Git Diff รายไฟล์ (+299 / -242 · 4 ไฟล์)</summary>

<details>
<summary><code>shared/tokens.css</code> [MOD] (+283 / -226)</summary>

```diff
diff --git a/src/examples/customize/shared/tokens.css b/src/examples/customize/shared/tokens.css
index 4e1d94d..52d0df8 100644
--- a/src/examples/customize/shared/tokens.css
+++ b/src/examples/customize/shared/tokens.css
@@ -465,82 +465,95 @@
 
 .customize-dark {
   color-scheme: dark;
-  --cz-bg: #161d2f;
-  --cz-bg-subtle: #111726;
-  --cz-bg-muted: #1e293b;
-  --cz-bg-hover: #243247;
-  --cz-border: #2a374d;
-  --cz-border-strong: #3b4c68;
-  --cz-text: #f1f5f9;
-  --cz-text-body: #cbd5e1;
-  --cz-text-muted: #94a3b8;
-  --cz-text-subtle: #64748b;
-  --cz-accent-soft: #262b52;
-  --cz-accent-border: #434c8c;
+  /* Neutral Graphite surface ladder (Canvas #141519 → Card #1b1d23 → Subtle #22252d → Muted #2a2d37) */
+  --cz-bg: #1b1d23;
+  --cz-bg-subtle: #22252d;
+  --cz-bg-muted: #2a2d37;
+  --cz-bg-hover: #313542;
+  --cz-border: rgba(255, 255, 255, 0.09);
+  --cz-border-strong: rgba(255, 255, 255, 0.16);
+  --cz-text: #f4f4f5;
+  --cz-text-body: #d4d4d8;
+  --cz-text-muted: #a1a1aa;
+  --cz-text-subtle: #7e8290;
+  --cz-accent-soft: rgba(99, 102, 241, 0.16);
+  --cz-accent-border: rgba(129, 140, 248, 0.36);
   --cz-accent-text: #a5b4fc;
-  --cz-chart-grid: #2a374d;
-  --cz-chart-axis: #94a3b8;
-  --cz-chart-label: #e2e8f0;
-  --cz-chart-backing: rgba(22, 29, 47, 0.92);
-  --cz-chart-neutral-fill: #1e293b;
-  --cz-chart-neutral-bar: #475569;
-  --cz-chart-neutral-solid: #64748b;
-  --cz-chart-neutral-text: #94a3b8;
+  --cz-chart-grid: rgba(255, 255, 255, 0.09);
+  --cz-chart-axis: #a1a1aa;
+  --cz-chart-label: #e4e4e7;
+  --cz-chart-backing: rgba(27, 29, 35, 0.94);
+  --cz-chart-neutral-fill: #2a2d37;
+  --cz-chart-neutral-bar: #4b5060;
+  --cz-chart-neutral-solid: #828796;
+  --cz-chart-neutral-text: #a1a1aa;
 
   /* Bootstrap dark variables scoped to component preview */
-  --bs-body-bg: #0f1624;
-  --bs-body-color: #e2e8f0;
-  --bs-emphasis-color: #f8fafc;
-  --bs-secondary-color: #94a3b8;
-  --bs-tertiary-bg: #111726;
-  --bs-secondary-bg: #1e293b;
-  --bs-border-color: #2a374d;
-  --bs-card-bg: #161d2f;
-  --bs-card-border-color: #2a374d;
-
-  /* OT & Workload tones for dark contrast */
+  --bs-body-bg: #141519;
+  --bs-body-color: #e4e4e7;
+  --bs-emphasis-color: #fafafa;
+  --bs-secondary-color: #a1a1aa;
+  --bs-tertiary-bg: #22252d;
+  --bs-secondary-bg: #2a2d37;
+  --bs-border-color: rgba(255, 255, 255, 0.09);
+  --bs-card-bg: #1b1d23;
+  --bs-card-border-color: rgba(255, 255, 255, 0.09);
+
+  /* OT & Workload tones — balanced translucent tints on neutral graphite */
   --ot-solid: #2dd4bf;
-  --ot-fill: #0f2c2c;
-  --ot-border: #1d5755;
-  --ot-border-strong: #237470;
+  --ot-fill: rgba(20, 184, 166, 0.14);
+  --ot-border: rgba(45, 212, 191, 0.3);
+  --ot-border-strong: rgba(45, 212, 191, 0.44);
   --ot-text: #5eead4;
   --ot-title: #99f6e4;
 
-  --load-high-fill: #351923;
-  --load-high-border: #6c2838;
+  --load-high-fill: rgba(239, 68, 68, 0.14);
+  --load-high-border: rgba(248, 113, 113, 0.3);
   --load-high-bar: #ef4444;
   --load-high-solid: #f87171;
   --load-high-text: #fca5a5;
-  --load-normal-fill: #112d25;
-  --load-normal-border: #1e5746;
+  --load-normal-fill: rgba(16, 185, 129, 0.14);
+  --load-normal-border: rgba(52, 211, 153, 0.3);
   --load-normal-bar: #34d399;
   --load-normal-solid: #34d399;
   --load-normal-text: #6ee7b7;
-  --load-low-fill: #322714;
-  --load-low-border: #684f1d;
+  --load-low-fill: rgba(245, 158, 11, 0.14);
+  --load-low-border: rgba(251, 191, 36, 0.3);
   --load-low-bar: #f59e0b;
   --load-low-solid: #fbbf24;
   --load-low-text: #fcd34d;
 
-  /* PrimeVue dark tokens overrides for crisp slate harmony */
-  --p-surface-0: #161d2f;
-  --p-surface-50: #111726;
-  --p-surface-100: #1e293b;
-  --p-surface-200: #2a374d;
-  --p-surface-300: #3b4c68;
-  --p-content-background: #161d2f;
-  --p-content-border-color: #2a374d;
-  --p-text-color: #e2e8f0;
-  --p-text-muted-color: #94a3b8;
-  --p-form-field-background: #111726;
-  --p-form-field-border-color: #334155;
-  --p-form-field-color: #f1f5f9;
-  --p-form-field-placeholder-color: #64748b;
-  --p-primary-50: #262b52;
-  --p-primary-100: #2e3566;
-  --p-primary-200: #434c8c;
-  --p-primary-600: #6366f1;
-  --p-primary-700: #a5b4fc;
+  /* PrimeVue dark tokens — Neutral Graphite + vivid Indigo primary button with white text */
+  --p-surface-0: #1b1d23;
+  --p-surface-50: #22252d;
+  --p-surface-100: #2a2d37;
+  --p-surface-200: #333744;
+  --p-surface-300: #434858;
+  --p-content-background: #1b1d23;
+  --p-content-border-color: rgba(255, 255, 255, 0.09);
+  --p-text-color: #f4f4f5;
+  --p-text-muted-color: #a1a1aa;
+  --p-form-field-background: #15171d;
+  --p-form-field-border-color: rgba(255, 255, 255, 0.14);
+  --p-form-field-hover-border-color: rgba(255, 255, 255, 0.24);
+  --p-form-field-focus-border-color: #6366f1;
+  --p-form-field-color: #f4f4f5;
+  --p-form-field-placeholder-color: #7e8290;
+  --p-primary-50: rgba(99, 102, 241, 0.14);
+  --p-primary-100: rgba(99, 102, 241, 0.22);
+  --p-primary-200: rgba(129, 140, 248, 0.34);
+  --p-primary-500: #6366f1;
+  --p-primary-600: #4f46e5;
+  --p-primary-700: #4338ca;
+  --p-button-primary-background: #6366f1;
+  --p-button-primary-hover-background: #4f46e5;
+  --p-button-primary-active-background: #4338ca;
+  --p-button-primary-border-color: #6366f1;
+  --p-button-primary-hover-border-color: #4f46e5;
+  --p-button-primary-active-border-color: #4338ca;
+  --p-button-primary-color: #ffffff;
+  --p-button-primary-hover-color: #ffffff;
+  --p-button-primary-active-color: #ffffff;
 }
 
 .customize-dark .indigo-theme,
@@ -548,111 +561,129 @@
 .customize-dark .sched-dialog {
   --bs-primary: #818cf8;
   --bs-primary-text-emphasis: #c7d2fe;
-  --bs-primary-bg-subtle: #262b52;
-  --bs-primary-border-subtle: #434c8c;
+  --bs-primary-bg-subtle: rgba(99, 102, 241, 0.14);
+  --bs-primary-border-subtle: rgba(129, 140, 248, 0.34);
   --bs-link-color: #a5b4fc;
   --bs-link-hover-color: #c7d2fe;
 }
 
+/* Primary button crisp Indigo + white text in dark mode */
+.customize-dark .p-button:not(.p-button-secondary):not(.p-button-danger):not(.p-button-success):not(.p-button-warn):not(.p-button-info):not(.p-button-contrast):not(.p-button-text):not(.p-button-outlined):not(.p-button-link):not(.btn-plain):not(.btn-soft-primary):not(.btn-soft-danger):not(.btn-outline-danger-soft):not(.eval-chip):not(.topbar-icon-button):not(.schedule-rail-expand-btn) {
+  background: #6366f1;
+  border-color: #6366f1;
+  color: #ffffff;
+}
+.customize-dark .p-button:not(.p-button-secondary):not(.p-button-danger):not(.p-button-success):not(.p-button-warn):not(.p-button-info):not(.p-button-contrast):not(.p-button-text):not(.p-button-outlined):not(.p-button-link):not(.btn-plain):not(.btn-soft-primary):not(.btn-soft-danger):not(.btn-outline-danger-soft):not(.eval-chip):not(.topbar-icon-button):not(.schedule-rail-expand-btn):not(:disabled):hover {
+  background: #4f46e5;
+  border-color: #4f46e5;
+  color: #ffffff;
+}
+
+/* Soften bright light-mode pastel staff avatars so they harmonize on dark surfaces */
+.customize-dark .staff-avatar.p-avatar {
+  filter: saturate(0.72) brightness(0.84);
+  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);
+}
+
 /* Schedule theme tokens in dark mode */
 .customize-dark .schedule-theme {
   --sched-accent: #818cf8;
-  --sched-hour-line: rgb(148 163 184 / 0.16);
-  --sched-elapsed-fill: #1b2436;
-  --sched-elapsed-border: #334155;
-  --sched-elapsed-accent: #64748b;
+  --sched-hour-line: rgba(255, 255, 255, 0.08);
+  --sched-elapsed-fill: rgba(255, 255, 255, 0.04);
+  --sched-elapsed-border: rgba(255, 255, 255, 0.1);
+  --sched-elapsed-accent: #71717a;
 }
 
 .customize-dark .schedule-theme [data-status='confirmed'] {
   --status-dot: #34d399;
-  --status-fill: #112d25;
-  --status-border: #1e5746;
+  --status-fill: rgba(16, 185, 129, 0.14);
+  --status-border: rgba(52, 211, 153, 0.3);
   --status-title: #a7f3d0;
 }
 
 .customize-dark .schedule-theme [data-status='pending'] {
   --status-dot: #fbbf24;
-  --status-fill: #322714;
-  --status-border: #684f1d;
+  --status-fill: rgba(245, 158, 11, 0.14);
+  --status-border: rgba(251, 191, 36, 0.3);
   --status-title: #fde68a;
 }
 
 .customize-dark .schedule-theme [data-status='completed'],
 .customize-dark .schedule-theme .appointment-entry.is-elapsed-full {
-  --status-dot: #64748b;
-  --status-fill: #1c2537;
-  --status-border: #334155;
-  --status-title: #cbd5e1;
+  --status-dot: #828796;
+  --status-fill: rgba(255, 255, 255, 0.05);
+  --status-border: rgba(255, 255, 255, 0.12);
+  --status-title: #d4d4d8;
 }
 
 .customize-dark .schedule-theme [data-status='blocked'] {
-  --status-dot: #94a3b8;
-  --status-fill: repeating-linear-gradient(135deg, #1e293b 0 6px, rgb(148 163 184 / 0.14) 6px 7px);
-  --status-border: #475569;
-  --status-title: #e2e8f0;
+  --status-dot: #a1a1aa;
+  --status-fill: repeating-linear-gradient(135deg, #242730 0 6px, rgba(255, 255, 255, 0.07) 6px 7px);
+  --status-border: rgba(255, 255, 255, 0.18);
+  --status-title: #e4e4e7;
 }
 
 .customize-dark .schedule-theme [data-status='leave'] {
   --status-dot: #f87171;
-  --status-fill: #351923;
-  --status-border: #6c2838;
+  --status-fill: rgba(239, 68, 68, 0.14);
+  --status-border: rgba(248, 113, 113, 0.3);
   --status-title: #fecaca;
 }
 
 .customize-dark .schedule-theme [data-status='masked'] {
-  --status-dot: #64748b;
-  --status-fill: #172033;
-  --status-border: #334155;
-  --status-title: #94a3b8;
+  --status-dot: #828796;
+  --status-fill: #20232b;
+  --status-border: rgba(255, 255, 255, 0.12);
+  --status-title: #a1a1aa;
 }
 
 .customize-dark .schedule-theme .appointment-entry[data-own]:not(.is-elapsed-full):not([data-status='completed']) {
   --status-dot: #818cf8;
-  --status-fill: #232852;
-  --status-border: #6366f1;
+  --status-fill: rgba(99, 102, 241, 0.16);
+  --status-border: rgba(129, 140, 248, 0.45);
   --status-title: #e0e7ff;
 }
 
 /* Status pills & tones in dark mode */
 .customize-dark .tone-primary {
-  --bs-border-color: #434c8c;
-  background-color: #262b52 !important;
+  --bs-border-color: rgba(129, 140, 248, 0.32);
+  background-color: rgba(99, 102, 241, 0.14) !important;
   color: #c7d2fe !important;
 }
 
 .customize-dark .tone-info {
-  --bs-border-color: #1c4e6b;
-  background-color: #102a3d !important;
+  --bs-border-color: rgba(56, 189, 248, 0.3);
+  background-color: rgba(14, 165, 233, 0.12) !important;
   color: #7dd3fc !important;
 }
 
 .customize-dark .status-pill[data-tone='confirmed'],
-.customize-dark .status-pill[data-tone='available'] { --pill-fill: #112d25; --pill-border: #1e5746; --pill-dot: #34d399; --pill-text: #6ee7b7; }
-.customize-dark .status-pill[data-tone='pending'] { --pill-fill: #322714; --pill-border: #684f1d; --pill-dot: #fbbf24; --pill-text: #fcd34d; }
+.customize-dark .status-pill[data-tone='available'] { --pill-fill: rgba(16, 185, 129, 0.12); --pill-border: rgba(52, 211, 153, 0.28); --pill-dot: #34d399; --pill-text: #6ee7b7; }
+.customize-dark .status-pill[data-tone='pending'] { --pill-fill: rgba(245, 158, 11, 0.12); --pill-border: rgba(251, 191, 36, 0.28); --pill-dot: #fbbf24; --pill-text: #fcd34d; }
 .customize-dark .status-pill[data-tone='completed'],
-.customize-dark .status-pill[data-tone='neutral'] { --pill-fill: #1e293b; --pill-border: #334155; --pill-dot: #94a3b8; --pill-text: #cbd5e1; }
-.customize-dark .status-pill[data-tone='blocked'] { --pill-fill: #273449; --pill-border: #475569; --pill-dot: #94a3b8; --pill-text: #f1f5f9; }
+.customize-dark .status-pill[data-tone='neutral'] { --pill-fill: rgba(255, 255, 255, 0.06); --pill-border: rgba(255, 255, 255, 0.12); --pill-dot: #a1a1aa; --pill-text: #d4d4d8; }
+.customize-dark .status-pill[data-tone='blocked'] { --pill-fill: rgba(255, 255, 255, 0.08); --pill-border: rgba(255, 255, 255, 0.16); --pill-dot: #a1a1aa; --pill-text: #f4f4f5; }
 .customize-dark .status-pill[data-tone='leave'],
-.customize-dark .status-pill[data-tone='holiday'] { --pill-fill: #351923; --pill-border: #6c2838; --pill-dot: #f87171; --pill-text: #fca5a5; }
-.customize-dark .status-pill[data-tone='flex'] { --pill-fill: #102d38; --pill-border: #1e5c70; --pill-dot: #22d3ee; --pill-text: #67e8f9; }
-.customize-dark .status-pill[data-tone='primary'] { --pill-fill: #262b52; --pill-border: #434c8c; --pill-dot: #818cf8; --pill-text: #c7d2fe; }
+.customize-dark .status-pill[data-tone='holiday'] { --pill-fill: rgba(239, 68, 68, 0.12); --pill-border: rgba(248, 113, 113, 0.28); --pill-dot: #f87171; --pill-text: #fca5a5; }
+.customize-dark .status-pill[data-tone='flex'] { --pill-fill: rgba(14, 165, 233, 0.12); --pill-border: rgba(56, 189, 248, 0.28); --pill-dot: #38bdf8; --pill-text: #7dd3fc; }
+.customize-dark .status-pill[data-tone='primary'] { --pill-fill: rgba(99, 102, 241, 0.14); --pill-border: rgba(129, 140, 248, 0.32); --pill-dot: #818cf8; --pill-text: #c7d2fe; }
 
 /* Buttons & switches in dark mode */
-.customize-dark .btn-plain.p-button { border-color: #334155; background: #1e293b; color: #e2e8f0; }
-.customize-dark .btn-plain.p-button:not(:disabled):hover { border-color: #475569; background: #29364d; color: #ffffff; }
-.customize-dark .btn-soft-primary.p-button { border-color: #434c8c; background: #262b52; color: #c7d2fe; }
-.customize-dark .btn-soft-primary.p-button:not(:disabled):hover { background: #31386b; color: #ffffff; }
-.customize-dark .btn-soft-danger.p-button { border-color: #5b2231; background: #351923; color: #fca5a5; }
-.customize-dark .btn-soft-danger.p-button:not(:disabled):hover { border-color: #7f2e42; background: #47202d; }
-.customize-dark .btn-outline-danger-soft.p-button { border-color: #6c2838; background: #161d2f; color: #fca5a5; }
-.customize-dark .btn-outline-danger-soft.p-button:not(:disabled):hover { background: #351923; }
-
-.customize-dark .schedule-theme .schedule-toolbar { background: #111726; border-color: #2a374d !important; }
+.customize-dark .btn-plain.p-button { border-color: rgba(255, 255, 255, 0.14); background: #262933; color: #e4e4e7; }
+.customize-dark .btn-plain.p-button:not(:disabled):hover { border-color: rgba(255, 255, 255, 0.24); background: #313542; color: #ffffff; }
+.customize-dark .btn-soft-primary.p-button { border-color: rgba(129, 140, 248, 0.36); background: rgba(99, 102, 241, 0.18); color: #c7d2fe; }
+.customize-dark .btn-soft-primary.p-button:not(:disabled):hover { background: rgba(99, 102, 241, 0.28); color: #ffffff; }
+.customize-dark .btn-soft-danger.p-button { border-color: rgba(248, 113, 113, 0.32); background: rgba(239, 68, 68, 0.14); color: #fca5a5; }
+.customize-dark .btn-soft-danger.p-button:not(:disabled):hover { border-color: rgba(248, 113, 113, 0.48); background: rgba(239, 68, 68, 0.22); }
+.customize-dark .btn-outline-danger-soft.p-button { border-color: rgba(248, 113, 113, 0.34); background: transparent; color: #fca5a5; }
+.customize-dark .btn-outline-danger-soft.p-button:not(:disabled):hover { background: rgba(239, 68, 68, 0.16); }
+
+.customize-dark .schedule-theme .schedule-toolbar { background: #1f222a; border-color: var(--cz-border) !important; }
 .customize-dark .schedule-theme .nav-icon-button .bi { color: #a5b4fc; }
-.customize-dark .view-switch.p-selectbutton { border-color: #2a374d; background: #111726; }
-.customize-dark .view-switch .p-togglebutton { color: #94a3b8; }
-.customize-dark .view-switch .p-togglebutton-checked { color: #c7d2fe; }
-.customize-dark .choice-pills .p-togglebutton { border-color: #334155 !important; background: #161d2f; color: #cbd5e1; }
+.customize-dark .view-switch.p-selectbutton { border-color: rgba(255, 255, 255, 0.11); background: #15171d; }
+.customize-dark .view-switch .p-togglebutton { color: #a1a1aa; }
+.customize-dark .view-switch .p-togglebutton-checked { color: #e0e7ff; }
+.customize-dark .choice-pills .p-togglebutton { border-color: rgba(255, 255, 255, 0.14) !important; background: #22252d; color: #d4d4d8; }
 
 /* Scoped Bootstrap utility & card surfaces in dark mode */
 .customize-dark .bg-white { background-color: var(--cz-bg) !important; color: var(--cz-text); }
@@ -699,8 +730,27 @@
 }
 
 .customize-dark .queue-card.is-selected {
-  background: #232852 !important;
+  background: rgba(99, 102, 241, 0.14) !important;
+  border-color: rgba(129, 140, 248, 0.5) !important;
+}
+
+/* Harmonize Settings holiday/delegation/lunch translucent cards on neutral graphite */
+.customize-dark .holiday-item {
+  border-color: rgba(248, 113, 113, 0.26) !important;
+  background: rgba(239, 68, 68, 0.11) !important;
+}
+.customize-dark .holiday-date-box,
+.customize-dark .holiday-del-btn.p-button {
+  border-color: rgba(248, 113, 113, 0.28) !important;
+  background: #1b1d23 !important;
+}
+.customize-dark .active-delegation-banner {
+  border-color: rgba(129, 140, 248, 0.3) !important;
+  background: rgba(99, 102, 241, 0.12) !important;
+}
+.customize-dark .lunch-option-card.is-selected {
   border-color: #6366f1 !important;
+  background: rgba(99, 102, 241, 0.15) !important;
 }
 
 .customize-dark .schedule-sidebar-title,
@@ -720,23 +770,23 @@
 
 .customize-dark .filter-divider { border-color: var(--cz-border) !important; }
 .customize-dark .filter-link.p-button { color: #a5b4fc; }
-.customize-dark .mini-day-btn { color: #cbd5e1; }
-.customize-dark .mini-day-btn:hover .mini-day-mark { background: #243247; }
+.customize-dark .mini-day-btn { color: #d4d4d8; }
+.customize-dark .mini-day-btn:hover .mini-day-mark { background: #262933; }
 .customize-dark .mini-day-btn.is-weekend { color: #f87171; }
-.customize-dark .mini-day-btn.is-holiday .mini-day-mark { border-color: #6c2838; background: #351923; color: #fca5a5; }
+.customize-dark .mini-day-btn.is-holiday .mini-day-mark { border-color: rgba(248, 113, 113, 0.3); background: rgba(239, 68, 68, 0.14); color: #fca5a5; }
 .customize-dark .mini-day-btn.is-selected .mini-day-mark { border-color: #6366f1; background: #6366f1; color: #ffffff; }
-.customize-dark .mini-nav.p-button.p-button-text { color: #94a3b8; }
+.customize-dark .mini-nav.p-button.p-button-text { color: #a1a1aa; }
 
-/* Calendar grid dark mode */
+/* Calendar grid dark mode — comfortable neutral graphite lines */
 .customize-dark .staff-lane {
   background:
-    repeating-linear-gradient(to bottom, #263348 0 1px, transparent 1px calc(4 * var(--sched-slot-height))),
-    repeating-linear-gradient(to bottom, #1c2638 0 1px, transparent 1px var(--sched-slot-height)),
-    #141b2b !important;
+    repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 0 1px, transparent 1px calc(4 * var(--sched-slot-height))),
+    repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px var(--sched-slot-height)),
+    #181a20 !important;
   border-right-color: var(--cz-border) !important;
 }
 .customize-dark .staff-lane::after,
-.customize-dark .off-shift-band { background: rgba(11, 16, 28, 0.72) !important; }
+.customize-dark .off-shift-band { background: rgba(10, 11, 14, 0.42) !important; }
 .customize-dark .schedule-corner,
 .customize-dark .staff-heading,
 .customize-dark .time-rail,
@@ -745,101 +795,103 @@
   border-color: var(--cz-border) !important;
 }
 .customize-dark .hours-summary-corner { background: var(--cz-bg-subtle) !important; color: var(--cz-text-muted) !important; }
-.customize-dark .hours-bar-track { background: #263348 !important; }
+.customize-dark .hours-bar-track { background: rgba(255, 255, 255, 0.1) !important; }
 .customize-dark .time-label { border-top-color: var(--cz-border) !important; color: var(--cz-text-muted) !important; }
 .customize-dark .open-slot-target:hover,
-.customize-dark .open-slot-target.is-drag-over { background: rgb(99 102 241 / 0.2) !important; }
-.customize-dark .leave-full-band { border-color: #3b4c68 !important; background: rgb(17 23 38 / 0.94) !important; }
-.customize-dark .leave-full-band.is-customer { border-color: #6c2838 !important; background: rgb(53 25 35 / 0.92) !important; }
-.customize-dark .leave-badge { border-color: #3b4c68 !important; background: #1e293b !important; color: #cbd5e1 !important; }
-.customize-dark .leave-badge-customer { border-color: #7f2e42 !important; background: #2c1520 !important; }
+.customize-dark .open-slot-target.is-drag-over { background: rgba(99, 102, 241, 0.18) !important; }
+.customize-dark .leave-full-band { border-color: rgba(255, 255, 255, 0.14) !important; background: rgba(22, 24, 30, 0.92) !important; }
+.customize-dark .leave-full-band.is-customer { border-color: rgba(248, 113, 113, 0.3) !important; background: rgba(239, 68, 68, 0.12) !important; }
+.customize-dark .leave-badge { border-color: rgba(255, 255, 255, 0.16) !important; background: #2a2d37 !important; color: #e4e4e7 !important; }
+.customize-dark .leave-badge-customer { border-color: rgba(248, 113, 113, 0.36) !important; background: rgba(239, 68, 68, 0.18) !important; }
 .customize-dark .lunch-break-band {
-  border-block-color: #475569 !important;
-  border-left-color: #64748b !important;
-  background: repeating-linear-gradient(135deg, #1b2436 0 6px, rgb(148 163 184 / 0.14) 6px 7px) !important;
+  border-block-color: rgba(255, 255, 255, 0.15) !important;
+  border-left-color: rgba(255, 255, 255, 0.26) !important;
+  background: repeating-linear-gradient(135deg, #20232b 0 6px, rgba(255, 255, 255, 0.06) 6px 7px) !important;
 }
-.customize-dark .balance-ghost { border-color: #818cf8 !important; background: rgb(99 102 241 / 0.18) !important; }
-.customize-dark .move-pill { border-color: #3b4c68 !important; background: #1e293b !important; color: #e2e8f0 !important; }
+.customize-dark .balance-ghost { border-color: #818cf8 !important; background: rgba(99, 102, 241, 0.16) !important; }
+.customize-dark .move-pill { border-color: rgba(255, 255, 255, 0.16) !important; background: #2a2d37 !important; color: #e4e4e7 !important; }
 
 /* Tables in Management / Report / Feedback */
 .customize-dark .directory-table th,
 .customize-dark .panel-table th {
   border-block-color: var(--cz-border) !important;
-  background: #111726 !important;
-  color: #94a3b8 !important;
+  background: #22252d !important;
+  color: #a1a1aa !important;
 }
 .customize-dark .directory-table td,
 .customize-dark .panel-table td {
-  border-bottom-color: #1f2a3e !important;
-  color: #e2e8f0;
+  border-bottom-color: rgba(255, 255, 255, 0.07) !important;
+  color: #e4e4e7;
 }
 .customize-dark .directory-table tbody tr:hover,
-.customize-dark .directory-table tbody tr.is-leave { background: #1b2436 !important; }
-.customize-dark .directory-table tbody tr.is-selected { background: #232852 !important; box-shadow: inset 3px 0 0 #818cf8; }
-.customize-dark .workload-track { background: #263348 !important; }
-.customize-dark .leave-card { border-color: #6c2838 !important; background: #351923 !important; }
-.customize-dark .leave-date { border-color: #6c2838 !important; background: #161d2f !important; }
+.customize-dark .directory-table tbody tr.is-leave { background: #252832 !important; }
+.customize-dark .directory-table tbody tr.is-selected { background: rgba(99, 102, 241, 0.16) !important; box-shadow: inset 3px 0 0 #818cf8; }
+.customize-dark .workload-track { background: rgba(255, 255, 255, 0.1) !important; }
+.customize-dark .leave-card { border-color: rgba(248, 113, 113, 0.28) !important; background: rgba(239, 68, 68, 0.12) !important; }
+.customize-dark .leave-date { border-color: rgba(248, 113, 113, 0.28) !important; background: #1b1d23 !important; }
 .customize-dark .management-tabs { border-bottom-color: var(--cz-border) !important; }
-.customize-dark .management-tabs .p-tab { color: #94a3b8; }
+.customize-dark .management-tabs .p-tab { color: #a1a1aa; }
 .customize-dark .management-tabs .p-tab-active { color: #a5b4fc; }
 .customize-dark .management-tabs .p-tablist-active-bar { background: #818cf8; }
 
 /* Evaluation chips & stars */
-.customize-dark .eval-chip.p-button { border-color: #334155; background: #161d2f; color: #cbd5e1; }
-.customize-dark .eval-chip.p-button:not(:disabled):hover { border-color: #475569; background: #1e293b; color: #f8fafc; }
-.customize-dark .eval-chip[data-tone='primary'][data-selected='true'].p-button { border-color: #4f46e5; background: #262b52; color: #c7d2fe; }
-.customize-dark .eval-chip[data-tone='warn'][data-selected='true'].p-button { border-color: #b45309; background: #322714; color: #fcd34d; }
-.customize-dark .star-off { color: #334155; }
-
-/* WorkspaceAppShell sidebar */
-.customize-dark .shell-sidebar { background: #111726 !important; border-right-color: var(--cz-border) !important; }
-.customize-dark .rail-item { color: #94a3b8; }
-.customize-dark .rail-item:hover { background: #1e293b; color: #f1f5f9; }
-.customize-dark .rail-item.is-active { background: #262b52; color: #a5b4fc; }
+.customize-dark .eval-chip.p-button { border-color: rgba(255, 255, 255, 0.14); background: #22252d; color: #d4d4d8; }
+.customize-dark .eval-chip.p-button:not(:disabled):hover { border-color: rgba(255, 255, 255, 0.24); background: #2c303b; color: #fafafa; }
+.customize-dark .eval-chip[data-tone='primary'][data-selected='true'].p-button { border-color: rgba(129, 140, 248, 0.5); background: rgba(99, 102, 241, 0.2); color: #c7d2fe; }
+.customize-dark .eval-chip[data-tone='warn'][data-selected='true'].p-button { border-color: rgba(251, 191, 36, 0.45); background: rgba(245, 158, 11, 0.18); color: #fcd34d; }
+.customize-dark .star-off { color: #4b5060; }
+
+/* WorkspaceAppShell sidebar & obsidian bar */
+.customize-dark .shell-topbar,
+.customize-dark .shell-footer { background: #141519 !important; }
+.customize-dark .shell-sidebar { background: #1b1d23 !important; border-right-color: var(--cz-border) !important; }
+.customize-dark .rail-item { color: #a1a1aa; }
+.customize-dark .rail-item:hover { background: #2a2d37; color: #f4f4f5; }
+.customize-dark .rail-item.is-active { background: rgba(99, 102, 241, 0.18); color: #a5b4fc; }
 
 /* Dialogs in dark mode (when teleported with .customize-dark class) */
 .customize-dark.sched-dialog.p-dialog,
 .customize-dark .sched-dialog.p-dialog {
-  border-color: #334155;
-  background: #161d2f;
-  color: #e2e8f0;
-  box-shadow: 0 18px 42px rgb(2 6 23 / 0.65);
+  border-color: rgba(255, 255, 255, 0.14);
+  background: #1d1f26;
+  color: #e4e4e7;
+  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.65);
 }
 .customize-dark.sched-dialog .p-dialog-header,
 .customize-dark.sched-dialog .p-dialog-footer,
 .customize-dark .sched-dialog .p-dialog-header,
 .customize-dark .sched-dialog .p-dialog-footer {
-  border-color: #2a374d;
-  background: #111726;
+  border-color: rgba(255, 255, 255, 0.09);
+  background: #22252d;
 }
 .customize-dark.sched-dialog .p-dialog-close-button.p-button,
 .customize-dark .sched-dialog .p-dialog-close-button.p-button {
-  border-color: #334155;
-  background: #1e293b;
-  color: #94a3b8;
+  border-color: rgba(255, 255, 255, 0.14);
+  background: #2a2d37;
+  color: #a1a1aa;
 }
 .customize-dark.sched-dialog .dialog-title,
-.customize-dark .sched-dialog .dialog-title { color: #f1f5f9; }
+.customize-dark .sched-dialog .dialog-title { color: #f4f4f5; }
 .customize-dark.sched-dialog .dialog-subtitle,
-.customize-dark .sched-dialog .dialog-subtitle { color: #94a3b8; }
+.customize-dark .sched-dialog .dialog-subtitle { color: #a1a1aa; }
 .customize-dark.sched-dialog .form-label,
-.customize-dark .sched-dialog .form-label { color: #cbd5e1; }
+.customize-dark .sched-dialog .form-label { color: #d4d4d8; }
 .customize-dark.sched-dialog .p-inputtext,
 .customize-dark.sched-dialog .p-select,
 .customize-dark.sched-dialog .p-textarea,
 .customize-dark .sched-dialog .p-inputtext,
 .customize-dark .sched-dialog .p-select,
 .customize-dark .sched-dialog .p-textarea {
-  border-color: #334155;
-  background: #0f172a;
-  color: #f1f5f9;
+  border-color: rgba(255, 255, 255, 0.14);
+  background: #15171d;
+  color: #f4f4f5;
 }
 
-/* PrimeVue controls & overlays inside .customize-dark (Aura darkModeSelector targets :root, so we map component tokens directly) */
+/* PrimeVue controls & overlays inside .customize-dark */
 .customize-dark .p-datatable-header-cell,
 .customize-dark .p-datatable-footer-cell {
-  background: #111726 !important;
-  color: #94a3b8 !important;
+  background: #22252d !important;
+  color: #a1a1aa !important;
   border-color: var(--cz-border) !important;
 }
 .customize-dark .p-datatable-tbody > tr {
@@ -847,68 +899,68 @@
   color: var(--cz-text) !important;
 }
 .customize-dark .p-datatable-tbody > tr:hover {
-  background: var(--cz-bg-hover) !important;
+  background: #252832 !important;
 }
 .customize-dark .p-datatable-tbody > tr > td {
-  border-color: #1f2a3e !important;
+  border-color: rgba(255, 255, 255, 0.07) !important;
   color: var(--cz-text) !important;
 }
 .customize-dark .p-datatable-thead > tr > th.p-datatable-frozen-column,
 .customize-dark .p-datatable-tfoot > tr > td.p-datatable-frozen-column {
-  background: #111726 !important;
+  background: #22252d !important;
 }
 .customize-dark .p-datatable-tbody > tr > td.p-datatable-frozen-column {
   background: var(--cz-bg) !important;
 }
 .customize-dark .p-datatable-tbody > tr.p-row-odd > td.p-datatable-frozen-column {
-  background: #131b2c !important;
+  background: #1f222a !important;
 }
 
 .customize-dark .p-inputtext,
 .customize-dark .p-select,
 .customize-dark .p-multiselect,
 .customize-dark .p-textarea {
-  background: #0f172a !important;
-  border-color: #334155 !important;
-  color: #f1f5f9 !important;
+  background: #15171d !important;
+  border-color: rgba(255, 255, 255, 0.14) !important;
+  color: #f4f4f5 !important;
 }
 .customize-dark .p-inputtext::placeholder,
 .customize-dark .p-textarea::placeholder {
-  color: #64748b !important;
+  color: #7e8290 !important;
 }
 .customize-dark .p-select-label,
 .customize-dark .p-multiselect-label {
-  color: #f1f5f9 !important;
+  color: #f4f4f5 !important;
 }
 .customize-dark .p-select-dropdown,
 .customize-dark .p-multiselect-dropdown {
-  color: #94a3b8 !important;
+  color: #a1a1aa !important;
 }
 .customize-dark.p-select-overlay,
 .customize-dark.p-multiselect-overlay,
 .customize-dark .p-select-overlay,
 .customize-dark .p-multiselect-overlay {
-  background: #161d2f !important;
-  border-color: #334155 !important;
-  color: #f1f5f9 !important;
+  background: #22252d !important;
+  border-color: rgba(255, 255, 255, 0.14) !important;
+  color: #f4f4f5 !important;
 }
 .customize-dark.p-select-overlay .p-select-option,
 .customize-dark.p-multiselect-overlay .p-multiselect-option,
 .customize-dark .p-select-overlay .p-select-option,
 .customize-dark .p-multiselect-overlay .p-multiselect-option {
-  color: #e2e8f0 !important;
+  color: #e4e4e7 !important;
 }
 .customize-dark.p-select-overlay .p-select-option:hover,
 .customize-dark.p-select-overlay .p-select-option.p-select-option-selected,
 .customize-dark.p-multiselect-overlay .p-multiselect-option:hover,
 .customize-dark.p-multiselect-overlay .p-multiselect-option.p-multiselect-option-selected {
-  background: #262b52 !important;
+  background: rgba(99, 102, 241, 0.22) !important;
   color: #ffffff !important;
 }
 .customize-dark.p-multiselect-overlay .p-multiselect-header {
-  background: #111726 !important;
-  border-bottom-color: #2a374d !important;
-  color: #e2e8f0 !important;
+  background: #1b1d23 !important;
+  border-bottom-color: rgba(255, 255, 255, 0.09) !important;
+  color: #e4e4e7 !important;
 }
 
 .customize-dark .p-tablist,
@@ -916,17 +968,17 @@
 .customize-dark .p-tab {
   background: transparent !important;
 }
-.customize-dark .p-tab { color: #94a3b8 !important; }
+.customize-dark .p-tab { color: #a1a1aa !important; }
 .customize-dark .p-tab-active { color: #a5b4fc !important; }
 
 .customize-dark .p-selectbutton:not(.choice-pills) {
-  background: #0f172a !important;
-  border-color: #2a374d !important;
+  background: #15171d !important;
+  border-color: rgba(255, 255, 255, 0.11) !important;
 }
 .customize-dark .p-selectbutton:not(.choice-pills) .p-togglebutton {
   background: transparent !important;
   border-color: transparent !important;
-  color: #94a3b8 !important;
+  color: #a1a1aa !important;
 }
 .customize-dark .p-selectbutton:not(.choice-pills) .p-togglebutton-content {
   background: transparent !important;
@@ -936,34 +988,34 @@
   color: #ffffff !important;
 }
 .customize-dark .p-selectbutton:not(.choice-pills) .p-togglebutton-checked .p-togglebutton-content {
-  background: #262b52 !important;
-  color: #e0e7ff !important;
-  box-shadow: 0 1px 2px rgb(0 0 0 / 0.35) !important;
+  background: #2f3340 !important;
+  color: #f4f4f5 !important;
+  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35) !important;
 }
 
 .customize-dark .p-progressbar {
-  background: #1e293b !important;
+  background: rgba(255, 255, 255, 0.1) !important;
 }
 .customize-dark .p-checkbox-box {
-  background: #0f172a;
-  border-color: #475569;
+  background: #15171d;
+  border-color: rgba(255, 255, 255, 0.22);
 }
 
 /* PrimeVue DatePicker & Message in dark mode */
 .customize-dark .p-datepicker-input-icon-container {
-  color: #a5b4fc !important;
+  color: #a1a1aa !important;
 }
 .customize-dark.p-datepicker-panel,
 .customize-dark .p-datepicker-panel {
-  background: #161d2f !important;
-  border-color: #334155 !important;
-  color: #f1f5f9 !important;
+  background: #22252d !important;
+  border-color: rgba(255, 255, 255, 0.14) !important;
+  color: #f4f4f5 !important;
 }
 .customize-dark.p-datepicker-panel .p-datepicker-header,
 .customize-dark .p-datepicker-panel .p-datepicker-header {
-  background: #111726 !important;
-  border-bottom-color: #2a374d !important;
-  color: #f1f5f9 !important;
+  background: #1b1d23 !important;
+  border-bottom-color: rgba(255, 255, 255, 0.09) !important;
+  color: #f4f4f5 !important;
 }
 .customize-dark.p-datepicker-panel .p-datepicker-title button,
 .customize-dark.p-datepicker-panel .p-datepicker-prev-button,
@@ -971,69 +1023,74 @@
 .customize-dark .p-datepicker-panel .p-datepicker-title button,
 .customize-dark .p-datepicker-panel .p-datepicker-prev-button,
 .customize-dark .p-datepicker-panel .p-datepicker-next-button {
-  color: #e2e8f0 !important;
+  color: #e4e4e7 !important;
 }
 .customize-dark.p-datepicker-panel .p-datepicker-weekday,
 .customize-dark .p-datepicker-panel .p-datepicker-weekday {
-  color: #94a3b8 !important;
+  color: #a1a1aa !important;
 }
 .customize-dark.p-datepicker-panel .p-datepicker-day,
 .customize-dark .p-datepicker-panel .p-datepicker-day {
-  color: #e2e8f0 !important;
+  color: #e4e4e7 !important;
 }
 .customize-dark.p-datepicker-panel .p-datepicker-day:hover,
 .customize-dark .p-datepicker-panel .p-datepicker-day:hover {
-  background: #243247 !important;
+  background: #313542 !important;
   color: #ffffff !important;
 }
 .customize-dark.p-datepicker-panel .p-datepicker-day-selected,
 .customize-dark .p-datepicker-panel .p-datepicker-day-selected {
-  background: #4f46e5 !important;
+  background: #6366f1 !important;
   color: #ffffff !important;
 }
 .customize-dark .p-message-success {
-  background: #112d25 !important;
-  border-color: #1e5746 !important;
+  background: rgba(16, 185, 129, 0.14) !important;
+  border-color: rgba(52, 211, 153, 0.3) !important;
   color: #a7f3d0 !important;
 }
 .customize-dark .p-message-warn {
-  background: #322714 !important;
-  border-color: #684f1d !important;
+  background: rgba(245, 158, 11, 0.14) !important;
+  border-color: rgba(251, 191, 36, 0.3) !important;
   color: #fde68a !important;
 }
 .customize-dark .p-message-info {
-  background: #102a3d !important;
-  border-color: #1c4e6b !important;
+  background: rgba(14, 165, 233, 0.14) !important;
+  border-color: rgba(56, 189, 248, 0.3) !important;
   color: #bae6fd !important;
 }
+.customize-dark .p-message-error {
+  background: rgba(239, 68, 68, 0.14) !important;
+  border-color: rgba(248, 113, 113, 0.3) !important;
+  color: #fecaca !important;
+}
 
 /* PrimeVue Skeleton in light & dark mode */
 .p-skeleton {
   background: #e2e8f0;
 }
 .customize-dark .p-skeleton {
-  background: #1e293b !important;
+  background: #2a2d37 !important;
 }
 .customize-dark .p-skeleton::after {
-  background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.16), transparent) !important;
+  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent) !important;
 }
 
 /* KPI icon badges & pills in dark mode */
-.customize-dark .kpi-pill[data-kpi-tone='green'] { --pill-fill: #112d25; --pill-text: #6ee7b7; }
-.customize-dark .kpi-pill[data-kpi-tone='neutral'] { --pill-fill: #1e293b; --pill-text: #cbd5e1; }
-.customize-dark .kpi-pill[data-kpi-tone='indigo'] { --pill-fill: #262b52; --pill-text: #c7d2fe; }
-.customize-dark .kpi-pill[data-kpi-tone='amber'] { --pill-fill: #322714; --pill-text: #fcd34d; }
+.customize-dark .kpi-pill[data-kpi-tone='green'] { --pill-fill: rgba(16, 185, 129, 0.12); --pill-text: #6ee7b7; }
+.customize-dark .kpi-pill[data-kpi-tone='neutral'] { --pill-fill: rgba(255, 255, 255, 0.06); --pill-text: #d4d4d8; }
+.customize-dark .kpi-pill[data-kpi-tone='indigo'] { --pill-fill: rgba(99, 102, 241, 0.14); --pill-text: #c7d2fe; }
+.customize-dark .kpi-pill[data-kpi-tone='amber'] { --pill-fill: rgba(245, 158, 11, 0.12); --pill-text: #fcd34d; }
 .customize-dark .kpi-icon[data-kpi-tone='primary'],
 .customize-dark .kpi-icon[data-kpi-tone='indigo'],
-.customize-dark .kpi-icon[data-tone='primary'] { background: #262b52 !important; color: #a5b4fc !important; }
+.customize-dark .kpi-icon[data-tone='primary'] { background: rgba(99, 102, 241, 0.14) !important; color: #a5b4fc !important; }
 .customize-dark .kpi-icon[data-kpi-tone='success'],
 .customize-dark .kpi-icon[data-kpi-tone='green'],
-.customize-dark .kpi-icon[data-tone='success'] { background: #112d25 !important; color: #34d399 !important; }
+.customize-dark .kpi-icon[data-tone='success'] { background: rgba(16, 185, 129, 0.12) !important; color: #34d399 !important; }
 .customize-dark .kpi-icon[data-kpi-tone='neutral'],
-.customize-dark .kpi-icon[data-tone='neutral'] { background: #1e293b !important; color: #cbd5e1 !important; }
+.customize-dark .kpi-icon[data-tone='neutral'] { background: rgba(255, 255, 255, 0.06) !important; color: #d4d4d8 !important; }
 .customize-dark .kpi-icon[data-kpi-tone='warn'],
 .customize-dark .kpi-icon[data-kpi-tone='amber'],
-.customize-dark .kpi-icon[data-tone='warn'] { background: #322714 !important; color: #fbbf24 !important; }
+.customize-dark .kpi-icon[data-tone='warn'] { background: rgba(245, 158, 11, 0.12) !important; color: #fbbf24 !important; }
 
 /* Inline hardcoded slate text fallback inside dark previews */
 .customize-dark [style*='color: #0f172a'] { color: var(--cz-text) !important; }
```

</details>

<details>
<summary><code>appointment-calendar/CalendarDayView.vue</code> [MOD] (+3 / -3)</summary>

```diff
diff --git a/src/examples/customize/appointment-calendar/CalendarDayView.vue b/src/examples/customize/appointment-calendar/CalendarDayView.vue
index a7036c9..a11003d 100644
--- a/src/examples/customize/appointment-calendar/CalendarDayView.vue
+++ b/src/examples/customize/appointment-calendar/CalendarDayView.vue
@@ -852,7 +852,7 @@ const footerHint = computed(() => {
 }
 
 :global(.customize-dark .balance-arrow-halo) {
-  stroke: rgb(15 22 36 / 0.85);
+  stroke: rgba(24, 26, 32, 0.88);
 }
 
 :global(.customize-dark .balance-arrow-line) {
@@ -864,7 +864,7 @@ const footerHint = computed(() => {
 }
 
 :global(.customize-dark .balance-arrow-origin) {
-  fill: #161d2f;
+  fill: #1b1d23;
   stroke: #818cf8;
 }
 
@@ -878,7 +878,7 @@ const footerHint = computed(() => {
 
 :global(.customize-dark .balance-arrow-badge-bg) {
   fill: #6366f1;
-  stroke: #161d2f;
+  stroke: #1b1d23;
 }
 
 .move-pill {
```

</details>

<details>
<summary><code>interpreter-management/ManagementKpiCards.vue</code> [MOD] (+4 / -4)</summary>

```diff
diff --git a/src/examples/customize/interpreter-management/ManagementKpiCards.vue b/src/examples/customize/interpreter-management/ManagementKpiCards.vue
index b85ecfe..b8359e2 100644
--- a/src/examples/customize/interpreter-management/ManagementKpiCards.vue
+++ b/src/examples/customize/interpreter-management/ManagementKpiCards.vue
@@ -153,10 +153,10 @@ const cards = computed(() => {
 .kpi-icon[data-tone='neutral'] { background: #f1f5f9; color: #475569; }
 .kpi-icon[data-tone='warn'] { background: #fffbeb; color: #d97706; }
 
-:global(.customize-dark .kpi-icon[data-tone='primary']) { background: #262b52; color: #a5b4fc; }
-:global(.customize-dark .kpi-icon[data-tone='success']) { background: #112d25; color: #34d399; }
-:global(.customize-dark .kpi-icon[data-tone='neutral']) { background: #1e293b; color: #cbd5e1; }
-:global(.customize-dark .kpi-icon[data-tone='warn']) { background: #322714; color: #fbbf24; }
+:global(.customize-dark .kpi-icon[data-tone='primary']) { background: rgba(99, 102, 241, 0.14); color: #a5b4fc; }
+:global(.customize-dark .kpi-icon[data-tone='success']) { background: rgba(16, 185, 129, 0.12); color: #34d399; }
+:global(.customize-dark .kpi-icon[data-tone='neutral']) { background: rgba(255, 255, 255, 0.06); color: #d4d4d8; }
+:global(.customize-dark .kpi-icon[data-tone='warn']) { background: rgba(245, 158, 11, 0.12); color: #fbbf24; }
 
 .kpi-pill.p-tag { border-radius: 0.375rem; }
 </style>
```

</details>

<details>
<summary><code>schedule-kpi-cards/ScheduleKpiCards.vue</code> [MOD] (+9 / -9)</summary>

```diff
diff --git a/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue b/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue
index 2c70b17..6e958d8 100644
--- a/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue
+++ b/src/examples/customize/schedule-kpi-cards/ScheduleKpiCards.vue
@@ -191,13 +191,13 @@ const progressPt = computed(() => (
 .kpi-icon[data-kpi-tone='amber'] { background: #fffbeb; color: #d97706; }
 
 /* โทนสี pill และกล่องไอคอน (โหมดมืด .customize-dark) */
-:global(.customize-dark .kpi-pill[data-kpi-tone='green']) { --pill-fill: #112d25; --pill-text: #6ee7b7; }
-:global(.customize-dark .kpi-pill[data-kpi-tone='neutral']) { --pill-fill: #1e293b; --pill-text: #cbd5e1; }
-:global(.customize-dark .kpi-pill[data-kpi-tone='indigo']) { --pill-fill: #262b52; --pill-text: #c7d2fe; }
-:global(.customize-dark .kpi-pill[data-kpi-tone='amber']) { --pill-fill: #322714; --pill-text: #fcd34d; }
-:global(.customize-dark .kpi-icon[data-kpi-tone='indigo']) { background: #262b52; color: #a5b4fc; }
-:global(.customize-dark .kpi-icon[data-kpi-tone='green']) { background: #112d25; color: #34d399; }
-:global(.customize-dark .kpi-icon[data-kpi-tone='neutral']) { background: #1e293b; color: #94a3b8; }
-:global(.customize-dark .kpi-icon[data-kpi-tone='amber']) { background: #322714; color: #fbbf24; }
-:global(.customize-dark .kpi-progress) { background: #263348; }
+:global(.customize-dark .kpi-pill[data-kpi-tone='green']) { --pill-fill: rgba(16, 185, 129, 0.12); --pill-text: #6ee7b7; }
+:global(.customize-dark .kpi-pill[data-kpi-tone='neutral']) { --pill-fill: rgba(255, 255, 255, 0.06); --pill-text: #d4d4d8; }
+:global(.customize-dark .kpi-pill[data-kpi-tone='indigo']) { --pill-fill: rgba(99, 102, 241, 0.14); --pill-text: #c7d2fe; }
+:global(.customize-dark .kpi-pill[data-kpi-tone='amber']) { --pill-fill: rgba(245, 158, 11, 0.12); --pill-text: #fcd34d; }
+:global(.customize-dark .kpi-icon[data-kpi-tone='indigo']) { background: rgba(99, 102, 241, 0.14); color: #a5b4fc; }
+:global(.customize-dark .kpi-icon[data-kpi-tone='green']) { background: rgba(16, 185, 129, 0.12); color: #34d399; }
+:global(.customize-dark .kpi-icon[data-kpi-tone='neutral']) { background: rgba(255, 255, 255, 0.06); color: #a1a1aa; }
+:global(.customize-dark .kpi-icon[data-kpi-tone='amber']) { background: rgba(245, 158, 11, 0.12); color: #fbbf24; }
+:global(.customize-dark .kpi-progress) { background: rgba(255, 255, 255, 0.08); }
 </style>
```

</details>

</details>

## 2026-12-22: แยก mock data ออกจากหน้า Settings (ลดเหลือ 13 ไฟล์ ไม่มี mock data ติดไปเว็บจริง)

Commit: `ef1b3fc..e7e650c` · รวม `+108 / -46` (7 ไฟล์)

**ไฟล์ที่เปลี่ยน (7 ไฟล์)**

- `interpreter-settings/InterpreterSettings.vue` (`+12 / -18`)
- `interpreter-settings/LunchSlotCard.vue` (`+3 / -2`)
- `interpreter-settings/SpecialHolidaysCard.vue` (`+1 / -1`)
- `interpreter-settings/ActingManagerCard.vue` (`+1 / -1`)
- `interpreter-settings/ProfileSettingsCard.vue` (`+2 / -2`)
- `interpreter-settings/settingsHelpers.js` _(ใหม่)_ (`+65 / -0`)
- `interpreter-settings/useInterpreterSettings.js` (`+24 / -22`)

**มีอะไรใหม่**

- แยกฟังก์ชันคำนวณ/จัดรูปแบบที่ใช้งานจริงไปไว้ที่ settingsHelpers.js แทน settingsSeedData.js
- ตัดการ import shared/scheduleData.js และ settingsSeedData.js ออกจากหน้า Settings ทั้งหมด (ไม่ต้องก็อป 2 ไฟล์นี้ไปเว็บจริงแล้ว)
- ค่า default ของ props ทั้งหมดเป็นค่าว่างเปล่า ([] / null / "" / {}) เพื่อไม่ให้มีข้อมูลตัวอย่างหลุดไปแสดงในเว็บจริง และไม่จำเป็นต้องส่ง :form-defaults="{}" เองแล้ว

**ต้องแก้ฝั่งเว็บ:** ถ้าเคยก็อปหน้า Settings ไปก่อนหน้านี้ ให้ก็อป 7 ไฟล์ด้านบนวางทับ แล้วลบ interpreter-settings/settingsSeedData.js (และลบ shared/scheduleData.js ออกได้ถ้ายังไม่ได้ใช้กับหน้าอื่น)

<details>
<summary>ดู Git Diff รายไฟล์ (+108 / -46 · 7 ไฟล์)</summary>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+12 / -18)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index 6a62ba3..a5baed9 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -2,40 +2,34 @@
 import { toRef, watch } from 'vue'
 import Message from 'primevue/message'
 import { createTranslator } from '../shared/customizeLocale.js'
-import { staff } from '../shared/scheduleData.js'
 import '../shared/tokens.css'
 import ActingManagerCard from './ActingManagerCard.vue'
 import LunchSlotCard from './LunchSlotCard.vue'
 import ProfileSettingsCard from './ProfileSettingsCard.vue'
 import SpecialHolidaysCard from './SpecialHolidaysCard.vue'
-import {
-  defaultActiveDelegation,
-  defaultFormValues,
-  defaultLunchSlotId,
-  defaultManagerProfile,
-  defaultSpecialHolidays,
-  lunchSlotOptions,
-} from './settingsSeedData.js'
 import { useInterpreterSettings } from './useInterpreterSettings.js'
 
 const props = defineProps({
   /** รหัสช่วงเวลาพักกลางวันที่ใช้งานอยู่ (ต้องตรงกับ id ใน lunchSlots) */
-  initialLunchSlotId: { type: String, default: defaultLunchSlotId },
+  initialLunchSlotId: { type: String, default: '' },
   /** ตัวเลือกช่วงเวลาพักกลางวันทั้งหมด ({ id, round, start, end, minutes }[]) */
-  lunchSlots: { type: Array, default: () => lunchSlotOptions },
+  lunchSlots: { type: Array, default: () => [] },
   /** รายการวันหยุดพิเศษเริ่มต้น */
-  initialHolidays: { type: Array, default: () => defaultSpecialHolidays },
+  initialHolidays: { type: Array, default: () => [] },
   /** ข้อมูลผู้จัดการชั่วคราวที่กำลังมีผล (ส่ง null หากยังไม่มี) */
-  initialDelegation: { type: Object, default: () => defaultActiveDelegation },
+  initialDelegation: { type: Object, default: null },
   /** ข้อมูลโปรไฟล์ผู้จัดการเริ่มต้น */
-  initialProfile: { type: Object, default: () => defaultManagerProfile },
+  initialProfile: {
+    type: Object,
+    default: () => ({ displayName: '', email: '', role: '', photoUrl: '', updatedTimeLabel: '' }),
+  },
   /** รายชื่อล่ามที่สามารถมอบหมายเป็นผู้จัดการชั่วคราวได้ */
-  staffList: { type: Array, default: () => staff },
+  staffList: { type: Array, default: () => [] },
   /**
-   * ค่าเริ่มต้นของฟอร์ม ({ holidayDateKey, delegation: { staffId, startDateKey, endDateKey } })
-   * ค่า default เป็นข้อมูล demo — ใช้งานจริงส่ง {} เพื่อเริ่มฟอร์มว่าง
+   * ค่าเริ่มต้นของฟอร์ม (ไม่บังคับ) — ค่าเริ่มต้นคือ {} (ฟอร์มว่าง, วันหยุดใหม่ = วันนี้)
+   * รองรับ { holidayDateKey, delegation: { staffId, startDateKey, endDateKey } }
    */
-  formDefaults: { type: Object, default: () => defaultFormValues },
+  formDefaults: { type: Object, default: () => ({}) },
   /**
    * ฟังก์ชัน async สำหรับบันทึกจริง (ไม่บังคับ) — ถ้าส่งมา หน้าจอจะรอผลก่อนอัปเดต
    * และแสดงข้อความ "บันทึกไม่สำเร็จ" ถ้าฟังก์ชัน throw
```

</details>

<details>
<summary><code>interpreter-settings/LunchSlotCard.vue</code> [MOD] (+3 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/LunchSlotCard.vue b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
index f4d4509..acb7005 100644
--- a/src/examples/customize/interpreter-settings/LunchSlotCard.vue
+++ b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
@@ -3,11 +3,11 @@ import Button from 'primevue/button'
 import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator } from '../shared/customizeLocale.js'
-import { formatLunchRange, getLunchSlotById, lunchSlotOptions } from './settingsSeedData.js'
+import { formatLunchRange, getLunchSlotById } from './settingsHelpers.js'
 
 const props = defineProps({
   /** ตัวเลือกช่วงเวลาพักกลางวัน ({ id, round, start, end, minutes }[]) */
-  slots: { type: Array, default: () => lunchSlotOptions },
+  slots: { type: Array, default: () => [] },
   /** รหัสช่วงเวลาพักกลางวันที่กำลังเลือก */
   selectedId: { type: String, required: true },
   /** รหัสช่วงเวลาพักกลางวันที่บันทึกใช้งานอยู่ */
@@ -70,6 +70,7 @@ function savedRangeText(savedId) {
             <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
           </div>
           <Tag
+            v-if="savedRangeText(savedId)"
             :value="t('activeBadge', { range: savedRangeText(savedId) })"
             class="status-pill flex-shrink-0"
             data-tone="primary"
```

</details>

<details>
<summary><code>interpreter-settings/SpecialHolidaysCard.vue</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
index 0af1610..ea51f3c 100644
--- a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
+++ b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
@@ -7,7 +7,7 @@ import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
 import { formatYearLabel } from '../shared/dateUtils.js'
-import { formatHolidayDateBadge, resolveLocalizedText } from './settingsSeedData.js'
+import { formatHolidayDateBadge, resolveLocalizedText } from './settingsHelpers.js'
 
 const props = defineProps({
   /** รายการวันหยุดพิเศษที่เรียงตามวันที่แล้ว */
```

</details>

<details>
<summary><code>interpreter-settings/ActingManagerCard.vue</code> [MOD] (+1 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ActingManagerCard.vue b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
index 867f4ae..44c8161 100644
--- a/src/examples/customize/interpreter-settings/ActingManagerCard.vue
+++ b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
@@ -8,7 +8,7 @@ import Select from 'primevue/select'
 import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
-import { formatShortDateRange, resolveLocalizedText } from './settingsSeedData.js'
+import { formatShortDateRange, resolveLocalizedText } from './settingsHelpers.js'
 
 const props = defineProps({
   /** ข้อมูลการมอบหมายผู้จัดการชั่วคราวที่กำลังมีผล (หรือ null) */
```

</details>

<details>
<summary><code>interpreter-settings/ProfileSettingsCard.vue</code> [MOD] (+2 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
index 5453724..800206b 100644
--- a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
+++ b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
@@ -5,7 +5,7 @@ import InputText from 'primevue/inputtext'
 import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
-import { extractInitials, resolveLocalizedText } from './settingsSeedData.js'
+import { extractInitials, resolveLocalizedText } from './settingsHelpers.js'
 
 const props = defineProps({
   /** ข้อมูลโปรไฟล์ที่บันทึกไว้ล่าสุด */
@@ -198,7 +198,7 @@ function handleFileChange(event) {
             @click="emit('cancel')"
           />
         </div>
-        <div class="profile-updated-note">
+        <div v-if="updatedLabel" class="profile-updated-note">
           {{ t('updatedPrefix', { time: updatedLabel }) }}
         </div>
       </div>
```

</details>

<details>
<summary><code>interpreter-settings/settingsHelpers.js</code> [NEW] (+65 / -0)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/settingsHelpers.js b/src/examples/customize/interpreter-settings/settingsHelpers.js
new file mode 100644
index 0000000..7c24541
--- /dev/null
+++ b/src/examples/customize/interpreter-settings/settingsHelpers.js
@@ -0,0 +1,65 @@
+import { customizeLocale, pickLocale } from '../shared/customizeLocale.js'
+import { dateKey, parseDateKey } from '../shared/dateUtils.js'
+
+// === Pure helpers สำหรับหน้า Settings (ไม่มี mock data) ===
+export function getLunchSlotById(id, slots = []) {
+  if (!Array.isArray(slots) || !slots.length) return null
+  return slots.find(opt => opt.id === id) ?? slots[0] ?? null
+}
+
+export function formatLunchRange(slot) {
+  return `${slot.start} – ${slot.end}`
+}
+
+export function calculateInclusiveDays(startDate, endDate) {
+  if (!(startDate instanceof Date) || !(endDate instanceof Date)) return 0
+  const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
+  const e = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate())
+  const diff = Math.round((e.getTime() - s.getTime()) / 86400000)
+  return diff >= 0 ? diff + 1 : 0
+}
+
+export function validateDelegationRange(staffId, startDate, endDate) {
+  if (!staffId) return 'missingStaff'
+  if (!(startDate instanceof Date) || !(endDate instanceof Date)) return 'missingDates'
+  if (calculateInclusiveDays(startDate, endDate) <= 0) return 'invalidRange'
+  return ''
+}
+
+export function extractInitials(name = '') {
+  const parts = String(name).trim().split(/\s+/).filter(Boolean)
+  if (!parts.length) return 'MG'
+  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
+  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
+}
+
+export function resolveLocalizedText(value, locale = customizeLocale.value) {
+  if (value && typeof value === 'object') return pickLocale(value, locale)
+  return value ?? ''
+}
+
+export function formatHolidayDateBadge(key, locale = customizeLocale.value) {
+  const date = parseDateKey(key)
+  const day = String(date.getDate()).padStart(2, '0')
+  const tag = locale === 'ja' ? 'ja-JP' : locale === 'en' ? 'en-US' : 'th-TH'
+  const month = new Intl.DateTimeFormat(tag, { month: 'short' }).format(date)
+  const fullDate = new Intl.DateTimeFormat(tag, {
+    weekday: 'long',
+    day: 'numeric',
+    month: 'long',
+    year: 'numeric',
+  }).format(date)
+  return { day, month, fullDate }
+}
+
+export function formatShortDateRange(startKey, endKey, locale = customizeLocale.value) {
+  const s = parseDateKey(startKey)
+  const e = parseDateKey(endKey)
+  const tag = locale === 'ja' ? 'ja-JP' : locale === 'en' ? 'en-US' : 'th-TH'
+  const fmt = new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'short', year: 'numeric' })
+  return `${fmt.format(s)} – ${fmt.format(e)}`
+}
+
+export function normalizeDateKey(date) {
+  return date instanceof Date ? dateKey(date) : ''
+}
```

</details>

<details>
<summary><code>interpreter-settings/useInterpreterSettings.js</code> [MOD] (+24 / -22)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/useInterpreterSettings.js b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
index 0637cb1..dd0be24 100644
--- a/src/examples/customize/interpreter-settings/useInterpreterSettings.js
+++ b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
@@ -1,21 +1,25 @@
 import { computed, reactive, ref, unref } from 'vue'
 import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
 import { parseDateKey } from '../shared/dateUtils.js'
-import { staff } from '../shared/scheduleData.js'
 import {
   calculateInclusiveDays,
-  defaultActiveDelegation,
-  defaultFormValues,
-  defaultLunchSlotId,
-  defaultManagerProfile,
-  defaultSpecialHolidays,
   formatLunchRange,
   getLunchSlotById,
-  lunchSlotOptions,
   normalizeDateKey,
   resolveLocalizedText,
   validateDelegationRange,
-} from './settingsSeedData.js'
+} from './settingsHelpers.js'
+
+function normalizeProfile(profile) {
+  return {
+    displayName: '',
+    email: '',
+    role: '',
+    photoUrl: '',
+    updatedTimeLabel: '',
+    ...(profile && typeof profile === 'object' ? profile : {}),
+  }
+}
 
 /**
  * State และการทำงานของหน้า Settings
@@ -33,10 +37,10 @@ import {
 export function useInterpreterSettings(options = {}) {
   const t = createTranslator('InterpreterSettings')
 
-  const staffOptions = computed(() => unref(options.staffList) ?? staff)
+  const staffOptions = computed(() => unref(options.staffList) ?? [])
   const staffById = computed(() => Object.fromEntries(staffOptions.value.map(person => [person.id, person])))
-  const lunchSlots = computed(() => unref(options.lunchSlots) ?? lunchSlotOptions)
-  const formDefaults = options.formDefaults ?? defaultFormValues
+  const lunchSlots = computed(() => unref(options.lunchSlots) ?? [])
+  const formDefaults = options.formDefaults ?? {}
 
   // === ข้อความแจ้งเตือนกลาง ===
   const notice = ref(null)
@@ -76,7 +80,7 @@ export function useInterpreterSettings(options = {}) {
   }
 
   // === 1. จัดการเวลาพักกลางวัน (Lunch Slot) ===
-  const savedLunchSlotId = ref(options.initialLunchSlotId ?? defaultLunchSlotId)
+  const savedLunchSlotId = ref(options.initialLunchSlotId ?? '')
   const selectedLunchSlotId = ref(savedLunchSlotId.value)
 
   const savedLunchSlot = computed(() => getLunchSlotById(savedLunchSlotId.value, lunchSlots.value))
@@ -101,7 +105,7 @@ export function useInterpreterSettings(options = {}) {
 
   // === 2. จัดการวันหยุดพิเศษ (Special Holidays) ===
   const holidays = ref(
-    (options.initialHolidays ?? defaultSpecialHolidays).map(item => ({ ...item })),
+    (Array.isArray(options.initialHolidays) ? options.initialHolidays : []).map(item => ({ ...item })),
   )
   const newHolidayDate = ref(
     formDefaults.holidayDateKey ? parseDateKey(formDefaults.holidayDateKey) : new Date(),
@@ -163,9 +167,7 @@ export function useInterpreterSettings(options = {}) {
 
   // === 3. มอบหมายผู้จัดการชั่วคราว (Acting Manager Delegation) ===
   const activeDelegation = ref(
-    options.initialDelegation === null
-      ? null
-      : { ...(options.initialDelegation ?? defaultActiveDelegation) },
+    options.initialDelegation ? { ...options.initialDelegation } : null,
   )
 
   const delegationDraft = formDefaults.delegation ?? {}
@@ -249,7 +251,7 @@ export function useInterpreterSettings(options = {}) {
   }
 
   // === 4. จัดการโปรไฟล์ (Profile Settings) ===
-  const baseProfile = options.initialProfile ?? defaultManagerProfile
+  const baseProfile = normalizeProfile(options.initialProfile)
   const savedProfile = ref({ ...baseProfile })
   const draftDisplayName = ref(baseProfile.displayName)
   const draftPhotoUrl = ref(baseProfile.photoUrl || '')
@@ -326,18 +328,18 @@ export function useInterpreterSettings(options = {}) {
    * ซิงก์ค่าตั้งต้นใหม่หลังโหลดข้อมูลจาก API เสร็จ (ใช้เมื่อสลับ prop loading จาก true → false)
    */
   function hydrate(next = {}) {
-    const lunchId = next.initialLunchSlotId ?? defaultLunchSlotId
+    const lunchId = next.initialLunchSlotId ?? ''
     savedLunchSlotId.value = lunchId
     selectedLunchSlotId.value = lunchId
 
-    const nextHolidays = next.initialHolidays ?? defaultSpecialHolidays
+    const nextHolidays = Array.isArray(next.initialHolidays) ? next.initialHolidays : []
     holidays.value = nextHolidays.map(item => ({ ...item }))
 
-    const nextDelegation = next.initialDelegation === undefined ? defaultActiveDelegation : next.initialDelegation
+    const nextDelegation = next.initialDelegation ?? null
     activeDelegation.value = nextDelegation ? { ...nextDelegation } : null
 
-    const nextProfile = next.initialProfile ?? defaultManagerProfile
-    savedProfile.value = { ...nextProfile }
+    const nextProfile = normalizeProfile(next.initialProfile)
+    savedProfile.value = nextProfile
     draftDisplayName.value = savedProfile.value.displayName
     draftPhotoUrl.value = savedProfile.value.photoUrl || ''
     draftPhotoFile.value = null
```

</details>

</details>

## 2026-12-22: หน้า Settings รองรับ Responsive แบบ Container Queries, ย้ายโปรไฟล์ขึ้นบนสุด และเพิ่ม Skeleton Loading

Commit: `ac350a0..5629ae9` · รวม `+875 / -346` (7 ไฟล์)

**ไฟล์ที่เปลี่ยน (7 ไฟล์)**

- `interpreter-settings/InterpreterSettings.vue` (`+57 / -7`)
- `interpreter-settings/LunchSlotCard.vue` (`+112 / -31`)
- `interpreter-settings/SpecialHolidaysCard.vue` (`+134 / -49`)
- `interpreter-settings/ActingManagerCard.vue` (`+320 / -171`)
- `interpreter-settings/ProfileSettingsCard.vue` (`+218 / -88`)
- `interpreter-settings/useInterpreterSettings.js` (`+23 / -0`)
- `shared/tokens.css` (`+11 / -0`)

**มีอะไรใหม่**

- เปลี่ยนเลย์เอาต์หน้าตั้งค่าทั้ง 5 ไฟล์เป็น CSS Container Queries รองรับทุกขนาดจอและโหมดพรีวิว Tablet / Mobile โดยไม่ล้นขอบ
- เมื่อหน้าจอยุบเป็น 1 คอลัมน์ (Tablet / Mobile) การ์ดจัดการโปรไฟล์จะแสดงอยู่บนสุดก่อนการ์ดตั้งค่าระบบ
- เพิ่ม prop :loading เพื่อแสดงโครงร่าง PrimeVue Skeleton ครบทั้ง 4 การ์ดทั้ง Light / Dark Mode และซิงก์ค่า initial-* จาก API อัตโนมัติทันทีที่โหลดเสร็จ

**ต้องแก้ฝั่งเว็บ:** ส่ง :loading="isLoading" เข้า <InterpreterSettings> ได้เลยตามตัวอย่าง SettingsView.vue ด้านล่าง

<details>
<summary>ดู Git Diff รายไฟล์ (+875 / -346 · 7 ไฟล์)</summary>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+57 / -7)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index 41313e6..6a62ba3 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -1,5 +1,5 @@
 <script setup>
-import { toRef } from 'vue'
+import { toRef, watch } from 'vue'
 import Message from 'primevue/message'
 import { createTranslator } from '../shared/customizeLocale.js'
 import { staff } from '../shared/scheduleData.js'
@@ -42,6 +42,8 @@ const props = defineProps({
    * { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile }
    */
   actions: { type: Object, default: null },
+  /** แสดงโครงร่าง Skeleton ระหว่างรอโหลดข้อมูลตั้งต้นจาก API */
+  loading: { type: Boolean, default: false },
 })
 
 const emit = defineEmits([
@@ -64,6 +66,7 @@ const {
   noticeText,
   clearNotice,
   pending,
+  hydrate,
   savedLunchSlotId,
   selectedLunchSlotId,
   isLunchDirty,
@@ -111,23 +114,36 @@ const {
   onSaveProfile: payload => emit('save-profile', payload),
   onActionError: payload => emit('action-error', payload),
 })
+
+// เมื่อโหลดข้อมูลเสร็จ (loading: true → false) ให้ซิงก์ค่า initial-* ที่เพิ่งได้รับจาก API เข้าสู่ state
+watch(() => props.loading, (isLoading, wasLoading) => {
+  if (wasLoading && !isLoading) {
+    hydrate({
+      initialLunchSlotId: props.initialLunchSlotId,
+      initialHolidays: props.initialHolidays,
+      initialDelegation: props.initialDelegation,
+      initialProfile: props.initialProfile,
+    })
+  }
+})
 </script>
 
 <template>
-  <section class="interpreter-settings indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria')">
-    <Message v-if="noticeText" :severity="notice.severity" closable @close="clearNotice">
+  <section class="interpreter-settings indigo-theme w-100 d-grid gap-3" :aria-label="t('sectionAria')" :aria-busy="loading">
+    <Message v-if="noticeText && !loading" :severity="notice.severity" closable @close="clearNotice">
       {{ noticeText }}
     </Message>
 
-    <!-- กริด 2 คอลัมน์เต็มหน้าตาม Penpot: ซ้าย 3 การ์ดระบบงาน / ขวา การ์ดโปรไฟล์ -->
-    <div class="row g-3 align-items-stretch">
-      <div class="col-12 col-xl-8 min-w-0 d-flex flex-column gap-3">
+    <!-- กริด 2 คอลัมน์เต็มหน้าตาม Penpot: ซ้าย 3 การ์ดระบบงาน / ขวา การ์ดโปรไฟล์ (รองรับ Container Query ทุกขนาด) -->
+    <div class="settings-layout">
+      <div class="settings-main-col min-w-0 d-flex flex-column gap-3">
         <LunchSlotCard
           :selected-id="selectedLunchSlotId"
           :saved-id="savedLunchSlotId"
           :dirty="isLunchDirty"
           :slots="lunchSlots"
           :saving="pending.lunch"
+          :loading="loading"
           @select="selectedLunchSlotId = $event"
           @save="saveLunchSlot"
         />
@@ -138,6 +154,7 @@ const {
           :holidays="sortedHolidays"
           :adding="pending.holidayAdd"
           :removing-id="pending.holidayRemoveId"
+          :loading="loading"
           @add="addHoliday"
           @remove="removeHoliday"
         />
@@ -153,13 +170,14 @@ const {
           :staff-options="staffOptions"
           :duration-days="delegationDurationDays"
           :saving="pending.delegation"
+          :loading="loading"
           @save="saveDelegation"
           @reset="resetDelegationForm"
           @revoke="revokeDelegation"
         />
       </div>
 
-      <div class="col-12 col-xl-4 min-w-0">
+      <div class="settings-profile-col min-w-0">
         <ProfileSettingsCard
           v-model:display-name="draftDisplayName"
           v-model:photo-url="draftPhotoUrl"
@@ -167,6 +185,7 @@ const {
           :dirty="isProfileDirty"
           :updated-label="updatedLabel"
           :saving="pending.profile"
+          :loading="loading"
           @save="saveProfile"
           @cancel="cancelProfileDraft"
           @upload-photo="setProfilePhoto"
@@ -179,10 +198,41 @@ const {
 
 <style scoped>
 .interpreter-settings {
+  container-type: inline-size;
+  container-name: settings-page;
   grid-template-columns: minmax(0, 1fr);
   min-width: 0;
 }
 
+.settings-layout {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 1rem;
+  align-items: stretch;
+  min-width: 0;
+}
+
+/* บนหน้าจอ 1 คอลัมน์ (Tablet / Mobile) แสดงการ์ดจัดการโปรไฟล์ไว้บนสุดก่อนการตั้งค่าระบบ */
+.settings-profile-col {
+  order: -1;
+}
+
+@container settings-page (min-width: 980px) {
+  .settings-layout {
+    grid-template-columns: minmax(0, 1.85fr) minmax(18.5rem, 1fr);
+  }
+
+  .settings-profile-col {
+    order: 0;
+  }
+}
+
+@container settings-page (min-width: 1320px) {
+  .settings-layout {
+    grid-template-columns: minmax(0, 2.2fr) minmax(21rem, 1fr);
+  }
+}
+
 .interpreter-settings :deep(.p-message),
 .interpreter-settings :deep(.p-message-content),
 .interpreter-settings :deep(.p-message-text) {
```

</details>

<details>
<summary><code>interpreter-settings/LunchSlotCard.vue</code> [MOD] (+112 / -31)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/LunchSlotCard.vue b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
index d0e28a8..f4d4509 100644
--- a/src/examples/customize/interpreter-settings/LunchSlotCard.vue
+++ b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
@@ -1,5 +1,6 @@
 <script setup>
 import Button from 'primevue/button'
+import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator } from '../shared/customizeLocale.js'
 import { formatLunchRange, getLunchSlotById, lunchSlotOptions } from './settingsSeedData.js'
@@ -15,6 +16,8 @@ const props = defineProps({
   dirty: { type: Boolean, default: false },
   /** กำลังบันทึก (แสดง loading บนปุ่ม) */
   saving: { type: Boolean, default: false },
+  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
+  loading: { type: Boolean, default: false },
 })
 
 const emit = defineEmits(['select', 'save'])
@@ -28,23 +31,55 @@ function savedRangeText(savedId) {
 </script>
 
 <template>
-  <section class="settings-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')">
-    <div class="p-3 p-sm-4">
-      <div class="d-flex align-items-start align-items-sm-center justify-content-between flex-wrap gap-2 mb-3">
-        <div class="min-w-0">
-          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+  <section class="settings-card lunch-slot-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')" :aria-busy="loading">
+    <template v-if="loading">
+      <div class="lunch-card-body">
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
+          <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+            <Skeleton width="11rem" height="1.15rem" border-radius="0.4rem" />
+            <Skeleton width="min(22rem, 90%)" height="0.82rem" border-radius="0.35rem" />
+          </div>
+          <Skeleton width="8.5rem" height="1.55rem" border-radius="999px" />
+        </div>
+
+        <div class="lunch-options-grid">
+          <div v-for="n in 3" :key="n" class="lunch-option-card rounded-3 p-3 d-flex flex-column justify-content-between gap-3">
+            <div class="d-flex align-items-center justify-content-between gap-2">
+              <Skeleton shape="circle" size="1.125rem" />
+              <Skeleton width="4.25rem" height="1.35rem" border-radius="999px" />
+            </div>
+            <div class="d-flex flex-column gap-2">
+              <Skeleton width="7.5rem" height="1.35rem" border-radius="0.4rem" />
+              <Skeleton width="5.5rem" height="0.8rem" border-radius="0.35rem" />
+            </div>
+          </div>
         </div>
-        <Tag
-          :value="t('activeBadge', { range: savedRangeText(savedId) })"
-          class="status-pill"
-          data-tone="primary"
-        />
       </div>
 
-      <div class="row row-cols-1 row-cols-md-3 g-3" role="radiogroup" :aria-label="t('heading')">
-        <div v-for="opt in slots" :key="opt.id" class="col">
+      <div class="settings-card-footer lunch-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
+        <Skeleton width="min(18rem, 65%)" height="0.85rem" border-radius="0.35rem" />
+        <Skeleton width="8.5rem" height="2.15rem" border-radius="0.5rem" class="lunch-save-btn ms-auto" />
+      </div>
+    </template>
+
+    <template v-else>
+      <div class="lunch-card-body">
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
+          <div class="min-w-0">
+            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+          </div>
+          <Tag
+            :value="t('activeBadge', { range: savedRangeText(savedId) })"
+            class="status-pill flex-shrink-0"
+            data-tone="primary"
+          />
+        </div>
+
+        <div class="lunch-options-grid" role="radiogroup" :aria-label="t('heading')">
           <button
+            v-for="opt in slots"
+            :key="opt.id"
             type="button"
             role="radio"
             :aria-checked="selectedId === opt.id"
@@ -57,35 +92,36 @@ function savedRangeText(savedId) {
                 <span v-if="selectedId === opt.id" class="lunch-radio-dot"></span>
               </span>
               <span
-                class="lunch-round-pill rounded-pill fw-semibold px-2 py-1"
+                class="lunch-round-pill rounded-pill fw-semibold px-2 py-1 text-nowrap"
                 :class="selectedId === opt.id ? 'is-active' : ''"
               >
                 {{ savedId === opt.id ? t('roundActive', { n: opt.round }) : t('roundLabel', { n: opt.round }) }}
               </span>
             </div>
 
-            <div>
-              <div class="lunch-time fw-bold">{{ formatLunchRange(opt) }}</div>
+            <div class="min-w-0">
+              <div class="lunch-time fw-bold text-nowrap">{{ formatLunchRange(opt) }}</div>
               <div class="lunch-duration mt-1">{{ t('durationLabel', { mins: opt.minutes }) }}</div>
             </div>
           </button>
         </div>
       </div>
-    </div>
-
-    <div class="settings-card-footer border-top px-3 px-sm-4 py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
-      <span class="settings-footer-note">{{ t('footerNote') }}</span>
-      <Button
-        type="button"
-        size="small"
-        :label="t('saveBtn')"
-        :disabled="!dirty && selectedId === savedId"
-        :loading="saving"
-        @click="emit('save')"
-      >
-        <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
-      </Button>
-    </div>
+
+      <div class="settings-card-footer lunch-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
+        <span class="settings-footer-note lunch-footer-note min-w-0">{{ t('footerNote') }}</span>
+        <Button
+          type="button"
+          size="small"
+          class="lunch-save-btn flex-shrink-0 ms-auto"
+          :label="t('saveBtn')"
+          :disabled="!dirty && selectedId === savedId"
+          :loading="saving"
+          @click="emit('save')"
+        >
+          <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
+        </Button>
+      </div>
+    </template>
   </section>
 </template>
 
@@ -95,6 +131,51 @@ function savedRangeText(savedId) {
   background: var(--cz-bg, #ffffff);
 }
 
+.lunch-slot-card {
+  container-type: inline-size;
+  container-name: lunch-card;
+}
+
+.lunch-card-body {
+  padding: 1rem;
+}
+
+.lunch-card-footer {
+  padding: 0.85rem 1rem;
+}
+
+.lunch-footer-note {
+  flex: 1 1 14rem;
+}
+
+.lunch-options-grid {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 0.75rem;
+}
+
+@container lunch-card (min-width: 480px) {
+  .lunch-card-body {
+    padding: 1.25rem 1.5rem;
+  }
+
+  .lunch-card-footer {
+    padding: 0.9rem 1.5rem;
+  }
+}
+
+@container lunch-card (min-width: 540px) {
+  .lunch-options-grid {
+    grid-template-columns: repeat(3, minmax(0, 1fr));
+  }
+}
+
+@container lunch-card (max-width: 440px) {
+  .lunch-save-btn {
+    width: 100%;
+  }
+}
+
 .settings-card-title {
   color: var(--cz-text, #0f172a);
   font-size: 0.95rem;
```

</details>

<details>
<summary><code>interpreter-settings/SpecialHolidaysCard.vue</code> [MOD] (+134 / -49)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
index 00244dd..0af1610 100644
--- a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
+++ b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
@@ -3,6 +3,7 @@ import { computed } from 'vue'
 import Button from 'primevue/button'
 import DatePicker from 'primevue/datepicker'
 import InputText from 'primevue/inputtext'
+import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
 import { formatYearLabel } from '../shared/dateUtils.js'
@@ -15,6 +16,8 @@ const props = defineProps({
   adding: { type: Boolean, default: false },
   /** id ของวันหยุดที่กำลังลบ (แสดง loading บนปุ่มลบ) */
   removingId: { type: String, default: '' },
+  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
+  loading: { type: Boolean, default: false },
 })
 
 const newDate = defineModel('newDate', { type: [Date, null], default: null })
@@ -40,46 +43,83 @@ const localizedHolidays = computed(() =>
 </script>
 
 <template>
-  <section class="settings-card bg-white border rounded-3 p-3 p-sm-4" :aria-label="t('heading')">
-    <div class="d-flex align-items-start align-items-sm-center justify-content-between flex-wrap gap-2 mb-3">
-      <div class="min-w-0">
-        <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-        <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+  <section class="settings-card holidays-card bg-white border rounded-3" :aria-label="t('heading')" :aria-busy="loading">
+    <template v-if="loading">
+      <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
+        <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+          <Skeleton width="9.5rem" height="1.15rem" border-radius="0.4rem" />
+          <Skeleton width="min(23rem, 90%)" height="0.82rem" border-radius="0.35rem" />
+        </div>
+        <Skeleton width="7.5rem" height="1.55rem" border-radius="999px" />
+      </div>
+
+      <div class="holiday-add-form mb-3">
+        <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+        <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+        <Skeleton width="9.5rem" height="2.375rem" border-radius="0.5rem" class="holiday-add-btn-skeleton" />
+      </div>
+
+      <div class="holiday-list-grid">
+        <div
+          v-for="n in 4"
+          :key="n"
+          class="holiday-item-skeleton d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2"
+        >
+          <div class="d-flex align-items-center gap-2 gap-sm-3 flex-grow-1 min-w-0">
+            <Skeleton width="2.625rem" height="2.5rem" border-radius="0.4rem" class="flex-shrink-0" />
+            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+              <Skeleton width="68%" height="0.88rem" border-radius="0.35rem" />
+              <Skeleton width="84%" height="0.72rem" border-radius="0.35rem" />
+            </div>
+          </div>
+          <Skeleton width="2rem" height="2rem" border-radius="0.5rem" class="flex-shrink-0" />
+        </div>
+      </div>
+    </template>
+
+    <template v-else>
+      <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-3">
+        <div class="min-w-0">
+          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+        </div>
+        <Tag
+          :value="t('countBadge', { year: yearLabel, count: holidays.length })"
+          class="status-pill flex-shrink-0"
+          data-tone="holiday"
+        />
       </div>
-      <Tag
-        :value="t('countBadge', { year: yearLabel, count: holidays.length })"
-        class="status-pill"
-        data-tone="holiday"
-      />
-    </div>
-
-    <!-- ฟอร์มเพิ่มวันหยุดพิเศษแบบแถวเดียว -->
-    <form class="holiday-add-form d-flex flex-column flex-md-row align-items-stretch align-items-md-center gap-2 mb-3" @submit.prevent="emit('add')">
-      <DatePicker
-        v-model="newDate"
-        date-format="dd/mm/yy"
-        show-icon
-        icon-display="input"
-        :panel-class="overlayThemeClass()"
-        :placeholder="t('datePlaceholder')"
-        class="holiday-date-picker flex-shrink-0"
-        :aria-label="t('dateAria')"
-      />
-      <InputText
-        v-model="newName"
-        :placeholder="t('namePlaceholder')"
-        class="flex-fill min-w-0"
-        :aria-label="t('nameAria')"
-      />
-      <Button type="submit" size="small" :label="t('addBtn')" :loading="adding" class="holiday-add-btn flex-shrink-0">
-        <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
-      </Button>
-    </form>
-
-    <!-- รายการวันหยุดพิเศษแบบ 2 คอลัมน์ -->
-    <div v-if="localizedHolidays.length" class="row row-cols-1 row-cols-md-2 g-2">
-      <div v-for="item in localizedHolidays" :key="item.id" class="col">
-        <div class="holiday-item d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2">
+
+      <!-- ฟอร์มเพิ่มวันหยุดพิเศษ (แถวเดียวบนจอกว้าง / ซ้อนแนวตั้งบนจอแคบ) -->
+      <form class="holiday-add-form mb-3" @submit.prevent="emit('add')">
+        <DatePicker
+          v-model="newDate"
+          date-format="dd/mm/yy"
+          show-icon
+          icon-display="input"
+          :panel-class="overlayThemeClass()"
+          :placeholder="t('datePlaceholder')"
+          class="holiday-date-picker w-100"
+          :aria-label="t('dateAria')"
+        />
+        <InputText
+          v-model="newName"
+          :placeholder="t('namePlaceholder')"
+          class="w-100 min-w-0"
+          :aria-label="t('nameAria')"
+        />
+        <Button type="submit" size="small" :label="t('addBtn')" :loading="adding" class="holiday-add-btn">
+          <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
+        </Button>
+      </form>
+
+      <!-- รายการวันหยุดพิเศษ (2 คอลัมน์บนจอกว้าง / 1 คอลัมน์บนจอแคบ) -->
+      <div v-if="localizedHolidays.length" class="holiday-list-grid">
+        <div
+          v-for="item in localizedHolidays"
+          :key="item.id"
+          class="holiday-item d-flex align-items-center justify-content-between gap-2 rounded-3 px-3 py-2 min-w-0"
+        >
           <div class="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
             <div class="holiday-date-box d-flex flex-column align-items-center justify-content-center rounded-2 flex-shrink-0">
               <span class="holiday-day fw-bold lh-1">{{ item.badge.day }}</span>
@@ -105,11 +145,11 @@ const localizedHolidays = computed(() =>
           </Button>
         </div>
       </div>
-    </div>
 
-    <div v-else class="holiday-empty rounded-3 text-center py-3 px-2">
-      {{ t('emptyState') }}
-    </div>
+      <div v-else class="holiday-empty rounded-3 text-center py-3 px-2">
+        {{ t('emptyState') }}
+      </div>
+    </template>
   </section>
 </template>
 
@@ -119,6 +159,12 @@ const localizedHolidays = computed(() =>
   background: var(--cz-bg, #ffffff);
 }
 
+.holidays-card {
+  container-type: inline-size;
+  container-name: holidays-card;
+  padding: 1rem;
+}
+
 .settings-card-title {
   color: var(--cz-text, #0f172a);
   font-size: 0.95rem;
@@ -129,20 +175,59 @@ const localizedHolidays = computed(() =>
   font-size: 0.76rem;
 }
 
-.holiday-date-picker {
-  width: 100%;
+.holiday-add-form {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 0.5rem;
 }
 
-@media (min-width: 768px) {
-  .holiday-date-picker {
-    width: 11rem;
-  }
+.holiday-list-grid {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 0.5rem;
 }
 
 .holiday-add-btn.p-button {
   min-height: 2.375rem;
   padding-inline: 1rem;
   white-space: nowrap;
+  width: 100%;
+}
+
+.holiday-add-btn-skeleton {
+  width: 100% !important;
+}
+
+.holiday-item-skeleton {
+  border: 1px solid var(--cz-border, #e2e8f0);
+  background: var(--cz-bg-subtle, #f8fafc);
+}
+
+@container holidays-card (min-width: 480px) {
+  .holidays-card {
+    padding: 1.25rem 1.5rem;
+  }
+}
+
+@container holidays-card (min-width: 540px) {
+  .holiday-list-grid {
+    grid-template-columns: repeat(2, minmax(0, 1fr));
+  }
+}
+
+@container holidays-card (min-width: 560px) {
+  .holiday-add-form {
+    grid-template-columns: 10.5rem minmax(0, 1fr) auto;
+    align-items: center;
+  }
+
+  .holiday-add-btn.p-button {
+    width: auto;
+  }
+
+  .holiday-add-btn-skeleton {
+    width: 9.5rem !important;
+  }
 }
 
 .holiday-item {
```

</details>

<details>
<summary><code>interpreter-settings/ActingManagerCard.vue</code> [MOD] (+320 / -171)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ActingManagerCard.vue b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
index c0212bd..867f4ae 100644
--- a/src/examples/customize/interpreter-settings/ActingManagerCard.vue
+++ b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
@@ -5,6 +5,7 @@ import Button from 'primevue/button'
 import DatePicker from 'primevue/datepicker'
 import InputText from 'primevue/inputtext'
 import Select from 'primevue/select'
+import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale, overlayThemeClass } from '../shared/customizeLocale.js'
 import { formatShortDateRange, resolveLocalizedText } from './settingsSeedData.js'
@@ -22,6 +23,8 @@ const props = defineProps({
   durationDays: { type: Number, default: 0 },
   /** กำลังบันทึกหรือยกเลิกการมอบหมาย (แสดง loading บนปุ่ม) */
   saving: { type: Boolean, default: false },
+  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
+  loading: { type: Boolean, default: false },
 })
 
 const staffId = defineModel('staffId', { type: String, default: '' })
@@ -53,185 +56,241 @@ const selectedStaffOption = computed(() =>
 </script>
 
 <template>
-  <section class="settings-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')">
-    <div class="p-3 p-sm-4 d-flex flex-column gap-3">
-      <!-- หัวข้อการ์ด -->
-      <div class="d-flex align-items-start align-items-sm-center justify-content-between flex-wrap flex-lg-nowrap gap-2">
-        <div class="min-w-0">
-          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+  <section class="settings-card acting-card bg-white border rounded-3 overflow-hidden" :aria-label="t('heading')" :aria-busy="loading">
+    <template v-if="loading">
+      <div class="acting-card-body d-flex flex-column gap-3">
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2">
+          <div class="acting-header-copy d-flex flex-column gap-2 min-w-0">
+            <Skeleton width="11.5rem" height="1.15rem" border-radius="0.4rem" />
+            <Skeleton width="min(26rem, 92%)" height="0.82rem" border-radius="0.35rem" />
+          </div>
+          <Skeleton width="9rem" height="1.55rem" border-radius="999px" />
         </div>
-        <Tag
-          :value="activeDelegation ? t('activeCountBadge') : t('noneActiveBadge')"
-          class="status-pill flex-shrink-0"
-          :data-tone="activeDelegation ? 'available' : 'neutral'"
-        />
-      </div>
 
-      <!-- แถบสถานะผู้จัดการชั่วคราวที่กำลังมีผล -->
-      <div
-        v-if="activeDelegation && activeStaff"
-        class="active-delegation-banner rounded-3 px-3 py-3 d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3"
-      >
-        <div class="d-flex align-items-center gap-3 min-w-0">
-          <Avatar
-            :label="activeStaff.initials"
-            shape="circle"
-            class="staff-avatar flex-shrink-0"
-            :style="{
-              width: '2.5rem',
-              height: '2.5rem',
-              fontSize: '0.78rem',
-              '--avatar-fill': activeStaff.color,
-              '--avatar-text': activeStaff.textColor,
-              '--avatar-ring': activeStaff.ring,
-            }"
-            aria-hidden="true"
-          />
-          <div class="min-w-0">
-            <div class="d-flex align-items-center flex-wrap gap-2">
-              <span class="active-person-name fw-bold">{{ activeStaff.name }}</span>
-              <Tag :value="t('actingRoleTag')" class="status-pill status-pill-xs" data-tone="primary" data-dot="false" />
-              <Tag :value="t('activeNowTag')" class="status-pill status-pill-xs" data-tone="available" />
-            </div>
-            <div class="active-person-meta mt-1">
-              {{ t('activeDateSummary', { range: activeRangeText, days: activeDays }) }}
-            </div>
-            <div v-if="activeNoteText" class="active-person-note mt-1">
-              {{ t('notePrefix', { note: activeNoteText }) }}
+        <div class="active-delegation-banner active-delegation-skeleton rounded-3 p-3">
+          <div class="d-flex align-items-center gap-3 flex-grow-1 min-w-0">
+            <Skeleton shape="circle" size="2.5rem" class="flex-shrink-0" />
+            <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+              <Skeleton width="min(14rem, 75%)" height="0.95rem" border-radius="0.35rem" />
+              <Skeleton width="min(18rem, 90%)" height="0.78rem" border-radius="0.35rem" />
             </div>
           </div>
+          <Skeleton width="8.5rem" height="2.125rem" border-radius="0.5rem" class="revoke-skeleton flex-shrink-0" />
         </div>
 
-        <Button
-          type="button"
-          size="small"
-          :label="t('revokeBtn')"
-          class="btn-outline-danger-soft revoke-btn flex-shrink-0"
-          :loading="saving"
-          @click="emit('revoke')"
-        >
-          <template #icon><i class="bi bi-x-circle me-1" aria-hidden="true"></i></template>
-        </Button>
+        <div class="acting-form-grid">
+          <div class="acting-field-half d-flex flex-column gap-2">
+            <Skeleton width="8rem" height="0.8rem" border-radius="0.3rem" />
+            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+          </div>
+          <div class="acting-field-half d-flex flex-column gap-2">
+            <Skeleton width="7rem" height="0.8rem" border-radius="0.3rem" />
+            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+          </div>
+          <div class="acting-field-date d-flex flex-column gap-2">
+            <Skeleton width="5.5rem" height="0.8rem" border-radius="0.3rem" />
+            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+          </div>
+          <div class="acting-field-date d-flex flex-column gap-2">
+            <Skeleton width="5.5rem" height="0.8rem" border-radius="0.3rem" />
+            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+          </div>
+          <div class="acting-field-duration d-flex flex-column gap-2">
+            <Skeleton width="3.5rem" height="0.8rem" border-radius="0.3rem" />
+            <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+          </div>
+        </div>
       </div>
 
-      <!-- ฟอร์มกำหนดผู้จัดการชั่วคราว -->
-      <div class="row g-3">
-        <div class="col-12 col-md-6">
-          <label class="form-label settings-field-label" for="acting-staff-select">{{ t('interpreterLabel') }} *</label>
-          <Select
-            v-model="staffId"
-            input-id="acting-staff-select"
-            :options="staffOptions"
-            option-label="name"
-            option-value="id"
-            :placeholder="t('interpreterPlaceholder')"
-            :overlay-class="overlayThemeClass()"
-            class="w-100"
-          >
-            <template #value="{ placeholder }">
-              <div v-if="selectedStaffOption" class="d-flex align-items-center gap-2 min-w-0">
-                <Avatar
-                  :label="selectedStaffOption.initials"
-                  shape="circle"
-                  class="staff-avatar"
-                  :style="{
-                    width: '1.45rem',
-                    height: '1.45rem',
-                    fontSize: '0.58rem',
-                    '--avatar-fill': selectedStaffOption.color,
-                    '--avatar-text': selectedStaffOption.textColor,
-                  }"
-                  aria-hidden="true"
-                />
-                <span class="text-truncate">{{ selectedStaffOption.name }} · {{ t('availableSuffix') }}</span>
-              </div>
-              <span v-else>{{ placeholder }}</span>
-            </template>
-            <template #option="{ option }">
-              <div class="d-flex align-items-center gap-2">
-                <Avatar
-                  :label="option.initials"
-                  shape="circle"
-                  class="staff-avatar"
-                  :style="{
-                    width: '1.45rem',
-                    height: '1.45rem',
-                    fontSize: '0.58rem',
-                    '--avatar-fill': option.color,
-                    '--avatar-text': option.textColor,
-                  }"
-                  aria-hidden="true"
-                />
-                <span>{{ option.name }}</span>
-              </div>
-            </template>
-          </Select>
+      <div class="settings-card-footer acting-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
+        <Skeleton width="min(20rem, 65%)" height="0.85rem" border-radius="0.35rem" />
+        <div class="acting-footer-actions d-flex align-items-center gap-2 ms-auto">
+          <Skeleton width="5rem" height="2.15rem" border-radius="0.5rem" />
+          <Skeleton width="8.5rem" height="2.15rem" border-radius="0.5rem" class="acting-save-btn" />
         </div>
-
-        <div class="col-12 col-md-6">
-          <label class="form-label settings-field-label" for="acting-note-input">{{ t('noteLabel') }}</label>
-          <InputText
-            id="acting-note-input"
-            v-model="note"
-            :placeholder="t('notePlaceholder')"
-            class="w-100"
+      </div>
+    </template>
+
+    <template v-else>
+      <div class="acting-card-body d-flex flex-column gap-3">
+        <!-- หัวข้อการ์ด -->
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2">
+          <div class="acting-header-copy min-w-0">
+            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+          </div>
+          <Tag
+            :value="activeDelegation ? t('activeCountBadge') : t('noneActiveBadge')"
+            class="status-pill flex-shrink-0"
+            :data-tone="activeDelegation ? 'available' : 'neutral'"
           />
         </div>
 
-        <div class="col-12 col-sm-6 col-md-5">
-          <label class="form-label settings-field-label" for="acting-start-date">{{ t('startDateLabel') }} *</label>
-          <DatePicker
-            v-model="startDate"
-            input-id="acting-start-date"
-            date-format="dd/mm/yy"
-            show-icon
-            icon-display="input"
-            :panel-class="overlayThemeClass()"
-            :placeholder="t('datePlaceholder')"
-            class="w-100"
-          />
-        </div>
+        <!-- แถบสถานะผู้จัดการชั่วคราวที่กำลังมีผล -->
+        <div
+          v-if="activeDelegation && activeStaff"
+          class="active-delegation-banner rounded-3 p-3"
+        >
+          <div class="d-flex align-items-start gap-3 min-w-0">
+            <Avatar
+              :label="activeStaff.initials"
+              shape="circle"
+              class="staff-avatar flex-shrink-0"
+              :style="{
+                width: '2.5rem',
+                height: '2.5rem',
+                fontSize: '0.78rem',
+                '--avatar-fill': activeStaff.color,
+                '--avatar-text': activeStaff.textColor,
+                '--avatar-ring': activeStaff.ring,
+              }"
+              aria-hidden="true"
+            />
+            <div class="min-w-0">
+              <div class="d-flex align-items-center flex-wrap gap-2">
+                <span class="active-person-name fw-bold">{{ activeStaff.name }}</span>
+                <Tag :value="t('actingRoleTag')" class="status-pill status-pill-xs" data-tone="primary" data-dot="false" />
+                <Tag :value="t('activeNowTag')" class="status-pill status-pill-xs" data-tone="available" />
+              </div>
+              <div class="active-person-meta mt-1">
+                {{ t('activeDateSummary', { range: activeRangeText, days: activeDays }) }}
+              </div>
+              <div v-if="activeNoteText" class="active-person-note mt-1">
+                {{ t('notePrefix', { note: activeNoteText }) }}
+              </div>
+            </div>
+          </div>
 
-        <div class="col-12 col-sm-6 col-md-5">
-          <label class="form-label settings-field-label" for="acting-end-date">{{ t('endDateLabel') }} *</label>
-          <DatePicker
-            v-model="endDate"
-            input-id="acting-end-date"
-            date-format="dd/mm/yy"
-            show-icon
-            icon-display="input"
-            :min-date="startDate || undefined"
-            :panel-class="overlayThemeClass()"
-            :placeholder="t('datePlaceholder')"
-            class="w-100"
-          />
+          <Button
+            type="button"
+            size="small"
+            :label="t('revokeBtn')"
+            class="btn-outline-danger-soft revoke-btn flex-shrink-0"
+            :loading="saving"
+            @click="emit('revoke')"
+          >
+            <template #icon><i class="bi bi-x-circle me-1" aria-hidden="true"></i></template>
+          </Button>
         </div>
 
-        <div class="col-12 col-md-2">
-          <span class="form-label settings-field-label d-block">{{ t('durationLabel') }}</span>
-          <div
-            class="duration-readout w-100 rounded-2 d-flex align-items-center justify-content-center gap-1 px-2"
-            :class="durationDays > 0 ? 'has-value' : 'is-empty'"
-            role="status"
-            aria-live="polite"
-          >
-            <i v-if="durationDays > 0" class="bi bi-calendar-range duration-icon" aria-hidden="true"></i>
-            <span>{{ durationDays > 0 ? t('durationDays', { days: durationDays }) : t('durationInvalid') }}</span>
+        <!-- ฟอร์มกำหนดผู้จัดการชั่วคราว -->
+        <div class="acting-form-grid">
+          <div class="acting-field-half min-w-0">
+            <label class="form-label settings-field-label" for="acting-staff-select">{{ t('interpreterLabel') }} *</label>
+            <Select
+              v-model="staffId"
+              input-id="acting-staff-select"
+              :options="staffOptions"
+              option-label="name"
+              option-value="id"
+              :placeholder="t('interpreterPlaceholder')"
+              :overlay-class="overlayThemeClass()"
+              class="w-100"
+            >
+              <template #value="{ placeholder }">
+                <div v-if="selectedStaffOption" class="d-flex align-items-center gap-2 min-w-0">
+                  <Avatar
+                    :label="selectedStaffOption.initials"
+                    shape="circle"
+                    class="staff-avatar"
+                    :style="{
+                      width: '1.45rem',
+                      height: '1.45rem',
+                      fontSize: '0.58rem',
+                      '--avatar-fill': selectedStaffOption.color,
+                      '--avatar-text': selectedStaffOption.textColor,
+                    }"
+                    aria-hidden="true"
+                  />
+                  <span class="text-truncate">{{ selectedStaffOption.name }} · {{ t('availableSuffix') }}</span>
+                </div>
+                <span v-else>{{ placeholder }}</span>
+              </template>
+              <template #option="{ option }">
+                <div class="d-flex align-items-center gap-2">
+                  <Avatar
+                    :label="option.initials"
+                    shape="circle"
+                    class="staff-avatar"
+                    :style="{
+                      width: '1.45rem',
+                      height: '1.45rem',
+                      fontSize: '0.58rem',
+                      '--avatar-fill': option.color,
+                      '--avatar-text': option.textColor,
+                    }"
+                    aria-hidden="true"
+                  />
+                  <span>{{ option.name }}</span>
+                </div>
+              </template>
+            </Select>
+          </div>
+
+          <div class="acting-field-half min-w-0">
+            <label class="form-label settings-field-label" for="acting-note-input">{{ t('noteLabel') }}</label>
+            <InputText
+              id="acting-note-input"
+              v-model="note"
+              :placeholder="t('notePlaceholder')"
+              class="w-100"
+            />
+          </div>
+
+          <div class="acting-field-date min-w-0">
+            <label class="form-label settings-field-label" for="acting-start-date">{{ t('startDateLabel') }} *</label>
+            <DatePicker
+              v-model="startDate"
+              input-id="acting-start-date"
+              date-format="dd/mm/yy"
+              show-icon
+              icon-display="input"
+              :panel-class="overlayThemeClass()"
+              :placeholder="t('datePlaceholder')"
+              class="w-100"
+            />
+          </div>
+
+          <div class="acting-field-date min-w-0">
+            <label class="form-label settings-field-label" for="acting-end-date">{{ t('endDateLabel') }} *</label>
+            <DatePicker
+              v-model="endDate"
+              input-id="acting-end-date"
+              date-format="dd/mm/yy"
+              show-icon
+              icon-display="input"
+              :min-date="startDate || undefined"
+              :panel-class="overlayThemeClass()"
+              :placeholder="t('datePlaceholder')"
+              class="w-100"
+            />
+          </div>
+
+          <div class="acting-field-duration min-w-0">
+            <span class="form-label settings-field-label d-block">{{ t('durationLabel') }}</span>
+            <div
+              class="duration-readout w-100 rounded-2 d-flex align-items-center justify-content-center gap-1 px-2 text-nowrap"
+              :class="durationDays > 0 ? 'has-value' : 'is-empty'"
+              role="status"
+              aria-live="polite"
+            >
+              <i v-if="durationDays > 0" class="bi bi-calendar-range duration-icon" aria-hidden="true"></i>
+              <span>{{ durationDays > 0 ? t('durationDays', { days: durationDays }) : t('durationInvalid') }}</span>
+            </div>
           </div>
         </div>
       </div>
-    </div>
-
-    <div class="settings-card-footer border-top px-3 px-sm-4 py-3 d-flex align-items-center justify-content-between flex-wrap flex-lg-nowrap gap-2">
-      <span class="settings-footer-note min-w-0">{{ t('footerNote') }}</span>
-      <div class="d-flex align-items-center gap-2 flex-shrink-0">
-        <Button type="button" size="small" :label="t('clearBtn')" class="btn-plain" @click="emit('reset')" />
-        <Button type="button" size="small" :label="t('saveBtn')" :loading="saving" @click="emit('save')">
-          <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
-        </Button>
+
+      <div class="settings-card-footer acting-card-footer border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
+        <span class="settings-footer-note acting-footer-note min-w-0">{{ t('footerNote') }}</span>
+        <div class="acting-footer-actions d-flex align-items-center gap-2 flex-shrink-0 ms-auto">
+          <Button type="button" size="small" :label="t('clearBtn')" class="btn-plain" @click="emit('reset')" />
+          <Button type="button" size="small" :label="t('saveBtn')" class="acting-save-btn" :loading="saving" @click="emit('save')">
+            <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
+          </Button>
+        </div>
       </div>
-    </div>
+    </template>
   </section>
 </template>
 
@@ -241,6 +300,107 @@ const selectedStaffOption = computed(() =>
   background: var(--cz-bg, #ffffff);
 }
 
+.acting-card {
+  container-type: inline-size;
+  container-name: acting-card;
+}
+
+.acting-card-body {
+  padding: 1rem;
+}
+
+.acting-header-copy,
+.acting-footer-note {
+  flex: 1 1 15rem;
+}
+
+.acting-card-footer {
+  padding: 0.85rem 1rem;
+}
+
+.active-delegation-banner {
+  display: flex;
+  flex-direction: column;
+  align-items: stretch;
+  gap: 0.75rem;
+  border: 1px solid #c7d2fe;
+  background: #f5f7ff;
+}
+
+.active-delegation-skeleton {
+  border-color: var(--cz-border, #e2e8f0);
+  background: var(--cz-bg-subtle, #f8fafc);
+}
+
+.revoke-skeleton {
+  width: 100% !important;
+}
+
+.acting-form-grid {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 0.85rem;
+}
+
+.revoke-btn.p-button {
+  min-height: 2.125rem;
+  padding-inline: 0.85rem;
+  width: 100%;
+  box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
+}
+
+@container acting-card (min-width: 480px) {
+  .acting-card-body {
+    padding: 1.25rem 1.5rem;
+  }
+
+  .acting-card-footer {
+    padding: 0.9rem 1.5rem;
+  }
+}
+
+@container acting-card (min-width: 540px) {
+  .active-delegation-banner {
+    flex-direction: row;
+    align-items: center;
+    justify-content: space-between;
+  }
+
+  .revoke-btn.p-button {
+    width: auto;
+  }
+
+  .revoke-skeleton {
+    width: 8.5rem !important;
+  }
+
+  .acting-form-grid {
+    grid-template-columns: repeat(12, minmax(0, 1fr));
+  }
+
+  .acting-field-half {
+    grid-column: span 6;
+  }
+
+  .acting-field-date {
+    grid-column: span 5;
+  }
+
+  .acting-field-duration {
+    grid-column: span 2;
+  }
+}
+
+@container acting-card (max-width: 460px) {
+  .acting-footer-actions {
+    width: 100%;
+  }
+
+  .acting-save-btn {
+    flex: 1 1 auto;
+  }
+}
+
 .settings-card-title {
   color: var(--cz-text, #0f172a);
   font-size: 0.95rem;
@@ -264,11 +424,6 @@ const selectedStaffOption = computed(() =>
   border-top-color: var(--cz-border, #e2e8f0) !important;
 }
 
-.active-delegation-banner {
-  border: 1px solid #c7d2fe;
-  background: #f5f7ff;
-}
-
 .active-person-name {
   color: var(--cz-text, #0f172a);
   font-size: 0.85rem;
@@ -285,12 +440,6 @@ const selectedStaffOption = computed(() =>
   font-size: 0.72rem;
 }
 
-.revoke-btn.p-button {
-  min-height: 2.125rem;
-  padding-inline: 0.85rem;
-  box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
-}
-
 .duration-readout {
   min-height: 2.375rem;
   border: 1px dashed var(--cz-border-strong, #cbd5e1);
```

</details>

<details>
<summary><code>interpreter-settings/ProfileSettingsCard.vue</code> [MOD] (+218 / -88)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
index 03dc351..5453724 100644
--- a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
+++ b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
@@ -2,6 +2,7 @@
 import { computed, ref } from 'vue'
 import Button from 'primevue/button'
 import InputText from 'primevue/inputtext'
+import Skeleton from 'primevue/skeleton'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
 import { extractInitials, resolveLocalizedText } from './settingsSeedData.js'
@@ -15,6 +16,8 @@ const props = defineProps({
   updatedLabel: { type: String, required: true },
   /** กำลังบันทึกโปรไฟล์ (แสดง loading บนปุ่มบันทึก) */
   saving: { type: Boolean, default: false },
+  /** แสดง Skeleton ระหว่างรอโหลดข้อมูล */
+  loading: { type: Boolean, default: false },
 })
 
 const displayName = defineModel('displayName', { type: String, default: '' })
@@ -48,111 +51,158 @@ function handleFileChange(event) {
 </script>
 
 <template>
-  <section class="settings-card profile-card bg-white border rounded-3 overflow-hidden d-flex flex-column justify-content-between h-100" :aria-label="t('heading')">
-    <div class="p-3 p-sm-4 d-flex flex-column gap-3">
-      <!-- หัวข้อการ์ด -->
-      <div class="d-flex align-items-start justify-content-between gap-2 pb-3 border-bottom">
-        <div class="min-w-0">
-          <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
-          <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+  <section class="settings-card profile-card bg-white border rounded-3 overflow-hidden d-flex flex-column justify-content-between h-100" :aria-label="t('heading')" :aria-busy="loading">
+    <template v-if="loading">
+      <div class="profile-card-body d-flex flex-column gap-3">
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
+          <div class="d-flex flex-column gap-2 flex-grow-1 min-w-0">
+            <Skeleton width="8.5rem" height="1.15rem" border-radius="0.4rem" />
+            <Skeleton width="min(14rem, 90%)" height="0.8rem" border-radius="0.35rem" />
+          </div>
+          <Skeleton width="5.5rem" height="1.5rem" border-radius="999px" />
         </div>
-        <Tag :value="t('primaryRoleBadge')" class="status-pill" data-tone="primary" data-dot="false" />
-      </div>
 
-      <!-- กล่องรูปโปรไฟล์ -->
-      <div class="profile-photo-box rounded-3 p-3 d-flex flex-column align-items-center text-center gap-3">
-        <div class="avatar-preview-wrap position-relative">
-          <div class="avatar-preview-circle rounded-circle d-flex align-items-center justify-content-center fw-bold overflow-hidden">
-            <img v-if="photoUrl" :src="photoUrl" :alt="displayName" class="w-100 h-100 object-fit-cover" />
-            <span v-else>{{ initials }}</span>
+        <div class="profile-content-grid">
+          <div class="profile-photo-box rounded-3 p-3 d-flex flex-column align-items-center justify-content-center text-center gap-3">
+            <Skeleton shape="circle" size="6.25rem" />
+            <div class="d-flex flex-column align-items-center gap-2 w-100">
+              <Skeleton width="5.5rem" height="0.95rem" border-radius="0.35rem" />
+              <Skeleton width="10rem" height="0.75rem" border-radius="0.35rem" />
+            </div>
+            <div class="d-flex align-items-center justify-content-center flex-wrap gap-2">
+              <Skeleton width="7.5rem" height="2rem" border-radius="0.5rem" />
+              <Skeleton width="5.5rem" height="2rem" border-radius="0.5rem" />
+            </div>
           </div>
-          <button
-            type="button"
-            class="avatar-camera-btn rounded-circle d-inline-flex align-items-center justify-content-center"
-            :aria-label="t('uploadBtn')"
-            @click="triggerFileDialog"
-          >
-            <i class="bi bi-camera-fill" aria-hidden="true"></i>
-          </button>
-        </div>
 
-        <div>
-          <div class="profile-photo-title fw-bold">{{ t('photoHeading') }}</div>
-          <div class="profile-photo-hint mt-1">{{ t('photoHint') }}</div>
+          <div class="d-flex flex-column gap-3 min-w-0">
+            <div v-for="n in 3" :key="n" class="d-flex flex-column gap-2">
+              <Skeleton width="6.5rem" height="0.8rem" border-radius="0.3rem" />
+              <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" />
+            </div>
+          </div>
         </div>
+      </div>
 
-        <input
-          ref="fileInputRef"
-          type="file"
-          accept="image/png,image/jpeg,image/webp"
-          class="d-none"
-          @change="handleFileChange"
-        />
-
-        <div class="d-flex align-items-center justify-content-center flex-wrap gap-2">
-          <Button type="button" size="small" :label="t('uploadBtn')" class="btn-soft-primary" @click="triggerFileDialog">
-            <template #icon><i class="bi bi-upload me-1" aria-hidden="true"></i></template>
-          </Button>
-          <Button
-            type="button"
-            size="small"
-            :label="t('removePhotoBtn')"
-            class="btn-outline-danger-soft"
-            :disabled="!photoUrl"
-            @click="emit('remove-photo')"
-          >
-            <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
-          </Button>
+      <div class="settings-card-footer profile-card-footer border-top">
+        <div class="profile-footer-actions">
+          <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" class="profile-save-btn profile-btn-skeleton" />
+          <Skeleton width="100%" height="2.375rem" border-radius="0.5rem" class="profile-cancel-btn profile-btn-skeleton" />
         </div>
+        <Skeleton width="9.5rem" height="0.75rem" border-radius="0.35rem" class="mx-auto profile-updated-skeleton" />
       </div>
+    </template>
 
-      <!-- ฟอร์มชื่อที่จะแสดงผล อีเมล และบทบาท -->
-      <div class="d-flex flex-column gap-3">
-        <div>
-          <label class="form-label settings-field-label" for="profile-display-name">{{ t('displayNameLabel') }} *</label>
-          <InputText
-            id="profile-display-name"
-            v-model="displayName"
-            :placeholder="t('displayNamePlaceholder')"
-            class="w-100"
-          />
-          <div class="settings-field-helper mt-1">{{ t('displayNameHelper') }}</div>
+    <template v-else>
+      <div class="profile-card-body d-flex flex-column gap-3">
+        <!-- หัวข้อการ์ด -->
+        <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 pb-3 border-bottom">
+          <div class="min-w-0">
+            <h3 class="settings-card-title fw-bold mb-1">{{ t('heading') }}</h3>
+            <p class="settings-card-sub mb-0">{{ t('subtitle') }}</p>
+          </div>
+          <Tag :value="t('primaryRoleBadge')" class="status-pill flex-shrink-0" data-tone="primary" data-dot="false" />
         </div>
 
-        <div>
-          <label class="form-label settings-field-label" for="profile-email">{{ t('emailLabel') }}</label>
-          <div id="profile-email" class="readonly-field rounded-3 d-flex align-items-center gap-2 px-3">
-            <i class="bi bi-lock" aria-hidden="true"></i>
-            <span class="text-truncate">{{ profile.email }}</span>
+        <div class="profile-content-grid">
+          <!-- กล่องรูปโปรไฟล์ -->
+          <div class="profile-photo-box rounded-3 p-3 d-flex flex-column align-items-center justify-content-center text-center gap-3">
+            <div class="avatar-preview-wrap position-relative">
+              <div class="avatar-preview-circle rounded-circle d-flex align-items-center justify-content-center fw-bold overflow-hidden">
+                <img v-if="photoUrl" :src="photoUrl" :alt="displayName" class="w-100 h-100 object-fit-cover" />
+                <span v-else>{{ initials }}</span>
+              </div>
+              <button
+                type="button"
+                class="avatar-camera-btn rounded-circle d-inline-flex align-items-center justify-content-center"
+                :aria-label="t('uploadBtn')"
+                @click="triggerFileDialog"
+              >
+                <i class="bi bi-camera-fill" aria-hidden="true"></i>
+              </button>
+            </div>
+
+            <div>
+              <div class="profile-photo-title fw-bold">{{ t('photoHeading') }}</div>
+              <div class="profile-photo-hint mt-1">{{ t('photoHint') }}</div>
+            </div>
+
+            <input
+              ref="fileInputRef"
+              type="file"
+              accept="image/png,image/jpeg,image/webp"
+              class="d-none"
+              @change="handleFileChange"
+            />
+
+            <div class="d-flex align-items-center justify-content-center flex-wrap gap-2">
+              <Button type="button" size="small" :label="t('uploadBtn')" class="btn-soft-primary" @click="triggerFileDialog">
+                <template #icon><i class="bi bi-upload me-1" aria-hidden="true"></i></template>
+              </Button>
+              <Button
+                type="button"
+                size="small"
+                :label="t('removePhotoBtn')"
+                class="btn-outline-danger-soft"
+                :disabled="!photoUrl"
+                @click="emit('remove-photo')"
+              >
+                <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
+              </Button>
+            </div>
           </div>
-        </div>
 
-        <div>
-          <label class="form-label settings-field-label" for="profile-role">{{ t('roleLabel') }}</label>
-          <div id="profile-role" class="readonly-field rounded-3 d-flex align-items-center gap-2 px-3">
-            <i class="bi bi-lock" aria-hidden="true"></i>
-            <span class="text-truncate">{{ roleText }}</span>
+          <!-- ฟอร์มชื่อที่จะแสดงผล อีเมล และบทบาท -->
+          <div class="d-flex flex-column gap-3 min-w-0">
+            <div>
+              <label class="form-label settings-field-label" for="profile-display-name">{{ t('displayNameLabel') }} *</label>
+              <InputText
+                id="profile-display-name"
+                v-model="displayName"
+                :placeholder="t('displayNamePlaceholder')"
+                class="w-100"
+              />
+              <div class="settings-field-helper mt-1">{{ t('displayNameHelper') }}</div>
+            </div>
+
+            <div>
+              <label class="form-label settings-field-label" for="profile-email">{{ t('emailLabel') }}</label>
+              <div id="profile-email" class="readonly-field rounded-3 d-flex align-items-center gap-2 px-3">
+                <i class="bi bi-lock flex-shrink-0" aria-hidden="true"></i>
+                <span class="text-truncate">{{ profile.email }}</span>
+              </div>
+            </div>
+
+            <div>
+              <label class="form-label settings-field-label" for="profile-role">{{ t('roleLabel') }}</label>
+              <div id="profile-role" class="readonly-field rounded-3 d-flex align-items-center gap-2 px-3">
+                <i class="bi bi-lock flex-shrink-0" aria-hidden="true"></i>
+                <span class="text-truncate">{{ roleText }}</span>
+              </div>
+            </div>
           </div>
         </div>
       </div>
-    </div>
-
-    <!-- ปุ่มบันทึกและยกเลิกเต็มความกว้าง (สไตล์ Inspector Card) -->
-    <div class="settings-card-footer border-top p-3 p-sm-4 d-flex flex-column gap-2">
-      <Button type="button" :label="t('saveBtn')" class="w-100" :loading="saving" @click="emit('save')">
-        <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
-      </Button>
-      <Button
-        type="button"
-        :label="t('cancelBtn')"
-        class="btn-plain w-100"
-        :disabled="!dirty"
-        @click="emit('cancel')"
-      />
-      <div class="profile-updated-note text-center mt-1">
-        {{ t('updatedPrefix', { time: updatedLabel }) }}
+
+      <!-- ปุ่มบันทึกและยกเลิก (สไตล์ Inspector Card บนคอลัมน์แคบ / แถวแนวนอนบนการ์ดเต็มความกว้าง) -->
+      <div class="settings-card-footer profile-card-footer border-top">
+        <div class="profile-footer-actions">
+          <Button type="button" :label="t('saveBtn')" class="profile-save-btn" :loading="saving" @click="emit('save')">
+            <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
+          </Button>
+          <Button
+            type="button"
+            :label="t('cancelBtn')"
+            class="btn-plain profile-cancel-btn"
+            :disabled="!dirty"
+            @click="emit('cancel')"
+          />
+        </div>
+        <div class="profile-updated-note">
+          {{ t('updatedPrefix', { time: updatedLabel }) }}
+        </div>
       </div>
-    </div>
+    </template>
   </section>
 </template>
 
@@ -162,6 +212,85 @@ function handleFileChange(event) {
   background: var(--cz-bg, #ffffff);
 }
 
+.profile-card {
+  container-type: inline-size;
+  container-name: profile-card;
+}
+
+.profile-card-body {
+  padding: 1rem;
+}
+
+.profile-content-grid {
+  display: grid;
+  grid-template-columns: minmax(0, 1fr);
+  gap: 1rem;
+}
+
+.profile-card-footer {
+  display: flex;
+  flex-direction: column;
+  gap: 0.5rem;
+  padding: 1rem;
+}
+
+.profile-footer-actions {
+  display: flex;
+  flex-direction: column;
+  gap: 0.5rem;
+}
+
+.profile-save-btn,
+.profile-cancel-btn {
+  width: 100%;
+}
+
+@container profile-card (min-width: 480px) {
+  .profile-card-body {
+    padding: 1.25rem 1.5rem;
+  }
+
+  .profile-card-footer {
+    padding: 1rem 1.5rem;
+  }
+}
+
+/* เมื่อการ์ดโปรไฟล์ขยายเต็มหน้าบน Tablet/จอกลาง จัดรูปโปรไฟล์กับฟอร์มอยู่คู่กันอย่างสมดุล */
+@container profile-card (min-width: 580px) {
+  .profile-content-grid {
+    grid-template-columns: 15.5rem minmax(0, 1fr);
+    align-items: stretch;
+  }
+
+  .profile-card-footer {
+    flex-direction: row-reverse;
+    align-items: center;
+    justify-content: space-between;
+  }
+
+  .profile-footer-actions {
+    flex-direction: row-reverse;
+    align-items: center;
+  }
+
+  .profile-save-btn,
+  .profile-cancel-btn {
+    width: auto;
+  }
+
+  .profile-btn-skeleton {
+    width: 7.5rem !important;
+  }
+
+  .profile-updated-note {
+    text-align: left;
+  }
+
+  .profile-updated-skeleton {
+    margin-inline: 0 !important;
+  }
+}
+
 .settings-card-title {
   color: var(--cz-text, #0f172a);
   font-size: 0.95rem;
@@ -238,6 +367,7 @@ function handleFileChange(event) {
 .profile-updated-note {
   color: var(--cz-text-subtle, #94a3b8);
   font-size: 0.7rem;
+  text-align: center;
 }
 
 :global(.customize-dark .avatar-camera-btn) {
```

</details>

<details>
<summary><code>interpreter-settings/useInterpreterSettings.js</code> [MOD] (+23 / -0)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/useInterpreterSettings.js b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
index 48d2a4c..0637cb1 100644
--- a/src/examples/customize/interpreter-settings/useInterpreterSettings.js
+++ b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
@@ -322,6 +322,28 @@ export function useInterpreterSettings(options = {}) {
     return true
   }
 
+  /**
+   * ซิงก์ค่าตั้งต้นใหม่หลังโหลดข้อมูลจาก API เสร็จ (ใช้เมื่อสลับ prop loading จาก true → false)
+   */
+  function hydrate(next = {}) {
+    const lunchId = next.initialLunchSlotId ?? defaultLunchSlotId
+    savedLunchSlotId.value = lunchId
+    selectedLunchSlotId.value = lunchId
+
+    const nextHolidays = next.initialHolidays ?? defaultSpecialHolidays
+    holidays.value = nextHolidays.map(item => ({ ...item }))
+
+    const nextDelegation = next.initialDelegation === undefined ? defaultActiveDelegation : next.initialDelegation
+    activeDelegation.value = nextDelegation ? { ...nextDelegation } : null
+
+    const nextProfile = next.initialProfile ?? defaultManagerProfile
+    savedProfile.value = { ...nextProfile }
+    draftDisplayName.value = savedProfile.value.displayName
+    draftPhotoUrl.value = savedProfile.value.photoUrl || ''
+    draftPhotoFile.value = null
+    lastUpdatedAt.value = null
+  }
+
   return {
     staffOptions,
     staffById,
@@ -330,6 +352,7 @@ export function useInterpreterSettings(options = {}) {
     noticeText,
     clearNotice,
     pending,
+    hydrate,
     // Lunch Slot
     savedLunchSlotId,
     selectedLunchSlotId,
```

</details>

<details>
<summary><code>shared/tokens.css</code> [MOD] (+11 / -0)</summary>

```diff
diff --git a/src/examples/customize/shared/tokens.css b/src/examples/customize/shared/tokens.css
index 7b934f0..4e1d94d 100644
--- a/src/examples/customize/shared/tokens.css
+++ b/src/examples/customize/shared/tokens.css
@@ -1007,6 +1007,17 @@
   color: #bae6fd !important;
 }
 
+/* PrimeVue Skeleton in light & dark mode */
+.p-skeleton {
+  background: #e2e8f0;
+}
+.customize-dark .p-skeleton {
+  background: #1e293b !important;
+}
+.customize-dark .p-skeleton::after {
+  background: linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.16), transparent) !important;
+}
+
 /* KPI icon badges & pills in dark mode */
 .customize-dark .kpi-pill[data-kpi-tone='green'] { --pill-fill: #112d25; --pill-text: #6ee7b7; }
 .customize-dark .kpi-pill[data-kpi-tone='neutral'] { --pill-fill: #1e293b; --pill-text: #cbd5e1; }
```

</details>

</details>

## 2026-12-22: ปรับปรุง UI หน้า Settings (ช่องระยะเวลา, ปุ่มยกเลิก, ขนาดฟอนต์ input)

Commit: `b9e495d..ac350a0` · รวม `+121 / -121` (9 ไฟล์)

**ไฟล์ที่เปลี่ยน (9 ไฟล์)**

- `interpreter-settings/InterpreterSettings.vue` (`+34 / -4`)
- `interpreter-settings/ActingManagerCard.vue` (`+64 / -22`)
- `interpreter-settings/SpecialHolidaysCard.vue` (`+2 / -1`)
- `interpreter-settings/ProfileSettingsCard.vue` (`+8 / -54`)
- `interpreter-settings/settingsSeedData.js` (`+0 / -11`)
- `interpreter-settings/useInterpreterSettings.js` (`+0 / -13`)
- `shared/locales/th.json` (`+5 / -6`)
- `shared/locales/en.json` (`+4 / -5`)
- `shared/locales/ja.json` (`+4 / -5`)

**มีอะไรใหม่**

- เปลี่ยนช่อง "ระบุช่วงวันที่" เป็นช่องแสดงผลแบบอ่านอย่างเดียว ("ระยะเวลา" / "ยังไม่ระบุ" / "5 วัน") ไม่ให้ดูเหมือนปุ่มกด
- ปรับปุ่ม "ยกเลิกการมอบหมาย" และ "ลบรูปภาพ" เป็นแบบมีขอบชัดเจนไม่ลอย
- ปรับขนาดฟอนต์ Input / Select / DatePicker ทั้งหน้าตั้งค่าเป็น 0.82rem (~13px) สูง 38px ให้สมดุลกับหัวข้อการ์ดและช่องอ่านอย่างเดียว
- ตัดส่วนเลือกสีอวาตาร์เริ่มต้นออกจากการ์ดโปรไฟล์ (เหลืออัปโหลด/ลบรูปโปรไฟล์ และอักษรย่อพื้นสีเริ่มต้นเมื่อไม่มีรูป)

**ต้องแก้ฝั่งเว็บ:** ไม่ต้องแก้โค้ดฝั่งเว็บ (ถ้ายังไม่เคยก็อปหน้า Settings ให้ก็อปครบ 13 ไฟล์ได้เลย)

<details>
<summary>ดู Git Diff รายไฟล์ (+121 / -121 · 9 ไฟล์)</summary>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+34 / -4)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index 9208948..41313e6 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -86,9 +86,7 @@ const {
   revokeDelegation,
   savedProfile,
   draftDisplayName,
-  draftAvatarColorId,
   draftPhotoUrl,
-  activeSwatch,
   isProfileDirty,
   updatedLabel,
   setProfilePhoto,
@@ -164,10 +162,8 @@ const {
       <div class="col-12 col-xl-4 min-w-0">
         <ProfileSettingsCard
           v-model:display-name="draftDisplayName"
-          v-model:avatar-color-id="draftAvatarColorId"
           v-model:photo-url="draftPhotoUrl"
           :profile="savedProfile"
-          :active-swatch="activeSwatch"
           :dirty="isProfileDirty"
           :updated-label="updatedLabel"
           :saving="pending.profile"
@@ -194,4 +190,38 @@ const {
   max-width: 100%;
   overflow-wrap: anywhere;
 }
+
+/* ขนาดฟอนต์และความสูงมาตรฐานของ Input / Select / DatePicker ให้สมดุลกับหัวข้อและช่องอ่านอย่างเดียว */
+.interpreter-settings :deep(.p-inputtext),
+.interpreter-settings :deep(.p-select),
+.interpreter-settings :deep(.p-datepicker-input) {
+  border-radius: 0.5rem;
+  font-size: 0.82rem;
+}
+
+.interpreter-settings :deep(.p-inputtext:not(.p-select-label)),
+.interpreter-settings :deep(.p-select),
+.interpreter-settings :deep(.p-datepicker-input) {
+  min-height: 2.375rem;
+}
+
+.interpreter-settings :deep(.p-inputtext:not(.p-select-label)),
+.interpreter-settings :deep(.p-datepicker-input) {
+  padding-block: 0.42rem;
+}
+
+.interpreter-settings :deep(.p-select .p-select-label) {
+  display: flex;
+  align-items: center;
+  padding: 0.42rem 0.75rem;
+  font-size: 0.82rem;
+}
+
+.interpreter-settings :deep(.p-select .p-select-dropdown) {
+  width: 2.25rem;
+}
+
+.interpreter-settings :deep(.p-datepicker-input-icon-container) {
+  font-size: 0.8rem;
+}
 </style>
```

</details>

<details>
<summary><code>interpreter-settings/ActingManagerCard.vue</code> [MOD] (+64 / -22)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ActingManagerCard.vue b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
index e4361cc..c0212bd 100644
--- a/src/examples/customize/interpreter-settings/ActingManagerCard.vue
+++ b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
@@ -71,7 +71,7 @@ const selectedStaffOption = computed(() =>
       <!-- แถบสถานะผู้จัดการชั่วคราวที่กำลังมีผล -->
       <div
         v-if="activeDelegation && activeStaff"
-        class="active-delegation-banner rounded-3 px-3 py-2 d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-2"
+        class="active-delegation-banner rounded-3 px-3 py-3 d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3"
       >
         <div class="d-flex align-items-center gap-3 min-w-0">
           <Avatar
@@ -79,8 +79,8 @@ const selectedStaffOption = computed(() =>
             shape="circle"
             class="staff-avatar flex-shrink-0"
             :style="{
-              width: '2.4rem',
-              height: '2.4rem',
+              width: '2.5rem',
+              height: '2.5rem',
               fontSize: '0.78rem',
               '--avatar-fill': activeStaff.color,
               '--avatar-text': activeStaff.textColor,
@@ -96,9 +96,9 @@ const selectedStaffOption = computed(() =>
             </div>
             <div class="active-person-meta mt-1">
               {{ t('activeDateSummary', { range: activeRangeText, days: activeDays }) }}
-              <template v-if="activeNoteText">
-                · {{ t('notePrefix', { note: activeNoteText }) }}
-              </template>
+            </div>
+            <div v-if="activeNoteText" class="active-person-note mt-1">
+              {{ t('notePrefix', { note: activeNoteText }) }}
             </div>
           </div>
         </div>
@@ -107,10 +107,12 @@ const selectedStaffOption = computed(() =>
           type="button"
           size="small"
           :label="t('revokeBtn')"
-          class="btn-soft-danger flex-shrink-0"
+          class="btn-outline-danger-soft revoke-btn flex-shrink-0"
           :loading="saving"
           @click="emit('revoke')"
-        />
+        >
+          <template #icon><i class="bi bi-x-circle me-1" aria-hidden="true"></i></template>
+        </Button>
       </div>
 
       <!-- ฟอร์มกำหนดผู้จัดการชั่วคราว -->
@@ -206,9 +208,16 @@ const selectedStaffOption = computed(() =>
           />
         </div>
 
-        <div class="col-12 col-md-2 d-flex align-items-end">
-          <div class="duration-pill w-100 rounded-3 d-flex align-items-center justify-content-center fw-semibold px-2">
-            {{ durationDays > 0 ? t('durationDays', { days: durationDays }) : t('durationInvalid') }}
+        <div class="col-12 col-md-2">
+          <span class="form-label settings-field-label d-block">{{ t('durationLabel') }}</span>
+          <div
+            class="duration-readout w-100 rounded-2 d-flex align-items-center justify-content-center gap-1 px-2"
+            :class="durationDays > 0 ? 'has-value' : 'is-empty'"
+            role="status"
+            aria-live="polite"
+          >
+            <i v-if="durationDays > 0" class="bi bi-calendar-range duration-icon" aria-hidden="true"></i>
+            <span>{{ durationDays > 0 ? t('durationDays', { days: durationDays }) : t('durationInvalid') }}</span>
           </div>
         </div>
       </div>
@@ -266,17 +275,44 @@ const selectedStaffOption = computed(() =>
 }
 
 .active-person-meta {
-  color: var(--cz-text-body, #475569);
-  font-size: 0.73rem;
+  color: var(--cz-text-body, #334155);
+  font-size: 0.74rem;
+  font-weight: 500;
+}
+
+.active-person-note {
+  color: var(--cz-text-muted, #64748b);
+  font-size: 0.72rem;
+}
+
+.revoke-btn.p-button {
+  min-height: 2.125rem;
+  padding-inline: 0.85rem;
+  box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
 }
 
-.duration-pill {
+.duration-readout {
   min-height: 2.375rem;
-  border: 1px solid #c7d2fe;
-  background: #eef2ff;
-  color: #4338ca;
-  font-size: 0.75rem;
+  border: 1px dashed var(--cz-border-strong, #cbd5e1);
+  background: var(--cz-bg-subtle, #f8fafc);
+  color: var(--cz-text-subtle, #94a3b8);
+  font-size: 0.8rem;
+  font-variant-numeric: tabular-nums;
   white-space: nowrap;
+  user-select: none;
+}
+
+.duration-readout.has-value {
+  border-style: solid;
+  border-color: var(--cz-border, #e2e8f0);
+  background: var(--cz-bg-muted, #f1f5f9);
+  color: var(--cz-text, #0f172a);
+  font-weight: 600;
+}
+
+.duration-icon {
+  color: var(--cz-accent-text, #4338ca);
+  font-size: 0.76rem;
 }
 
 :global(.customize-dark .active-delegation-banner) {
@@ -284,9 +320,15 @@ const selectedStaffOption = computed(() =>
   background: #232852;
 }
 
-:global(.customize-dark .duration-pill) {
-  border-color: #434c8c;
-  background: #262b52;
-  color: #c7d2fe;
+:global(.customize-dark .duration-readout) {
+  border-color: var(--cz-border-strong);
+  background: var(--cz-bg-subtle);
+  color: var(--cz-text-muted);
+}
+
+:global(.customize-dark .duration-readout.has-value) {
+  border-color: var(--cz-border);
+  background: var(--cz-bg-muted);
+  color: var(--cz-text);
 }
 </style>
```

</details>

<details>
<summary><code>interpreter-settings/SpecialHolidaysCard.vue</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
index 1df2c4d..00244dd 100644
--- a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
+++ b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
@@ -135,12 +135,13 @@ const localizedHolidays = computed(() =>
 
 @media (min-width: 768px) {
   .holiday-date-picker {
-    width: 12.5rem;
+    width: 11rem;
   }
 }
 
 .holiday-add-btn.p-button {
   min-height: 2.375rem;
+  padding-inline: 1rem;
   white-space: nowrap;
 }
```

</details>

<details>
<summary><code>interpreter-settings/ProfileSettingsCard.vue</code> [MOD] (+8 / -54)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
index bba98c8..03dc351 100644
--- a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
+++ b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
@@ -4,13 +4,11 @@ import Button from 'primevue/button'
 import InputText from 'primevue/inputtext'
 import Tag from 'primevue/tag'
 import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
-import { avatarColorSwatches, extractInitials, resolveLocalizedText } from './settingsSeedData.js'
+import { extractInitials, resolveLocalizedText } from './settingsSeedData.js'
 
 const props = defineProps({
   /** ข้อมูลโปรไฟล์ที่บันทึกไว้ล่าสุด */
   profile: { type: Object, required: true },
-  /** สีอวาตาร์ที่เลือกอยู่ */
-  activeSwatch: { type: Object, required: true },
   /** มีการแก้ไขที่ยังไม่บันทึกหรือไม่ */
   dirty: { type: Boolean, default: false },
   /** ข้อความเวลาอัปเดตล่าสุด */
@@ -20,7 +18,6 @@ const props = defineProps({
 })
 
 const displayName = defineModel('displayName', { type: String, default: '' })
-const avatarColorId = defineModel('avatarColorId', { type: String, default: 'emerald' })
 const photoUrl = defineModel('photoUrl', { type: String, default: '' })
 
 const emit = defineEmits(['save', 'cancel', 'upload-photo', 'remove-photo'])
@@ -62,17 +59,10 @@ function handleFileChange(event) {
         <Tag :value="t('primaryRoleBadge')" class="status-pill" data-tone="primary" data-dot="false" />
       </div>
 
-      <!-- กล่องรูปโปรไฟล์และสีอวาตาร์ -->
+      <!-- กล่องรูปโปรไฟล์ -->
       <div class="profile-photo-box rounded-3 p-3 d-flex flex-column align-items-center text-center gap-3">
         <div class="avatar-preview-wrap position-relative">
-          <div
-            class="avatar-preview-circle rounded-circle d-flex align-items-center justify-content-center fw-bold overflow-hidden"
-            :style="{
-              backgroundColor: activeSwatch.fill,
-              borderColor: activeSwatch.ring,
-              color: activeSwatch.text,
-            }"
-          >
+          <div class="avatar-preview-circle rounded-circle d-flex align-items-center justify-content-center fw-bold overflow-hidden">
             <img v-if="photoUrl" :src="photoUrl" :alt="displayName" class="w-100 h-100 object-fit-cover" />
             <span v-else>{{ initials }}</span>
           </div>
@@ -107,31 +97,13 @@ function handleFileChange(event) {
             type="button"
             size="small"
             :label="t('removePhotoBtn')"
-            class="btn-soft-danger"
+            class="btn-outline-danger-soft"
             :disabled="!photoUrl"
             @click="emit('remove-photo')"
           >
             <template #icon><i class="bi bi-trash3 me-1" aria-hidden="true"></i></template>
           </Button>
         </div>
-
-        <div class="w-100 border-top pt-3 d-flex flex-column align-items-center gap-2">
-          <span class="profile-swatch-label">{{ t('swatchHint') }}</span>
-          <div class="d-flex align-items-center justify-content-center gap-2">
-            <button
-              v-for="sw in avatarColorSwatches"
-              :key="sw.id"
-              type="button"
-              class="avatar-swatch-btn rounded-circle d-inline-flex align-items-center justify-content-center"
-              :class="{ 'is-active': avatarColorId === sw.id && !photoUrl }"
-              :style="{ backgroundColor: sw.fill, borderColor: sw.ring, color: sw.text }"
-              :aria-label="t('swatchAria', { id: sw.id })"
-              @click="avatarColorId = sw.id; emit('remove-photo')"
-            >
-              <i v-if="avatarColorId === sw.id && !photoUrl" class="bi bi-check2 fw-bold" aria-hidden="true"></i>
-            </button>
-          </div>
-        </div>
       </div>
 
       <!-- ฟอร์มชื่อที่จะแสดงผล อีเมล และบทบาท -->
@@ -197,7 +169,6 @@ function handleFileChange(event) {
 
 .settings-card-sub,
 .profile-photo-hint,
-.profile-swatch-label,
 .settings-field-helper {
   color: var(--cz-text-muted, #64748b);
   font-size: 0.72rem;
@@ -223,7 +194,9 @@ function handleFileChange(event) {
 .avatar-preview-circle {
   width: 6.25rem;
   height: 6.25rem;
-  border: 2px solid transparent;
+  border: 2px solid var(--cz-accent-border, #c7d2fe);
+  background: var(--cz-accent-soft, #eef2ff);
+  color: var(--cz-accent-text, #4338ca);
   font-size: 1.85rem;
 }
 
@@ -249,27 +222,8 @@ function handleFileChange(event) {
   font-size: 0.85rem;
 }
 
-.avatar-swatch-btn {
-  width: 1.625rem;
-  height: 1.625rem;
-  padding: 0;
-  border: 1.5px solid transparent;
-  font-size: 0.75rem;
-  cursor: pointer;
-  transition: transform 0.12s ease;
-}
-
-.avatar-swatch-btn:hover {
-  transform: scale(1.08);
-}
-
-.avatar-swatch-btn.is-active {
-  border-width: 2px;
-  box-shadow: 0 0 0 2px rgb(79 70 229 / 0.2);
-}
-
 .readonly-field {
-  min-height: 2.5rem;
+  min-height: 2.375rem;
   border: 1px solid var(--cz-border, #e2e8f0);
   background: var(--cz-bg-subtle, #f8fafc);
   color: var(--cz-text-muted, #64748b);
```

</details>

<details>
<summary><code>interpreter-settings/settingsSeedData.js</code> [MOD] (+0 / -11)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/settingsSeedData.js b/src/examples/customize/interpreter-settings/settingsSeedData.js
index 2e3dc4a..af271e0 100644
--- a/src/examples/customize/interpreter-settings/settingsSeedData.js
+++ b/src/examples/customize/interpreter-settings/settingsSeedData.js
@@ -62,7 +62,6 @@ export const defaultManagerProfile = {
     en: 'Interpreter Center Manager',
     ja: '通訳センター管理者 (Manager)',
   },
-  avatarColorId: 'emerald',
   photoUrl: '',
   updatedTimeLabel: {
     th: 'วันนี้ 09:15 น.',
@@ -71,16 +70,6 @@ export const defaultManagerProfile = {
   },
 }
 
-// === ชุดสีอวาตาร์เริ่มต้น (กรณีไม่ใช้รูปภาพ) ===
-export const avatarColorSwatches = [
-  { id: 'emerald', fill: '#d1fae5', ring: '#059669', text: '#065f46' },
-  { id: 'indigo', fill: '#e0e7ff', ring: '#6366f1', text: '#3730a3' },
-  { id: 'sky', fill: '#e0f2fe', ring: '#0284c7', text: '#0369a1' },
-  { id: 'amber', fill: '#fef3c7', ring: '#d97706', text: '#92400e' },
-  { id: 'rose', fill: '#fce7f3', ring: '#db2777', text: '#9d174d' },
-  { id: 'violet', fill: '#f3e8ff', ring: '#9333ea', text: '#6b21a8' },
-]
-
 // === Pure helpers ===
 export function getLunchSlotById(id, slots = lunchSlotOptions) {
   return slots.find(opt => opt.id === id)
```

</details>

<details>
<summary><code>interpreter-settings/useInterpreterSettings.js</code> [MOD] (+0 / -13)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/useInterpreterSettings.js b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
index a677e50..48d2a4c 100644
--- a/src/examples/customize/interpreter-settings/useInterpreterSettings.js
+++ b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
@@ -3,7 +3,6 @@ import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
 import { parseDateKey } from '../shared/dateUtils.js'
 import { staff } from '../shared/scheduleData.js'
 import {
-  avatarColorSwatches,
   calculateInclusiveDays,
   defaultActiveDelegation,
   defaultFormValues,
@@ -253,18 +252,12 @@ export function useInterpreterSettings(options = {}) {
   const baseProfile = options.initialProfile ?? defaultManagerProfile
   const savedProfile = ref({ ...baseProfile })
   const draftDisplayName = ref(baseProfile.displayName)
-  const draftAvatarColorId = ref(baseProfile.avatarColorId || 'emerald')
   const draftPhotoUrl = ref(baseProfile.photoUrl || '')
   const draftPhotoFile = ref(null)
   const lastUpdatedAt = ref(null)
 
-  const activeSwatch = computed(() =>
-    avatarColorSwatches.find(s => s.id === draftAvatarColorId.value) ?? avatarColorSwatches[0],
-  )
-
   const isProfileDirty = computed(() => (
     draftDisplayName.value.trim() !== savedProfile.value.displayName
-    || draftAvatarColorId.value !== savedProfile.value.avatarColorId
     || draftPhotoUrl.value !== (savedProfile.value.photoUrl || '')
   ))
 
@@ -290,7 +283,6 @@ export function useInterpreterSettings(options = {}) {
 
   function cancelProfileDraft() {
     draftDisplayName.value = savedProfile.value.displayName
-    draftAvatarColorId.value = savedProfile.value.avatarColorId
     draftPhotoUrl.value = savedProfile.value.photoUrl || ''
     draftPhotoFile.value = null
   }
@@ -304,7 +296,6 @@ export function useInterpreterSettings(options = {}) {
     }
     const payload = {
       displayName: cleanName,
-      avatarColorId: draftAvatarColorId.value,
       photoUrl: draftPhotoUrl.value,
       photoFile: draftPhotoFile.value,
     }
@@ -319,12 +310,10 @@ export function useInterpreterSettings(options = {}) {
     savedProfile.value = {
       ...savedProfile.value,
       displayName: cleanName,
-      avatarColorId: draftAvatarColorId.value,
       photoUrl: draftPhotoUrl.value,
       ...serverProfile,
     }
     draftDisplayName.value = savedProfile.value.displayName
-    draftAvatarColorId.value = savedProfile.value.avatarColorId
     draftPhotoUrl.value = savedProfile.value.photoUrl || ''
     draftPhotoFile.value = null
     lastUpdatedAt.value = new Date()
@@ -369,10 +358,8 @@ export function useInterpreterSettings(options = {}) {
     // Profile
     savedProfile,
     draftDisplayName,
-    draftAvatarColorId,
     draftPhotoUrl,
     draftPhotoFile,
-    activeSwatch,
     isProfileDirty,
     updatedLabel,
     setProfilePhoto,
```

</details>

<details>
<summary><code>shared/locales/th.json</code> [MOD] (+5 / -6)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/th.json b/src/examples/customize/shared/locales/th.json
index faa9032..fea54f0 100644
--- a/src/examples/customize/shared/locales/th.json
+++ b/src/examples/customize/shared/locales/th.json
@@ -699,7 +699,7 @@
     "countBadge": "{year} · {count} วันหยุด",
     "datePlaceholder": "เลือกวันที่",
     "dateAria": "วันที่วันหยุดพิเศษ",
-    "namePlaceholder": "ระบุชื่อวันหยุดพิเศษ (เช่น วันสิ้นปี, วันหยุดประจำปีบริษัท)...",
+    "namePlaceholder": "ระบุชื่อวันหยุดพิเศษ เช่น วันสิ้นปี, วันหยุดบริษัท",
     "nameAria": "ชื่อวันหยุดพิเศษ",
     "addBtn": "เพิ่มวันหยุดพิเศษ",
     "deleteAria": "ลบวันหยุด {name}",
@@ -717,14 +717,15 @@
     "revokeBtn": "ยกเลิกการมอบหมาย",
     "interpreterLabel": "เลือกล่ามที่ต้องการมอบหมาย",
     "interpreterPlaceholder": "เลือกล่าม...",
-    "availableSuffix": "ล่ามประจำ (พร้อมปฏิบัติงาน)",
+    "availableSuffix": "พร้อมปฏิบัติงาน",
     "noteLabel": "เหตุผล / หมายเหตุ (ไม่บังคับ)",
     "notePlaceholder": "เช่น ดูแลตารางและอนุมัติคำขอช่วงประชุมประจำปี",
     "startDateLabel": "วันเริ่มต้น",
     "endDateLabel": "วันสิ้นสุด",
     "datePlaceholder": "เลือกวันที่",
-    "durationDays": "รวมระยะเวลา {days} วัน",
-    "durationInvalid": "ระบุช่วงวันที่",
+    "durationLabel": "ระยะเวลา",
+    "durationDays": "{days} วัน",
+    "durationInvalid": "ยังไม่ระบุ",
     "footerNote": "สิทธิ์จะสิ้นสุดอัตโนมัติเวลา 23:59 น. ของวันสิ้นสุด และระบบจะแจ้งเตือนไปยังล่ามทันทีเมื่อบันทึก",
     "clearBtn": "ล้างข้อมูล",
     "saveBtn": "บันทึกการมอบหมาย"
@@ -737,8 +738,6 @@
     "photoHint": "รองรับไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 2 MB",
     "uploadBtn": "อัปโหลดรูปภาพใหม่",
     "removePhotoBtn": "ลบรูปภาพ",
-    "swatchHint": "หรือเลือกสีอวาตาร์เริ่มต้น (กรณีไม่ใช้รูปภาพ)",
-    "swatchAria": "เลือกสีอวาตาร์ {id}",
     "displayNameLabel": "ชื่อที่จะแสดงผล",
     "displayNamePlaceholder": "กรอกชื่อที่จะแสดงผล...",
     "displayNameHelper": "ชื่อนี้จะแสดงบนแถบเมนูด้านบนและรายการบันทึกในระบบ",
```

</details>

<details>
<summary><code>shared/locales/en.json</code> [MOD] (+4 / -5)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/en.json b/src/examples/customize/shared/locales/en.json
index c2340e2..14bb021 100644
--- a/src/examples/customize/shared/locales/en.json
+++ b/src/examples/customize/shared/locales/en.json
@@ -717,14 +717,15 @@
     "revokeBtn": "Revoke Delegation",
     "interpreterLabel": "Select interpreter",
     "interpreterPlaceholder": "Choose an interpreter...",
-    "availableSuffix": "Staff interpreter (Available)",
+    "availableSuffix": "Available",
     "noteLabel": "Reason / Note (Optional)",
     "notePlaceholder": "e.g. Covering schedule and approvals during annual summit",
     "startDateLabel": "Start Date",
     "endDateLabel": "End Date",
     "datePlaceholder": "Select date",
-    "durationDays": "Total {days} days",
-    "durationInvalid": "Pick date range",
+    "durationLabel": "Duration",
+    "durationDays": "{days} days",
+    "durationInvalid": "Not set",
     "footerNote": "Access expires automatically at 23:59 on the end date and notifies the assigned interpreter immediately",
     "clearBtn": "Clear",
     "saveBtn": "Save Delegation"
@@ -737,8 +738,6 @@
     "photoHint": "Supports JPG, PNG, or WebP up to 2 MB",
     "uploadBtn": "Upload Photo",
     "removePhotoBtn": "Remove Photo",
-    "swatchHint": "Or choose a default avatar color when no photo is set",
-    "swatchAria": "Select {id} avatar color",
     "displayNameLabel": "Display Name",
     "displayNamePlaceholder": "Enter display name...",
     "displayNameHelper": "Shown in the top bar and across system activity logs",
```

</details>

<details>
<summary><code>shared/locales/ja.json</code> [MOD] (+4 / -5)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/ja.json b/src/examples/customize/shared/locales/ja.json
index 9dd0624..35bbe05 100644
--- a/src/examples/customize/shared/locales/ja.json
+++ b/src/examples/customize/shared/locales/ja.json
@@ -717,14 +717,15 @@
     "revokeBtn": "委任を取り消す",
     "interpreterLabel": "委任する通訳者",
     "interpreterPlaceholder": "通訳者を選択...",
-    "availableSuffix": "常勤通訳（稼働可）",
+    "availableSuffix": "稼働可",
     "noteLabel": "理由・備考（任意）",
     "notePlaceholder": "例：年次会議出張中のスケジュール管理・承認対応",
     "startDateLabel": "開始日",
     "endDateLabel": "終了日",
     "datePlaceholder": "日付を選択",
-    "durationDays": "合計 {days}日間",
-    "durationInvalid": "期間を選択",
+    "durationLabel": "期間",
+    "durationDays": "{days}日間",
+    "durationInvalid": "未設定",
     "footerNote": "権限は終了日の23:59に自動終了し、保存後すぐに対象の通訳者へ通知されます",
     "clearBtn": "クリア",
     "saveBtn": "委任を保存"
@@ -737,8 +738,6 @@
     "photoHint": "JPG・PNG・WebP形式に対応（最大 2 MB）",
     "uploadBtn": "新しい画像をアップロード",
     "removePhotoBtn": "画像を削除",
-    "swatchHint": "画像未設定時のデフォルトアバター色を選択",
-    "swatchAria": "アバター色 {id} を選択",
     "displayNameLabel": "表示名",
     "displayNamePlaceholder": "表示名を入力...",
     "displayNameHelper": "上部メニューやシステム操作履歴に表示されます",
```

</details>

</details>

## 2026-12-21: หน้า Settings พร้อมย้าย + ตั้งค่าครั้งแรก

Commit: `908ac55..303ecd1` · รวม `+222 / -41` (14 ไฟล์)

**ไฟล์ที่เปลี่ยน (14 ไฟล์)**

- `shared/customizeLocale.js` (`+2 / -2`)
- `shared/dateUtils.js`
- `shared/scheduleData.js`
- `shared/tokens.css`
- `shared/locales/th.json` (`+2 / -1`)
- `shared/locales/en.json` (`+2 / -1`)
- `shared/locales/ja.json` (`+2 / -1`)
- `interpreter-settings/InterpreterSettings.vue` (`+35 / -1`)
- `interpreter-settings/LunchSlotCard.vue` (`+10 / -5`)
- `interpreter-settings/SpecialHolidaysCard.vue` (`+7 / -1`)
- `interpreter-settings/ActingManagerCard.vue` (`+4 / -1`)
- `interpreter-settings/ProfileSettingsCard.vue` (`+5 / -2`)
- `interpreter-settings/settingsSeedData.js` (`+12 / -2`)
- `interpreter-settings/useInterpreterSettings.js` (`+141 / -24`)

**มีอะไรใหม่**

- Settings รับตัวเลือกเวลาพักกลางวันผ่าน prop lunchSlots (ไม่ fix 3 รอบในโค้ดแล้ว)
- เพิ่ม prop actions (ฟังก์ชัน async) สำหรับบันทึกจริง พร้อม loading บนปุ่มและข้อความเมื่อ API ล้มเหลว
- เพิ่ม prop formDefaults (ส่ง {} เพื่อเริ่มฟอร์มว่าง) และ events add-holiday / remove-holiday / revoke-delegation / action-error
- รูปโปรไฟล์ส่งไฟล์จริงใน payload.photoFile ให้ actions.saveProfile

**ต้องแก้ฝั่งเว็บ:** ทำตามขั้นตอน "ตั้งค่าครั้งแรก" ด้านบน แล้วก็อปไฟล์ทั้งหมดในตารางหน้า Settings

<details>
<summary>ดู Git Diff รายไฟล์ (+222 / -41 · 11 ไฟล์)</summary>

<details>
<summary><code>shared/customizeLocale.js</code> [MOD] (+2 / -2)</summary>

```diff
diff --git a/src/examples/customize/shared/customizeLocale.js b/src/examples/customize/shared/customizeLocale.js
index 95dff5f..8ae23fc 100644
--- a/src/examples/customize/shared/customizeLocale.js
+++ b/src/examples/customize/shared/customizeLocale.js
@@ -21,8 +21,8 @@ export const SUPPORTED_THEMES = [
   { id: 'dark', label: 'Dark', icon: 'bi-moon-stars' },
 ]
 
-const THEME_STORAGE_KEY = 'ui-snippets:customize-theme'
-const LOCALE_STORAGE_KEY = 'ui-snippets:customize-locale'
+const THEME_STORAGE_KEY = 'interpreter-ui:theme'
+const LOCALE_STORAGE_KEY = 'interpreter-ui:locale'
 const VALID_LOCALES = new Set(['th', 'en', 'ja'])
 const VALID_THEMES = new Set(['light', 'dark'])
```

</details>

<details>
<summary><code>shared/locales/th.json</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/th.json b/src/examples/customize/shared/locales/th.json
index 47042e1..7723482 100644
--- a/src/examples/customize/shared/locales/th.json
+++ b/src/examples/customize/shared/locales/th.json
@@ -675,7 +675,8 @@
     "delegationRevokedNotice": "ยกเลิกการมอบหมายผู้จัดการชั่วคราวของ {name} แล้ว",
     "profileNameRequired": "กรุณาระบุชื่อที่จะแสดงผล",
     "profileSavedNotice": "บันทึกโปรไฟล์ของ {name} เรียบร้อยแล้ว",
-    "updatedJustNow": "วันนี้ {time} น."
+    "updatedJustNow": "วันนี้ {time} น.",
+    "actionFailedNotice": "บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
   },
   "LunchSlotCard": {
     "heading": "จัดการเวลาพักกลางวัน",
```

</details>

<details>
<summary><code>shared/locales/en.json</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/en.json b/src/examples/customize/shared/locales/en.json
index 64a1592..5e2dcd8 100644
--- a/src/examples/customize/shared/locales/en.json
+++ b/src/examples/customize/shared/locales/en.json
@@ -675,7 +675,8 @@
     "delegationRevokedNotice": "Revoked acting manager delegation for {name}.",
     "profileNameRequired": "Please enter a display name.",
     "profileSavedNotice": "Saved profile for {name}.",
-    "updatedJustNow": "Today {time}"
+    "updatedJustNow": "Today {time}",
+    "actionFailedNotice": "Could not save. Please try again."
   },
   "LunchSlotCard": {
     "heading": "Lunch Slot",
```

</details>

<details>
<summary><code>shared/locales/ja.json</code> [MOD] (+2 / -1)</summary>

```diff
diff --git a/src/examples/customize/shared/locales/ja.json b/src/examples/customize/shared/locales/ja.json
index 2c658b0..2ceaefc 100644
--- a/src/examples/customize/shared/locales/ja.json
+++ b/src/examples/customize/shared/locales/ja.json
@@ -675,7 +675,8 @@
     "delegationRevokedNotice": "{name} の一時管理者委任を取り消しました",
     "profileNameRequired": "表示名を入力してください",
     "profileSavedNotice": "{name} のプロフィールを保存しました",
-    "updatedJustNow": "本日 {time}"
+    "updatedJustNow": "本日 {time}",
+    "actionFailedNotice": "保存できませんでした。もう一度お試しください。"
   },
   "LunchSlotCard": {
     "heading": "昼休み枠の管理",
```

</details>

<details>
<summary><code>interpreter-settings/InterpreterSettings.vue</code> [MOD] (+35 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/InterpreterSettings.vue b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
index f620b52..9208948 100644
--- a/src/examples/customize/interpreter-settings/InterpreterSettings.vue
+++ b/src/examples/customize/interpreter-settings/InterpreterSettings.vue
@@ -10,15 +10,19 @@ import ProfileSettingsCard from './ProfileSettingsCard.vue'
 import SpecialHolidaysCard from './SpecialHolidaysCard.vue'
 import {
   defaultActiveDelegation,
+  defaultFormValues,
   defaultLunchSlotId,
   defaultManagerProfile,
   defaultSpecialHolidays,
+  lunchSlotOptions,
 } from './settingsSeedData.js'
 import { useInterpreterSettings } from './useInterpreterSettings.js'
 
 const props = defineProps({
-  /** รหัสช่วงเวลาพักกลางวันเริ่มต้น ('slot-1' | 'slot-2' | 'slot-3') */
+  /** รหัสช่วงเวลาพักกลางวันที่ใช้งานอยู่ (ต้องตรงกับ id ใน lunchSlots) */
   initialLunchSlotId: { type: String, default: defaultLunchSlotId },
+  /** ตัวเลือกช่วงเวลาพักกลางวันทั้งหมด ({ id, round, start, end, minutes }[]) */
+  lunchSlots: { type: Array, default: () => lunchSlotOptions },
   /** รายการวันหยุดพิเศษเริ่มต้น */
   initialHolidays: { type: Array, default: () => defaultSpecialHolidays },
   /** ข้อมูลผู้จัดการชั่วคราวที่กำลังมีผล (ส่ง null หากยังไม่มี) */
@@ -27,22 +31,39 @@ const props = defineProps({
   initialProfile: { type: Object, default: () => defaultManagerProfile },
   /** รายชื่อล่ามที่สามารถมอบหมายเป็นผู้จัดการชั่วคราวได้ */
   staffList: { type: Array, default: () => staff },
+  /**
+   * ค่าเริ่มต้นของฟอร์ม ({ holidayDateKey, delegation: { staffId, startDateKey, endDateKey } })
+   * ค่า default เป็นข้อมูล demo — ใช้งานจริงส่ง {} เพื่อเริ่มฟอร์มว่าง
+   */
+  formDefaults: { type: Object, default: () => defaultFormValues },
+  /**
+   * ฟังก์ชัน async สำหรับบันทึกจริง (ไม่บังคับ) — ถ้าส่งมา หน้าจอจะรอผลก่อนอัปเดต
+   * และแสดงข้อความ "บันทึกไม่สำเร็จ" ถ้าฟังก์ชัน throw
+   * { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile }
+   */
+  actions: { type: Object, default: null },
 })
 
 const emit = defineEmits([
   'save-lunch-slot',
   'change-holidays',
+  'add-holiday',
+  'remove-holiday',
   'save-delegation',
+  'revoke-delegation',
   'save-profile',
+  'action-error',
 ])
 
 const t = createTranslator('InterpreterSettings')
 
 const {
   staffOptions,
+  lunchSlots,
   notice,
   noticeText,
   clearNotice,
+  pending,
   savedLunchSlotId,
   selectedLunchSlotId,
   isLunchDirty,
@@ -80,10 +101,17 @@ const {
   initialDelegation: props.initialDelegation,
   initialProfile: props.initialProfile,
   staffList: toRef(props, 'staffList'),
+  lunchSlots: toRef(props, 'lunchSlots'),
+  formDefaults: props.formDefaults,
+  actions: props.actions,
   onSaveLunchSlot: payload => emit('save-lunch-slot', payload),
   onChangeHolidays: payload => emit('change-holidays', payload),
+  onAddHoliday: payload => emit('add-holiday', payload),
+  onRemoveHoliday: payload => emit('remove-holiday', payload),
   onSaveDelegation: payload => emit('save-delegation', payload),
+  onRevokeDelegation: payload => emit('revoke-delegation', payload),
   onSaveProfile: payload => emit('save-profile', payload),
+  onActionError: payload => emit('action-error', payload),
 })
 </script>
 
@@ -100,6 +128,8 @@ const {
           :selected-id="selectedLunchSlotId"
           :saved-id="savedLunchSlotId"
           :dirty="isLunchDirty"
+          :slots="lunchSlots"
+          :saving="pending.lunch"
           @select="selectedLunchSlotId = $event"
           @save="saveLunchSlot"
         />
@@ -108,6 +138,8 @@ const {
           v-model:new-date="newHolidayDate"
           v-model:new-name="newHolidayName"
           :holidays="sortedHolidays"
+          :adding="pending.holidayAdd"
+          :removing-id="pending.holidayRemoveId"
           @add="addHoliday"
           @remove="removeHoliday"
         />
@@ -122,6 +154,7 @@ const {
           :active-days="activeDelegationDays"
           :staff-options="staffOptions"
           :duration-days="delegationDurationDays"
+          :saving="pending.delegation"
           @save="saveDelegation"
           @reset="resetDelegationForm"
           @revoke="revokeDelegation"
@@ -137,6 +170,7 @@ const {
           :active-swatch="activeSwatch"
           :dirty="isProfileDirty"
           :updated-label="updatedLabel"
+          :saving="pending.profile"
           @save="saveProfile"
           @cancel="cancelProfileDraft"
           @upload-photo="setProfilePhoto"
```

</details>

<details>
<summary><code>interpreter-settings/LunchSlotCard.vue</code> [MOD] (+10 / -5)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/LunchSlotCard.vue b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
index 9a0b157..d0e28a8 100644
--- a/src/examples/customize/interpreter-settings/LunchSlotCard.vue
+++ b/src/examples/customize/interpreter-settings/LunchSlotCard.vue
@@ -2,15 +2,19 @@
 import Button from 'primevue/button'
 import Tag from 'primevue/tag'
 import { createTranslator } from '../shared/customizeLocale.js'
-import { formatLunchRange, lunchSlotOptions } from './settingsSeedData.js'
+import { formatLunchRange, getLunchSlotById, lunchSlotOptions } from './settingsSeedData.js'
 
-defineProps({
+const props = defineProps({
+  /** ตัวเลือกช่วงเวลาพักกลางวัน ({ id, round, start, end, minutes }[]) */
+  slots: { type: Array, default: () => lunchSlotOptions },
   /** รหัสช่วงเวลาพักกลางวันที่กำลังเลือก */
   selectedId: { type: String, required: true },
   /** รหัสช่วงเวลาพักกลางวันที่บันทึกใช้งานอยู่ */
   savedId: { type: String, required: true },
   /** มีการเปลี่ยนค่าที่ยังไม่บันทึกหรือไม่ */
   dirty: { type: Boolean, default: false },
+  /** กำลังบันทึก (แสดง loading บนปุ่ม) */
+  saving: { type: Boolean, default: false },
 })
 
 const emit = defineEmits(['select', 'save'])
@@ -18,8 +22,8 @@ const emit = defineEmits(['select', 'save'])
 const t = createTranslator('LunchSlotCard')
 
 function savedRangeText(savedId) {
-  const slot = lunchSlotOptions.find(opt => opt.id === savedId) ?? lunchSlotOptions[1]
-  return formatLunchRange(slot)
+  const slot = getLunchSlotById(savedId, props.slots)
+  return slot ? formatLunchRange(slot) : ''
 }
 </script>
 
@@ -39,7 +43,7 @@ function savedRangeText(savedId) {
       </div>
 
       <div class="row row-cols-1 row-cols-md-3 g-3" role="radiogroup" :aria-label="t('heading')">
-        <div v-for="opt in lunchSlotOptions" :key="opt.id" class="col">
+        <div v-for="opt in slots" :key="opt.id" class="col">
           <button
             type="button"
             role="radio"
@@ -76,6 +80,7 @@ function savedRangeText(savedId) {
         size="small"
         :label="t('saveBtn')"
         :disabled="!dirty && selectedId === savedId"
+        :loading="saving"
         @click="emit('save')"
       >
         <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
```

</details>

<details>
<summary><code>interpreter-settings/SpecialHolidaysCard.vue</code> [MOD] (+7 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
index ebf0ead..1df2c4d 100644
--- a/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
+++ b/src/examples/customize/interpreter-settings/SpecialHolidaysCard.vue
@@ -11,6 +11,10 @@ import { formatHolidayDateBadge, resolveLocalizedText } from './settingsSeedData
 const props = defineProps({
   /** รายการวันหยุดพิเศษที่เรียงตามวันที่แล้ว */
   holidays: { type: Array, required: true },
+  /** กำลังบันทึกวันหยุดใหม่ (แสดง loading บนปุ่มเพิ่ม) */
+  adding: { type: Boolean, default: false },
+  /** id ของวันหยุดที่กำลังลบ (แสดง loading บนปุ่มลบ) */
+  removingId: { type: String, default: '' },
 })
 
 const newDate = defineModel('newDate', { type: [Date, null], default: null })
@@ -67,7 +71,7 @@ const localizedHolidays = computed(() =>
         class="flex-fill min-w-0"
         :aria-label="t('nameAria')"
       />
-      <Button type="submit" size="small" :label="t('addBtn')" class="holiday-add-btn flex-shrink-0">
+      <Button type="submit" size="small" :label="t('addBtn')" :loading="adding" class="holiday-add-btn flex-shrink-0">
         <template #icon><i class="bi bi-plus-lg me-1" aria-hidden="true"></i></template>
       </Button>
     </form>
@@ -93,6 +97,8 @@ const localizedHolidays = computed(() =>
             size="small"
             class="holiday-del-btn flex-shrink-0"
             :aria-label="t('deleteAria', { name: item.displayName })"
+            :loading="removingId === item.id"
+            :disabled="Boolean(removingId) && removingId !== item.id"
             @click="emit('remove', item.id)"
           >
             <template #icon><i class="bi bi-trash3" aria-hidden="true"></i></template>
```

</details>

<details>
<summary><code>interpreter-settings/ActingManagerCard.vue</code> [MOD] (+4 / -1)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ActingManagerCard.vue b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
index a782e84..e4361cc 100644
--- a/src/examples/customize/interpreter-settings/ActingManagerCard.vue
+++ b/src/examples/customize/interpreter-settings/ActingManagerCard.vue
@@ -20,6 +20,8 @@ const props = defineProps({
   staffOptions: { type: Array, required: true },
   /** จำนวนวันที่คำนวณจากช่วงวันที่ในฟอร์ม */
   durationDays: { type: Number, default: 0 },
+  /** กำลังบันทึกหรือยกเลิกการมอบหมาย (แสดง loading บนปุ่ม) */
+  saving: { type: Boolean, default: false },
 })
 
 const staffId = defineModel('staffId', { type: String, default: '' })
@@ -106,6 +108,7 @@ const selectedStaffOption = computed(() =>
           size="small"
           :label="t('revokeBtn')"
           class="btn-soft-danger flex-shrink-0"
+          :loading="saving"
           @click="emit('revoke')"
         />
       </div>
@@ -215,7 +218,7 @@ const selectedStaffOption = computed(() =>
       <span class="settings-footer-note min-w-0">{{ t('footerNote') }}</span>
       <div class="d-flex align-items-center gap-2 flex-shrink-0">
         <Button type="button" size="small" :label="t('clearBtn')" class="btn-plain" @click="emit('reset')" />
-        <Button type="button" size="small" :label="t('saveBtn')" @click="emit('save')">
+        <Button type="button" size="small" :label="t('saveBtn')" :loading="saving" @click="emit('save')">
           <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
         </Button>
       </div>
```

</details>

<details>
<summary><code>interpreter-settings/ProfileSettingsCard.vue</code> [MOD] (+5 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
index 1ca8a28..bba98c8 100644
--- a/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
+++ b/src/examples/customize/interpreter-settings/ProfileSettingsCard.vue
@@ -15,6 +15,8 @@ const props = defineProps({
   dirty: { type: Boolean, default: false },
   /** ข้อความเวลาอัปเดตล่าสุด */
   updatedLabel: { type: String, required: true },
+  /** กำลังบันทึกโปรไฟล์ (แสดง loading บนปุ่มบันทึก) */
+  saving: { type: Boolean, default: false },
 })
 
 const displayName = defineModel('displayName', { type: String, default: '' })
@@ -39,7 +41,8 @@ function handleFileChange(event) {
   const reader = new FileReader()
   reader.onload = () => {
     if (typeof reader.result === 'string') {
-      emit('upload-photo', reader.result)
+      // ส่งทั้ง Data URL (แสดงตัวอย่าง) และไฟล์จริง (สำหรับอัปโหลดขึ้น server)
+      emit('upload-photo', reader.result, file)
     }
   }
   reader.readAsDataURL(file)
@@ -164,7 +167,7 @@ function handleFileChange(event) {
 
     <!-- ปุ่มบันทึกและยกเลิกเต็มความกว้าง (สไตล์ Inspector Card) -->
     <div class="settings-card-footer border-top p-3 p-sm-4 d-flex flex-column gap-2">
-      <Button type="button" :label="t('saveBtn')" class="w-100" @click="emit('save')">
+      <Button type="button" :label="t('saveBtn')" class="w-100" :loading="saving" @click="emit('save')">
         <template #icon><i class="bi bi-check2 me-1" aria-hidden="true"></i></template>
       </Button>
       <Button
```

</details>

<details>
<summary><code>interpreter-settings/settingsSeedData.js</code> [MOD] (+12 / -2)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/settingsSeedData.js b/src/examples/customize/interpreter-settings/settingsSeedData.js
index 9fb6369..2e3dc4a 100644
--- a/src/examples/customize/interpreter-settings/settingsSeedData.js
+++ b/src/examples/customize/interpreter-settings/settingsSeedData.js
@@ -10,6 +10,13 @@ export const lunchSlotOptions = [
 
 export const defaultLunchSlotId = 'slot-2'
 
+// === ค่าเริ่มต้นของฟอร์ม (สำหรับ demo) ===
+// ใช้งานจริงส่ง :form-defaults="{}" เพื่อเริ่มฟอร์มว่าง (วันหยุด = วันนี้, ยังไม่เลือกผู้รับมอบหมาย)
+export const defaultFormValues = {
+  holidayDateKey: '2026-12-31',
+  delegation: { staffId: 'iris', startDateKey: '2026-12-01', endDateKey: '2026-12-05' },
+}
+
 // === วันหยุดพิเศษเริ่มต้น (ปี 2569 / 2026) ===
 export const defaultSpecialHolidays = [
   {
@@ -75,8 +82,11 @@ export const avatarColorSwatches = [
 ]
 
 // === Pure helpers ===
-export function getLunchSlotById(id) {
-  return lunchSlotOptions.find(opt => opt.id === id) ?? lunchSlotOptions[1]
+export function getLunchSlotById(id, slots = lunchSlotOptions) {
+  return slots.find(opt => opt.id === id)
+    ?? slots.find(opt => opt.id === defaultLunchSlotId)
+    ?? slots[0]
+    ?? null
 }
 
 export function formatLunchRange(slot) {
```

</details>

<details>
<summary><code>interpreter-settings/useInterpreterSettings.js</code> [MOD] (+141 / -24)</summary>

```diff
diff --git a/src/examples/customize/interpreter-settings/useInterpreterSettings.js b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
index ef7ad1e..a677e50 100644
--- a/src/examples/customize/interpreter-settings/useInterpreterSettings.js
+++ b/src/examples/customize/interpreter-settings/useInterpreterSettings.js
@@ -1,4 +1,4 @@
-import { computed, ref } from 'vue'
+import { computed, reactive, ref, unref } from 'vue'
 import { createTranslator, customizeLocale } from '../shared/customizeLocale.js'
 import { parseDateKey } from '../shared/dateUtils.js'
 import { staff } from '../shared/scheduleData.js'
@@ -6,21 +6,38 @@ import {
   avatarColorSwatches,
   calculateInclusiveDays,
   defaultActiveDelegation,
+  defaultFormValues,
   defaultLunchSlotId,
   defaultManagerProfile,
   defaultSpecialHolidays,
   formatLunchRange,
   getLunchSlotById,
+  lunchSlotOptions,
   normalizeDateKey,
   resolveLocalizedText,
   validateDelegationRange,
 } from './settingsSeedData.js'
 
+/**
+ * State และการทำงานของหน้า Settings
+ *
+ * options (ทุกตัวไม่บังคับ):
+ * - initialLunchSlotId, initialHolidays, initialDelegation, initialProfile: ค่าตั้งต้น
+ * - staffList (ref | array), lunchSlots (ref | array): ข้อมูลตัวเลือก
+ * - formDefaults: ค่าเริ่มต้นของฟอร์ม ({ holidayDateKey, delegation: { staffId, startDateKey, endDateKey } })
+ * - actions: ฟังก์ชัน async สำหรับบันทึกจริง (เช่นเรียก API) ถ้าส่งมา จะรอผลก่อนอัปเดตหน้าจอ
+ *   ถ้า throw จะไม่อัปเดตหน้าจอและแสดงข้อความ "บันทึกไม่สำเร็จ"
+ *   { saveLunchSlot, addHoliday, removeHoliday, saveDelegation, revokeDelegation, saveProfile }
+ * - onSaveLunchSlot, onChangeHolidays, onAddHoliday, onRemoveHoliday, onSaveDelegation,
+ *   onRevokeDelegation, onSaveProfile, onActionError: callback หลังทำสำเร็จ / เมื่อผิดพลาด
+ */
 export function useInterpreterSettings(options = {}) {
   const t = createTranslator('InterpreterSettings')
 
-  const staffOptions = computed(() => options.staffList?.value ?? staff)
+  const staffOptions = computed(() => unref(options.staffList) ?? staff)
   const staffById = computed(() => Object.fromEntries(staffOptions.value.map(person => [person.id, person])))
+  const lunchSlots = computed(() => unref(options.lunchSlots) ?? lunchSlotOptions)
+  const formDefaults = options.formDefaults ?? defaultFormValues
 
   // === ข้อความแจ้งเตือนกลาง ===
   const notice = ref(null)
@@ -34,32 +51,70 @@ export function useInterpreterSettings(options = {}) {
     notice.value ? t(notice.value.key, notice.value.params) : ''
   ))
 
+  // === สถานะกำลังบันทึก (ใช้แสดง loading บนปุ่ม) ===
+  const pending = reactive({
+    lunch: false,
+    holidayAdd: false,
+    holidayRemoveId: '',
+    delegation: false,
+    profile: false,
+  })
+
+  /**
+   * เรียก action ภายนอก (ถ้ามี) และจับข้อผิดพลาด
+   * คืนค่า { ok, result } โดย result คือค่าที่ action คืนกลับมา
+   */
+  async function runAction(name, payload) {
+    const action = options.actions?.[name]
+    if (typeof action !== 'function') return { ok: true, result: undefined }
+    try {
+      return { ok: true, result: await action(payload) }
+    } catch (error) {
+      showNotice('error', 'actionFailedNotice')
+      options.onActionError?.({ action: name, payload, error })
+      return { ok: false, result: undefined }
+    }
+  }
+
   // === 1. จัดการเวลาพักกลางวัน (Lunch Slot) ===
   const savedLunchSlotId = ref(options.initialLunchSlotId ?? defaultLunchSlotId)
   const selectedLunchSlotId = ref(savedLunchSlotId.value)
 
-  const savedLunchSlot = computed(() => getLunchSlotById(savedLunchSlotId.value))
+  const savedLunchSlot = computed(() => getLunchSlotById(savedLunchSlotId.value, lunchSlots.value))
   const isLunchDirty = computed(() => selectedLunchSlotId.value !== savedLunchSlotId.value)
 
-  function saveLunchSlot() {
-    savedLunchSlotId.value = selectedLunchSlotId.value
-    const slot = savedLunchSlot.value
+  async function saveLunchSlot() {
+    if (pending.lunch) return false
+    const slot = getLunchSlotById(selectedLunchSlotId.value, lunchSlots.value)
+    if (!slot) return false
+    const payload = { slotId: slot.id, start: slot.start, end: slot.end, minutes: slot.minutes }
+
+    pending.lunch = true
+    const { ok } = await runAction('saveLunchSlot', payload)
+    pending.lunch = false
+    if (!ok) return false
+
+    savedLunchSlotId.value = slot.id
     showNotice('success', 'lunchSavedNotice', { range: formatLunchRange(slot) })
-    options.onSaveLunchSlot?.({ slotId: slot.id, start: slot.start, end: slot.end, minutes: slot.minutes })
+    options.onSaveLunchSlot?.(payload)
+    return true
   }
 
   // === 2. จัดการวันหยุดพิเศษ (Special Holidays) ===
   const holidays = ref(
     (options.initialHolidays ?? defaultSpecialHolidays).map(item => ({ ...item })),
   )
-  const newHolidayDate = ref(parseDateKey('2026-12-31'))
+  const newHolidayDate = ref(
+    formDefaults.holidayDateKey ? parseDateKey(formDefaults.holidayDateKey) : new Date(),
+  )
   const newHolidayName = ref('')
 
   const sortedHolidays = computed(() =>
     [...holidays.value].sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
   )
 
-  function addHoliday() {
+  async function addHoliday() {
+    if (pending.holidayAdd) return false
     const key = normalizeDateKey(newHolidayDate.value)
     const trimmedName = newHolidayName.value.trim()
     if (!key || !trimmedName) {
@@ -70,24 +125,41 @@ export function useInterpreterSettings(options = {}) {
       showNotice('warn', 'holidayDuplicateNotice')
       return false
     }
+
+    pending.holidayAdd = true
+    const { ok, result } = await runAction('addHoliday', { dateKey: key, name: trimmedName })
+    pending.holidayAdd = false
+    if (!ok) return false
+
+    // ถ้า action คืนข้อมูลที่บันทึกแล้ว (เช่นมี id จริงจาก DB) ให้ใช้ค่านั้น
     const created = {
       id: `hol-${key}-${Date.now()}`,
       dateKey: key,
       name: trimmedName,
+      ...(result && typeof result === 'object' ? result : {}),
     }
     holidays.value = [...holidays.value, created]
     newHolidayName.value = ''
     showNotice('success', 'holidayAddedNotice', { name: trimmedName })
+    options.onAddHoliday?.(created)
     options.onChangeHolidays?.(sortedHolidays.value)
     return true
   }
 
-  function removeHoliday(id) {
+  async function removeHoliday(id) {
     const target = holidays.value.find(item => item.id === id)
-    if (!target) return
+    if (!target || pending.holidayRemoveId) return false
+
+    pending.holidayRemoveId = id
+    const { ok } = await runAction('removeHoliday', { ...target })
+    pending.holidayRemoveId = ''
+    if (!ok) return false
+
     holidays.value = holidays.value.filter(item => item.id !== id)
     showNotice('info', 'holidayRemovedNotice', { name: resolveLocalizedText(target.name) })
+    options.onRemoveHoliday?.(target)
     options.onChangeHolidays?.(sortedHolidays.value)
+    return true
   }
 
   // === 3. มอบหมายผู้จัดการชั่วคราว (Acting Manager Delegation) ===
@@ -97,10 +169,11 @@ export function useInterpreterSettings(options = {}) {
       : { ...(options.initialDelegation ?? defaultActiveDelegation) },
   )
 
-  const delegationStaffId = ref('iris')
+  const delegationDraft = formDefaults.delegation ?? {}
+  const delegationStaffId = ref(delegationDraft.staffId ?? '')
   const delegationNote = ref('')
-  const delegationStartDate = ref(parseDateKey('2026-12-01'))
-  const delegationEndDate = ref(parseDateKey('2026-12-05'))
+  const delegationStartDate = ref(delegationDraft.startDateKey ? parseDateKey(delegationDraft.startDateKey) : null)
+  const delegationEndDate = ref(delegationDraft.endDateKey ? parseDateKey(delegationDraft.endDateKey) : null)
 
   const delegationDurationDays = computed(() =>
     calculateInclusiveDays(delegationStartDate.value, delegationEndDate.value),
@@ -125,7 +198,8 @@ export function useInterpreterSettings(options = {}) {
     delegationEndDate.value = null
   }
 
-  function saveDelegation() {
+  async function saveDelegation() {
+    if (pending.delegation) return false
     const err = validateDelegationRange(
       delegationStaffId.value,
       delegationStartDate.value,
@@ -136,12 +210,19 @@ export function useInterpreterSettings(options = {}) {
       return false
     }
     const person = staffById.value[delegationStaffId.value]
-    const next = {
+    const draft = {
       staffId: delegationStaffId.value,
       startDateKey: normalizeDateKey(delegationStartDate.value),
       endDateKey: normalizeDateKey(delegationEndDate.value),
       note: delegationNote.value.trim(),
     }
+
+    pending.delegation = true
+    const { ok, result } = await runAction('saveDelegation', draft)
+    pending.delegation = false
+    if (!ok) return false
+
+    const next = { ...draft, ...(result && typeof result === 'object' ? result : {}) }
     activeDelegation.value = next
     showNotice('success', 'delegationSavedNotice', {
       name: person?.name ?? next.staffId,
@@ -151,12 +232,21 @@ export function useInterpreterSettings(options = {}) {
     return true
   }
 
-  function revokeDelegation() {
-    if (!activeDelegation.value) return
+  async function revokeDelegation() {
+    if (!activeDelegation.value || pending.delegation) return false
+    const previous = { ...activeDelegation.value }
     const prevName = activeDelegationStaff.value?.name ?? ''
+
+    pending.delegation = true
+    const { ok } = await runAction('revokeDelegation', previous)
+    pending.delegation = false
+    if (!ok) return false
+
     activeDelegation.value = null
     showNotice('info', 'delegationRevokedNotice', { name: prevName })
+    options.onRevokeDelegation?.(previous)
     options.onSaveDelegation?.(null)
+    return true
   }
 
   // === 4. จัดการโปรไฟล์ (Profile Settings) ===
@@ -165,6 +255,7 @@ export function useInterpreterSettings(options = {}) {
   const draftDisplayName = ref(baseProfile.displayName)
   const draftAvatarColorId = ref(baseProfile.avatarColorId || 'emerald')
   const draftPhotoUrl = ref(baseProfile.photoUrl || '')
+  const draftPhotoFile = ref(null)
   const lastUpdatedAt = ref(null)
 
   const activeSwatch = computed(() =>
@@ -174,7 +265,7 @@ export function useInterpreterSettings(options = {}) {
   const isProfileDirty = computed(() => (
     draftDisplayName.value.trim() !== savedProfile.value.displayName
     || draftAvatarColorId.value !== savedProfile.value.avatarColorId
-    || draftPhotoUrl.value !== savedProfile.value.photoUrl
+    || draftPhotoUrl.value !== (savedProfile.value.photoUrl || '')
   ))
 
   const updatedLabel = computed(() => {
@@ -186,35 +277,58 @@ export function useInterpreterSettings(options = {}) {
     return t('updatedJustNow', { time: hhmm })
   })
 
-  function setProfilePhoto(dataUrl) {
+  /** dataUrl ใช้แสดงตัวอย่างรูป / file คือไฟล์จริงสำหรับอัปโหลดขึ้น server */
+  function setProfilePhoto(dataUrl, file = null) {
     draftPhotoUrl.value = dataUrl || ''
+    draftPhotoFile.value = file
   }
 
   function removeProfilePhoto() {
     draftPhotoUrl.value = ''
+    draftPhotoFile.value = null
   }
 
   function cancelProfileDraft() {
     draftDisplayName.value = savedProfile.value.displayName
     draftAvatarColorId.value = savedProfile.value.avatarColorId
-    draftPhotoUrl.value = savedProfile.value.photoUrl
+    draftPhotoUrl.value = savedProfile.value.photoUrl || ''
+    draftPhotoFile.value = null
   }
 
-  function saveProfile() {
+  async function saveProfile() {
+    if (pending.profile) return false
     const cleanName = draftDisplayName.value.trim()
     if (!cleanName) {
       showNotice('warn', 'profileNameRequired')
       return false
     }
+    const payload = {
+      displayName: cleanName,
+      avatarColorId: draftAvatarColorId.value,
+      photoUrl: draftPhotoUrl.value,
+      photoFile: draftPhotoFile.value,
+    }
+
+    pending.profile = true
+    const { ok, result } = await runAction('saveProfile', payload)
+    pending.profile = false
+    if (!ok) return false
+
+    // action คืน { photoUrl } (URL จริงหลังอัปโหลด) หรือข้อมูลโปรไฟล์ที่บันทึกแล้วได้
+    const serverProfile = result && typeof result === 'object' ? result : {}
     savedProfile.value = {
       ...savedProfile.value,
       displayName: cleanName,
       avatarColorId: draftAvatarColorId.value,
       photoUrl: draftPhotoUrl.value,
+      ...serverProfile,
     }
-    draftDisplayName.value = cleanName
+    draftDisplayName.value = savedProfile.value.displayName
+    draftAvatarColorId.value = savedProfile.value.avatarColorId
+    draftPhotoUrl.value = savedProfile.value.photoUrl || ''
+    draftPhotoFile.value = null
     lastUpdatedAt.value = new Date()
-    showNotice('success', 'profileSavedNotice', { name: cleanName })
+    showNotice('success', 'profileSavedNotice', { name: savedProfile.value.displayName })
     options.onSaveProfile?.({ ...savedProfile.value })
     return true
   }
@@ -222,9 +336,11 @@ export function useInterpreterSettings(options = {}) {
   return {
     staffOptions,
     staffById,
+    lunchSlots,
     notice,
     noticeText,
     clearNotice,
+    pending,
     // Lunch Slot
     savedLunchSlotId,
     selectedLunchSlotId,
@@ -255,6 +371,7 @@ export function useInterpreterSettings(options = {}) {
     draftDisplayName,
     draftAvatarColorId,
     draftPhotoUrl,
+    draftPhotoFile,
     activeSwatch,
     isProfileDirty,
     updatedLabel,
```

</details>

</details>
