export const ROLE_META = {
  entry: {
    label: 'Entry Component',
    shortLabel: 'Entry',
    icon: 'pi-box',
    description: 'Root Vue component mounted by the page',
  },
  component: {
    label: 'UI Views & Dialogs',
    shortLabel: 'UI view',
    icon: 'pi-window-maximize',
    description: 'Child views, dialogs, and presentational sub-components',
  },
  composable: {
    label: 'State & Logic',
    shortLabel: 'Composable',
    icon: 'pi-cog',
    description: 'Reactive state, computed schedules, and interaction handlers',
  },
  mock: {
    label: 'Seed & Config Data',
    shortLabel: 'Seed data',
    icon: 'pi-database',
    description: 'Schedule constants and initial sample records',
  },
  shared: {
    label: 'Shared Helpers & UI',
    shortLabel: 'Shared',
    icon: 'pi-share-alt',
    description: 'Reusable utilities, shared lists, and cross-component controls',
  },
  tokens: {
    label: 'Design Tokens & Theme',
    shortLabel: 'Tokens',
    icon: 'pi-palette',
    description: 'Scoped CSS variables for colors, typography, and status palettes',
  },
  module: {
    label: 'Support Modules',
    shortLabel: 'Module',
    icon: 'pi-file',
    description: 'Supporting JavaScript or CSS modules',
  },
}

const ROLE_ORDER = Object.keys(ROLE_META)

function formatPrimeVueName(specifier) {
  const slug = specifier.slice('primevue/'.length)
  if (!slug) return 'PrimeVue'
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
      detail: 'Layout & utility classes',
      kind: 'ui',
    })
  }

  if (files.some(file => /\bpi-[a-z0-9-]+/.test(file.sourceCode || ''))) {
    requirements.push({
      id: 'primeicons',
      label: 'PrimeIcons',
      detail: 'pi-* icon classes',
      kind: 'icons',
    })
  }

  if (files.some(file => file.role === 'tokens' || file.path.endsWith('tokens.css'))) {
    requirements.push({
      id: 'tokens',
      label: 'Shared Theme Tokens',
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
  if (roleCounts.mock) {
    chips.push('Seed data')
  }
  if (roleCounts.shared) {
    chips.push(`${roleCounts.shared} shared ${roleCounts.shared === 1 ? 'helper' : 'helpers'}`)
  }
  if (roleCounts.tokens) {
    chips.push('Shared tokens')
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
