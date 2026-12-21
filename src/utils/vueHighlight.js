const scriptKeywords = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'var', 'function',
  'return', 'if', 'else', 'for', 'of', 'in', 'while', 'do', 'switch', 'case',
  'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new', 'typeof',
  'instanceof', 'async', 'await', 'true', 'false', 'null', 'undefined', 'void',
  'delete', 'class', 'extends', 'super', 'this', 'yield',
])

const openBlockPattern = /^\s*<(script|template|style)(\b[^>]*)?>/i
const templateTagPattern = /<template\b[^>]*>|<\/template>/gi

export function parseSfcBlocks(source) {
  if (!source) return []
  const lines = source.split(/\r?\n/)
  const rawBlocks = []
  let active = null

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]

    if (!active) {
      const match = line.match(openBlockPattern)
      if (!match) continue

      const kind = match[1].toLowerCase()
      const attrs = match[2] || ''
      const isSetup = kind === 'script' && /\bsetup\b/i.test(attrs)

      if (kind === 'template') {
        let depth = 1
        const rest = line.slice(match[0].length)
        templateTagPattern.lastIndex = 0
        let tagMatch
        while ((tagMatch = templateTagPattern.exec(rest)) !== null) {
          if (tagMatch[0].startsWith('</')) depth -= 1
          else if (!tagMatch[0].endsWith('/>')) depth += 1
          if (depth === 0) break
        }
        if (depth === 0) {
          rawBlocks.push({ kind, isSetup, startLine: index, endLine: index })
        } else {
          active = { kind, isSetup, startLine: index, depth }
        }
      } else {
        const closePattern = new RegExp(`</${kind}\\s*>`, 'i')
        const rest = line.slice(match[0].length)
        if (closePattern.test(rest)) {
          rawBlocks.push({ kind, isSetup, startLine: index, endLine: index })
        } else {
          active = { kind, isSetup, startLine: index, depth: 1 }
        }
      }
      continue
    }

    if (active.kind === 'template') {
      templateTagPattern.lastIndex = 0
      let tagMatch
      while ((tagMatch = templateTagPattern.exec(line)) !== null) {
        if (tagMatch[0].startsWith('</')) active.depth -= 1
        else if (!tagMatch[0].endsWith('/>')) active.depth += 1
        if (active.depth === 0) {
          rawBlocks.push({
            kind: active.kind,
            isSetup: active.isSetup,
            startLine: active.startLine,
            endLine: index,
          })
          active = null
          break
        }
      }
    } else {
      const closePattern = new RegExp(`</${active.kind}\\s*>`, 'i')
      if (closePattern.test(line)) {
        rawBlocks.push({
          kind: active.kind,
          isSetup: active.isSetup,
          startLine: active.startLine,
          endLine: index,
        })
        active = null
      }
    }
  }

  if (active) {
    rawBlocks.push({
      kind: active.kind,
      isSetup: active.isSetup,
      startLine: active.startLine,
      endLine: lines.length - 1,
    })
  }

  const kindCounts = rawBlocks.reduce((acc, block) => {
    acc[block.kind] = (acc[block.kind] || 0) + 1
    return acc
  }, {})
  const kindIndex = {}
  const baseLabels = { script: 'Script', template: 'Template', style: 'Style' }

  return rawBlocks.map(block => {
    kindIndex[block.kind] = (kindIndex[block.kind] || 0) + 1
    const count = kindCounts[block.kind]
    const n = kindIndex[block.kind]
    let label = block.kind === 'script' && block.isSetup ? 'Script setup' : baseLabels[block.kind]
    if (count > 1 && !(block.kind === 'script' && block.isSetup)) {
      label = `${label} ${n}`
    }
    const id = count > 1 ? `${block.kind}-${n}` : block.kind
    return {
      id,
      label,
      kind: block.kind,
      startLine: block.startLine,
      endLine: block.endLine,
    }
  })
}

function pushToken(tokens, type, text) {
  if (!text) return
  const last = tokens[tokens.length - 1]
  if (last && last.type === type) {
    last.text += text
  } else {
    tokens.push({ type, text })
  }
}

function readQuoted(line, start, quote) {
  let index = start + 1
  while (index < line.length) {
    const ch = line[index]
    if (ch === '\\') {
      index += 2
      continue
    }
    if (ch === quote) return index + 1
    index += 1
  }
  return line.length
}

