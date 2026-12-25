import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectWorkspaceFiles } from './snippetSource.js'
import { handoffPages } from '../src/data/handoffPages.js'
import { buildHandoffFiles } from '../src/utils/handoffFiles.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const customizeRoot = path.join(root, 'src/examples/customize')
const webRoot = path.join(root, 'docs/handoff/web')

const entryFileOf = id => `${id}/${id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join('')}.vue`
const cell = value => String(value || '—').replaceAll('|', '\\|')
const code = value => `\`${cell(value)}\``

function table(columns, rows) {
  return [
    `| ${columns.join(' | ')} |`,
    `|${columns.map(() => '---').join('|')}|`,
    ...rows.map(row => `| ${row.join(' | ')} |`),
  ]
}

/** สร้างเนื้อหา docs/handoff/pages/<slug>.md ของทุกหน้าจากข้อมูลชุดเดียวกับแท็บ Setup */
export async function renderHandoffPageDocs() {
  const docs = []
  for (const [id, page] of Object.entries(handoffPages)) {
    const { workspaceFiles } = await collectWorkspaceFiles(path.join(customizeRoot, entryFileOf(id)))
    const files = buildHandoffFiles(workspaceFiles)
    const { data = [], actions = [], events = [], actionNotes = [] } = page
    const lines = [
      `# หน้า ${page.title} (\`${id}\`)`,
      '',
      `สถานะ: ✅ พร้อมย้าย (อัปเดต ${page.updatedAt})`,
      '',
      page.summary,
      '',
      '> สร้างอัตโนมัติจาก `src/data/handoffPages.js` และ `docs/handoff/web/` ด้วยคำสั่ง `node scripts/build-handoff-pages.mjs`',
      '',
      `## 1. ไฟล์ที่ต้องก็อป (${files.length} ไฟล์ · ไม่มี mock data)`,
      '',
      'ไฟล์ที่ก็อปไปแล้วจากหน้าอื่นและยังไม่เปลี่ยน ไม่ต้องก็อปซ้ำ (แท็บ Setup จำให้)',
      '',
      ...table(
        ['ต้นทาง (ui-snippets)', 'ปลายทาง (เว็บ)'],
        files.map(file => [code(`src/examples/customize/${file.sourcePath}`), code(file.destPath)]),
      ),
      '',
      '## 2. ข้อมูลที่ส่งเข้าและการบันทึก',
      '',
    ]
    if (data.length) {
      lines.push('### Props', '', ...table(['Prop', 'รูปแบบ (? = ไม่บังคับ)', 'หมายเหตุ'], data.map(item => [code(item.prop), code(item.shape), cell(item.note)])), '')
    }
    if (actions.length) {
      lines.push('### ฟังก์ชันใน `actions`', '', ...table(['ฟังก์ชัน', 'ได้รับ', 'ควรคืนค่า'], actions.map(item => [code(item.name), code(item.receives), cell(item.returns)])), '')
    }
    if (events.length) {
      lines.push('### Events', '', ...table(['Event', 'ได้รับ', 'ใช้ทำอะไร'], events.map(item => [code(item.name), code(item.payload), cell(item.usage)])), '')
    }
    lines.push('### ข้อควรรู้', '', ...actionNotes.map(note => `- ${note}`), '', '## 3. ตัวอย่างโค้ดฝั่งเว็บ', '', 'ปรับ endpoint และชื่อฟิลด์ให้ตรงกับ API จริง', '')
    for (const file of page.webFiles) {
      const source = readFileSync(path.join(webRoot, page.slug, file.path), 'utf8').trimEnd()
      lines.push(`### \`src/${file.path}\``, '', file.summary, '', `\`\`\`${file.path.split('.').at(-1)}`, source, '```', '')
    }
    lines.push('## 4. เช็กลิสต์หลังก็อป', '', ...page.checklist.map(item => `- [ ] ${item}`), '')
    docs.push({ slug: page.slug, content: lines.join('\n') })
  }
  return docs
}
