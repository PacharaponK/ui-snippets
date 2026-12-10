export const ROLE_META = {
  entry: {
    label: 'คอมโพเนนต์หลัก',
    shortLabel: 'หลัก',
    icon: 'pi-box',
    description: 'ไฟล์ Vue หลักที่หน้าเว็บเรียกใช้งานโดยตรง',
  },
  component: {
    label: 'มุมมองและ Dialog',
    shortLabel: 'มุมมอง',
    icon: 'pi-window-maximize',
    description: 'มุมมองย่อย, ตาราง และหน้าต่าง Dialog โต้ตอบ',
  },
  composable: {
    label: 'สถานะและลอจิก',
    shortLabel: 'ลอจิก',
    icon: 'pi-cog',
    description: 'จัดการ reactive state, การคำนวณตาราง และเหตุการณ์โต้ตอบ',
  },
  mock: {
    label: 'ข้อมูลตัวอย่างและค่าตั้งต้น',
    shortLabel: 'ข้อมูล',
    icon: 'pi-database',
    description: 'ค่าคงที่ช่วงเวลาทำงานและชุดข้อมูลตัวอย่างเริ่มต้น',
  },
  shared: {
    label: 'ไฟล์ใช้ร่วมกัน',
    shortLabel: 'ใช้ร่วม',
    icon: 'pi-share-alt',
    description: 'ยูทิลิตี้ ข้อมูลกลาง และคอมโพเนนต์ย่อยที่ใช้ร่วมข้ามชุด',
  },
  tokens: {
    label: 'ตัวแปรสีและธีม',
    shortLabel: 'ธีม',
    icon: 'pi-palette',
    description: 'CSS variables สำหรับสี ฟอนต์ และพาเลตต์สถานะแบบกำหนดขอบเขต',
  },
  module: {
    label: 'โมดูลคำนวณเสริม',
    shortLabel: 'โมดูล',
    icon: 'pi-file',
    description: 'โมดูล JavaScript สำหรับฟังก์ชันคำนวณหรือช่วยจัดรูปแบบ',
  },
}

const ROLE_ORDER = Object.keys(ROLE_META)

const PRIMEVUE_DISPLAY_NAMES = {
  iconfield: 'IconField',
  inputicon: 'InputIcon',
  inputtext: 'InputText',
  progressbar: 'ProgressBar',
  selectbutton: 'SelectButton',
}

function formatPrimeVueName(specifier) {
  const slug = specifier.slice('primevue/'.length)
  if (!slug) return 'PrimeVue'
  if (PRIMEVUE_DISPLAY_NAMES[slug]) return PRIMEVUE_DISPLAY_NAMES[slug]
  return slug
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map(part => part[0].toUpperCase() + part.slice(1))
    .join('')
}

/**
 * Builds a bidirectional dependency map `{ [path]: { uses, usedBy } }` for workspace files.
 */
export function buildFileGraph(files = []) {
  const knownPaths = new Set(files.map(file => file.path))
  const usesMap = new Map()
  const usedByMap = new Map()

  for (const file of files) {
    usesMap.set(file.path, new Set())
    usedByMap.set(file.path, new Set())
  }

  for (const file of files) {
    const targets = Object.values(file.imports || {})
    for (const targetPath of targets) {
      if (!knownPaths.has(targetPath) || targetPath === file.path) continue
      usesMap.get(file.path).add(targetPath)
      usedByMap.get(targetPath).add(file.path)
    }
  }

  const graph = {}
  for (const file of files) {
    graph[file.path] = {
      uses: Array.from(usesMap.get(file.path)).sort(),
      usedBy: Array.from(usedByMap.get(file.path)).sort(),
    }
  }
  return graph
}

/**
 * Groups workspace files in canonical architectural role order, omitting empty groups.
 */
export function groupWorkspaceFiles(files = []) {
  const buckets = new Map(ROLE_ORDER.map(role => [role, []]))

  for (const file of files) {
    const role = Object.hasOwn(ROLE_META, file.role) ? file.role : 'module'
    buckets.get(role).push(file)
  }

  const groups = []
  for (const role of ROLE_ORDER) {
    const bucket = buckets.get(role)
    if (!bucket.length) continue
    groups.push({
      role,
      ...ROLE_META[role],
      files: [...bucket].sort((a, b) => a.name.localeCompare(b.name)),
    })
  }
  return groups
}

/**
 * Extracts structured external and shared requirements for a Customize snippet.
 */
export function extractRequirements(example = {}) {
  const files = example.workspaceFiles || []
  const deps = example.externalDependencies || []
  const requirements = []

  if (deps.includes('vue') || files.some(file => file.language === 'vue')) {
    requirements.push({
      id: 'vue',
      label: 'Vue 3',
      detail: 'Composition API (<script setup>)',
      kind: 'framework',
    })
  }

  const primevueImports = deps.filter(dep => dep.startsWith('primevue/')).sort()
  if (primevueImports.length) {
    requirements.push({
      id: 'primevue',
      label: 'PrimeVue v4',
      detail: primevueImports.map(formatPrimeVueName).join(', '),
      imports: primevueImports,
      kind: 'ui',
    })
  }

  if (example.tags?.includes('bootstrap')) {
    requirements.push({
      id: 'bootstrap',
      label: 'Bootstrap 5',
      detail: 'คลาสจัดวางเลย์เอาต์และระยะห่าง',
      kind: 'ui',
    })
  }

  if (files.some(file => /\bbi-[a-z0-9-]+/.test(file.sourceCode || ''))) {
    requirements.push({
      id: 'bootstrap-icons',
      label: 'Bootstrap Icons',
      detail: 'ชุดไอคอน bi-*',
      kind: 'icons',
    })
  }

  if (files.some(file => /\bpi-[a-z0-9-]+/.test(file.sourceCode || ''))) {
    requirements.push({
      id: 'primeicons',
      label: 'PrimeIcons',
      detail: 'ชุดไอคอน pi-*',
      kind: 'icons',
    })
  }

  if (files.some(file => file.role === 'tokens' || file.path.endsWith('tokens.css'))) {
    requirements.push({
      id: 'tokens',
      label: 'ธีมใช้ร่วมกัน',
      detail: 'shared/tokens.css (.schedule-theme)',
      kind: 'tokens',
    })
  }

  return requirements
}

