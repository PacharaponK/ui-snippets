import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { collectChangelogDiffs } from '../server/changelogDiffs.js'
import { handoffChangelogSpecs } from '../src/data/handoffChangelogSpecs.js'

const targetPath = fileURLToPath(new URL('../docs/handoff/CHANGELOG.md', import.meta.url))
const diffMap = collectChangelogDiffs(handoffChangelogSpecs)

const lines = [
  '# Changelog: ไฟล์ที่ต้องก็อปใหม่ (พร้อม Git Diff รายไฟล์)',
  '',
  'รายการใหม่อยู่บนสุด ก็อปทุกไฟล์ในรายการที่ใหม่กว่าวันที่คุณก็อปครั้งล่าสุด (วางทับทั้งไฟล์) หรือกดเปิดดู **Git Diff รายไฟล์** ด้านล่างเพื่อเทียบจุดที่เปลี่ยน',
  'path ในรายการเทียบจาก `src/components/` ของเว็บ',
  '',
  '> สร้างอัตโนมัติจาก `src/data/handoffChangelogSpecs.js` + `git diff` ด้วยคำสั่ง `node scripts/sync-changelog-diffs.mjs`',
  '',
]

for (const entry of handoffChangelogSpecs) {
  const entryDiffs = diffMap[entry.id] || {}
  const diffEntries = entry.files
    .map(filePath => ({ filePath, diff: entryDiffs[filePath] }))
    .filter(item => Boolean(item.diff?.patch))

  const totalAdd = diffEntries.reduce((sum, item) => sum + (item.diff.additions || 0), 0)
  const totalDel = diffEntries.reduce((sum, item) => sum + (item.diff.deletions || 0), 0)

  lines.push(`## ${entry.date}: ${entry.title}`)
  lines.push('')
  if (entry.baseCommit && entry.headCommit) {
    lines.push(`Commit: \`${entry.baseCommit}..${entry.headCommit}\` · รวม \`+${totalAdd} / -${totalDel}\` (${entry.files.length} ไฟล์)`)
    lines.push('')
  }

  lines.push(`**ไฟล์ที่เปลี่ยน (${entry.files.length} ไฟล์)**`)
  lines.push('')
  for (const filePath of entry.files) {
    const info = entryDiffs[filePath]
    if (info) {
      const badge = info.status === 'added' ? ' _(ใหม่)_' : info.status === 'deleted' ? ' _(ลบ)_' : ''
      lines.push(`- \`${filePath}\`${badge} (\`+${info.additions} / -${info.deletions}\`)`)
    } else {
      lines.push(`- \`${filePath}\``)
    }
  }
  lines.push('')

  lines.push('**มีอะไรใหม่**')
  lines.push('')
  for (const hl of entry.highlights) {
    lines.push(`- ${hl}`)
  }
  lines.push('')

  lines.push(`**ต้องแก้ฝั่งเว็บ:** ${entry.webChanges}`)
  lines.push('')

  if (diffEntries.length) {
    lines.push(`<details>`)
    lines.push(`<summary>ดู Git Diff รายไฟล์ (+${totalAdd} / -${totalDel} · ${diffEntries.length} ไฟล์)</summary>`)
    lines.push('')
    for (const { filePath, diff } of diffEntries) {
      const statusTag = diff.status === 'added' ? 'NEW' : diff.status === 'deleted' ? 'DEL' : 'MOD'
      lines.push(`<details>`)
      lines.push(`<summary><code>${filePath}</code> [${statusTag}] (+${diff.additions} / -${diff.deletions})</summary>`)
      lines.push('')
      lines.push('```diff')
      lines.push(diff.patch)
      lines.push('```')
      lines.push('')
      lines.push('</details>')
      lines.push('')
    }
    lines.push('</details>')
    lines.push('')
  }
}

writeFileSync(targetPath, `${lines.join('\n').trimEnd()}\n`, 'utf8')
console.log(`Synced ${handoffChangelogSpecs.length} changelog entries with per-file git diffs → docs/handoff/CHANGELOG.md`)
