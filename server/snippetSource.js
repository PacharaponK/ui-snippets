import { existsSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { parse } from '@vue/compiler-dom'

export function getSourceSections(source) {
  const labels = { template: 'Template', script: 'Script', style: 'Style' }
  const blocks = parse(source, { parseMode: 'sfc' }).children.filter(
    node => Object.hasOwn(labels, node.tag),
  )
  const numberedStyles = blocks.filter(block => block.tag === 'style').length > 1
  let styleNumber = 0

  return blocks.map(block => {
    let label = labels[block.tag]
    if (block.tag === 'script' && block.props.some(prop => prop.name === 'setup')) {
      label = 'Script setup'
    }
    if (block.tag === 'style' && numberedStyles) {
      label = `Style ${++styleNumber}`
    }
    return { label, lineIndex: block.loc.start.line - 1 }
  })
}

function stripJsComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
}

function stripCssComments(code) {
  return code.replace(/\/\*[\s\S]*?\*\//g, '')
}

function extractScriptSpecifiers(code) {
  const cleaned = stripJsComments(code)
  const specifiers = []
  const fromPattern = /(?:^|[;\n])\s*(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?)\s+from\s+(['"])([^'"]+)\1/g
  const sideEffectPattern = /(?:^|[;\n])\s*import\s+(['"])([^'"]+)\1/g

  for (const match of cleaned.matchAll(fromPattern)) {
    specifiers.push(match[2])
  }
  for (const match of cleaned.matchAll(sideEffectPattern)) {
    specifiers.push(match[2])
  }
  return specifiers
}

function extractStyleSpecifiers(code) {
  const cleaned = stripCssComments(code)
  const specifiers = []
  const importPattern = /@import\s+(?:url\(\s*)?(['"])([^'"]+)\1\s*\)?/g

  for (const match of cleaned.matchAll(importPattern)) {
    specifiers.push(match[2])
  }
  return specifiers
}

function isRemoteUrl(specifier) {
  return /^(?:https?:)?\/\/|^data:/i.test(specifier)
}

function isRelativeSpecifier(specifier) {
  return specifier.startsWith('./') || specifier.startsWith('../')
}

function resolveRelativeFile(fromFile, specifier) {
  const basePath = path.resolve(path.dirname(fromFile), specifier)
  const candidates = [
    basePath,
    `${basePath}.js`,
    `${basePath}.vue`,
    `${basePath}.css`,
    path.join(basePath, 'index.js'),
    path.join(basePath, 'index.vue'),
  ]

  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return candidate
    }
  }
  return null
}

function getLanguage(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  if (ext === '.vue') return 'vue'
  if (ext === '.js' || ext === '.mjs' || ext === '.ts') return 'js'
  if (ext === '.css') return 'css'
  if (ext === '.json') return 'json'
  return 'text'
}

function inferRole(relPath, isEntry, language) {
  if (isEntry) return 'entry'
  const name = path.posix.basename(relPath)
  if (name === 'tokens.css') return 'tokens'
  if (language === 'json' && /(^|\/)locales\//.test(relPath)) return 'locale'
  if (/seed|mock/i.test(name)) return 'mock'
  if (relPath.startsWith('shared/')) return 'shared'
  if (/^use[A-Z].*\.js$/.test(name)) return 'composable'
  if (language === 'vue') return 'component'
  return 'module'
}

function findCommonAncestor(absPaths) {
  const dirs = absPaths.map(item => path.dirname(item).split(path.sep))
  if (!dirs.length) return ''
  const shared = []
  const first = dirs[0]
  for (let i = 0; i < first.length; i += 1) {
    if (dirs.every(parts => parts[i] === first[i])) {
      shared.push(first[i])
    } else {
      break
    }
  }
  return shared.join(path.sep) || path.dirname(absPaths[0])
}

function resolveDefaultRoot(entryFilePath, visitedPaths) {
  const normalized = entryFilePath.replace(/\\/g, '/')
  const marker = '/examples/customize/'
  const markerIndex = normalized.indexOf(marker)
  if (markerIndex !== -1) {
    return entryFilePath.slice(0, markerIndex + marker.length - 1)
  }
  return findCommonAncestor(visitedPaths)
}

export async function collectWorkspaceFiles(entryFilePath, { rootDir } = {}) {
  const resolvedEntry = path.resolve(entryFilePath)
  const visited = new Map()
  const externalDependencies = new Set()

  async function visit(absPath) {
    if (visited.has(absPath)) return
    const sourceCode = await readFile(absPath, 'utf8')
    const language = getLanguage(absPath)
    const rawImports = []

    const record = {
      absPath,
      language,
      sourceCode,
      sourceSections: language === 'vue' ? getSourceSections(sourceCode) : [],
      lineCount: sourceCode.split(/\r?\n/).length,
      rawImports,
    }
    visited.set(absPath, record)

    let specifiers = []
    if (language === 'vue') {
      const blocks = parse(sourceCode, { parseMode: 'sfc' }).children
      for (const block of blocks) {
        const blockCode = sourceCode.slice(block.loc.start.offset, block.loc.end.offset)
        if (block.tag === 'script') {
          specifiers.push(...extractScriptSpecifiers(blockCode))
        } else if (block.tag === 'style') {
          specifiers.push(...extractStyleSpecifiers(blockCode))
        }
      }
    } else if (language === 'js') {
      specifiers = extractScriptSpecifiers(sourceCode)
    } else if (language === 'css') {
      specifiers = extractStyleSpecifiers(sourceCode)
    }

    for (const specifier of specifiers) {
      if (isRemoteUrl(specifier)) continue
      if (!isRelativeSpecifier(specifier)) {
        externalDependencies.add(specifier)
        continue
      }
      const target = resolveRelativeFile(absPath, specifier)
      if (!target) continue
      rawImports.push({ specifier, target })
      await visit(target)
    }
  }

  await visit(resolvedEntry)

  const absPaths = Array.from(visited.keys())
  const baseDir = rootDir ? path.resolve(rootDir) : resolveDefaultRoot(resolvedEntry, absPaths)

  const pathByAbs = new Map()
  for (const absPath of absPaths) {
    const rel = path.relative(baseDir, absPath).split(path.sep).join('/')
    pathByAbs.set(absPath, rel)
  }

  const workspaceFiles = absPaths.map(absPath => {
    const item = visited.get(absPath)
    const relPath = pathByAbs.get(absPath)
    const imports = {}
    for (const link of item.rawImports) {
      const targetRel = pathByAbs.get(link.target)
      if (targetRel) imports[link.specifier] = targetRel
    }

    return {
      absPath,
      path: relPath,
      name: path.posix.basename(relPath),
      language: item.language,
      role: inferRole(relPath, absPath === resolvedEntry, item.language),
      lineCount: item.lineCount,
      sourceCode: item.sourceCode,
      sourceSections: item.sourceSections,
      imports,
    }
  })

  const entryRecord = workspaceFiles[0]
  return {
    sourceCode: entryRecord.sourceCode,
    sourceSections: entryRecord.sourceSections,
    workspaceFiles,
    externalDependencies: Array.from(externalDependencies).sort(),
  }
}

export function snippetSource() {
  const sourceQuery = '?snippet-source'
  const workspaceQuery = '?snippet-workspace'
  const sourceSuffix = '.snippet-source.js'
  const workspaceSuffix = '.snippet-workspace.js'

  return {
    name: 'snippet-source',
    enforce: 'pre',
    async resolveId(id, importer) {
      if (id.endsWith('.vue' + sourceQuery)) {
        const resolved = await this.resolve(id.slice(0, -sourceQuery.length), importer, { skipSelf: true })
        if (resolved) return resolved.id + sourceSuffix
      }
      if (id.endsWith('.vue' + workspaceQuery)) {
        const resolved = await this.resolve(id.slice(0, -workspaceQuery.length), importer, { skipSelf: true })
        if (resolved) return resolved.id + workspaceSuffix
      }
    },
    async load(id) {
      if (id.endsWith('.vue' + sourceSuffix)) {
        const filename = id.slice(0, -sourceSuffix.length)
        this.addWatchFile(filename)
        const sourceCode = await readFile(filename, 'utf8')
        return `export default ${JSON.stringify({ sourceCode, sourceSections: getSourceSections(sourceCode) })}`
      }

      if (id.endsWith('.vue' + workspaceSuffix)) {
        const filename = id.slice(0, -workspaceSuffix.length)
        const workspace = await collectWorkspaceFiles(filename)
        const publicFiles = workspace.workspaceFiles.map(({ absPath, ...rest }) => {
          this.addWatchFile(absPath)
          return rest
        })
        return `export default ${JSON.stringify({
          sourceCode: workspace.sourceCode,
          sourceSections: workspace.sourceSections,
          workspaceFiles: publicFiles,
          externalDependencies: workspace.externalDependencies,
        })}`
      }
    },
  }
}
