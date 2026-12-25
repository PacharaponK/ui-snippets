import { ref } from 'vue'

// จำว่าไฟล์ไหนก็อปไปเว็บจริงแล้ว (เก็บใน localStorage ของเบราว์เซอร์นี้เท่านั้น)
// ใช้ path เป็น key ไฟล์ใน shared/ ที่ก็อปจากหน้าหนึ่งแล้วจึงขึ้นว่าก็อปแล้วในทุกหน้า

export const COPY_STORAGE_KEY = 'ui-snippets:handoff-copied'

/** ลายนิ้วมือสั้นๆ ของเนื้อหาไฟล์ ใช้ตรวจว่าไฟล์เปลี่ยนหลังก็อปหรือไม่ */
export function fingerprint(source) {
  let hash = 0x811c9dc5
  for (let index = 0; index < source.length; index += 1) {
    hash = Math.imul(hash ^ source.charCodeAt(index), 0x01000193) >>> 0
  }
  return `${hash.toString(36)}-${source.length}`
}

export function readCopied(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage?.getItem(COPY_STORAGE_KEY) ?? '{}')
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
  } catch {
    return {}
  }
}

export function writeCopied(copied, storage = globalThis.localStorage) {
  try {
    storage?.setItem(COPY_STORAGE_KEY, JSON.stringify(copied))
  } catch {
    // เบราว์เซอร์ปิด localStorage: ยังใช้งานได้ แต่ไม่จำข้ามการรีเฟรช
  }
}

/** 'todo' = ยังไม่ก็อป · 'copied' = ก็อปแล้วและตรงกับต้นฉบับ · 'outdated' = ต้นฉบับเปลี่ยนหลังก็อป */
export function copyState(copied, path, source) {
  const saved = copied[path]
  if (!saved) return 'todo'
  return saved === fingerprint(source) ? 'copied' : 'outdated'
}

// === state ที่ใช้ร่วมกันระหว่างตารางไฟล์ในแท็บ Setup และปุ่ม Copy ในแท็บ Code ===
const copied = ref(readCopied())

export function useCopyTracker() {
  function update(next) {
    copied.value = next
    writeCopied(next)
  }

  return {
    stateOf: (path, source) => copyState(copied.value, path, source),
    mark: (path, source) => update({ ...copied.value, [path]: fingerprint(source) }),
    unmark: paths => update(Object.fromEntries(Object.entries(copied.value).filter(([path]) => !paths.includes(path)))),
  }
}
