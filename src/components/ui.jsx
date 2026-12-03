import { createContext, forwardRef, useCallback, useContext, useEffect, useState } from 'react'
import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Loader2, Plus, Trash2, X } from 'lucide-react'

export const cx = (...c) => c.filter(Boolean).join(' ')

/* ------------------------------------------------------------------ Botones */
const BTN = {
  primary: 'bg-emerald text-[#1B2A1E] hover:brightness-95 shadow-sm',
  dark: 'bg-ink text-surface hover:opacity-90',
  soft: 'bg-surface border border-line text-ink hover:bg-soft',
  ghost: 'text-muted hover:bg-soft hover:text-ink',
  danger: 'bg-surface border border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950',
}

export function Button({ variant = 'primary', size = 'md', loading, className, children, ...props }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald/70 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'px-3.5 py-1.5 text-[13px]' : 'px-5 py-2.5 text-sm',
        BTN[variant],
        className,
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}

export function IconButton({ label, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cx(
        'grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-soft hover:text-ink disabled:opacity-30',
        className,
      )}
    >
      {children}
    </button>
  )
}

/* ------------------------------------------------------------------ Formularios */
export const inputCls =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/50'

export function Field({ label, hint, counter, className, children }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium text-ink">{label}</span>
        {counter}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export const Select = ({ children, ...props }) => (
  <select {...props} className={cx(inputCls, props.className)}>
    {children}
  </select>
)
export const Input = (props) => <input {...props} className={cx(inputCls, props.className)} />
export const Textarea = forwardRef(function Textarea({ rows = 3, ...props }, ref) {
  return <textarea ref={ref} rows={rows} {...props} className={cx(inputCls, 'resize-y leading-6', props.className)} />
})

export function Counter({ value = '', max }) {
  const n = value.length
  return (
    <span className={cx('text-xs tabular-nums', n > max ? 'font-semibold text-rose-600' : 'text-muted')}>
      {n}/{max}
    </span>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-sm text-ink"
    >
      <span className={cx('relative h-6 w-11 rounded-full transition', checked ? 'bg-emerald' : 'bg-line')}>
        <span
          className={cx(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </span>
      {label}
    </button>
  )
}

/** Pestañas en forma de píldora (la activa en negro, como en la referencia). */
export function Tabs({ value, onChange, options, compact }) {
  return (
    <div className={compact ? 'grid grid-flow-col auto-cols-fr gap-1.5' : 'flex flex-wrap gap-2'}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-full py-1.5 text-sm font-medium transition',
            compact ? 'px-2 text-[13px]' : 'px-4',
            value === o.value ? 'bg-ink text-surface shadow' : 'bg-soft text-muted hover:text-ink',
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="ml-1.5 opacity-60">{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ Contenedores */
export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[26px] font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

const TONES = {
  white: 'bg-surface border border-line',
  soft: 'bg-soft',
  cream: 'bg-cream',
  custard: 'bg-custard',
  willow: 'bg-willow',
  emerald: 'bg-emerald text-[#1B2A1E]',
}

export function Card({ tone = 'white', title, description, actions, className, children }) {
  return (
    <section className={cx('rounded-3xl p-5 sm:p-6', TONES[tone], className)}>
      {(title || actions) && (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-base font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}

export function Badge({ tone = 'soft', children }) {
  const t = {
    soft: 'bg-soft text-deep',
    green: 'bg-emerald/25 text-deep',
    yellow: 'bg-custard/60 text-[#4a4410] dark:text-[#f1e9a8]',
    red: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    gray: 'bg-line text-muted',
  }[tone]
  return <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', t)}>{children}</span>
}

export function Empty({ title, children, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-soft/50 px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  )
}

export function Spinner({ label = 'Cargando…' }) {
  return (
    <div className="flex items-center gap-2 py-10 text-sm text-muted">
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  )
}

export function ErrorBox({ children }) {
  return (
    <div className="flex items-start gap-2.5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-3xl bg-surface shadow-shell"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="font-semibold">{title}</h3>
          <IconButton label="Cerrar" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ Listas editables */
const move = (arr, i, d) => {
  const j = i + d
  if (j < 0 || j >= arr.length) return arr
  const next = [...arr]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

function RowTools({ i, n, onMove, onRemove }) {
  return (
    <div className="flex shrink-0 items-center">
      <IconButton label="Subir" disabled={i === 0} onClick={() => onMove(-1)}>
        <ArrowUp className="h-4 w-4" />
      </IconButton>
      <IconButton label="Bajar" disabled={i === n - 1} onClick={() => onMove(1)}>
        <ArrowDown className="h-4 w-4" />
      </IconButton>
      <IconButton label="Quitar" onClick={onRemove} className="hover:text-rose-600">
        <Trash2 className="h-4 w-4" />
      </IconButton>
    </div>
  )
}

/** Lista de textos (párrafos, tecnologías, etc.). `multiline` usa un área de texto por elemento. */
export function StringList({ items, onChange, multiline, addLabel = 'Agregar', placeholder }) {
  const set = (i, v) => onChange(items.map((x, k) => (k === i ? v : x)))
  return (
    <div className="space-y-2">
      {items.map((v, i) => (
        <div key={i} className="flex items-start gap-1">
          {multiline ? (
            <Textarea rows={3} value={v} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} />
          ) : (
            <Input value={v} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} />
          )}
          <RowTools
            i={i}
            n={items.length}
            onMove={(d) => onChange(move(items, i, d))}
            onRemove={() => onChange(items.filter((_, k) => k !== i))}
          />
        </div>
      ))}
      <Button type="button" variant="soft" size="sm" onClick={() => onChange([...items, ''])}>
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </Button>
    </div>
  )
}

/**
 * Lista de objetos. fields: [{ key, label, type: 'text'|'textarea'|'bool'|'strings', placeholder, wide }]
 */
export function ObjectList({ items, onChange, fields, newItem, addLabel = 'Agregar', itemTitle }) {
  const setField = (i, key, val) => onChange(items.map((x, k) => (k === i ? { ...x, [key]: val } : x)))
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-2xl border border-line bg-soft/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">
              {itemTitle ? itemTitle(item, i) : `Elemento ${i + 1}`}
            </span>
            <RowTools
              i={i}
              n={items.length}
              onMove={(d) => onChange(move(items, i, d))}
              onRemove={() => onChange(items.filter((_, k) => k !== i))}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className={cx((f.wide || f.type === 'textarea' || f.type === 'strings') && 'sm:col-span-2')}>
                {f.type === 'bool' ? (
                  <Toggle checked={!!item[f.key]} onChange={(v) => setField(i, f.key, v)} label={f.label} />
                ) : f.type === 'strings' ? (
                  <Field label={f.label}>
                    <StringList
                      items={item[f.key] || []}
                      onChange={(v) => setField(i, f.key, v)}
                      placeholder={f.placeholder}
                      addLabel={f.addLabel}
                    />
                  </Field>
                ) : (
                  <Field label={f.label}>
                    {f.type === 'textarea' ? (
                      <Textarea value={item[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => setField(i, f.key, e.target.value)} />
                    ) : (
                      <Input value={item[f.key] ?? ''} placeholder={f.placeholder} onChange={(e) => setField(i, f.key, e.target.value)} />
                    )}
                  </Field>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
      <Button type="button" variant="soft" size="sm" onClick={() => onChange([...items, newItem()])}>
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </Button>
    </div>
  )
}

/* ------------------------------------------------------------------ Avisos */
const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((message, kind = 'ok') => {
    const id = Math.random()
    setItems((x) => [...x, { id, message, kind }])
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), kind === 'error' ? 7000 : 3500)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(24rem,calc(100vw-2.5rem))] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={cx(
              'pointer-events-auto flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm shadow-shell',
              t.kind === 'error' ? 'bg-rose-600 text-white' : 'bg-ink text-surface',
            )}
          >
            {t.kind === 'error' ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />}
            <span className="break-words">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

/* ------------------------------------------------------------------ Datos */
export function useLoad(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, loading: true, error: null }))
    fn()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((e) => alive && setState({ data: null, loading: false, error: e.message }))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return { ...state, reload: () => setTick((t) => t + 1) }
}

export const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

/** Fecha y hora local para <input type="datetime-local"> a partir de un ISO. */
export const toLocalInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export const fmtWhen = (iso) =>
  iso ? new Date(iso).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

/** Muestra de una plantilla: fondo, texto y acento. */
export function Swatch({ tokens, className }) {
  if (!tokens) return null
  return (
    <span className={cx('inline-flex overflow-hidden rounded-full border border-line', className)} aria-hidden="true">
      {[tokens.background, tokens.text, tokens.accent, tokens.link].map((c, i) => (
        <span key={i} className="h-4 w-4" style={{ background: c }} />
      ))}
    </span>
  )
}
