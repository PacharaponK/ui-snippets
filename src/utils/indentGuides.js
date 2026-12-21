/**
 * Indent guides + rainbow indentation for the source viewers.
 *
 * Each line gets `guides: [{ level, depth, text, active }]` (one per indent unit) and its
 * tokens with the leading indent removed, so every unit can be drawn as its own column:
 * a thin vertical guide line plus a soft rainbow tint (colour cycles by depth).
 */

import { ref } from 'vue'

export const RAINBOW_DEPTHS = 6

const STORAGE_KEY = 'ui-snippets:indent-guides'

function readEnabled() {
  if (typeof window === 'undefined') return true
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

/** Shared on/off switch for both code viewers (remembered in localStorage). */
export const indentGuidesEnabled = ref(readEnabled())

export function setIndentGuidesEnabled(next) {
  indentGuidesEnabled.value = Boolean(next)
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
  } catch {
    // Ignore storage errors
  }
}

function leadingWhitespace(text = '') {
  return text.match(/^[ \t]*/)[0]
}

function isBlank(text = '') {
  return text.trim() === ''
}

/** Width of leading whitespace in columns (a tab counts as one unit). */
function indentColumns(whitespace, unit) {
  let columns = 0
  for (const ch of whitespace) columns += ch === '\t' ? unit : 1
  return columns
}

/**
 * Detects the indent unit used by a file: 2 or 4 spaces (tabs count as one unit).
 * Ignores JSDoc continuation lines (` * …`).
 */
export function detectIndentUnit(texts = []) {
  const counts = new Map()
  let previous = 0
  for (const text of texts) {
    if (isBlank(text) || /^\s+\*/.test(text)) continue
    const ws = leadingWhitespace(text)
    if (ws.includes('\t')) return 2
    const width = ws.length
    const delta = Math.abs(width - previous)
    if (delta === 2 || delta === 4) counts.set(delta, (counts.get(delta) ?? 0) + 1)
    previous = width
  }
  if (!counts.size) return 2
  return (counts.get(4) ?? 0) > (counts.get(2) ?? 0) ? 4 : 2
}

/**
 * Indent level per line. Blank lines take the smaller level of their nearest
 * non-blank neighbours so guides run unbroken through gaps inside a block.
 */
export function computeIndentLevels(texts = [], unit = 2) {
  const levels = texts.map(text => (
    isBlank(text) ? null : Math.floor(indentColumns(leadingWhitespace(text), unit) / unit)
  ))

  const next = new Array(levels.length).fill(0)
  let following = 0
  for (let i = levels.length - 1; i >= 0; i -= 1) {
    if (levels[i] !== null) following = levels[i]
    next[i] = following
  }

  let preceding = 0
  return levels.map((level, i) => {
    if (level !== null) {
      preceding = level
      return level
    }
    return Math.min(preceding, next[i])
  })
}

/**
 * Finds the guide column to highlight for the active line (like VS Code's active indent guide):
 * the innermost block containing the line — or the block it opens when the next line is deeper.
 * Returns `{ depth, start, end }` as 0-based line indices, or `null`.
 */
export function findActiveGuide(levels = [], texts = [], activeIndex = -1) {
  if (activeIndex < 0 || activeIndex >= levels.length) return null

  let depth = levels[activeIndex]
  let anchor = activeIndex
  let nextIndex = activeIndex + 1
  while (nextIndex < texts.length && isBlank(texts[nextIndex])) nextIndex += 1
  if (nextIndex < levels.length && !isBlank(texts[activeIndex]) && levels[nextIndex] > depth) {
    depth = levels[nextIndex]
    anchor = nextIndex
  }
  if (depth <= 0) return null

  let start = anchor
  while (start > 0 && levels[start - 1] >= depth) start -= 1
  let end = anchor
  while (end < levels.length - 1 && levels[end + 1] >= depth) end += 1
  return { depth, start, end }
}

/**
 * Removes `charCount` leading characters from a token list (they are re-rendered as guides).
 */
function dropLeadingChars(tokens, charCount) {
  if (charCount <= 0) return tokens
  const result = []
  let remaining = charCount
  for (const token of tokens) {
    if (remaining <= 0) {
      result.push(token)
      continue
    }
    if (token.text.length <= remaining) {
      remaining -= token.text.length
      continue
    }
    result.push({ ...token, text: token.text.slice(remaining) })
    remaining = 0
  }
  return result
}

/**
 * Builds the guide columns for one line and strips the matching leading whitespace from its tokens.
 * `level` is the line's (blank-adjusted) indent level; `activeDepth` marks the highlighted guide.
 */
export function buildLineGuides(text = '', tokens = [], level = 0, unit = 2, activeDepth = 0) {
  if (level <= 0) return { guides: [], tokens }

  const ws = leadingWhitespace(text)
  const guides = []
  let consumed = 0
  for (let depth = 1; depth <= level; depth += 1) {
    // Take one unit of real whitespace (a tab, or `unit` spaces) when the line has it
    let piece = ''
    if (ws[consumed] === '\t') piece = '\t'
    else if (ws.slice(consumed, consumed + unit) === ' '.repeat(unit)) piece = ' '.repeat(unit)
    consumed += piece.length
    guides.push({
      depth,
      color: (depth - 1) % RAINBOW_DEPTHS,
      text: piece,
      active: depth === activeDepth,
    })
  }

  return { guides, tokens: dropLeadingChars(tokens, consumed) }
}

/**
 * Convenience: decorates every tokenized line (`{ lineNumber, text, tokens }`) of a file.
 * `activeLineNumber` (1-based) enables the active guide highlight.
 */
export function decorateLinesWithIndentGuides(lines = [], { activeLineNumber = null } = {}) {
  const texts = lines.map(line => line.text ?? line.tokens?.map(token => token.text).join('') ?? '')
  const unit = detectIndentUnit(texts)
  const levels = computeIndentLevels(texts, unit)
  const activeIndex = activeLineNumber == null ? -1 : lines.findIndex(line => line.lineNumber === activeLineNumber)
  const active = findActiveGuide(levels, texts, activeIndex)

  return lines.map((line, i) => {
    const activeDepth = active && i >= active.start && i <= active.end ? active.depth : 0
    const { guides, tokens } = buildLineGuides(texts[i], line.tokens, levels[i], unit, activeDepth)
    return { ...line, guides, tokens, indentUnit: unit }
  })
}
