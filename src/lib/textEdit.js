// Edición del texto Markdown dentro de un <textarea>, conservando "deshacer" (Ctrl+Z) cuando el navegador lo permite.

function replaceRange(ta, start, end, text, selStart, selEnd) {
  ta.focus()
  ta.setSelectionRange(start, end)
  let done = false
  try {
    done = document.execCommand('insertText', false, text)
  } catch {
    done = false
  }
  if (!done) {
    ta.setRangeText(text, start, end, 'end')
    ta.dispatchEvent(new Event('input', { bubbles: true }))
  }
  ta.setSelectionRange(selStart ?? start + text.length, selEnd ?? start + text.length)
}

/** Negrita (**) o cursiva (*): envuelve la selección, o la desenvuelve si ya estaba envuelta. */
export function toggleWrap(ta, marker, placeholder = 'texto') {
  const { selectionStart: a, selectionEnd: b, value: v } = ta
  const sel = v.slice(a, b)
  const m = marker.length
  const single = marker === '*'
  const notPartOfBold = (i) => !single || v[i] !== '*'

  if (sel.length >= 2 * m && sel.startsWith(marker) && sel.endsWith(marker) && (!single || (!sel.startsWith('**') && !sel.endsWith('**')))) {
    const inner = sel.slice(m, sel.length - m)
    return replaceRange(ta, a, b, inner, a, a + inner.length)
  }
  if (v.slice(a - m, a) === marker && v.slice(b, b + m) === marker && notPartOfBold(a - m - 1) && notPartOfBold(b + m)) {
    return replaceRange(ta, a - m, b + m, sel, a - m, a - m + sel.length)
  }
  const text = sel || placeholder
  replaceRange(ta, a, b, marker + text + marker, a + m, a + m + text.length)
}

const SIZE_OPEN = /<span class="tam-(?:s|g|xl)">$/
const SIZE_FULL = /^<span class="tam-(?:s|g|xl)">([\s\S]*)<\/span>$/

/** Tamaño de letra: s | g | xl | normal. Se guarda como <span class="tam-…"> (el blog define esas clases). */
export function setSize(ta, size) {
  const { selectionStart: a, selectionEnd: b, value: v } = ta
  const sel = v.slice(a, b)
  let start = a
  let end = b
  let inner = sel

  const full = sel.match(SIZE_FULL)
  const open = v.slice(0, a).match(SIZE_OPEN)
  if (full) {
    inner = full[1]
  } else if (open && v.slice(b, b + 7) === '</span>') {
    start = a - open[0].length
    end = b + 7
  }
  if (size === 'normal') {
    if (start === a && end === b && !full) return
    return replaceRange(ta, start, end, inner, start, start + inner.length)
  }
  const text = inner || 'texto'
  const prefix = `<span class="tam-${size}">`
  replaceRange(ta, start, end, `${prefix}${text}</span>`, start + prefix.length, start + prefix.length + text.length)
}

/** Antepone/quita un prefijo en cada línea de la selección (títulos, listas). */
export function toggleLinePrefix(ta, prefix, { heading = false } = {}) {
  const { selectionStart: a, selectionEnd: b, value: v } = ta
  const start = v.lastIndexOf('\n', a - 1) + 1
  const nl = v.indexOf('\n', b)
  const end = nl === -1 ? v.length : nl
  const lines = v.slice(start, end).split('\n')
  const allHave = lines.every((l) => l.startsWith(prefix))
  const next = lines
    .map((l) => {
      const bare = heading ? l.replace(/^#{1,6}\s+/, '') : l.replace(prefix, '')
      return allHave ? bare : prefix + (heading ? bare : l)
    })
    .join('\n')
  replaceRange(ta, start, end, next, start, start + next.length)
}

export function insertLink(ta) {
  const { selectionStart: a, selectionEnd: b, value: v } = ta
  const label = v.slice(a, b) || 'texto del enlace'
  const text = `[${label}](https://)`
  const urlStart = a + label.length + 3
  replaceRange(ta, a, b, text, urlStart, urlStart + 8)
}

const BLOCK_LABEL = { nota: 'Nota', consejo: 'Consejo', advertencia: 'Advertencia', cita: null }

/** Inserta un bloque (Nota, Consejo, Advertencia, Cita). Si hay texto seleccionado, queda dentro del bloque. */
export function insertBlock(ta, kind) {
  const { selectionStart: a, selectionEnd: b, value: v } = ta
  const label = BLOCK_LABEL[kind]
  const body = v.slice(a, b) || (label ? `**${label}:** escribe aquí` : 'Escribe aquí la cita')
  const lead = a === 0 || v.slice(0, a).endsWith('\n\n') ? '' : v.slice(0, a).endsWith('\n') ? '\n' : '\n\n'
  const open = `<aside class="bloque bloque-${kind}">\n\n`
  const text = `${lead}${open}${body}\n\n</aside>\n\n`
  const bodyStart = a + lead.length + open.length
  replaceRange(ta, a, b, text, bodyStart, bodyStart + body.length)
}
