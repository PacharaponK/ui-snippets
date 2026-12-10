import { parseSfcBlocks } from './vueHighlight.js'

const SECTION_JS_PATTERN = /^\s*\/\/\s*(?:===|---)\s*(.+?)\s*(?:===|---)?\s*$/
const SECTION_CSS_PATTERN = /^\s*\/\*\s*(?:===|---)\s*(.+?)\s*(?:===|---)?\s*\*\/\s*$/
const PLAIN_CSS_COMMENT_PATTERN = /^\s*\/\*\s*([^*]+?)\s*\*\/\s*$/
const EXPORT_FN_PATTERN = /^\s*export\s+(?:async\s+)?function\s+(\w+)\s*\(/
const EXPORT_VAR_PATTERN = /^\s*export\s+(?:const|let)\s+(\w+)\s*=/
const FUNCTION_PATTERN = /^\s{0,2}(?:async\s+)?function\s+(\w+)\s*\(/
const COMPUTED_PATTERN = /^\s{0,2}const\s+(\w+)\s*=\s*computed\s*\(/
const STATE_PATTERN = /^\s{0,2}const\s+(\w+)\s*=\s*(?:ref|reactive)\s*\(/
const PROPS_PATTERN = /\bdefineProps\s*\(/
const EMITS_PATTERN = /\bdefineEmits\s*\(/

function scanJsLines(lines, startLineIdx, endLineIdx, items) {
  for (let idx = startLineIdx; idx <= endLineIdx; idx += 1) {
    const line = lines[idx]
    const lineNumber = idx + 1

    const sectionMatch = line.match(SECTION_JS_PATTERN)
    if (sectionMatch) {
      items.push({ id: `sec-${lineNumber}`, label: sectionMatch[1], kind: 'section', lineNumber })
      continue
    }

    if (PROPS_PATTERN.test(line)) {
      items.push({ id: `props-${lineNumber}`, label: 'Props (defineProps)', kind: 'api', lineNumber })
      continue
    }

    if (EMITS_PATTERN.test(line)) {
      items.push({ id: `emits-${lineNumber}`, label: 'Emits (defineEmits)', kind: 'api', lineNumber })
      continue
    }

    const exportFnMatch = line.match(EXPORT_FN_PATTERN)
    if (exportFnMatch) {
      items.push({ id: `exp-${lineNumber}`, label: `${exportFnMatch[1]}()`, kind: 'export', lineNumber })
      continue
    }

    const exportVarMatch = line.match(EXPORT_VAR_PATTERN)
    if (exportVarMatch) {
      items.push({ id: `exp-${lineNumber}`, label: exportVarMatch[1], kind: 'export', lineNumber })
      continue
    }

    const fnMatch = line.match(FUNCTION_PATTERN)
    if (fnMatch) {
      items.push({ id: `fn-${lineNumber}`, label: `${fnMatch[1]}()`, kind: 'function', lineNumber })
      continue
    }

    const computedMatch = line.match(COMPUTED_PATTERN)
    if (computedMatch) {
      items.push({ id: `comp-${lineNumber}`, label: computedMatch[1], kind: 'computed', lineNumber })
      continue
    }

    const stateMatch = line.match(STATE_PATTERN)
    if (stateMatch) {
      items.push({ id: `state-${lineNumber}`, label: stateMatch[1], kind: 'state', lineNumber })
    }
  }
}

function scanCssLines(lines, startLineIdx, endLineIdx, items) {
  let foundSections = 0
  for (let idx = startLineIdx; idx <= endLineIdx; idx += 1) {
    const line = lines[idx]
    const lineNumber = idx + 1
    const sectionMatch = line.match(SECTION_CSS_PATTERN) || line.match(PLAIN_CSS_COMMENT_PATTERN)
    if (sectionMatch) {
      const label = sectionMatch[1].trim()
      if (label) {
        items.push({ id: `css-${lineNumber}`, label, kind: 'style', lineNumber })
        foundSections += 1
      }
    }
  }

  if (foundSections === 0) {
    for (let idx = startLineIdx; idx <= endLineIdx; idx += 1) {
      const line = lines[idx].trim()
      if (!line || line.startsWith('/*') || line.startsWith('@import') || line.startsWith('<')) continue
      if (line.endsWith('{') && !line.startsWith('@keyframes')) {
        const selector = line.slice(0, -1).trim()
        if (selector && selector.length <= 48) {
          items.push({ id: `sel-${idx + 1}`, label: selector, kind: 'style', lineNumber: idx + 1 })
        }
      }
    }
  }
}

/**
 * Extracts a structured jump outline (sections, API, exports, state, computed, functions, styles)
 * for a Vue SFC, JS module, or CSS token file.
 */
export function extractFileOutline(sourceCode = '', language = 'js') {
  if (!sourceCode) return []
  const lines = sourceCode.split(/\r?\n/)
  const items = []

  if (language === 'vue') {
    const blocks = parseSfcBlocks(sourceCode)
    for (const block of blocks) {
      if (block.kind === 'script') {
        scanJsLines(lines, block.startLine + 1, Math.max(block.startLine + 1, block.endLine - 1), items)
      } else if (block.kind === 'style') {
        scanCssLines(lines, block.startLine + 1, Math.max(block.startLine + 1, block.endLine - 1), items)
      }
    }
  } else if (language === 'css') {
    scanCssLines(lines, 0, lines.length - 1, items)
  } else {
    scanJsLines(lines, 0, lines.length - 1, items)
  }

  return items.sort((a, b) => a.lineNumber - b.lineNumber)
}

function resolveSwatchColor(value) {
  if (!value) return null
  if (/gradient\(/i.test(value)) return value
  const hexMatch = value.match(/#[0-9a-fA-F]{3,8}\b/)
  if (hexMatch) return hexMatch[0]
  const fnMatch = value.match(/(?:rgba?|hsla?)\([^)]+\)/i)
  if (fnMatch) return fnMatch[0]
  return null
}

function parsePropsFromScript(lines, startIdx, endIdx) {
  const props = []
  let inProps = false
  let depth = 0

  for (let idx = startIdx; idx <= endIdx; idx += 1) {
    const line = lines[idx]
    if (!inProps) {
      if (!/\bdefineProps\s*\(\s*\{/.test(line)) continue
      inProps = true
      depth = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length
      if (depth <= 0) break
      continue
    }

    if (depth === 1) {
      const objPropMatch = line.match(/^\s*(\w+)\s*:\s*\{([^}]*)\}/)
      const shortPropMatch = !objPropMatch ? line.match(/^\s*(\w+)\s*:\s*([A-Za-z]+)\s*,?\s*$/) : null
      if (objPropMatch) {
        const body = objPropMatch[2]
        const typeMatch = body.match(/\btype\s*:\s*([A-Za-z]+)/)
        const required = /\brequired\s*:\s*true\b/.test(body)
        const defaultMatch = body.match(/\bdefault\s*:\s*([^,}]+)/)
        props.push({
          name: objPropMatch[1],
          type: typeMatch ? typeMatch[1] : 'Any',
          required,
          defaultValue: defaultMatch ? defaultMatch[1].trim() : '',
          lineNumber: idx + 1,
        })
      } else if (shortPropMatch) {
        props.push({
          name: shortPropMatch[1],
          type: shortPropMatch[2],
          required: false,
          defaultValue: '',
          lineNumber: idx + 1,
        })
      }
    }

    depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length
    if (depth <= 0) break
  }

  return props
}

function parseEmitsFromScript(lines, startIdx, endIdx) {
  const emits = []
  let inEmits = false

  for (let idx = startIdx; idx <= endIdx; idx += 1) {
    const line = lines[idx]
    if (!inEmits) {
      if (!/\bdefineEmits\s*\(\s*\[/.test(line)) continue
      inEmits = true
    }

    if (inEmits) {
      for (const match of line.matchAll(/(['"])([a-zA-Z0-9_:-]+)\1/g)) {
        emits.push({ name: match[2], lineNumber: idx + 1 })
      }
      if (/\]\s*\)/.test(line)) break
    }
  }

  return emits
}

function parseCssTokens(lines, startIdx, endIdx) {
  const tokens = []
  let depth = 0
  let currentScope = ':root'
  let pendingSelector = ''

  for (let idx = startIdx; idx <= endIdx; idx += 1) {
    const raw = lines[idx]
    const trimmed = raw.trim()
    if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('*')) continue

    const opens = (raw.match(/\{/g) || []).length
    const closes = (raw.match(/\}/g) || []).length

    if (depth === 0 && opens > 0) {
      const selectorPart = raw.split('{')[0].trim()
      const combined = [pendingSelector, selectorPart].filter(Boolean).join(' ')
      currentScope = combined || ':root'
      pendingSelector = ''
    } else if (depth === 0 && !opens && !trimmed.startsWith('@') && !trimmed.endsWith(';')) {
      pendingSelector = pendingSelector ? `${pendingSelector} ${trimmed}` : trimmed
    }

    const tokenMatch = raw.match(/--([a-z0-9-]+)\s*:\s*([^;]+);/i)
    if (tokenMatch && !trimmed.startsWith('/*')) {
      const name = `--${tokenMatch[1]}`
      const value = tokenMatch[2].trim()
      tokens.push({
        name,
        value,
        scope: currentScope,
        lineNumber: idx + 1,
        swatchColor: resolveSwatchColor(value),
      })
    }

    depth = Math.max(0, depth + opens - closes)
    if (depth === 0 && closes > 0) {
      currentScope = ':root'
      pendingSelector = ''
    }
  }

  return tokens
}

/**
 * Extracts component API metadata (Vue props & emits, JS exports, and CSS custom property tokens).
 */
export function extractFileApi(sourceCode = '', language = 'js') {
  const empty = { props: [], emits: [], exports: [], tokens: [] }
  if (!sourceCode) return empty
  const lines = sourceCode.split(/\r?\n/)

  if (language === 'vue') {
    const blocks = parseSfcBlocks(sourceCode)
    const props = []
    const emits = []
    const tokens = []
    for (const block of blocks) {
      if (block.kind === 'script') {
        props.push(...parsePropsFromScript(lines, block.startLine, block.endLine))
        emits.push(...parseEmitsFromScript(lines, block.startLine, block.endLine))
      } else if (block.kind === 'style') {
        tokens.push(...parseCssTokens(lines, block.startLine + 1, Math.max(block.startLine + 1, block.endLine - 1)))
      }
    }
    return { props, emits, exports: [], tokens }
  }

  if (language === 'css') {
    return { props: [], emits: [], exports: [], tokens: parseCssTokens(lines, 0, lines.length - 1) }
  }

  const exports = []
  for (let idx = 0; idx < lines.length; idx += 1) {
    const match = lines[idx].match(/^\s*export\s+(?:async\s+)?(function|const|let)\s+(\w+)/)
    if (match) {
      exports.push({ name: match[2], kind: match[1], lineNumber: idx + 1 })
    }
  }
  return { props: [], emits: [], exports, tokens: [] }
}

/**
 * Finds the first match of `query` in `sourceCode` and returns a sensible 1-indexed line range to highlight.
 */
export function findFocusRange(sourceCode = '', query = '') {
  if (!sourceCode || !query) return null
  const lines = sourceCode.split(/\r?\n/)
  const needle = query.toLowerCase()
  const idx = lines.findIndex(line => line.toLowerCase().includes(needle))
  if (idx === -1) return null

  const matchedLine = idx + 1
  const firstLine = lines[idx]

  if (firstLine.includes('{')) {
    let depth = 0
    let opened = false
    const maxIdx = Math.min(lines.length - 1, idx + 18)
    for (let cursor = idx; cursor <= maxIdx; cursor += 1) {
      const opens = (lines[cursor].match(/\{/g) || []).length
      const closes = (lines[cursor].match(/\}/g) || []).length
      if (opens > 0) opened = true
      depth += opens - closes
      if (opened && depth <= 0) {
        return { startLine: matchedLine, endLine: cursor + 1, matchedLine }
      }
    }
    return { startLine: matchedLine, endLine: maxIdx + 1, matchedLine }
  }

  return {
    startLine: Math.max(1, matchedLine - 1),
    endLine: Math.min(lines.length, matchedLine + 2),
    matchedLine,
  }
}
