import { parseSfcBlocks } from './vueHighlight.js'

import {
  buildLocaleCatalog,
  extractTranslationTables,
  findLocaleKeyOnLine,
  findTranslationCalls,
  splitTokensForTranslationCalls,
} from './i18nInspector.js'

function toKebabCase(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

function getSnippetLines(lines, lineNumber, radiusBefore = 0, radiusAfter = 3) {
  const start = Math.max(0, lineNumber - 1 - radiusBefore)
  const end = Math.min(lines.length, lineNumber - 1 + radiusAfter + 1)
  return lines
    .slice(start, end)
    .map((text, idx) => ({ lineNumber: start + idx + 1, text }))
}

function getScriptRanges(sourceCode, language) {
  if (!sourceCode) return []
  const lines = sourceCode.split(/\r?\n/)
  if (language === 'js') return [{ startLine: 0, endLine: lines.length - 1 }]
  if (language === 'vue') {
    return parseSfcBlocks(sourceCode)
      .filter(block => block.kind === 'script')
      .map(block => ({ startLine: block.startLine + 1, endLine: Math.max(block.startLine + 1, block.endLine - 1) }))
  }
  return []
}

function getStyleRanges(sourceCode, language) {
  if (!sourceCode) return []
  const lines = sourceCode.split(/\r?\n/)
  if (language === 'css') return [{ startLine: 0, endLine: lines.length - 1 }]
  if (language === 'vue') {
    return parseSfcBlocks(sourceCode)
      .filter(block => block.kind === 'style')
      .map(block => ({ startLine: block.startLine + 1, endLine: Math.max(block.startLine + 1, block.endLine - 1) }))
  }
  return []
}

/**
 * Parses ES import statements in a file and maps imported local bindings to resolved workspace paths.
 */
export function extractImportedBindings(sourceCode = '', language = 'vue', importsMap = {}) {
  const bindings = new Map()
  if (!sourceCode || !importsMap || !Object.keys(importsMap).length) return bindings

  const lines = sourceCode.split(/\r?\n/)
  const ranges = getScriptRanges(sourceCode, language)
  if (!ranges.length) return bindings

  const scriptText = ranges
    .map(range => lines.slice(range.startLine, range.endLine + 1).join('\n'))
    .join('\n')

  const importPattern = /(?:^|[;\n])\s*import\s+([\s\S]*?)\s+from\s+(['"])([^'"]+)\2/g
  for (const match of scriptText.matchAll(importPattern)) {
    const clause = match[1].trim()
    const specifier = match[3]
    const targetPath = importsMap[specifier]
    if (!targetPath || !clause) continue

    // Namespace import: `import * as foo from '...'`
    const nsMatch = clause.match(/^\*\s+as\s+([A-Za-z_$][\w$]*)$/)
    if (nsMatch) {
      bindings.set(nsMatch[1], {
        localName: nsMatch[1],
        exportedName: '*',
        specifier,
        targetPath,
      })
      continue
    }

    // Split optional default import + optional named `{ ... }` block
    let defaultPart = clause
    let namedPart = ''
    const braceStart = clause.indexOf('{')
    const braceEnd = clause.lastIndexOf('}')
    if (braceStart !== -1 && braceEnd > braceStart) {
      defaultPart = clause.slice(0, braceStart).replace(/,\s*$/, '').trim()
      namedPart = clause.slice(braceStart + 1, braceEnd)
    }

    if (defaultPart && /^[A-Za-z_$][\w$]*$/.test(defaultPart)) {
      bindings.set(defaultPart, {
        localName: defaultPart,
        exportedName: 'default',
        specifier,
        targetPath,
      })
    }

    if (namedPart) {
      for (const rawItem of namedPart.split(',')) {
        const cleaned = rawItem.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').trim()
        if (!cleaned) continue
        const aliasMatch = cleaned.match(/^(?:type\s+)?([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/)
        if (!aliasMatch) continue
        const exportedName = aliasMatch[1]
        const localName = aliasMatch[2] || exportedName
        bindings.set(localName, {
          localName,
          exportedName,
          specifier,
          targetPath,
        })
      }
    }
  }

  return bindings
}

function indexExportsForFile(file) {
  const exportsMap = new Map()
  const lines = (file.sourceCode || '').split(/\r?\n/)
  const ranges = getScriptRanges(file.sourceCode, file.language)

  for (const range of ranges) {
    for (let idx = range.startLine; idx <= range.endLine; idx += 1) {
      const line = lines[idx] || ''
      const lineNumber = idx + 1

      const declMatch = line.match(/^\s*export\s+(?:async\s+)?(function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/)
      if (declMatch) {
        exportsMap.set(declMatch[2], {
          name: declMatch[2],
          kind: declMatch[1],
          path: file.path,
          lineNumber,
          preview: getSnippetLines(lines, lineNumber, 0, 3),
        })
        continue
      }

      const defaultMatch = line.match(/^\s*export\s+default\b/)
      if (defaultMatch && !exportsMap.has('default')) {
        exportsMap.set('default', {
          name: 'default',
          kind: 'default',
          path: file.path,
          lineNumber,
          preview: getSnippetLines(lines, lineNumber, 0, 3),
        })
      }
    }
  }

  if (file.language === 'vue' && !exportsMap.has('default')) {
    exportsMap.set('default', {
      name: file.name.replace(/\.vue$/i, ''),
      kind: 'component',
      path: file.path,
      lineNumber: 1,
      preview: getSnippetLines(lines, 1, 0, 4),
    })
  }

  return exportsMap
}

function indexLocalDefsForFile(file) {
  const locals = new Map()
  const lines = (file.sourceCode || '').split(/\r?\n/)
  const ranges = getScriptRanges(file.sourceCode, file.language)

  for (const range of ranges) {
    for (let idx = range.startLine; idx <= range.endLine; idx += 1) {
      const line = lines[idx] || ''
      const lineNumber = idx + 1

      const fnMatch = line.match(/^\s{0,2}(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/)
      if (fnMatch) {
        locals.set(fnMatch[1], {
          name: fnMatch[1],
          kind: 'function',
          path: file.path,
          lineNumber,
          preview: getSnippetLines(lines, lineNumber, 0, 3),
        })
        continue
      }

      const varMatch = line.match(/^\s{0,2}(?:export\s+)?(const|let)\s+([A-Za-z_$][\w$]*)\s*=/)
      if (varMatch) {
        locals.set(varMatch[2], {
          name: varMatch[2],
          kind: varMatch[1],
          path: file.path,
          lineNumber,
          preview: getSnippetLines(lines, lineNumber, 0, 3),
        })
        continue
      }

      // Destructured top-level bindings: `const { a, b } = ...`
      const destructureMatch = line.match(/^\s{0,2}const\s+\{([^}]+)\}\s*=/)
      if (destructureMatch) {
        for (const item of destructureMatch[1].split(',')) {
          const nameMatch = item.trim().match(/^(?:[A-Za-z_$][\w$]*\s*:\s*)?([A-Za-z_$][\w$]*)/)
          if (nameMatch && !locals.has(nameMatch[1])) {
            locals.set(nameMatch[1], {
              name: nameMatch[1],
              kind: 'const',
              path: file.path,
              lineNumber,
              preview: getSnippetLines(lines, lineNumber, 0, 2),
            })
          }
        }
      }
    }
  }

  return locals
}

function indexCssVarsForFile(file) {
  const vars = new Map()
  const lines = (file.sourceCode || '').split(/\r?\n/)
  const ranges = getStyleRanges(file.sourceCode, file.language)

  for (const range of ranges) {
    for (let idx = range.startLine; idx <= range.endLine; idx += 1) {
      const line = lines[idx] || ''
      if (line.trim().startsWith('/*')) continue
      const match = line.match(/(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/)
      if (!match || vars.has(match[1])) continue
      const lineNumber = idx + 1
      vars.set(match[1], {
        name: match[1],
        value: match[2].trim(),
        path: file.path,
        lineNumber,
        preview: getSnippetLines(lines, lineNumber, 1, 2),
      })
    }
  }
  return vars
}

/**
 * Builds a workspace-wide definition index for fast IDE Ctrl+Click go-to-definition.
 */
export function buildWorkspaceIndex(files = []) {
  const fileMap = new Map()
  const exportsByPath = new Map()
  const localsByPath = new Map()
  const cssVarsByPath = new Map()
  const globalCssVars = new Map()
  const allSymbols = []

  // Sort tokens.css first so shared token definitions are prioritized globally
  const ordered = [...files].sort((a, b) => {
    if (a.role === 'tokens' && b.role !== 'tokens') return -1
    if (b.role === 'tokens' && a.role !== 'tokens') return 1
    return a.path.localeCompare(b.path)
  })

  for (const file of ordered) {
    fileMap.set(file.path, file)
    const expMap = indexExportsForFile(file)
    const locMap = indexLocalDefsForFile(file)
    const cssMap = indexCssVarsForFile(file)

    exportsByPath.set(file.path, expMap)
    localsByPath.set(file.path, locMap)
    cssVarsByPath.set(file.path, cssMap)

    for (const [varName, def] of cssMap) {
      if (!globalCssVars.has(varName)) globalCssVars.set(varName, def)
    }

    for (const [name, def] of expMap) {
      if (name === 'default') continue
      allSymbols.push({ name, kind: def.kind, path: file.path, fileName: file.name, lineNumber: def.lineNumber })
    }
    for (const [name, def] of locMap) {
      if (expMap.has(name)) continue
      if (def.kind === 'function') {
        allSymbols.push({ name, kind: def.kind, path: file.path, fileName: file.name, lineNumber: def.lineNumber })
      }
    }
  }

  return {
    localeCatalog: buildLocaleCatalog(files),
    fileMap,
    exportsByPath,
    localsByPath,
    cssVarsByPath,
    globalCssVars,
    allSymbols,
  }
}

/**
 * Creates a symbol resolver for a specific active file in the workspace.
 */
export function createFileNavigator(file, workspaceIndex) {
  if (!file || !workspaceIndex) return () => null

  const bindings = extractImportedBindings(file.sourceCode, file.language, file.imports)
  const componentTags = new Map()
  for (const [localName, binding] of bindings) {
    if (binding.targetPath.endsWith('.vue')) {
      componentTags.set(localName, binding)
      componentTags.set(toKebabCase(localName), binding)
    }
  }

  const localDefs = workspaceIndex.localsByPath.get(file.path) ?? new Map()
  const localCssVars = workspaceIndex.cssVarsByPath.get(file.path) ?? new Map()

  function filePreview(targetPath, lineNumber = 1) {
    const targetFile = workspaceIndex.fileMap.get(targetPath)
    if (!targetFile) return []
    return getSnippetLines((targetFile.sourceCode || '').split(/\r?\n/), lineNumber, 0, 4)
  }

  const translationTables = extractTranslationTables(file.sourceCode, workspaceIndex.localeCatalog)

  function resolveToken(token, line) {
    if (!token?.text) return null

    // 1. Quoted relative import string (`'./useCalendarSchedule'`, `'../shared/tokens.css'`)
    if (token.type === 'string' && file.imports) {
      const unquoted = token.text.replace(/^['"`]|['"`]$/g, '')
      const targetPath = file.imports[unquoted]
      if (targetPath && workspaceIndex.fileMap.has(targetPath)) {
        return {
          kind: 'import-path',
          symbol: unquoted,
          targetPath,
          lineNumber: 1,
          preview: filePreview(targetPath, 1),
        }
      }
    }

    // 2. Imported Vue component tag in `<template>` (`<MiniCalendar />` or `<mini-calendar />`)
    if (token.type === 'tag' && line?.kind === 'template') {
      const binding = componentTags.get(token.text)
      if (binding && workspaceIndex.fileMap.has(binding.targetPath)) {
        return {
          kind: 'component-tag',
          symbol: binding.localName,
          targetPath: binding.targetPath,
          lineNumber: 1,
          preview: filePreview(binding.targetPath, 1),
        }
      }
    }

    // 3. CSS custom property (`--sched-accent`, `--load-high-fill`)
    if (token.type === 'var') {
      const localVar = localCssVars.get(token.text)
      if (localVar && localVar.lineNumber !== line?.lineNumber) {
        return {
          kind: 'css-var',
          symbol: localVar.name,
          detail: localVar.value,
          targetPath: localVar.path,
          lineNumber: localVar.lineNumber,
          preview: localVar.preview,
        }
      }
      const globalVar = workspaceIndex.globalCssVars.get(token.text)
      if (globalVar && (globalVar.path !== file.path || globalVar.lineNumber !== line?.lineNumber)) {
        return {
          kind: 'css-var',
          symbol: globalVar.name,
          detail: globalVar.value,
          targetPath: globalVar.path,
          lineNumber: globalVar.lineNumber,
          preview: globalVar.preview,
        }
      }
    }

    // 4. Identifiers in script or template interpolations (`plain` token chunks)
    if (token.type === 'plain' && /^[A-Za-z_$][\w$]*$/.test(token.text)) {
      const binding = bindings.get(token.text)
      if (binding && workspaceIndex.fileMap.has(binding.targetPath)) {
        const targetExports = workspaceIndex.exportsByPath.get(binding.targetPath)
        const def = binding.exportedName === '*'
          ? null
          : (targetExports?.get(binding.exportedName) ?? targetExports?.get('default'))
        const lineNumber = def?.lineNumber ?? 1
        return {
          kind: 'import-symbol',
          symbol: binding.exportedName === 'default' || binding.exportedName === '*' ? binding.localName : binding.exportedName,
          targetPath: binding.targetPath,
          lineNumber,
          preview: def?.preview ?? filePreview(binding.targetPath, lineNumber),
        }
      }

      const localDef = localDefs.get(token.text)
      if (localDef && localDef.lineNumber !== line?.lineNumber) {
        return {
          kind: 'local-symbol',
          symbol: localDef.name,
          detail: localDef.kind,
          targetPath: file.path,
          lineNumber: localDef.lineNumber,
          preview: localDef.preview,
        }
      }
    }

    return null
  }

  /** Builds an `i18n-key` nav target for a `t('key')` call found in the active file. */
  resolveToken.resolveTranslationCall = function resolveTranslationCall(call) {
    const { entry } = call
    return {
      kind: 'i18n-key',
      symbol: call.key,
      translator: call.translator,
      namespace: entry.namespace ?? null,
      targetPath: entry.targetPath || file.path,
      lineNumber: entry.lineNumber,
      locations: entry.locations ?? null,
      translations: { th: entry.th ?? '', en: entry.en ?? '', ja: entry.ja ?? '' },
    }
  }
  resolveToken.translationTables = translationTables
  resolveToken.findLocaleKey = lineNumber => findLocaleKeyOnLine(workspaceIndex.localeCatalog, file.path, lineNumber)

  return resolveToken
}

const IDENT_SPLIT_PATTERN = /([A-Za-z_$][A-Za-z0-9_$]*)/

/**
 * Splits plain tokens around JS identifiers and attaches `navTarget` metadata for IDE navigation.
 */
export function annotateLineForIde(tokens = [], line, resolveToken) {
  const result = []

  // `t('key')` calls → hoverable token(s) that show every translation (TH / EN / JA)
  const tables = resolveToken?.translationTables
  const localeKey = line?.kind === 'json' ? resolveToken?.findLocaleKey?.(line.lineNumber) : null
  if (localeKey || (tables?.size && line?.text && line.kind !== 'style' && line.kind !== 'css')) {
    // JSON locale bundles: the `"key"` on each line; source files: every `t('key')` call
    const calls = localeKey ? [localeKey] : findTranslationCalls(line.text, tables)
    if (calls.length) {
      const joined = tokens.map(token => token.text).join('')
      if (joined === line.text) tokens = splitTokensForTranslationCalls(tokens, calls)
    }
  }

  for (const token of tokens) {
    if (token.i18nCall) {
      const { i18nCall, ...rest } = token
      result.push({ ...rest, navTarget: resolveToken.resolveTranslationCall(i18nCall) })
      continue
    }

    if (token.type === 'plain' && IDENT_SPLIT_PATTERN.test(token.text)) {
      const parts = token.text.split(IDENT_SPLIT_PATTERN)
      for (const part of parts) {
        if (!part) continue
        const subToken = { ...token, text: part }
        const navTarget = /^[A-Za-z_$]/.test(part) ? resolveToken(subToken, line) : null
        result.push(navTarget ? { ...subToken, navTarget } : subToken)
      }
      continue
    }

    const navTarget = resolveToken(token, line)
    result.push(navTarget ? { ...token, navTarget } : token)
  }

  return result
}
