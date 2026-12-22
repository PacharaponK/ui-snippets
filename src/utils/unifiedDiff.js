// Parser สำหรับแปลง git unified diff เป็นโครงสร้าง hunk + เลขบรรทัดเก่า/ใหม่ เพื่อแสดงผลแบบ GitHub Diff

const HUNK_HEADER_RE = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/

/**
 * แปลงข้อความ git unified diff ของ 1 ไฟล์ให้เป็น { status, additions, deletions, hunks }
 */
export function parseUnifiedDiff(rawPatch = '') {
  if (!rawPatch || typeof rawPatch !== 'string') {
    return { status: 'modified', additions: 0, deletions: 0, hunks: [] }
  }

  const lines = rawPatch.replace(/\r\n/g, '\n').split('\n')
  let status = 'modified'
  let additions = 0
  let deletions = 0
  const hunks = []
  let currentHunk = null
  let oldLine = 0
  let newLine = 0

  for (const line of lines) {
    if (line.startsWith('new file mode ') || line === '--- /dev/null') {
      status = 'added'
      continue
    }
    if (line.startsWith('deleted file mode ') || line === '+++ /dev/null') {
      status = 'deleted'
      continue
    }
    if (
      line.startsWith('diff --git ')
      || line.startsWith('index ')
      || line.startsWith('--- ')
      || line.startsWith('+++ ')
      || line.startsWith('rename ')
      || line.startsWith('similarity ')
    ) {
      continue
    }

    const hunkMatch = line.match(HUNK_HEADER_RE)
    if (hunkMatch) {
      oldLine = Number(hunkMatch[1])
      newLine = Number(hunkMatch[3])
      currentHunk = {
        header: line,
        lines: [],
      }
      hunks.push(currentHunk)
      continue
    }

    if (!currentHunk) continue

    if (line.startsWith('+')) {
      additions += 1
      currentHunk.lines.push({
        type: 'add',
        oldLine: null,
        newLine: newLine++,
        text: line.slice(1),
      })
    } else if (line.startsWith('-')) {
      deletions += 1
      currentHunk.lines.push({
        type: 'del',
        oldLine: oldLine++,
        newLine: null,
        text: line.slice(1),
      })
    } else if (line.startsWith(' ')) {
      currentHunk.lines.push({
        type: 'context',
        oldLine: oldLine++,
        newLine: newLine++,
        text: line.slice(1),
      })
    } else if (line.startsWith('\\')) {
      currentHunk.lines.push({
        type: 'meta',
        oldLine: null,
        newLine: null,
        text: line,
      })
    }
  }

  return { status, additions, deletions, hunks }
}
