/**
 * Static helpers that let the source viewer show every translation of a
 * `t('key')` call (TH / EN / JA) without executing the snippet code.
 *
 * Supports both table styles used in the Customize workspaces:
 *   const t = createTranslator({ key: { th: '…', en: '…', ja: '…' } })
 *   const MESSAGES = { key: { … } }
 *   const t = createTranslator(MESSAGES)
 */

export const I18N_LOCALES = ['th', 'en', 'ja']

const TRANSLATOR_PATTERN = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*createTranslator\s*\(\s*/g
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
 * Finds every `createTranslator(...)` binding in a file.
 * Returns `Map<translatorName, Map<key, entry>>`.
 */
export function extractTranslationTables(sourceCode = '') {
  const tables = new Map()
  if (!sourceCode || !sourceCode.includes('createTranslator')) return tables

  for (const match of sourceCode.matchAll(TRANSLATOR_PATTERN)) {
    const name = match[1]
    const argOffset = match.index + match[0].length
    let braceOffset = -1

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
