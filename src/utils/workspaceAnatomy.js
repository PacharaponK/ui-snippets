export const ROLE_META = {
  entry: {
    label: 'Entry Component',
    shortLabel: 'entry',
    icon: 'pi-box',
    description: 'ไฟล์ Vue หลักที่หน้าเว็บเรียกใช้งานโดยตรง',
  },
  component: {
    label: 'UI Views & Dialogs',
    shortLabel: 'view',
    icon: 'pi-window-maximize',
    description: 'มุมมองย่อย, ตาราง และหน้าต่าง Dialog',
  },
  composable: {
    label: 'State & Logic (Composable)',
    shortLabel: 'logic',
    icon: 'pi-cog',
    description: 'จัดการ reactive state, การคำนวณตาราง และ interaction',
  },
  mock: {
    label: 'Seed Data & Config',
    shortLabel: 'seed',
    icon: 'pi-database',
    description: 'ค่าคงที่ช่วงเวลาทำงานและชุดข้อมูลตัวอย่างเริ่มต้น',
  },
  shared: {
    label: 'Shared Helpers',
    shortLabel: 'shared',
    icon: 'pi-share-alt',
    description: 'utility และข้อมูลกลางที่ใช้ร่วมกันข้าม component',
  },
  tokens: {
    label: 'Theme & Status Tokens',
    shortLabel: 'tokens',
    icon: 'pi-palette',
    description: 'ตัวแปรสีสถานะและจุดสัญลักษณ์ที่ใช้ในตาราง',
  },
  locale: {
    label: 'Locale Messages (i18n)',
    shortLabel: 'i18n',
    icon: 'pi-language',
    description: 'ข้อความ UI แยกไฟล์ตามภาษา (th / en / ja) ใช้ร่วมกันทุก component ผ่าน createTranslator',
  },
  module: {
    label: 'Helper Modules',
    shortLabel: 'helper',
    icon: 'pi-file',
    description: 'ฟังก์ชันคำนวณบริสุทธิ์ (pure helpers) เฉพาะ component',
  },
}

const ROLE_ORDER = Object.keys(ROLE_META)

