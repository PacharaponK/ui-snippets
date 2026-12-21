/**
 * Static helpers that let the source viewer show every translation of a
 * `t('key')` call (TH / EN / JA) without executing the snippet code.
 *
 * Main style (shared JSON bundles, one file per language):
 *   shared/locales/th.json → { "common": { … }, "InterpreterSchedule": { "pageAria": "…" } }
 *   const t = createTranslator('InterpreterSchedule')   // looks up namespace, then `common`
 *
 * Inline tables are still understood for quick prototypes:
 *   const t = createTranslator({ key: { th: '…', en: '…', ja: '…' } })
 *   const t = createTranslator(MESSAGES)
 */

export const I18N_LOCALES = ['th', 'en', 'ja']

const TRANSLATOR_PATTERN = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*createTranslator\s*\(\s*/g
const LOCALE_FILE_PATTERN = /(?:^|\/)locales\/(th|en|ja)\.json$/
const JSON_KEY_LINE = /^(\s*)"((?:\\.|[^"\\])*)"\s*:\s*(\{|")/
const KEY_PATTERN = /^(?:([A-Za-z_$][\w$]*)|'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)")\s*:\s*/

function lineNumberAt(source, offset) {
  let line = 1
  for (let i = 0; i < offset && i < source.length; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1
  }
  return line
}

/** Returns the index just after a quoted string that starts at `start`. */
function skipString(source, start) {
  const quote = source[start]
  let i = start + 1
  while (i < source.length) {
    const ch = source[i]
    if (ch === '\\') {
      i += 2
      continue
    }
    if (ch === quote) return i + 1
    i += 1
  }
  return source.length
}

/** Returns the index just after a comment that starts at `start`, or `start` when none. */
function skipComment(source, start) {
  if (source[start] !== '/') return start
  if (source[start + 1] === '/') {
    const end = source.indexOf('\n', start)
    return end === -1 ? source.length : end
  }
  if (source[start + 1] === '*') {
    const end = source.indexOf('*/', start + 2)
    return end === -1 ? source.length : end + 2
  }
  return start
}

/** Finds the matching closing brace for the `{` at `start` (string/comment aware). */
function findMatchingBrace(source, start) {
  let depth = 0
  let i = start
  while (i < source.length) {
    const ch = source[i]
    if (ch === "'" || ch === '"' || ch === '`') {
      i = skipString(source, i)
      continue
    }
    const afterComment = skipComment(source, i)
    if (afterComment !== i) {
      i = afterComment
      continue
    }
    if (ch === '{' || ch === '[' || ch === '(') depth += 1
    else if (ch === '}' || ch === ']' || ch === ')') {
      depth -= 1
      if (depth === 0) return i
    }
    i += 1
  }
  return -1
}

function unescapeLiteral(text) {
  return text.replace(/\\(.)/g, (_, ch) => (ch === 'n' ? '\n' : ch))
}

function readStringLiteral(source, start) {
  const quote = source[start]
  if (quote !== "'" && quote !== '"' && quote !== '`') return null
  const end = skipString(source, start)
  const raw = source.slice(start + 1, end - 1)
  if (quote === '`' && raw.includes('${')) return null
  return { value: unescapeLiteral(raw), end }
}

function skipWhitespaceAndComments(source, start) {
  let i = start
  while (i < source.length) {
    if (/\s/.test(source[i])) {
      i += 1
      continue
    }
    const afterComment = skipComment(source, i)
    if (afterComment === i) break
    i = afterComment
  }
  return i
}

/** Reads `{ th: '…', en: '…', ja: '…' }` starting at the `{`. */
function readLocaleObject(source, start, end) {
  const result = {}
  let i = start + 1
  while (i < end) {
    i = skipWhitespaceAndComments(source, i)
    if (i >= end) break
    const keyMatch = source.slice(i, end).match(KEY_PATTERN)
    if (!keyMatch) {
      i += 1
      continue
    }
    const key = keyMatch[1] ?? keyMatch[2] ?? keyMatch[3]
    i += keyMatch[0].length
    const literal = readStringLiteral(source, i)
    if (literal && I18N_LOCALES.includes(key)) {
      result[key] = literal.value
      i = literal.end
    }
    // Skip to the next top-level comma
    while (i < end && source[i] !== ',') {
      if (source[i] === "'" || source[i] === '"' || source[i] === '`') i = skipString(source, i)
      else if (source[i] === '{' || source[i] === '[' || source[i] === '(') {
        const close = findMatchingBrace(source, i)
        i = close === -1 ? end : close + 1
      } else i += 1
    }
    i += 1
  }
  return result
}

/**
 * Parses an object literal of translation entries starting at the `{` offset.
 * Returns `Map<key, { key, th, en, ja, lineNumber }>`.
 */
export function parseTranslationTable(source, braceOffset) {
  const entries = new Map()
  if (source[braceOffset] !== '{') return entries
  const end = findMatchingBrace(source, braceOffset)
  if (end === -1) return entries

  let i = braceOffset + 1
  while (i < end) {
    i = skipWhitespaceAndComments(source, i)
    if (i >= end) break
    const keyMatch = source.slice(i, end).match(KEY_PATTERN)
    if (!keyMatch) {
      // Spread or unsupported syntax: skip to next comma at this depth
      while (i < end && source[i] !== ',') {
        if (source[i] === "'" || source[i] === '"' || source[i] === '`') i = skipString(source, i)
        else if (source[i] === '{' || source[i] === '[' || source[i] === '(') {
          const close = findMatchingBrace(source, i)
          i = close === -1 ? end : close + 1
        } else i += 1
      }
      i += 1
      continue
    }

    const key = keyMatch[1] ?? keyMatch[2] ?? keyMatch[3]
    const keyOffset = i
    i += keyMatch[0].length

    if (source[i] === '{') {
      const close = findMatchingBrace(source, i)
      if (close === -1) break
      const locales = readLocaleObject(source, i, close)
      if (I18N_LOCALES.some(locale => locales[locale] != null)) {
        entries.set(key, { key, ...locales, lineNumber: lineNumberAt(source, keyOffset) })
      }
      i = close + 1
    } else {
      const literal = readStringLiteral(source, i)
      if (literal) {
        entries.set(key, { key, th: literal.value, en: literal.value, ja: literal.value, lineNumber: lineNumberAt(source, keyOffset) })
        i = literal.end
      }
    }

    while (i < end && source[i] !== ',') {
      if (source[i] === "'" || source[i] === '"' || source[i] === '`') i = skipString(source, i)
      else if (source[i] === '{' || source[i] === '[' || source[i] === '(') {
        const close = findMatchingBrace(source, i)
        i = close === -1 ? end : close + 1
      } else i += 1
    }
    i += 1
  }

  return entries
}

/**
 * Indexes a pretty-printed locale JSON file (`{ "ns": { "key": "text" } }`).
 * Returns `{ messages, lines: Map<'ns.key', lineNumber>, keyAtLine: Map<lineNumber, { namespace, key, start, end }> }`.
 */
export function parseLocaleBundle(sourceCode = '') {
  let messages = {}
  try {
    messages = JSON.parse(sourceCode || '{}')
  } catch {
    messages = {}
  }

  const lines = new Map()
  const keyAtLine = new Map()
  const stack = []
  sourceCode.split(/\r?\n/).forEach((text, idx) => {
    const match = text.match(JSON_KEY_LINE)
    if (match) {
      const name = JSON.parse(`"${match[2]}"`)
      if (match[3] === '{') {
        stack.push(name)
        return
      }
      if (stack.length === 1) {
        const lineNumber = idx + 1
        const start = match[1].length
        lines.set(`${stack[0]}.${name}`, lineNumber)
        keyAtLine.set(lineNumber, { namespace: stack[0], key: name, start, end: start + match[2].length + 2 })
      }
      return
    }
    if (/^\s*\}/.test(text)) stack.pop()
  })

  return { messages, lines, keyAtLine }
}

