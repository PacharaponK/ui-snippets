import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { handoffChangelogSpecs } from '../src/data/handoffChangelogSpecs.js'
import { parseUnifiedDiff } from '../src/utils/unifiedDiff.js'

const VIRTUAL_ID = 'virtual:customize-changelog-diffs'
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`
const DEFAULT_REPO_ROOT = fileURLToPath(new URL('..', import.meta.url))
const DEFAULT_SNAPSHOT_PATH = fileURLToPath(new URL('../src/data/handoffChangelogDiffs.json', import.meta.url))
const CUSTOMIZE_PREFIX = 'src/examples/customize/'

/**
 * อ่านไฟล์ snapshot diff ที่คอมมิตไว้ (ใช้เป็น fallback เมื่อ build บน Vercel/CI ที่ทำ shallow clone)
 */
export function loadSnapshotDiffs(snapshotPath = DEFAULT_SNAPSHOT_PATH) {
  try {
    if (!existsSync(snapshotPath)) return {}
    return JSON.parse(readFileSync(snapshotPath, 'utf8'))
  } catch {
    return {}
  }
}

/**
 * ดึง git unified diff รายไฟล์สำหรับแต่ละรายการ Changelog
 * หาก commit ไม่อยู่ใน shallow clone (เช่นบน Vercel) จะใช้ค่าจาก snapshot ที่คอมมิตไว้แทนโดยอัตโนมัติ
 * คืนค่า { [entryId]: { [filePath]: { status, additions, deletions, patch } } }
 */
export function collectChangelogDiffs(
  entries = handoffChangelogSpecs,
  {
    repoRoot = DEFAULT_REPO_ROOT,
    prefix = CUSTOMIZE_PREFIX,
    fallbackDiffs = loadSnapshotDiffs(),
  } = {},
) {
  const result = {}

  for (const entry of entries) {
    if (!entry?.id || !entry.baseCommit || !entry.headCommit) continue
    const range = `${entry.baseCommit}..${entry.headCommit}`
    const fileMap = {}
    const fallbackEntry = fallbackDiffs?.[entry.id] || {}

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
        // กรณี build บน Vercel/CI ที่ทำ shallow clone ให้ใช้ diff จาก snapshot ที่คอมมิตไว้
        if (fallbackEntry[relPath]?.patch) {
          fileMap[relPath] = fallbackEntry[relPath]
        }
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
