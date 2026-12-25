// รายการไฟล์ที่ต้องก็อปไปเว็บจริงของแต่ละหน้า สร้างจาก workspace ที่ trace import ให้แล้ว (ไม่ต้องจดเอง)

const EXTENSION_ORDER = ['js', 'css', 'json', 'vue']

export function handoffDestPath(sourcePath) {
  return `src/components/${sourcePath}`
}

/**
 * เรียงให้ไฟล์ที่ถูก import มาก่อน: shared/ → โฟลเดอร์ย่อยอื่น → โฟลเดอร์ของหน้า → ไฟล์หลักของหน้าเป็นไฟล์สุดท้าย
 * @param {{ path: string }[]} workspaceFiles ไฟล์แรกคือไฟล์หลักของหน้า
 */
export function buildHandoffFiles(workspaceFiles = []) {
  const entryPath = workspaceFiles[0]?.path ?? ''
  const entryFolder = entryPath.split('/')[0]
  const rank = path => {
    if (path === entryPath) return 3
    if (path.startsWith('shared/')) return 0
    return path.split('/')[0] === entryFolder ? 2 : 1
  }
  const extensionRank = path => EXTENSION_ORDER.indexOf(path.split('.').at(-1))
  return workspaceFiles
    .map(file => file.path)
    .sort((a, b) => rank(a) - rank(b)
      || a.split('/')[0].localeCompare(b.split('/')[0])
      || extensionRank(a) - extensionRank(b)
      || a.localeCompare(b))
    .map(path => ({ sourcePath: path, destPath: handoffDestPath(path) }))
}
