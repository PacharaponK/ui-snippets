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
  } else if (language === 'json') {
    // Locale bundles: list each top-level namespace ("common", "InterpreterSchedule", …)
    lines.forEach((line, idx) => {
      const nsMatch = line.match(/^ {2}"([^"]+)":\s*\{/)
      if (nsMatch) items.push({ id: `ns-${idx + 1}`, label: nsMatch[1], kind: 'section', lineNumber: idx + 1 })
    })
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

function extractLeadingComment(lines, lineIdx, minIdx = 0) {
  let cursor = lineIdx - 1
  if (cursor < minIdx) return ''
  const prev = lines[cursor].trim()

  // Single-line `// comment` (skip section dividers like `// === ... ===`)
  const lineComment = prev.match(/^\/\/\s*(.+)$/)
  if (lineComment && !/^(?:===|---)/.test(lineComment[1].trim())) {
    return lineComment[1].trim()
  }

  // Single-line `/** comment */` or `/* comment */`
  const inlineBlock = prev.match(/^\/\*\*?\s*(.+?)\s*\*\/$/)
  if (inlineBlock && !/^(?:===|---)/.test(inlineBlock[1].trim())) {
    return inlineBlock[1].trim()
  }

  // Multi-line JSDoc block ending right above
  if (prev.endsWith('*/')) {
    const parts = []
    while (cursor >= minIdx) {
      const raw = lines[cursor].trim()
      const cleaned = raw.replace(/^\/\*\*?/, '').replace(/\*\/$/, '').replace(/^\*\s?/, '').trim()
      if (cleaned && !cleaned.startsWith('@')) parts.unshift(cleaned)
      if (raw.startsWith('/*')) break
      cursor -= 1
    }
    return parts.join(' ').trim()
  }

  return ''
}

function parsePropDefinition(body) {
  const typeMatch = body.match(/\btype\s*:\s*(\[[^\]]+\]|[A-Za-z]+)/)
  const required = /\brequired\s*:\s*true\b/.test(body)
  let defaultValue = ''
  const defaultIdx = body.search(/\bdefault\s*:/)
  if (defaultIdx !== -1) {
    const after = body.slice(defaultIdx).replace(/^\bdefault\s*:\s*/, '').trim()
    let depth = 0
    let end = after.length
    for (let i = 0; i < after.length; i += 1) {
      const ch = after[i]
      if (ch === '(' || ch === '[' || ch === '{') depth += 1
      else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1)
      else if ((ch === ',' || ch === '\n') && depth === 0) {
        end = i
        break
      }
    }
    defaultValue = after.slice(0, end).replace(/,\s*$/, '').trim()
  }
  return {
    type: typeMatch ? typeMatch[1].replace(/\s+/g, ' ') : 'Any',
    required,
    defaultValue,
  }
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
      const multilineObjMatch = !objPropMatch ? line.match(/^\s*(\w+)\s*:\s*\{\s*$/) : null
      const shortPropMatch = !objPropMatch && !multilineObjMatch
        ? line.match(/^\s*(\w+)\s*:\s*(\[[^\]]+\]|[A-Za-z]+)\s*,?\s*$/)
        : null

      if (objPropMatch) {
        const description = extractLeadingComment(lines, idx, startIdx)
        props.push({
          name: objPropMatch[1],
          ...parsePropDefinition(objPropMatch[2]),
          description,
          lineNumber: idx + 1,
        })
      } else if (multilineObjMatch) {
        const description = extractLeadingComment(lines, idx, startIdx)
        const bodyLines = []
        let innerDepth = 1
        let cursor = idx + 1
        while (cursor <= endIdx && innerDepth > 0) {
          const cur = lines[cursor]
          innerDepth += (cur.match(/\{/g) || []).length - (cur.match(/\}/g) || []).length
          if (innerDepth > 0) bodyLines.push(cur)
          cursor += 1
        }
        props.push({
          name: multilineObjMatch[1],
          ...parsePropDefinition(bodyLines.join('\n')),
          description,
          lineNumber: idx + 1,
        })
        idx = cursor - 1
        continue
      } else if (shortPropMatch) {
        const description = extractLeadingComment(lines, idx, startIdx)
        props.push({
          name: shortPropMatch[1],
          type: shortPropMatch[2].replace(/\s+/g, ' '),
          required: false,
          defaultValue: '',
          description,
          lineNumber: idx + 1,
        })
      }
    }

    depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length
    if (depth <= 0) break
  }

  return props
}

