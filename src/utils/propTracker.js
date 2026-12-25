/**
 * Prop tracking for the source viewer: finds every place a component prop appears
 *
 * - definition  → the key inside `defineProps({ … })` (or the `defineModel` binding)
 * - script      → `props.name` / `props?.name`
 * - template    → bare `name` (or `props.name`) inside `{{ }}` and bound attributes
 * - parent-attr → `:name="…"`, `name="…"`, `v-model:name` on the child's tag in a parent file
 *
 * Everything is static text analysis (no code is executed).
 */
import { extractFileApi } from './sourceInspector.js'
import { parseSfcBlocks } from './vueHighlight.js'

const JS_WORDS = new Set([
  'true', 'false', 'null', 'undefined', 'in', 'of', 'typeof', 'instanceof', 'new', 'this',
  'void', 'delete', 'return', 'if', 'else', 'const', 'let', 'var', 'function', 'async', 'await',
  'NaN', 'Infinity', 'Math', 'Number', 'String', 'Boolean', 'Array', 'Object', 'Date', 'JSON',
  '$event', '$props', '$attrs', '$slots', '$emit', '$refs',
])

const IDENT = /[A-Za-z_$][\w$]*/y

export function kebabToCamel(name = '') {
  return name.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase())
}

/**
 * Props (and `defineModel` models) declared by a Vue SFC.
 * Returns `{ propsVar, props: Map<name, { name, type, required, defaultValue, description, lineNumber, isModel, bindingName }> }`.
 */
