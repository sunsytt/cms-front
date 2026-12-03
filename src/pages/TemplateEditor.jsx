import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Lock } from 'lucide-react'
import { api } from '../api/client'
import { useTemplates } from '../store'
import { HEX, themeVars } from '../lib/theme'
import { Button, Card, ErrorBox, Field, Input, PageHeader, Select, Spinner, Textarea, cx, useToast } from '../components/ui'

const COLORS = [
  ['background', 'Fondo del artículo'], ['surface', 'Fondo secundario (código, tablas)'], ['text', 'Texto'],
  ['muted', 'Texto secundario'], ['accent', 'Acento (viñetas, citas)'], ['link', 'Enlaces'], ['border', 'Bordes'],
]

function ColorField({ label, value, onChange, disabled }) {
  const [text, setText] = useState(value)
  useEffect(() => setText(value), [value])
  const valid = HEX.test(text)
  return (
    <div>
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label}: selector de color`}
          disabled={disabled}
          value={HEX.test(value) ? value : '#000000'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-surface p-1 disabled:cursor-not-allowed"
        />
        <Input
          aria-label={`${label}: código hexadecimal`}
          disabled={disabled}
          value={text}
          maxLength={7}
          className={cx('font-mono uppercase', !valid && 'border-rose-400 focus:border-rose-500 focus:ring-rose-300')}
          onChange={(e) => {
            const v = e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`
            setText(v)
            if (HEX.test(v)) onChange(v.toUpperCase())
          }}
        />
      </div>
    </div>
  )
}

function Range({ label, unit, value, onChange, limit, disabled }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-[13px] font-medium">
        {label}
        <span className="tabular-nums text-muted">{value}{unit}</span>
      </span>
      <input
        type="range" min={limit.min} max={limit.max} step={limit.step} value={value} disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[rgb(var(--emerald))]"
      />
    </label>
  )
}

const SAMPLE = `Así se ve un párrafo con **negrita**, *cursiva*, <span class="tam-g">texto grande</span> y [un enlace](#).`