function tokenizeScriptLine(line, state) {
  const tokens = []
  let i = 0

  while (i < line.length) {
    if (state.inBlockComment) {
      const end = line.indexOf('*/', i)
      if (end === -1) {
        pushToken(tokens, 'comment', line.slice(i))
        break
      }
      pushToken(tokens, 'comment', line.slice(i, end + 2))
      state.inBlockComment = false
      i = end + 2
      continue
    }

    const ch = line[i]
    const two = line.slice(i, i + 2)

    if (two === '//') {
      pushToken(tokens, 'comment', line.slice(i))
      break
    }
    if (two === '/*') {
      const end = line.indexOf('*/', i + 2)
      if (end === -1) {
        pushToken(tokens, 'comment', line.slice(i))
        state.inBlockComment = true
        break
      }
      pushToken(tokens, 'comment', line.slice(i, end + 2))
      i = end + 2
      continue
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      const next = readQuoted(line, i, ch)
      pushToken(tokens, 'string', line.slice(i, next))
      i = next
      continue
    }

    if (/\d/.test(ch)) {
      const match = line.slice(i).match(/^(?:0x[a-f0-9]+|\d+(?:_\d+)*(?:\.\d+)?)/i)
      if (match) {
        pushToken(tokens, 'number', match[0])
        i += match[0].length
        continue
      }
    }

    if (/[A-Za-z_$]/.test(ch)) {
      const match = line.slice(i).match(/^[A-Za-z_$][A-Za-z0-9_$]*/)
      if (match) {
        const word = match[0]
        pushToken(tokens, scriptKeywords.has(word) ? 'keyword' : 'plain', word)
        i += word.length
        continue
      }
    }

    if (/[{}()[\].,:;?+\-*/%=!<>&|^~]/.test(ch)) {
      pushToken(tokens, 'punct', ch)
      i += 1
      continue
    }

    pushToken(tokens, 'plain', ch)
    i += 1
  }

  return tokens
}

