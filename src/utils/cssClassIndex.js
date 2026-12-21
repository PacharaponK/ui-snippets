/**
 * CSS class go-to-definition helpers for the source viewer.
 *
 * - `extractCssClassDefinitions` finds every `.class` used in a selector (Vue `<style>` blocks
 *   or `.css` files), with the line it appears on and the full selector text.
 * - `findClassAttributeRanges` finds class names inside `class="…"` / `:class="…"` on a template line.
 */
import { parseSfcBlocks } from './vueHighlight.js'

const CLASS_IN_SELECTOR = /\.(-?[A-Za-z_][\w-]*)/g
const CLASS_ATTRIBUTE = /(^|[\s<])((?::|v-bind:)?class)\s*=\s*(["'])/g

function styleLineRanges(sourceCode, language) {
  const lines = sourceCode.split(/\r?\n/)
  if (language === 'css') return [{ start: 0, end: lines.length - 1 }]
  if (language !== 'vue') return []
  return parseSfcBlocks(sourceCode)
    .filter(block => block.kind === 'style')
    .map(block => ({ start: block.startLine + 1, end: block.endLine - 1 }))
}

/** Normalizes a (possibly multi-line) selector prelude for display. */
function cleanSelector(text) {
  return text.replace(/\s+/g, ' ').trim()
}

/**
 * Returns `[{ className, lineNumber, selector }]` for every class appearing in a rule selector.
 * Declarations (`;`-terminated), comments and strings are ignored, nested `@media` blocks are supported.
 */
export function extractCssClassDefinitions(sourceCode = '', language = 'css') {
  if (!sourceCode) return []
  const lines = sourceCode.split(/\r?\n/)
  const result = []

  for (const range of styleLineRanges(sourceCode, language)) {
    let prelude = [] // [{ lineNumber, text }]
    let inComment = false

    for (let index = range.start; index <= range.end && index < lines.length; index += 1) {
      const text = lines[index]
      let segmentStart = 0
      let i = 0

      const pushSegment = end => {
        const chunk = text.slice(segmentStart, end)
        if (chunk.trim()) prelude.push({ lineNumber: index + 1, text: chunk })
      }

      while (i < text.length) {
        if (inComment) {
          const close = text.indexOf('*/', i)
          if (close === -1) {
            i = text.length
            segmentStart = i
            break
          }
          i = close + 2
          segmentStart = i
          inComment = false
          continue
        }
        const ch = text[i]
        if (ch === '/' && text[i + 1] === '*') {
          pushSegment(i)
          inComment = true
          i += 2
          continue
        }
        if (ch === '"' || ch === "'") {
          const close = text.indexOf(ch, i + 1)
          i = close === -1 ? text.length : close + 1
          continue
        }
        if (ch === '{') {
          pushSegment(i)
          const selector = cleanSelector(prelude.map(part => part.text).join(' '))
          if (selector && !selector.startsWith('@')) {
            for (const part of prelude) {
              for (const match of part.text.matchAll(CLASS_IN_SELECTOR)) {
                result.push({ className: match[1], lineNumber: part.lineNumber, selector })
              }
            }
          }
          prelude = []
          segmentStart = i + 1
        } else if (ch === '}' || ch === ';') {
          prelude = []
          segmentStart = i + 1
        }
        i += 1
      }
      if (!inComment) pushSegment(text.length)
    }
  }

  return result
}

function pushWords(ranges, text, from, to) {
  const segment = text.slice(from, to)
  for (const match of segment.matchAll(/-?[A-Za-z_][\w-]*/g)) {
    ranges.push({ start: from + match.index, end: from + match.index + match[0].length, className: match[0] })
  }
}

/**
 * Finds class names inside `class="a b"` and `:class="{ 'is-on': x, active: y }"` / `['a', b ? 'c' : '']`
 * in a chunk of template text (values may span several lines).
 * Returns `[{ start, end, className }]` as character offsets in `text`.
 */
export function findClassAttributeRanges(text = '') {
  if (!text || !text.includes('class')) return []
  const ranges = []

  for (const match of text.matchAll(CLASS_ATTRIBUTE)) {
    const isBound = match[2] !== 'class'
    const quote = match[3]
    const valueStart = match.index + match[0].length
    const close = text.indexOf(quote, valueStart)
    const valueEnd = close === -1 ? text.length : close

    if (!isBound) {
      pushWords(ranges, text, valueStart, valueEnd)
      continue
    }

    // Bound expression: class names live in string literals and in unquoted object keys
    const innerQuote = quote === '"' ? "'" : '"'
    let i = valueStart
    while (i < valueEnd) {
      const ch = text[i]
      if (ch === innerQuote || ch === '`') {
        const literalClose = text.indexOf(ch, i + 1)
        const end = literalClose === -1 || literalClose > valueEnd ? valueEnd : literalClose
        if (ch === innerQuote) pushWords(ranges, text, i + 1, end)
        i = end + 1
        continue
      }
      i += 1
    }
    const expression = text.slice(valueStart, valueEnd)
    for (const key of expression.matchAll(/([{,]\s*)(-?[A-Za-z_][\w-]*)(\s*:)/g)) {
      const start = valueStart + key.index + key[1].length
      ranges.push({ start, end: start + key[2].length, className: key[2] })
    }
  }

  return ranges.sort((a, b) => a.start - b.start)
}

/**
 * Finds class-attribute ranges for a whole file, grouped by 1-based line number
 * (`Map<lineNumber, [{ start, end, className }]>` with offsets relative to that line).
 * Vue files are limited to the `<template>` block; other languages return an empty map.
 */
export function findClassRangesByLine(sourceCode = '', language = 'vue') {
  const byLine = new Map()
  if (language !== 'vue' || !sourceCode.includes('class')) return byLine

  const lines = sourceCode.split(/\r?\n/)
  const lineStarts = []
  let offset = 0
  for (const line of lines) {
    lineStarts.push(offset)
    offset += line.length + 1
  }

  const templates = parseSfcBlocks(sourceCode).filter(block => block.kind === 'template')
  for (const block of templates) {
    const from = lineStarts[block.startLine]
    const to = (lineStarts[block.endLine] ?? offset) + (lines[block.endLine]?.length ?? 0)
    const chunk = lines.slice(block.startLine, block.endLine + 1).join('\n')
    for (const range of findClassAttributeRanges(chunk)) {
      const absStart = from + range.start
      if (absStart >= to) continue
      // Locate the line containing this range (ranges never span lines: names have no whitespace)
      let lineIndex = block.startLine
      while (lineIndex + 1 < lineStarts.length && lineStarts[lineIndex + 1] <= absStart) lineIndex += 1
      const start = absStart - lineStarts[lineIndex]
      const entry = { start, end: start + (range.end - range.start), className: range.className }
      if (!byLine.has(lineIndex + 1)) byLine.set(lineIndex + 1, [])
      byLine.get(lineIndex + 1).push(entry)
    }
  }

  return byLine
}
