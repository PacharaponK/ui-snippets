import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crc32, createZipBytes, generateWorkspaceReadme } from '../src/utils/zipBuilder.js'

test('createZipBytes produces valid local headers, UTF-8 contents, CRC-32, and EOCD', () => {
  const files = [
    { path: 'mini-calendar/MiniCalendar.vue', content: '<template><div>ปฏิทินย่อ</div></template>' },
    { path: 'shared/tokens.css', content: '.schedule-theme { --sched-accent: #4f46e5; }' },
  ]

  const bytes = createZipBytes(files)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)

  // Local file header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50)
  // UTF-8 general purpose flag (0x0800)
  assert.equal(view.getUint16(6, true), 0x0800)

  const nameLen = view.getUint16(26, true)
  const dataLen = view.getUint32(18, true)
  const storedCrc = view.getUint32(14, true)

  const decoder = new TextDecoder()
  const firstName = decoder.decode(bytes.subarray(30, 30 + nameLen))
  const firstContentBytes = bytes.subarray(30 + nameLen, 30 + nameLen + dataLen)

  assert.equal(firstName, files[0].path)
  assert.equal(decoder.decode(firstContentBytes), files[0].content)
  assert.equal(storedCrc, crc32(firstContentBytes))

  // EOCD record at the end
  const eocdOffset = bytes.length - 22
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50)
  assert.equal(view.getUint16(eocdOffset + 8, true), files.length)
  assert.equal(view.getUint16(eocdOffset + 10, true), files.length)
})

test('generateWorkspaceReadme lists files, packages, and entry import', () => {
  const readme = generateWorkspaceReadme({
    name: 'Mini Calendar',
    description: 'Compact Thai calendar',
    entryPath: 'mini-calendar/MiniCalendar.vue',
    files: [
      { path: 'mini-calendar/MiniCalendar.vue', role: 'entry', lineCount: 150 },
      { path: 'shared/tokens.css', role: 'tokens', lineCount: 80 },
    ],
    externalDependencies: ['vue', 'primevue/button'],
  })

  assert.match(readme, /# Mini Calendar/)
  assert.match(readme, /mini-calendar\/MiniCalendar\.vue/)
  assert.match(readme, /shared\/tokens\.css/)
  assert.match(readme, /npm install bootstrap primeicons primevue vue/)
  assert.match(readme, /import MiniCalendar from '\.\/mini-calendar\/MiniCalendar\.vue'/)
})