const PRIMEVUE_DISPLAY_NAMES = {
  columngroup: 'ColumnGroup',
  datatable: 'DataTable',
  iconfield: 'IconField',
  inputicon: 'InputIcon',
  inputtext: 'InputText',
  multiselect: 'MultiSelect',
  overlaybadge: 'OverlayBadge',
  popover: 'Popover',
  progressbar: 'ProgressBar',
  rating: 'Rating',
  selectbutton: 'SelectButton',
  textarea: 'Textarea',
  toggleswitch: 'ToggleSwitch',
  usetoast: 'Toast (useToast)',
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

  const echartsImports = deps.filter(dep => dep === 'echarts' || dep.startsWith('echarts/')).sort()
  if (echartsImports.length) {
    requirements.push({
      id: 'echarts',
      label: 'Apache ECharts',
      detail: 'Bar charts & markLine (echarts/core tree-shaken)',
      imports: echartsImports,
      kind: 'ui',
    })
  }

  if (example.tags?.includes('bootstrap')) {
    requirements.push({
      id: 'bootstrap',
      label: 'Bootstrap 5',
      detail: 'Layout & utility classes',
      kind: 'ui',
    })
  }

  if (files.some(file => /\bbi-[a-z0-9-]+/.test(file.sourceCode || ''))) {
    requirements.push({
      id: 'bootstrap-icons',
      label: 'Bootstrap Icons',
      detail: 'bi-* icons',
      kind: 'icons',
    })
  }

  if (files.some(file => /\bpi-[a-z0-9-]+/.test(file.sourceCode || ''))) {
    requirements.push({
      id: 'primeicons',
      label: 'PrimeIcons',
      detail: 'pi-* icons',
      kind: 'icons',
    })
  }

  if (files.some(file => file.role === 'tokens' || file.path.endsWith('tokens.css'))) {
    requirements.push({
      id: 'tokens',
      label: 'Status Tokens',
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
    chips.push(`${roleCounts.component} ${roleCounts.component === 1 ? 'UI view' : 'UI views'}`)
  }
  if (roleCounts.composable) {
    chips.push(`${roleCounts.composable} ${roleCounts.composable === 1 ? 'composable' : 'composables'}`)
  }
  if (roleCounts.module) {
    chips.push(`${roleCounts.module} ${roleCounts.module === 1 ? 'helper' : 'helpers'}`)
  }
  if (roleCounts.mock) {
    chips.push('Seed data')
  }
  if (roleCounts.shared) {
    chips.push(`${roleCounts.shared} shared`)
  }
  if (roleCounts.tokens) {
    chips.push('Status tokens')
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

  const pageCount = entries.filter(entry => entry.kind === 'page').length
  const componentOnlyCount = entries.filter(entry => entry.kind === 'component').length

  return {
    componentCount: entries.length,
    pageCount,
    componentOnlyCount,
    uniqueFileCount: uniquePaths.size,
    sharedFiles,
    filterTags,
  }
}

const ARCHITECTURE_LAYERS = [
  {
    id: 'entry',
    title: '1. Entry Component',
    subtitle: 'จุดเริ่มต้นที่หน้าเว็บเรียกใช้',
    roles: ['entry'],
  },
  {
    id: 'views',
    title: '2. UI Views & Dialogs',
    subtitle: 'ส่วนแสดงผล UI และหน้าต่างโต้ตอบ',
    roles: ['component'],
  },
  {
    id: 'logic',
    title: '3. Logic & Helpers',
    subtitle: 'จัดการ state, ลากวาง และคำนวณตาราง',
    roles: ['composable', 'module'],
  },
  {
    id: 'foundation',
    title: '4. Seed Data & Shared',
    subtitle: 'ข้อมูลตั้งต้น, utility, ตัวแปรสีสถานะ และไฟล์ภาษา',
    roles: ['mock', 'shared', 'tokens', 'locale'],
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

/**
 * Resolves sorted npm package names required to run a workspace in another project.
 */
export function summarizePackageNames(externalDependencies = [], files = []) {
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

/**
 * Builds copy-ready installation commands, CSS imports, and usage snippet shared by
 * the Setup & Guide UI and generated ZIP README files.
 */
export function buildWorkspaceSetup({
  entryPath = '',
  files = [],
  externalDependencies = [],
} = {}) {
  const resolvedEntry = entryPath || files.find(file => file.role === 'entry')?.path || files[0]?.path || ''
  const entryName = resolvedEntry ? resolvedEntry.split('/').pop().replace(/\.vue$/i, '') : 'Component'
  const entryFolder = resolvedEntry.includes('/') ? resolvedEntry.split('/').slice(0, -1).join('/') : ''
  const packages = summarizePackageNames(externalDependencies, files)

  const cssImports = ["import 'bootstrap/dist/css/bootstrap.min.css'"]
  if (packages.includes('bootstrap-icons')) cssImports.push("import 'bootstrap-icons/font/bootstrap-icons.css'")
  if (packages.includes('primeicons')) cssImports.push("import 'primeicons/primeicons.css'")

  const usageSnippet = [
    '<script setup>',
    `import ${entryName} from './${resolvedEntry || `${entryName}.vue`}'`,
    '</script>',
    '',
    '<template>',
    `  <${entryName} />`,
    '</template>',
  ].join('\n')

  const primevueComponents = externalDependencies
    .filter(dep => dep.startsWith('primevue/'))
    .sort()
    .map(formatPrimeVueName)

  const sharedFiles = files
    .filter(file => file.path.startsWith('shared/'))
    .sort((a, b) => a.path.localeCompare(b.path))

  const seedFiles = files
    .filter(file => file.role === 'mock')
    .sort((a, b) => a.path.localeCompare(b.path))

  const tokensFile = files.find(file => file.role === 'tokens' || file.path.endsWith('tokens.css')) ?? null

  return {
    packages,
    installCommand: `npm install ${packages.join(' ')}`,
    cssImports,
    cssImportsSnippet: cssImports.join('\n'),
    entryName,
    entryPath: resolvedEntry,
    entryFolder,
    usageSnippet,
    primevueComponents,
    requiresPrimeVueTheme: packages.includes('primevue'),
    sharedFiles,
    seedFiles,
    tokensFile,
  }
}