function parseModelsFromScript(lines, startIdx, endIdx) {
  const models = []
  for (let idx = startIdx; idx <= endIdx; idx += 1) {
    const line = lines[idx]
    if (!/\bdefineModel\s*(?:<[^>]*>)?\s*\(/.test(line)) continue

    let callText = line
    let parenDepth = (line.match(/\(/g) || []).length - (line.match(/\)/g) || []).length
    let cursor = idx + 1
    while (cursor <= endIdx && parenDepth > 0) {
      callText += '\n' + lines[cursor]
      parenDepth += (lines[cursor].match(/\(/g) || []).length - (lines[cursor].match(/\)/g) || []).length
      cursor += 1
    }

    const argsMatch = callText.match(/\bdefineModel\s*(?:<[^>]*>)?\s*\(([\s\S]*)\)/)
    const args = argsMatch ? argsMatch[1].trim() : ''
    let name = 'modelValue'
    let rest = args
    const namedMatch = args.match(/^(['"])([a-zA-Z0-9_:-]+)\1\s*(?:,\s*([\s\S]*))?$/)
    if (namedMatch) {
      name = namedMatch[2]
      rest = (namedMatch[3] || '').trim()
    }

    let parsed = { type: 'Any', required: false, defaultValue: '' }
    const objMatch = rest.match(/^\{([\s\S]*)\}\s*$/)
    if (objMatch) {
      parsed = parsePropDefinition(objMatch[1])
    }

    models.push({
      name,
      ...parsed,
      description: extractLeadingComment(lines, idx, startIdx),
      lineNumber: idx + 1,
    })
    idx = cursor - 1
  }
  return models
}

function parseEmitsFromScript(lines, startIdx, endIdx) {
  const emits = []
  let mode = ''
  let depth = 0

  for (let idx = startIdx; idx <= endIdx; idx += 1) {
    const line = lines[idx]
    if (!mode) {
      if (/\bdefineEmits\s*\(\s*\[/.test(line)) {
        mode = 'array'
        depth = (line.match(/\[/g) || []).length - (line.match(/\]/g) || []).length
      } else if (/\bdefineEmits\s*\(\s*\{/.test(line)) {
        mode = 'object'
        depth = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length
      } else {
        continue
      }
    }

    if (mode === 'array') {
      const description = extractLeadingComment(lines, idx, startIdx)
      const matches = Array.from(line.matchAll(/(['"])([a-zA-Z0-9_:-]+)\1/g))
      for (const match of matches) {
        emits.push({
          name: match[2],
          description: matches.length === 1 ? description : '',
          lineNumber: idx + 1,
        })
      }
      if (!/\bdefineEmits\s*\(\s*\[/.test(line)) {
        depth += (line.match(/\[/g) || []).length - (line.match(/\]/g) || []).length
      }
      if (depth <= 0 || /\]\s*\)/.test(line)) break
    } else if (mode === 'object') {
      if (depth === 1 && !/\bdefineEmits\s*\(\s*\{/.test(line)) {
        const keyMatch = line.match(/^\s*(?:(['"])([a-zA-Z0-9_:-]+)\1|([a-zA-Z_$][\w$]*))\s*(?::|\()/)
        if (keyMatch) {
          emits.push({
            name: keyMatch[2] || keyMatch[3],
            description: extractLeadingComment(lines, idx, startIdx),
            lineNumber: idx + 1,
          })
        }
      }
      if (!/\bdefineEmits\s*\(\s*\{/.test(line)) {
        depth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length
      }
      if (depth <= 0) break
    }
  }

  return emits
}

function parseSlotsFromTemplate(lines, startIdx, endIdx) {
  const slots = []
  const seen = new Set()
  for (let idx = startIdx; idx <= endIdx; idx += 1) {
    const line = lines[idx]
    for (const match of line.matchAll(/<slot(?:\s[^>]*)?>/g)) {
      const nameMatch = match[0].match(/\bname\s*=\s*(['"])([a-zA-Z0-9_:-]+)\1/)
      const name = nameMatch ? nameMatch[2] : 'default'
      if (seen.has(name)) continue
      seen.add(name)
      slots.push({ name, lineNumber: idx + 1 })
    }
  }
  return slots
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
 * Extracts component API metadata (Vue props, models, emits, slots, JS exports, and CSS tokens).
 */
export function extractFileApi(sourceCode = '', language = 'js') {
  const empty = { props: [], models: [], emits: [], slots: [], exports: [], tokens: [] }
  if (!sourceCode) return empty
  const lines = sourceCode.split(/\r?\n/)

  if (language === 'vue') {
    const blocks = parseSfcBlocks(sourceCode)
    const props = []
    const models = []
    const emits = []
    const slots = []
    const tokens = []
    for (const block of blocks) {
      if (block.kind === 'script') {
        props.push(...parsePropsFromScript(lines, block.startLine, block.endLine))
        models.push(...parseModelsFromScript(lines, block.startLine, block.endLine))
        emits.push(...parseEmitsFromScript(lines, block.startLine, block.endLine))
      } else if (block.kind === 'template') {
        slots.push(...parseSlotsFromTemplate(lines, block.startLine, block.endLine))
      } else if (block.kind === 'style') {
        tokens.push(...parseCssTokens(lines, block.startLine + 1, Math.max(block.startLine + 1, block.endLine - 1)))
      }
    }
    return { props, models, emits, slots, exports: [], tokens }
  }

  if (language === 'css') {
    return { ...empty, tokens: parseCssTokens(lines, 0, lines.length - 1) }
  }
  if (language === 'json') return empty

  const exports = []
  for (let idx = 0; idx < lines.length; idx += 1) {
    const match = lines[idx].match(/^\s*export\s+(?:async\s+)?(function|const|let)\s+(\w+)/)
    if (match) {
      exports.push({ name: match[2], kind: match[1], lineNumber: idx + 1 })
    }
  }
  return { ...empty, exports }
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
