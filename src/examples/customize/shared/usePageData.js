import { reactive, toValue, watch } from 'vue'

// === ตัวช่วยเชื่อมหน้าจอกับ API: เรียก actions แบบรอผล และซิงก์ข้อมูลเมื่อโหลดเสร็จ ===

/**
 * เรียกฟังก์ชันบันทึกจาก prop `actions` แบบรอผล
 * - pending[name] เป็น true ระหว่างรอ (ใช้กับ :loading ของปุ่ม) และการกดซ้ำระหว่างรอจะถูกข้าม
 * - ไม่ได้ส่งฟังก์ชันชื่อนั้นมา = ถือว่าสำเร็จทันที (ใช้ในพรีวิว)
 * - ฟังก์ชัน throw = คืน ok: false และเรียก onError ({ action, payload, error })
 *
 * @param {object | (() => object | null)} actions
 * @param {string[]} names
 * @param {(detail: { action: string, payload: any, error: any }) => void} [onError]
 */
export function useActionRunner(actions, names, onError) {
  const pending = reactive(Object.fromEntries(names.map(name => [name, false])))

  async function runAction(name, payload) {
    if (pending[name]) return { ok: false, result: undefined }
    const action = toValue(actions)?.[name]
    if (typeof action !== 'function') return { ok: true, result: undefined }
    pending[name] = true
    try {
      return { ok: true, result: await action(payload) }
    } catch (error) {
      onError?.({ action: name, payload, error })
      return { ok: false, result: undefined }
    } finally {
      pending[name] = false
    }
  }

  return { pending, runAction }
}

/**
 * เรียก hydrate() เมื่อ loading เปลี่ยนจาก true → false หรือเมื่อหน้าเว็บส่งข้อมูลชุดใหม่เข้ามาใน props ที่ระบุ
 */
export function useHydrate(props, keys, hydrate) {
  watch([() => props.loading, ...keys.map(key => () => props[key])], ([loading]) => {
    if (!loading) hydrate()
  })
}