/**
 * Finds `locales/{th,en,ja}.json` in a workspace and indexes each one.
 * Returns `{ th: { path, messages, lines, keyAtLine }, en: …, ja: … }` (missing locales omitted).
 */
export function buildLocaleCatalog(files = []) {
  const catalog = {}
  for (const file of files) {
    const locale = file?.path?.match(LOCALE_FILE_PATTERN)?.[1]
    if (!locale) continue
    catalog[locale] = { path: file.path, ...parseLocaleBundle(file.sourceCode) }
  }
  return catalog
}

/**
 * Resolves `namespace.key` (falling back to `common.key`) across every locale bundle.
 * Returns `{ key, namespace, th, en, ja, lineNumber, targetPath, locations }` or `null`.
 */
export function resolveCatalogEntry(catalog, namespace, key) {
  const locales = I18N_LOCALES.filter(locale => catalog?.[locale])
  if (!locales.length) return null

  const hasKey = ns => locales.some(locale => catalog[locale].messages?.[ns]?.[key] != null)
  const resolvedNs = hasKey(namespace) ? namespace : (hasKey('common') ? 'common' : null)
  if (!resolvedNs) return null

  const entry = { key, namespace: resolvedNs, locations: {} }
  for (const locale of I18N_LOCALES) {
    const bundle = catalog[locale]
    entry[locale] = bundle?.messages?.[resolvedNs]?.[key] ?? ''
    const lineNumber = bundle?.lines.get(`${resolvedNs}.${key}`)
    if (bundle && lineNumber) entry.locations[locale] = { path: bundle.path, lineNumber }
  }
  const primary = entry.locations.th ?? Object.values(entry.locations)[0]
  entry.targetPath = primary?.path ?? ''
  entry.lineNumber = primary?.lineNumber ?? 1
  return entry
}