/**
 * Summarizes file counts, compact role chips, requirements, and shared files for a workspace.
 */
export function summarizeWorkspaceAnatomy(example = {}) {
  const files = example.workspaceFiles || []
  const entryFile = files.find(file => file.role === 'entry') ?? files[0]
  const totalLines = files.reduce((sum, file) => sum + (file.lineCount || 0), 0)

  const roleCounts = {}
  for (const file of files) {
    const role = Object.hasOwn(ROLE_META, file.role) ? file.role : 'module'
    roleCounts[role] = (roleCounts[role] || 0) + 1
  }

  const chips = []
  if (roleCounts.component) {
    chips.push(`${roleCounts.component} มุมมอง UI`)
  }
  if (roleCounts.composable) {
    chips.push(`${roleCounts.composable} คอมโพซาเบิล`)
  }
  if (roleCounts.module) {
    chips.push(`${roleCounts.module} โมดูลเสริม`)
  }
  if (roleCounts.mock) {
    chips.push('ข้อมูลตัวอย่าง')
  }
  if (roleCounts.shared) {
    chips.push(`${roleCounts.shared} ไฟล์ใช้ร่วมกัน`)
  }
  if (roleCounts.tokens) {
    chips.push('ธีมใช้ร่วมกัน')
  }

  const sharedFiles = files
    .filter(file => file.path.startsWith('shared/'))
    .sort((a, b) => {
      if (a.path.endsWith('tokens.css')) return -1
      if (b.path.endsWith('tokens.css')) return 1
      return a.path.localeCompare(b.path)
    })

  return {
    totalFiles: files.length,
    totalLines,
    entryPath: entryFile?.path || '',
    roleCounts,
    chips: chips.slice(0, 4),
    requirements: extractRequirements(example),
    sharedFiles,
  }
}

/**
 * Aggregates kit-level metrics, shared module usage, and topic filter tags across Customize entries.
 */
export function summarizeCustomizeKit(entries = []) {
  const uniquePaths = new Set()
  const sharedMap = new Map()
  const tagCounts = new Map()

  for (const entry of entries) {
    for (const file of entry.workspaceFiles || []) {
      uniquePaths.add(file.path)
      if (!file.path.startsWith('shared/')) continue

      if (!sharedMap.has(file.path)) {
        sharedMap.set(file.path, {
          path: file.path,
          name: file.name,
          role: file.role,
          usedByComponents: [],
        })
      }
      const record = sharedMap.get(file.path)
      if (!record.usedByComponents.includes(entry.name)) {
        record.usedByComponents.push(entry.name)
      }
    }

    for (const tag of entry.tags || []) {
      if (!tag || tag === 'bootstrap') continue
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
    }
  }

  const sharedFiles = Array.from(sharedMap.values()).sort((a, b) => {
    if (a.path.endsWith('tokens.css')) return -1
    if (b.path.endsWith('tokens.css')) return 1
    if (b.usedByComponents.length !== a.usedByComponents.length) {
      return b.usedByComponents.length - a.usedByComponents.length
    }
    return a.path.localeCompare(b.path)
  })

  const filterTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 7)
    .map(([tag]) => tag)

  return {
    componentCount: entries.length,
    uniqueFileCount: uniquePaths.size,
    sharedFiles,
    filterTags,
  }
}

const ARCHITECTURE_LAYERS = [
  {
    id: 'entry',
    title: '1. คอมโพเนนต์หลัก',
    subtitle: 'จุดเริ่มต้นที่หน้าเว็บเรียกใช้',
    roles: ['entry'],
  },
  {
    id: 'views',
    title: '2. มุมมองและ Dialog',
    subtitle: 'ส่วนแสดงผล UI และหน้าต่างโต้ตอบ',
    roles: ['component'],
  },
  {
    id: 'logic',
    title: '3. ลอจิกและการคำนวณ',
    subtitle: 'จัดการ state, ลากวาง และคำนวณตาราง',
    roles: ['composable', 'module'],
  },
  {
    id: 'foundation',
    title: '4. ข้อมูลและฐานกลาง',
    subtitle: 'ข้อมูลตั้งต้น, ยูทิลิตี้ และธีมสี',
    roles: ['mock', 'shared', 'tokens'],
  },
]

/**
 * Organizes workspace files into ordered architectural flow layers with dependency edges.
 */
export function buildArchitectureLayers(files = []) {
  const graph = buildFileGraph(files)
  return ARCHITECTURE_LAYERS.map(layer => {
    const nodes = files
      .filter(file => layer.roles.includes(file.role || 'module'))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(file => {
        const roleMeta = ROLE_META[file.role] ?? ROLE_META.module
        const edges = graph[file.path] ?? { uses: [], usedBy: [] }
        return {
          path: file.path,
          name: file.name,
          role: file.role || 'module',
          shortLabel: roleMeta.shortLabel,
          lineCount: file.lineCount || 0,
          uses: edges.uses,
          usedBy: edges.usedBy,
        }
      })

    return {
      ...layer,
      nodes,
    }
  }).filter(layer => layer.nodes.length > 0)
}