function tokenizeTagContent(segment, tokens) {
  let i = 0
  while (i < segment.length) {
    const ch = segment[i]
    if (ch === '<' || ch === '>') {
      pushToken(tokens, 'punct', ch)
      i += 1
      continue
    }
    if (segment.slice(i, i + 2) === '</') {
      pushToken(tokens, 'punct', '</')
      i += 2
      continue
    }
    if (segment.slice(i, i + 2) === '/>') {
      pushToken(tokens, 'punct', '/>')
      i += 2
      continue
    }
    if (i > 0 && (segment[i - 1] === '<' || (segment[i - 1] === '/' && segment[i - 2] === '<'))) {
      const match = segment.slice(i).match(/^[A-Za-z][A-Za-z0-9_-]*/)
      if (match) {
        pushToken(tokens, 'tag', match[0])
        i += match[0].length
        continue
      }
    }
    if (ch === "'" || ch === '"') {
      const next = readQuoted(segment, i, ch)
      pushToken(tokens, 'string', segment.slice(i, next))
      i = next
      continue
    }
    if (ch === '=') {
      pushToken(tokens, 'punct', ch)
      i += 1
      continue
    }
    if (/[@:#]/.test(ch) || segment.slice(i, i + 2) === 'v-') {
      const match = segment.slice(i).match(/^(?:v-[A-Za-z0-9_.:-]+|[@:#][A-Za-z0-9_.:-]+)/)
      if (match) {
        pushToken(tokens, 'directive', match[0])
        i += match[0].length
        continue
      }
    }
    if (/[A-Za-z]/.test(ch)) {
      const match = segment.slice(i).match(/^[A-Za-z][A-Za-z0-9_.:-]*/)
      if (match) {
        pushToken(tokens, 'attr', match[0])
        i += match[0].length
        continue
      }
    }
    pushToken(tokens, 'plain', ch)
    i += 1
  }
}

function tokenizeTemplateLine(line, state) {
  const tokens = []
  let i = 0

  while (i < line.length) {
    if (state.inHtmlComment) {
      const end = line.indexOf('-->', i)
      if (end === -1) {
        pushToken(tokens, 'comment', line.slice(i))
        break
      }
      pushToken(tokens, 'comment', line.slice(i, end + 3))
      state.inHtmlComment = false
      i = end + 3
      continue
    }

    if (line.slice(i, i + 4) === '<!--') {
      const end = line.indexOf('-->', i + 4)
      if (end === -1) {
        pushToken(tokens, 'comment', line.slice(i))
        state.inHtmlComment = true
        break
      }
      pushToken(tokens, 'comment', line.slice(i, end + 3))
      i = end + 3
      continue
    }

    if (line.slice(i, i + 2) === '{{') {
      const end = line.indexOf('}}', i + 2)
      if (end !== -1) {
        pushToken(tokens, 'punct', '{{')
        for (const inner of tokenizeScriptLine(line.slice(i + 2, end), { inBlockComment: false })) {
          pushToken(tokens, inner.type, inner.text)
        }
        pushToken(tokens, 'punct', '}}')
        i = end + 2
        continue
      }
    }

    if (line[i] === '<' && /^<\/?[A-Za-z]/.test(line.slice(i))) {
      let quote = null
      let j = i + 1
      while (j < line.length) {
        const ch = line[j]
        if (quote) {
          if (ch === '\\') j += 2
          else {
            if (ch === quote) quote = null
            j += 1
          }
        } else if (ch === "'" || ch === '"') {
          quote = ch
          j += 1
        } else if (ch === '>') {
          j += 1
          break
        } else {
          j += 1
        }
      }
      tokenizeTagContent(line.slice(i, j), tokens)
      i = j
      continue
    }

    pushToken(tokens, 'plain', line[i])
    i += 1
  }

  return tokens
}

function tokenizeStyleLine(line, state) {
  const tokens = []
  let i = 0

  while (i < line.length) {
    if (state.inBlockComment) {
      const end = line.indexOf('*/', i)
      if (end === -1) {
        pushToken(tokens, 'comment', line.slice(i))
        break
      }
      pushToken(tokens, 'comment', line.slice(i, end + 2))
      state.inBlockComment = false
      i = end + 2
      continue
    }

    const ch = line[i]
    if (line.slice(i, i + 2) === '/*') {
      const end = line.indexOf('*/', i + 2)
      if (end === -1) {
        pushToken(tokens, 'comment', line.slice(i))
        state.inBlockComment = true
        break
      }
      pushToken(tokens, 'comment', line.slice(i, end + 2))
      i = end + 2
      continue
    }

    if (ch === "'" || ch === '"') {
      const next = readQuoted(line, i, ch)
      pushToken(tokens, 'string', line.slice(i, next))
      i = next
      continue
    }

    if (line.slice(i, i + 2) === '--') {
      const match = line.slice(i).match(/^--[A-Za-z0-9_-]+/)
      if (match) {
        pushToken(tokens, 'var', match[0])
        i += match[0].length
        continue
      }
    }

    if (ch === '@' && /^@[A-Za-z-]+/.test(line.slice(i))) {
      const match = line.slice(i).match(/^@[A-Za-z-]+/)
      pushToken(tokens, 'keyword', match[0])
      i += match[0].length
      continue
    }

    if (ch === '#' && /^#[0-9a-f]{3,8}\b/i.test(line.slice(i))) {
      const match = line.slice(i).match(/^#[0-9a-f]{3,8}/i)
      pushToken(tokens, 'number', match[0])
      i += match[0].length
      continue
    }

    if (/^[+-]?\d+(?:\.\d+)?(?:rem|em|px|vh|vw|dvh|dvw|ch|lh|fr|ms|s|%)?/i.test(line.slice(i)) && (i === 0 || /[\s:,(]/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^[+-]?\d+(?:\.\d+)?(?:rem|em|px|vh|vw|dvh|dvw|ch|lh|fr|ms|s|%)?/i)
      pushToken(tokens, 'number', match[0])
      i += match[0].length
      continue
    }

    if (/^[A-Za-z-]+\s*:/.test(line.slice(i)) && (i === 0 || /[\s{;]/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^[A-Za-z-]+/)
      pushToken(tokens, 'attr', match[0])
      i += match[0].length
      continue
    }

    if (/^[.#][A-Za-z_-][A-Za-z0-9_-]*/.test(line.slice(i))) {
      const match = line.slice(i).match(/^[.#][A-Za-z_-][A-Za-z0-9_-]*/)
      pushToken(tokens, 'tag', match[0])
      i += match[0].length
      continue
    }

    if (/[{}():;,>]/.test(ch)) {
      pushToken(tokens, 'punct', ch)
      i += 1
      continue
    }

    pushToken(tokens, 'plain', ch)
    i += 1
  }

  return tokens
}

export function tokenizeSfcLines(source) {
  const lines = source.split(/\r?\n/)
  const blocks = parseSfcBlocks(source)
  const lineKinds = Array.from({ length: lines.length }, () => 'template')

  for (const block of blocks) {
    for (let i = block.startLine + 1; i < block.endLine; i += 1) {
      lineKinds[i] = block.kind
    }
    lineKinds[block.startLine] = 'template'
    lineKinds[block.endLine] = 'template'
  }

  const state = { inBlockComment: false, inHtmlComment: false }

  return lines.map((text, index) => {
    const kind = lineKinds[index]
    let tokens
    if (kind === 'script') {
      tokens = tokenizeScriptLine(text, state)
    } else if (kind === 'style') {
      tokens = tokenizeStyleLine(text, state)
    } else {
      tokens = tokenizeTemplateLine(text, state)
    }
    return {
      lineNumber: index + 1,
      kind,
      text,
      tokens,
    }
  })
}

export function tokenizeFileLines(source, language = 'vue') {
  if (!source) return []
  if (language === 'vue') return tokenizeSfcLines(source)

  const lines = source.split(/\r?\n/)
  const state = { inBlockComment: false }

  return lines.map((text, index) => {
    let tokens
    if (language === 'js' || language === 'json') {
      tokens = tokenizeScriptLine(text, state)
    } else if (language === 'css') {
      tokens = tokenizeStyleLine(text, state)
    } else {
      tokens = [{ type: 'plain', text }]
    }
    return {
      lineNumber: index + 1,
      kind: language,
      text,
      tokens,
    }
  })
}

export function splitTokensForMatch(tokens, start, end) {
  if (start >= end) return tokens.map(token => ({ ...token, matched: false }))

  const result = []
  let offset = 0

  for (const token of tokens) {
    const tokenStart = offset
    const tokenEnd = offset + token.text.length
    offset = tokenEnd

    if (tokenEnd <= start || tokenStart >= end) {
      result.push({ type: token.type, text: token.text, matched: false })
      continue
    }

    const relStart = Math.max(0, start - tokenStart)
    const relEnd = Math.min(token.text.length, end - tokenStart)

    if (relStart > 0) {
      result.push({ type: token.type, text: token.text.slice(0, relStart), matched: false })
    }
    result.push({ type: token.type, text: token.text.slice(relStart, relEnd), matched: true })
    if (relEnd < token.text.length) {
      result.push({ type: token.type, text: token.text.slice(relEnd), matched: false })
    }
  }

  return result
}

export function splitTokensForMatches(tokens, ranges, activeRange = null) {
  if (!ranges?.length) return tokens.map(token => ({ ...token, matched: false }))

  const sorted = [...ranges]
    .filter(range => range.start < range.end)
    .sort((a, b) => a.start - b.start)

  const result = []
  let offset = 0

  for (const token of tokens) {
    const tokenStart = offset
    const tokenEnd = offset + token.text.length
    offset = tokenEnd

    const overlapping = sorted.filter(range => range.end > tokenStart && range.start < tokenEnd)
    if (!overlapping.length) {
      result.push({ type: token.type, text: token.text, matched: false })
      continue
    }

    let cursor = 0
    for (const range of overlapping) {
      const relStart = Math.max(cursor, range.start - tokenStart)
      const relEnd = Math.min(token.text.length, range.end - tokenStart)
      if (relStart > cursor) {
        result.push({ type: token.type, text: token.text.slice(cursor, relStart), matched: false })
      }
      if (relEnd > relStart) {
        const isActive = Boolean(
          activeRange && activeRange.start === range.start && activeRange.end === range.end,
        )
        result.push({
          type: token.type,
          text: token.text.slice(relStart, relEnd),
          matched: isActive ? 'active' : 'match',
        })
        cursor = relEnd
      }
    }

    if (cursor < token.text.length) {
      result.push({ type: token.type, text: token.text.slice(cursor), matched: false })
    }
  }

  return result
}
