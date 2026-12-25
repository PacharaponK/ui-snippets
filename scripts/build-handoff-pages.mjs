import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { renderHandoffPageDocs } from '../server/handoffPageDocs.js'

// สร้าง docs/handoff/pages/<slug>.md ใหม่ทุกหน้า (ยกเว้น settings.md ที่เขียนเอง)
for (const { slug, content } of await renderHandoffPageDocs()) {
  writeFileSync(fileURLToPath(new URL(`../docs/handoff/pages/${slug}.md`, import.meta.url)), content, 'utf8')
  console.log(`docs/handoff/pages/${slug}.md`)
}
