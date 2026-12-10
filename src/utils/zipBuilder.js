const encoder = new TextEncoder()

const crcTable = new Uint32Array(256)
for (let i = 0; i < 256; i += 1) {
  let c = i
  for (let bit = 0; bit < 8; bit += 1) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
  }
  crcTable[i] = c >>> 0
}

export function crc32(bytes) {
  let crc = 0xffffffff
  for (let i = 0; i < bytes.length; i += 1) {
    crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function toDosTimeDate(date = new Date()) {
  const year = Math.max(1980, date.getFullYear())
  const dosTime = ((date.getHours() & 0x1f) << 11)
    | ((date.getMinutes() & 0x3f) << 5)
    | ((date.getSeconds() >> 1) & 0x1f)
  const dosDate = (((year - 1980) & 0x7f) << 9)
    | (((date.getMonth() + 1) & 0x0f) << 5)
    | (date.getDate() & 0x1f)
  return { dosTime, dosDate }
}

/**
 * Builds an uncompressed (STORE) standard ZIP archive as a Uint8Array.
 */
export function createZipBytes(files) {
  const localParts = []
  const centralParts = []
  let offset = 0
  const { dosTime, dosDate } = toDosTimeDate()

  for (const file of files) {
    const cleanPath = String(file.path).replace(/^\/+/, '')
    const nameBytes = encoder.encode(cleanPath)
    const dataBytes = file.content instanceof Uint8Array
      ? file.content
      : encoder.encode(String(file.content ?? ''))
    const checksum = crc32(dataBytes)

    const localHeader = new Uint8Array(30 + nameBytes.length)
    const localView = new DataView(localHeader.buffer)
    localView.setUint32(0, 0x04034b50, true) // Local file header signature
    localView.setUint16(4, 20, true) // Version needed to extract (2.0)
    localView.setUint16(6, 0x0800, true) // UTF-8 filename flag
    localView.setUint16(8, 0, true) // Compression method: STORE
    localView.setUint16(10, dosTime, true)
    localView.setUint16(12, dosDate, true)
    localView.setUint32(14, checksum, true)
    localView.setUint32(18, dataBytes.length, true)
    localView.setUint32(22, dataBytes.length, true)
    localView.setUint16(26, nameBytes.length, true)
    localView.setUint16(28, 0, true) // Extra field length
    localHeader.set(nameBytes, 30)

    localParts.push(localHeader, dataBytes)

    const centralHeader = new Uint8Array(46 + nameBytes.length)
    const centralView = new DataView(centralHeader.buffer)
    centralView.setUint32(0, 0x02014b50, true) // Central directory signature
    centralView.setUint16(4, 20, true) // Version made by
    centralView.setUint16(6, 20, true) // Version needed
    centralView.setUint16(8, 0x0800, true) // UTF-8 flag
    centralView.setUint16(10, 0, true) // STORE
    centralView.setUint16(12, dosTime, true)
    centralView.setUint16(14, dosDate, true)
    centralView.setUint32(16, checksum, true)
    centralView.setUint32(20, dataBytes.length, true)
    centralView.setUint32(24, dataBytes.length, true)
    centralView.setUint16(28, nameBytes.length, true)
    centralView.setUint16(30, 0, true) // Extra length
    centralView.setUint16(32, 0, true) // Comment length
    centralView.setUint16(34, 0, true) // Disk start
    centralView.setUint16(36, 0, true) // Internal attrs
    centralView.setUint32(38, 0, true) // External attrs
    centralView.setUint32(42, offset, true) // Relative offset of local header
    centralHeader.set(nameBytes, 46)

    centralParts.push(centralHeader)
    offset += localHeader.length + dataBytes.length
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0)
  const eocd = new Uint8Array(22)
  const eocdView = new DataView(eocd.buffer)
  eocdView.setUint32(0, 0x06054b50, true) // End of central directory signature
  eocdView.setUint16(4, 0, true)
  eocdView.setUint16(6, 0, true)
  eocdView.setUint16(8, files.length, true)
  eocdView.setUint16(10, files.length, true)
  eocdView.setUint32(12, centralSize, true)
  eocdView.setUint32(16, offset, true)
  eocdView.setUint16(20, 0, true)

  const totalLength = offset + centralSize + eocd.length
  const archive = new Uint8Array(totalLength)
  let cursor = 0
  for (const part of localParts) {
    archive.set(part, cursor)
    cursor += part.length
  }
  for (const part of centralParts) {
    archive.set(part, cursor)
    cursor += part.length
  }
  archive.set(eocd, cursor)

  return archive
}

export function createZipBlob(files) {
  return new Blob([createZipBytes(files)], { type: 'application/zip' })
}

function summarizePackageNames(externalDependencies = [], files = []) {
  const hasBootstrapIcons = files.some(file => /\bbi-[a-z0-9-]+/.test(file.sourceCode || ''))
  const hasPrimeIcons = files.some(file => /\bpi-[a-z0-9-]+/.test(file.sourceCode || ''))
  const packages = new Set(['vue', 'bootstrap'])
  if (hasBootstrapIcons) packages.add('bootstrap-icons')
  if (hasPrimeIcons || !hasBootstrapIcons) packages.add('primeicons')

  for (const dep of externalDependencies) {
    const parts = dep.split('/')
    packages.add(dep.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0])
  }
  return Array.from(packages).sort()
}

export function generateWorkspaceReadme({
  name,
  description = '',
  entryPath,
  files = [],
  externalDependencies = [],
}) {
  const packages = summarizePackageNames(externalDependencies, files)
  const fileLines = files.map(file => `- \`${file.path}\` (${file.role}, ${file.lineCount} lines)`).join('\n')
  const entryName = entryPath ? entryPath.split('/').pop().replace(/\.vue$/i, '') : 'Component'
  const cssImports = ["import 'bootstrap/dist/css/bootstrap.min.css'"]
  if (packages.includes('bootstrap-icons')) cssImports.push("import 'bootstrap-icons/font/bootstrap-icons.css'")
  if (packages.includes('primeicons')) cssImports.push("import 'primeicons/primeicons.css'")

  return [
    `# ${name}`,
    '',
    description,
    '',
    '## Included Files',
    '',
    fileLines,
    '',
    '## Required Packages',
    '',
    '```bash',
    `npm install ${packages.join(' ')}`,
    '```',
    '',
    'Ensure CSS dependencies are imported in your app entry (`main.js`):',
    '',
    '```js',
    ...cssImports,
    '```',
    '',
    '## Usage',
    '',
    '```vue',
    '<script setup>',
    `import ${entryName} from './${entryPath}'`,
    '</script>',
    '',
    '<template>',
    `  <${entryName} />`,
    '</template>',
    '```',
    '',
  ].join('\n')
}
