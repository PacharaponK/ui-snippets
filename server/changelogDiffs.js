import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { handoffChangelogSpecs } from '../src/data/handoffChangelogSpecs.js'
import { parseUnifiedDiff } from '../src/utils/unifiedDiff.js'

const VIRTUAL_ID = 'virtual:customize-changelog-diffs'
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`
const DEFAULT_REPO_ROOT = fileURLToPath(new URL('..', import.meta.url))
const CUSTOMIZE_PREFIX = 'src/examples/customize/'

/**
 * ดึง git unified diff รายไฟล์สำหรับแต่ละรายการ Changelog
 * คืนค่า { [entryId]: { [filePath]: { status, additions, deletions, patch } } }
 */
export function collectChangelogDiffs(
  entries = handoffChangelogSpecs,
  { repoRoot = DEFAULT_REPO_ROOT, prefix = CUSTOMIZE_PREFIX } = {},
) {
  const result = {}

  for (const entry of entries) {
    if (!entry?.id || !entry.baseCommit || !entry.headCommit) continue
    const range = `${entry.baseCommit}..${entry.headCommit}`
    const fileMap = {}

    for (const relPath of entry.files || []) {
      const repoPath = `${prefix}${relPath}`
      try {
        const patch = execFileSync(
          'git',
          ['diff', '--unified=3', '--no-color', range, '--', repoPath],
          { cwd: repoRoot, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] },
        ).trimEnd()

        if (!patch) continue
        const parsed = parseUnifiedDiff(patch)
        fileMap[relPath] = {
          status: parsed.status,
          additions: parsed.additions,
          deletions: parsed.deletions,
          patch,
        }
      } catch {
        // กรณีไม่มี .git หรือ commit ไม่อยู่ใน shallow clone ให้ข้ามอย่างปลอดภัย
      }
    }

    result[entry.id] = fileMap
  }

  return result
}

/**
 * Vite plugin สำหรับส่งออก git diff รายไฟล์ของ Changelog ผ่าน virtual module
 */
export function changelogDiffs() {
  return {
    name: 'customize-changelog-diffs',
    resolveId(source) {
      if (source === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return null
      const diffs = collectChangelogDiffs()
      return `export default ${JSON.stringify(diffs)}\n`
    },
  }
}