/** Lazily resolves keys for one JSON namespace (namespace first, then `common`). */
function createNamespaceTable(catalog, namespace) {
  const cache = new Map()
  return {
    namespace,
    get(key) {
      if (!cache.has(key)) cache.set(key, resolveCatalogEntry(catalog, namespace, key))
      return cache.get(key) ?? undefined
    },
    has(key) {
      return this.get(key) != null
    },
  }
}

/**
 * Finds every `createTranslator(...)` binding in a file.
 * Returns `Map<translatorName, table>` where `table.get(key)` gives `{ key, th, en, ja, lineNumber, … }`.
 * Pass the workspace locale `catalog` to resolve `createTranslator('Namespace')` against the JSON bundles.
 */
export function extractTranslationTables(sourceCode = '', catalog = null) {
  const tables = new Map()
  if (!sourceCode || !sourceCode.includes('createTranslator')) return tables

  for (const match of sourceCode.matchAll(TRANSLATOR_PATTERN)) {
    const name = match[1]
    const argOffset = match.index + match[0].length
    let braceOffset = -1

    const namespaceLiteral = sourceCode.slice(argOffset).match(/^(['"])([\w$.-]+)\1\s*\)/)
    if (namespaceLiteral) {
      if (catalog && Object.keys(catalog).length) tables.set(name, createNamespaceTable(catalog, namespaceLiteral[2]))
      continue
    }

    if (sourceCode[argOffset] === '{') {
      braceOffset = argOffset
    } else {
      const ident = sourceCode.slice(argOffset).match(/^[A-Za-z_$][\w$]*/)?.[0]
      if (ident) {
        const declPattern = new RegExp(`\\b(?:const|let|var)\\s+${ident.replace(/\$/g, '\\$')}\\s*=\\s*\\{`)
        const decl = declPattern.exec(sourceCode)
        if (decl) braceOffset = decl.index + decl[0].length - 1
      }
    }

    if (braceOffset === -1) continue
    const entries = parseTranslationTable(sourceCode, braceOffset)
    if (entries.size) tables.set(name, entries)
  }

  return tables
}

/**
 * For a locale JSON file, returns the key range on `lineNumber` (the quoted `"key"`) with its entry.
 */
export function findLocaleKeyOnLine(catalog, filePath, lineNumber) {
  const locale = filePath?.match(LOCALE_FILE_PATTERN)?.[1]
  const bundle = locale && catalog?.[locale]
  if (!bundle || bundle.path !== filePath) return null
  const hit = bundle.keyAtLine.get(lineNumber)
  if (!hit) return null
  const entry = resolveCatalogEntry(catalog, hit.namespace, hit.key)
  if (!entry) return null
  return { start: hit.start, end: hit.end, translator: null, key: hit.key, entry }
}

/**
 * Finds `t('key')` calls in one line of text for the given translator tables.
 * Returns `[{ start, end, translator, key, entry }]` where `start..end` covers
 * `t('key')` (or `t('key'` when arguments follow).
 */
export function findTranslationCalls(lineText = '', tables) {
  if (!lineText || !tables?.size) return []
  const names = [...tables.keys()].map(name => name.replace(/\$/g, '\\$'))
  const pattern = new RegExp(`(^|[^\\w$.])(${names.join('|')})\\(\\s*(['"\`])([^'"\`\\\\]+)\\3(\\s*\\))?`, 'g')
  const calls = []

  for (const match of lineText.matchAll(pattern)) {
    const translator = match[2]
    const key = match[4]
    const entry = tables.get(translator)?.get(key)
    if (!entry) continue
    const start = match.index + match[1].length
    calls.push({ start, end: match.index + match[0].length, translator, key, entry })
  }

  return calls
}

/**
 * Splits tokens so that each `t('key')` range becomes its own token(s), tagged
 * with `i18nCall` metadata. Token texts must concatenate to `lineText`.
 */
export function splitTokensForTranslationCalls(tokens = [], calls = []) {
  if (!calls.length) return tokens
  const result = []
  let offset = 0

  for (const token of tokens) {
    const tokenStart = offset
    const tokenEnd = offset + token.text.length
    offset = tokenEnd

    const overlapping = calls.filter(call => call.start < tokenEnd && call.end > tokenStart)
    if (!overlapping.length) {
      result.push(token)
      continue
    }

    let cursor = tokenStart
    for (const call of overlapping) {
      const from = Math.max(call.start, tokenStart)
      const to = Math.min(call.end, tokenEnd)
      if (from > cursor) result.push({ ...token, text: token.text.slice(cursor - tokenStart, from - tokenStart) })
      result.push({ ...token, text: token.text.slice(from - tokenStart, to - tokenStart), i18nCall: call })
      cursor = to
    }
    if (cursor < tokenEnd) result.push({ ...token, text: token.text.slice(cursor - tokenStart) })
  }

  return result
}