export function extractPropDefinitions(sourceCode = '') {
  const props = new Map()
  if (!sourceCode || !/\bdefine(?:Props|Model)\b/.test(sourceCode)) return { propsVar: null, props }

  const api = extractFileApi(sourceCode, 'vue')
  for (const prop of api.props) props.set(prop.name, { ...prop, isModel: false, bindingName: prop.name })

  const lines = sourceCode.split(/\r?\n/)
  for (const model of api.models ?? []) {
    if (props.has(model.name)) continue
    const binding = lines[model.lineNumber - 1]?.match(/\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*defineModel\b/)?.[1]
    props.set(model.name, { ...model, isModel: true, bindingName: binding ?? 'defineModel' })
  }

  const propsVar = sourceCode.match(/\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*defineProps\s*[<(]/)?.[1] ?? null
  return { propsVar, props }
}

function skipQuoted(text, i, end) {
  const quote = text[i]
  let j = i + 1
  while (j < end && text[j] !== quote) {
    if (text[j] === '\\') j += 1
    j += 1
  }
  return Math.min(j + 1, end)
}

function prevNonSpace(text, i, floor) {
  let j = i - 1
  while (j >= floor && /\s/.test(text[j])) j -= 1
  return j >= floor ? j : -1
}

function nextNonSpace(text, i, end) {
  let j = i
  while (j < end && /\s/.test(text[j])) j += 1
  return j < end ? j : -1
}

/**
 * Collects identifiers of a template expression (`text[from..to)`), skipping string contents,
 * object keys and member names. Member accesses report `objectName` (e.g. `props` for `props.x`).
 */
export function scanExpressionIdentifiers(text, from, to) {
  const result = []
  let i = from
  while (i < to) {
    const ch = text[i]
    if (ch === "'" || ch === '"') {
      i = skipQuoted(text, i, to)
      continue
    }
    if (ch === '`') {
      // Template literal: only `${ … }` parts are code
      let j = i + 1
      while (j < to && text[j] !== '`') {
        if (text[j] === '\\') {
          j += 2
          continue
        }
        if (text[j] === '$' && text[j + 1] === '{') {
          let depth = 1
          let k = j + 2
          while (k < to && depth > 0) {
            if (text[k] === '{') depth += 1
            else if (text[k] === '}') depth -= 1
            k += 1
          }
          result.push(...scanExpressionIdentifiers(text, j + 2, k - 1))
          j = k
          continue
        }
        j += 1
      }
      i = j + 1
      continue
    }
    if (/[A-Za-z_$]/.test(ch) && (i === from || !/[\w$]/.test(text[i - 1]))) {
      IDENT.lastIndex = i
      const match = IDENT.exec(text)
      const name = match[0]
      const end = i + name.length
      const before = prevNonSpace(text, i, from)
      const after = nextNonSpace(text, end, to)
      const isMember = before !== -1 && text[before] === '.'
      const isKey = after !== -1 && text[after] === ':' && text[after + 1] !== ':'
        && before !== -1 && (text[before] === '{' || text[before] === ',')
      if (!isKey && !JS_WORDS.has(name)) {
        let objectName = null
        if (isMember) {
          let k = before - 1
          if (text[k] === '?') k -= 1
          const objEnd = k + 1
          while (k >= from && /[\w$]/.test(text[k])) k -= 1
          objectName = text.slice(k + 1, objEnd) || null
        }
        result.push({ start: i, end, name, isMember, objectName })
      }
      i = end
      continue
    }
    if (/\d/.test(ch)) {
      while (i < to && /[\w.]/.test(text[i])) i += 1
      continue
    }
    i += 1
  }
  return result
}

function collectAliases(text, from, to, aliases) {
  for (const match of text.slice(from, to).matchAll(/[A-Za-z_$][\w$]*/g)) aliases.add(match[0])
}

/**
 * Scans a template chunk. Returns `{ identifiers, attributes, aliases }` with offsets in `text`:
 * - identifiers: `{ start, end, name, isMember, objectName }` from `{{ }}` and bound attribute values
 * - attributes: `{ tag, name, start, end }` for every attribute name on every tag
 * - aliases: names introduced by `v-for` / `v-slot` / `#slot` (they shadow props)
 */
export function scanTemplate(text = '') {
  const identifiers = []
  const attributes = []
  const aliases = new Set()
  let i = 0

  while (i < text.length) {
    if (text.startsWith('<!--', i)) {
      const close = text.indexOf('-->', i + 4)
      i = close === -1 ? text.length : close + 3
      continue
    }
    if (text.startsWith('{{', i)) {
      const close = text.indexOf('}}', i + 2)
      const end = close === -1 ? text.length : close
      identifiers.push(...scanExpressionIdentifiers(text, i + 2, end))
      i = end + 2
      continue
    }
    if (text[i] === '<' && /[A-Za-z]/.test(text[i + 1] ?? '')) {
      const tag = text.slice(i + 1).match(/^[A-Za-z][\w.:-]*/)[0]
      let j = i + 1 + tag.length
      while (j < text.length) {
        while (j < text.length && /\s/.test(text[j])) j += 1
        if (text[j] === '>' || text.startsWith('/>', j) || j >= text.length) break
        const nameMatch = text.slice(j).match(/^[^\s=/>"']+/)
        if (!nameMatch) {
          j += 1
          continue
        }
        const name = nameMatch[0]
        const nameStart = j
        j += name.length
        let valueStart = -1
        let valueEnd = -1
        let k = j
        while (k < text.length && /\s/.test(text[k])) k += 1
        if (text[k] === '=') {
          k += 1
          while (k < text.length && /\s/.test(text[k])) k += 1
          if (text[k] === '"' || text[k] === "'") {
            const close = text.indexOf(text[k], k + 1)
            valueStart = k + 1
            valueEnd = close === -1 ? text.length : close
            j = valueEnd + 1
          } else {
            const raw = text.slice(k).match(/^[^\s>]+/)?.[0] ?? ''
            valueStart = k
            valueEnd = k + raw.length
            j = valueEnd
          }
        }
        attributes.push({ tag, name, start: nameStart, end: nameStart + name.length })

        if (valueStart !== -1) {
          if (name === 'v-for') {
            const value = text.slice(valueStart, valueEnd)
            const split = value.match(/^(.*?)\s+(?:in|of)\s+/)
            if (split) {
              collectAliases(text, valueStart, valueStart + split[1].length, aliases)
              identifiers.push(...scanExpressionIdentifiers(text, valueStart + split[0].length, valueEnd))
            }
          } else if (name.startsWith('#') || name.startsWith('v-slot')) {
            collectAliases(text, valueStart, valueEnd, aliases)
          } else if (/^(?::|@|v-)/.test(name)) {
            identifiers.push(...scanExpressionIdentifiers(text, valueStart, valueEnd))
          }
        }
      }
      i = j + 1
      continue
    }
    i += 1
  }

  return { identifiers, attributes, aliases }
}

/** Maps an attribute name on a child tag to the prop it sets (`:initial-role` → `initialRole`). */
export function attributeToProp(attrName = '') {
  if (attrName === 'v-model') return { prop: 'modelValue', offset: 0, length: attrName.length }
  const model = attrName.match(/^v-model:([\w-]+)/)
  if (model) return { prop: kebabToCamel(model[1]), offset: 8, length: model[1].length }
  if (/^(?:@|v-on:|#|v-(?!bind))/.test(attrName)) return null
  const bound = attrName.match(/^(?::|v-bind:)([\w-]+)/)
  if (bound) {
    const offset = attrName.length - bound[1].length
    return { prop: kebabToCamel(bound[1]), offset, length: bound[1].length }
  }
  if (/^[\w-]+$/.test(attrName)) return { prop: kebabToCamel(attrName), offset: 0, length: attrName.length }
  return null
}

function lineIndexer(sourceCode) {
  const starts = [0]
  for (let i = 0; i < sourceCode.length; i += 1) if (sourceCode[i] === '\n') starts.push(i + 1)
  return offset => {
    let lo = 0
    let hi = starts.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (starts[mid] <= offset) lo = mid
      else hi = mid - 1
    }
    return { lineNumber: lo + 1, column: offset - starts[lo] }
  }
}

/**
 * Builds the workspace prop index.
 * `options.resolveComponent(file, tagName)` → child file path (or null); `options.shadowNames(file)` → Set of local names.
 * Returns `{ defsByPath, rangesByPath, usages }` where
 * - rangesByPath: Map<path, Map<lineNumber, [{ start, end, ownerPath, prop, role }]>>
 * - usages: Map<`${ownerPath}#${prop}`, [{ path, lineNumber, role, text }]>
 */
export function buildPropIndex(files = [], { resolveComponent = () => null, shadowNames = () => new Set() } = {}) {
  const vueFiles = files.filter(file => file.language === 'vue')
  const defsByPath = new Map()
  for (const file of vueFiles) {
    const defs = extractPropDefinitions(file.sourceCode)
    if (defs.props.size) defsByPath.set(file.path, defs)
  }

  const rangesByPath = new Map()
  const usages = new Map()

  function add(file, lineNumber, range) {
    if (!rangesByPath.has(file.path)) rangesByPath.set(file.path, new Map())
    const byLine = rangesByPath.get(file.path)
    if (!byLine.has(lineNumber)) byLine.set(lineNumber, [])
    const list = byLine.get(lineNumber)
    if (list.some(item => item.start < range.end && item.end > range.start)) return
    list.push(range)
    list.sort((a, b) => a.start - b.start)

    if (range.role === 'definition') return
    const key = `${range.ownerPath}#${range.prop}`
    if (!usages.has(key)) usages.set(key, [])
    const text = (file.sourceCode.split(/\r?\n/)[lineNumber - 1] ?? '').trim()
    if (!usages.get(key).some(item => item.path === file.path && item.lineNumber === lineNumber && item.role === range.role)) {
      usages.get(key).push({ path: file.path, lineNumber, role: range.role, text })
    }
  }

  for (const file of vueFiles) {
    const source = file.sourceCode || ''
    const lines = source.split(/\r?\n/)
    const locate = lineIndexer(lines.join('\n')) // offset ด้านล่างนับบรรทัดแบบ LF เสมอ แม้ไฟล์เป็น CRLF
    const own = defsByPath.get(file.path)
    const shadow = shadowNames(file)

    // 1. Definitions (keys inside defineProps / defineModel binding)
    if (own) {
      for (const def of own.props.values()) {
        const text = lines[def.lineNumber - 1] ?? ''
        const label = def.isModel ? def.bindingName : def.name
        const at = def.isModel ? text.indexOf(label) : (text.match(new RegExp(`^\\s*${def.name}\\b`)) ? text.indexOf(def.name) : -1)
        if (at !== -1) add(file, def.lineNumber, { start: at, end: at + label.length, ownerPath: file.path, prop: def.name, role: 'definition' })
      }
    }

    // 2. Script: props.name / props?.name
    if (own?.propsVar) {
      const pattern = new RegExp(`(?<![\\w$.])${own.propsVar.replace(/\$/g, '\\$')}\\s*\\??\\.\\s*([A-Za-z_$][\\w$]*)`, 'g')
      for (const block of parseSfcBlocks(source).filter(item => item.kind === 'script')) {
        for (let idx = block.startLine + 1; idx < block.endLine; idx += 1) {
          for (const match of (lines[idx] ?? '').matchAll(pattern)) {
            if (!own.props.has(match[1])) continue
            const start = match.index + match[0].length - match[1].length
            add(file, idx + 1, { start, end: start + match[1].length, ownerPath: file.path, prop: match[1], role: 'script' })
          }
        }
      }
    }

    // 3. Template: identifiers + child component attributes
    const lineStarts = []
    let offset = 0
    for (const line of lines) {
      lineStarts.push(offset)
      offset += line.length + 1
    }
    for (const block of parseSfcBlocks(source).filter(item => item.kind === 'template')) {
      const base = lineStarts[block.startLine]
      const chunk = lines.slice(block.startLine, block.endLine + 1).join('\n')
      const { identifiers, attributes, aliases } = scanTemplate(chunk)

      if (own) {
        for (const ident of identifiers) {
          let prop = null
          if (!ident.isMember && own.props.has(ident.name) && !shadow.has(ident.name) && !aliases.has(ident.name)) prop = ident.name
          if (ident.isMember && (ident.objectName === own.propsVar || ident.objectName === '$props') && own.props.has(ident.name)) prop = ident.name
          if (!prop) continue
          const { lineNumber, column } = locate(base + ident.start)
          add(file, lineNumber, { start: column, end: column + ident.name.length, ownerPath: file.path, prop, role: 'template' })
        }
      }

      for (const attr of attributes) {
        const childPath = resolveComponent(file, attr.tag)
        const child = childPath && defsByPath.get(childPath)
        if (!child) continue
        const mapped = attributeToProp(attr.name)
        if (!mapped || !child.props.has(mapped.prop)) continue
        const { lineNumber, column } = locate(base + attr.start + mapped.offset)
        add(file, lineNumber, { start: column, end: column + mapped.length, ownerPath: childPath, prop: mapped.prop, role: 'parent-attr' })
      }
    }
  }

  for (const list of usages.values()) list.sort((a, b) => (a.path === b.path ? a.lineNumber - b.lineNumber : a.path.localeCompare(b.path)))
  return { defsByPath, rangesByPath, usages }
}
