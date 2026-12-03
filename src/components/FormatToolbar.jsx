import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered } from 'lucide-react'
import { insertBlock, insertLink, setSize, toggleLinePrefix, toggleWrap } from '../lib/textEdit'
import { cx } from './ui'

const btn =
  'grid h-9 w-9 place-items-center rounded-lg text-ink/80 transition hover:bg-soft hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald/70'
const sel =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-[13px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald/70'

/** Atajos del editor (Ctrl/⌘ + B y Ctrl/⌘ + I). Se pasan al onKeyDown del textarea. */
export function formatShortcuts(e) {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return
  const key = e.key.toLowerCase()
  if (key === 'b') {
    e.preventDefault()
    toggleWrap(e.currentTarget, '**')
  } else if (key === 'i') {
    e.preventDefault()
    toggleWrap(e.currentTarget, '*')
  }
}

export default function FormatToolbar({ textareaRef, blocks = [], className }) {
  const run = (fn) => () => textareaRef.current && fn(textareaRef.current)
  // onMouseDown evita que el botón le quite el foco (y la selección) al texto.
  const keep = (e) => e.preventDefault()

  const tool = (label, Icon, fn) => (
    <button key={label} type="button" aria-label={label} title={label} className={btn} onMouseDown={keep} onClick={run(fn)}>
      <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
    </button>
  )

  return (
    <div
      role="toolbar"
      aria-label="Formato del texto"
      className={cx('flex flex-wrap items-center gap-1 rounded-2xl border border-line bg-surface p-1.5', className)}
    >
      {tool('Negrita (Ctrl+B)', Bold, (ta) => toggleWrap(ta, '**'))}
      {tool('Cursiva (Ctrl+I)', Italic, (ta) => toggleWrap(ta, '*'))}
      <select
        aria-label="Tamaño de letra"
        title="Tamaño de letra: selecciona el texto y elige un tamaño"
        className={sel}
        value=""
        onChange={(e) => {
          if (e.target.value) run((ta) => setSize(ta, e.target.value))()
        }}
      >
        <option value="">Tamaño…</option>
        <option value="s">Pequeño</option>
        <option value="normal">Normal</option>
        <option value="g">Grande</option>
        <option value="xl">Muy grande</option>
      </select>
      <span className="mx-1 h-6 w-px bg-line" />
      {tool('Título', Heading2, (ta) => toggleLinePrefix(ta, '## ', { heading: true }))}
      {tool('Subtítulo', Heading3, (ta) => toggleLinePrefix(ta, '### ', { heading: true }))}
      {tool('Lista', List, (ta) => toggleLinePrefix(ta, '- '))}
      {tool('Lista numerada', ListOrdered, (ta) => toggleLinePrefix(ta, '1. '))}
      {tool('Enlace', Link2, insertLink)}
      <span className="mx-1 h-6 w-px bg-line" />
      <select
        aria-label="Insertar bloque"
        title="Bloques con el diseño de la plantilla"
        className={sel}
        value=""
        onChange={(e) => {
          if (e.target.value) run((ta) => insertBlock(ta, e.target.value))()
        }}
      >
        <option value="">Bloque…</option>
        {blocks.map((b) => (
          <option key={b.key} value={b.key}>{b.label}</option>
        ))}
      </select>
    </div>
  )
}