export default function TemplateEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const { options, reload } = useTemplates()
  const [tpl, setTpl] = useState(null)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    setTpl(null)
    api.templates.get(id).then(setTpl).catch((e) => setError(e.message))
  }, [id])

  if (error && !tpl) return <ErrorBox>{error}</ErrorBox>
  if (!tpl || !options) return <Spinner />

  const locked = tpl.is_builtin
  const edit = (patch) => { setTpl((t) => ({ ...t, ...patch })); setDirty(true) }
  const setToken = (k, v) => edit({ tokens: { ...tpl.tokens, [k]: v } })
  const setBlock = (key, field, v) => edit({ blocks: { ...tpl.blocks, [key]: { ...tpl.blocks[key], [field]: v } } })

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const saved = await api.templates.update(tpl.id, { name: tpl.name, description: tpl.description, tokens: tpl.tokens, blocks: tpl.blocks })
      setTpl(saved)
      setDirty(false)
      await reload()
      toast('Plantilla guardada')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const fonts = options.fonts
  const lim = options.limits

  return (
    <div className="space-y-6">
      <Link to="/plantillas" onClick={(e) => dirty && !confirm('Tienes cambios sin guardar. ¿Salir?') && e.preventDefault()} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Plantillas
      </Link>
      <PageHeader
        title={tpl.name}
        description={locked ? undefined : 'Los cambios se ven al instante en la vista previa. Se aplican a los artículos al guardar y volver a generar el sitio.'}
        actions={!locked && <Button loading={saving} disabled={!dirty || !tpl.name.trim()} onClick={save}>{dirty ? 'Guardar cambios' : 'Guardado'}</Button>}
      />
      {locked && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-cream px-4 py-3 text-sm">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Esta plantilla viene incluida y no se puede modificar. Vuelve a <b>Plantillas</b> y usa <b>Duplicar para editar</b>.</p>
        </div>
      )}
      {error && <ErrorBox>{error}</ErrorBox>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <Card title="General">
            <div className="space-y-4">
              <Field label="Nombre"><Input disabled={locked} value={tpl.name} onChange={(e) => edit({ name: e.target.value })} /></Field>
              <Field label="Descripción"><Textarea rows={2} disabled={locked} value={tpl.description} onChange={(e) => edit({ description: e.target.value })} /></Field>
            </div>
          </Card>

          <Card title="Colores">
            <div className="grid gap-4 sm:grid-cols-2">
              {COLORS.map(([k, label]) => (
                <ColorField key={k} label={label} disabled={locked} value={tpl.tokens[k]} onChange={(v) => setToken(k, v)} />
              ))}
            </div>
          </Card>

          <Card title="Tipografía y medidas">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Fuente de los títulos">
                <Select disabled={locked} value={tpl.tokens.heading_font} onChange={(e) => setToken('heading_font', e.target.value)}>
                  {fonts.map((f) => <option key={f.name}>{f.name}</option>)}
                </Select>
              </Field>
              <Field label="Fuente del texto">
                <Select disabled={locked} value={tpl.tokens.body_font} onChange={(e) => setToken('body_font', e.target.value)}>
                  {fonts.map((f) => <option key={f.name}>{f.name}</option>)}
                </Select>
              </Field>
              <Range label="Tamaño base de letra" unit=" px" disabled={locked} limit={lim.base_size} value={tpl.tokens.base_size} onChange={(v) => setToken('base_size', v)} />
              <Range label="Interlineado" unit="" disabled={locked} limit={lim.line_height} value={tpl.tokens.line_height} onChange={(v) => setToken('line_height', Math.round(v * 100) / 100)} />
              <Range label="Ancho del texto" unit=" caracteres" disabled={locked} limit={lim.content_width} value={tpl.tokens.content_width} onChange={(v) => setToken('content_width', v)} />
              <Range label="Redondeo de esquinas" unit=" px" disabled={locked} limit={lim.radius} value={tpl.tokens.radius} onChange={(v) => setToken('radius', v)} />
            </div>
          </Card>

          <Card title="Bloques" description="Cajas que insertas desde la barra del editor. Cada una tiene su propio color de fondo y de borde.">
            <div className="space-y-4">
              {options.blocks.map((b) => (
                <div key={b.key} className="rounded-2xl border border-line bg-soft/40 p-4">
                  <p className="mb-3 text-sm font-semibold">{b.label}</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <ColorField label="Fondo" disabled={locked} value={tpl.blocks[b.key].bg} onChange={(v) => setBlock(b.key, 'bg', v)} />
                    <ColorField label="Borde" disabled={locked} value={tpl.blocks[b.key].border} onChange={(v) => setBlock(b.key, 'border', v)} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="min-w-0">
          <div className="xl:sticky xl:top-0">
            <p className="mb-2 text-sm font-medium">Vista previa</p>
            <div className="apv" style={themeVars(tpl, fonts)}>
              <h1>Cómo se ve un artículo</h1>
              <p className="apv-meta">Frontend · 21 de septiembre de 2026</p>
              <p dangerouslySetInnerHTML={{ __html: SAMPLE.replace(/\*\*(.+?)\*\*/, '<strong>$1</strong>').replace(/\*(.+?)\*/, '<em>$1</em>').replace(/\[(.+?)\]\(#\)/, '<a href="#">$1</a>') }} />
              <h2>Un subtítulo</h2>
              <p>Los bloques ayudan a destacar ideas dentro del texto.</p>
              {options.blocks.map((b) => (
                <aside key={b.key} className={`bloque bloque-${b.key}`}>
                  <p>{b.key === 'cita' ? 'Una cita destacada para resaltar una idea importante.' : <><strong>{b.label}:</strong> contenido del bloque.</>}</p>
                </aside>
              ))}
              <ul><li>Un elemento de lista</li><li>Otro elemento</li></ul>
              <blockquote>Una cita en el texto.</blockquote>
              <p>Código en línea: <code>npm run build</code></p>
              <pre><code>{'const saludo = "hola"'}</code></pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
