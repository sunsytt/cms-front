import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { ArrowLeft, CalendarClock, Trash2 } from 'lucide-react'
import { api } from '../api/client'
import { useBlogs, useTemplates } from '../store'
import { themeVars } from '../lib/theme'
import FormatToolbar, { formatShortcuts } from '../components/FormatToolbar'
import {
  Button, Card, Counter, ErrorBox, Field, Input, PageHeader, Select, Spinner, Swatch, Tabs, Textarea,
  fmtWhen, slugify, toLocalInput, useToast,
} from '../components/ui'
import { NeedSite } from './Sites'

const today = () => new Date().toISOString().slice(0, 10)
const BLANK = {
  title: '', slug: '', description: '', body_markdown: '', hero_image_url: '', category: '',
  tagsText: '', pub_date: today(), updated_date: '', template_id: '',
  mode: 'draft', // draft | now | schedule
  scheduleLocal: '', origPublishAt: null,
}

export default function PostEditor() {
  return (
    <NeedSite>
      <Editor />
    </NeedSite>
  )
}

function Editor() {
  const { id } = useParams()
  const isNew = !id
  const { blog, blogId } = useBlogs()
  const { templates, options } = useTemplates()
  const nav = useNavigate()
  const toast = useToast()
  const textareaRef = useRef(null)
  const [form, setForm] = useState(BLANK)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [view, setView] = useState('write')

  useEffect(() => {
    if (isNew) return
    setLoading(true)
    api.posts
      .get(id)
      .then((p) =>
        setForm({
          ...BLANK, ...p,
          hero_image_url: p.hero_image_url || '',
          updated_date: p.updated_date || '',
          tagsText: p.tags.join(', '),
          template_id: p.template_id ?? '',
          mode: p.status === 'draft' ? 'draft' : p.status === 'scheduled' ? 'schedule' : 'now',
          scheduleLocal: p.status === 'scheduled' ? toLocalInput(p.publish_at) : '',
          origPublishAt: p.publish_at,
        }),
      )
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id, isNew])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  // Tema con el que se ve la vista previa: el del artículo, o el del sitio, o Clásico.
  const theme = useMemo(() => {
    const byId = (i) => templates.find((t) => t.id === Number(i))
    return (
      (form.template_id !== '' && byId(form.template_id)) ||
      (blog?.default_template_id && byId(blog.default_template_id)) ||
      templates.find((t) => t.slug === 'clasico') ||
      null
    )
  }, [templates, form.template_id, blog])
  const defaultTheme = templates.find((t) => t.id === blog?.default_template_id)
  const html = useMemo(
    () => DOMPurify.sanitize(marked.parse(form.body_markdown || '', { async: false })),
    [form.body_markdown],
  )

  const scheduleDate = form.scheduleLocal ? new Date(form.scheduleLocal) : null
  const scheduleOk = form.mode !== 'schedule' || (scheduleDate && scheduleDate > new Date())

  const save = async () => {
    setSaving(true)
    setError(null)
    let publish_at = null
    let pub_date = form.pub_date
    if (form.mode === 'schedule') {
      publish_at = scheduleDate.toISOString()
      pub_date = form.scheduleLocal.slice(0, 10) // la fecha que verá el lector es la de la publicación
    } else if (form.mode === 'now' && form.origPublishAt && new Date(form.origPublishAt) <= new Date()) {
      publish_at = form.origPublishAt // conserva cuándo salió si ya estaba programado y ya pasó
    }
    const body = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      description: form.description.trim(),
      body_markdown: form.body_markdown,
      hero_image_url: form.hero_image_url.trim() || null,
      category: form.category.trim(),
      tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      pub_date,
      updated_date: form.updated_date || null,
      draft: form.mode === 'draft',
      template_id: form.template_id === '' ? null : Number(form.template_id),
      publish_at,
    }
    try {
      if (isNew) {
        const created = await api.posts.create(blogId, body)
        toast(form.mode === 'schedule' ? 'Artículo programado' : 'Artículo creado')
        nav(`/articulos/${created.id}`, { replace: true })
      } else {
        const saved = await api.posts.update(id, body)
        setForm((f) => ({ ...f, origPublishAt: saved.publish_at, pub_date: saved.pub_date }))
        toast(form.mode === 'schedule' ? 'Programación guardada' : 'Cambios guardados')
      }
    } catch (e) {
      setError(e.message)
      window.scrollTo?.({ top: 0 })
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!confirm('¿Eliminar este artículo? No se puede deshacer.')) return
    try {
      await api.posts.remove(id)
      toast('Artículo eliminado')
      nav('/articulos')
    } catch (e) {
      setError(e.message)
    }
  }

  if (loading) return <Spinner />
  const valid =
    form.title.trim() && form.slug.trim() && form.category.trim() && form.description.length <= 160 && form.pub_date && scheduleOk

  return (
    <div className="space-y-6">
      <Link to="/articulos" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Artículos
      </Link>
      <PageHeader
        title={isNew ? 'Nuevo artículo' : 'Editar artículo'}
        actions={
          <>
            {!isNew && <Button variant="danger" onClick={remove}><Trash2 className="h-4 w-4" /> Eliminar</Button>}
            <Button loading={saving} disabled={!valid} onClick={save}>
              {form.mode === 'schedule' ? 'Guardar y programar' : 'Guardar'}
            </Button>
          </>
        }
      />
      {error && <ErrorBox>{error}</ErrorBox>}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="space-y-4">
              <Field label="Título">
                <Input
                  value={form.title}
                  onChange={(e) => {
                    set('title', e.target.value)
                    if (!slugTouched) set('slug', slugify(e.target.value))
                  }}
                />
              </Field>
              <Field label="Descripción" counter={<Counter value={form.description} max={160} />} hint="Aparece en Google y en las tarjetas. Máximo 160 caracteres: si pasa, el sitio no se puede generar.">
                <Textarea rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card
            title="Contenido"
            actions={<Tabs value={view} onChange={setView} options={[{ value: 'write', label: 'Escribir' }, { value: 'preview', label: 'Vista previa' }]} />}
          >
            {view === 'write' ? (
              <div className="space-y-3">
                <FormatToolbar textareaRef={textareaRef} blocks={options?.blocks || []} />
                <Textarea
                  ref={textareaRef}
                  aria-label="Contenido en Markdown"
                  rows={22}
                  className="font-mono text-[13px]"
                  placeholder="## Un subtítulo&#10;&#10;Escribe en Markdown o usa la barra de formato…"
                  value={form.body_markdown}
                  onKeyDown={formatShortcuts}
                  onChange={(e) => set('body_markdown', e.target.value)}
                />
                <p className="text-xs text-muted">
                  Negrita y cursiva se guardan como Markdown (<code>**así**</code>, <code>*así*</code>). El tamaño y los bloques usan
                  etiquetas HTML que entiende el blog; no las borres a mano.
                </p>
              </div>
            ) : (
              <div>
                <p className="mb-3 text-xs text-muted">
                  Vista previa con el tema <b>{theme?.name || '—'}</b>. Es aproximada: el resultado final lo genera Astro.
                </p>
                <div className="apv" style={themeVars(theme, options?.fonts)}>
                  <h1>{form.title || 'Título del artículo'}</h1>
                  <p className="apv-meta">{form.category || 'Categoría'} · {form.mode === 'schedule' && form.scheduleLocal ? form.scheduleLocal.slice(0, 10) : form.pub_date}</p>
                  {form.body_markdown.trim() ? (
                    <div dangerouslySetInnerHTML={{ __html: html }} />
                  ) : (
                    <p>Aún no hay contenido que mostrar.</p>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card tone="soft" title="Publicación">
            <Tabs
              compact
              value={form.mode}
              onChange={(v) => set('mode', v)}
              options={[{ value: 'draft', label: 'Borrador' }, { value: 'now', label: 'Publicar' }, { value: 'schedule', label: 'Programar' }]}
            />
            <div className="mt-4 space-y-4">
              {form.mode === 'schedule' ? (
                <>
                  <Field label="Fecha y hora de publicación" hint="En tu hora local.">
                    <Input type="datetime-local" min={toLocalInput(new Date().toISOString())} value={form.scheduleLocal} onChange={(e) => set('scheduleLocal', e.target.value)} />
                  </Field>
                  {form.scheduleLocal && !scheduleOk && <p className="text-xs font-medium text-rose-700 dark:text-rose-300">Elige una fecha y hora futuras.</p>}
                  <p className="flex gap-2 rounded-2xl bg-cream p-3 text-xs text-ink/80">
                    <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      A esa hora el CMS regenera el sitio solo (debe estar encendido). Subirlo a tu hosting sigue siendo manual por ahora.
                      {scheduleOk && scheduleDate && <> Saldrá el <b>{fmtWhen(scheduleDate.toISOString())}</b>.</>}
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <Field label="Fecha de publicación">
                    <Input type="date" value={form.pub_date} onChange={(e) => set('pub_date', e.target.value)} />
                  </Field>
                  <Field label="Última actualización" hint="Opcional.">
                    <Input type="date" value={form.updated_date} onChange={(e) => set('updated_date', e.target.value)} />
                  </Field>
                </>
              )}
            </div>
          </Card>

          <Card title="Tema">
            <Field label="Diseño de este artículo">
              <Select value={form.template_id} onChange={(e) => set('template_id', e.target.value)}>
                <option value="">Predeterminado del sitio{defaultTheme ? ` (${defaultTheme.name})` : ' (diseño original)'}</option>
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </Select>
            </Field>
            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
              <Swatch tokens={theme?.tokens} />
              <Link to="/plantillas" className="font-medium text-deep hover:underline">Editar plantillas</Link>
            </div>
          </Card>

          <Card title="Detalles">
            <div className="space-y-4">
              <Field label="Slug (URL)" hint="Cambiarlo cambia la dirección del artículo.">
                <Input value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value) }} />
              </Field>
              <Field label="Categoría">
                <Input value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="Frontend" />
              </Field>
              <Field label="Etiquetas" hint="Separadas por comas.">
                <Input value={form.tagsText} onChange={(e) => set('tagsText', e.target.value)} placeholder="astro, seo, html" />
              </Field>
              <Field label="Imagen de portada (URL)">
                <Input value={form.hero_image_url} onChange={(e) => set('hero_image_url', e.target.value)} placeholder="https://…" />
              </Field>
              {form.hero_image_url && (
                <img src={form.hero_image_url} alt="" className="max-h-40 w-full rounded-2xl object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
