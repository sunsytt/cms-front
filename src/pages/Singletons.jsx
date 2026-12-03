import { useEffect, useState } from 'react'
import { api, orNull } from '../api/client'
import { useBlogs } from '../store'
import { Badge, Button, Card, Counter, ErrorBox, Field, Input, ObjectList, PageHeader, Spinner, StringList, Textarea, useToast } from '../components/ui'
import { NeedSite } from './Sites'

const clean = (list) => list.map((s) => s.trim()).filter(Boolean)
/** Quita filas totalmente vacías de una lista de objetos. */
const rows = (list, keys) => list.filter((r) => keys.some((k) => String(r[k] ?? '').trim()))

/**
 * Editor genérico para contenido de "una sola página por sitio" (landing, sobre mí, contacto).
 * Si todavía no existe en el CMS (404) se muestra el formulario vacío.
 */
function SingletonEditor({ title, description, load, save, blank, toBody, children }) {
  const { blogId } = useBlogs()
  const toast = useToast()
  const [form, setForm] = useState(null)
  const [exists, setExists] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    setForm(null)
    setError(null)
    orNull(load(blogId))
      .then((d) => {
        if (!alive) return
        setExists(!!d)
        setForm({ ...blank, ...(d || {}) })
      })
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blogId])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const onSave = async () => {
    setSaving(true)
    setError(null)
    try {
      const saved = await save(blogId, toBody(form))
      setForm({ ...blank, ...saved })
      setExists(true)
      toast('Cambios guardados')
    } catch (e) {
      setError(e.message)
      toast('No se pudo guardar', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            {form && <Badge tone={exists ? 'green' : 'yellow'}>{exists ? 'Guardado en el CMS' : 'Aún sin contenido'}</Badge>}
            <Button loading={saving} disabled={!form} onClick={onSave}>Guardar cambios</Button>
          </>
        }
      />
      {error && <ErrorBox>{error}</ErrorBox>}
      {!form && !error && <Spinner />}
      {form && <div className="space-y-6">{children(form, set)}</div>}
    </div>
  )
}

/* ------------------------------------------------------------------ Landing */
const LANDING_BLANK = {
  site_title: '', meta_description: '', hero_title: '', hero_text: '', hero_primary_label: '', hero_secondary_label: '',
  about_title: 'Sobre mí', about_paragraphs: [], contact_title: 'Contacto', contact_text: '', footer_text: '',
  tech_groups: [], timeline_entries: [], links: [],
}

export function LandingPage() {
  return (
    <NeedSite>
      <SingletonEditor
        title="Landing"
        description="La página de presentación que enlaza a tu blog. El diseño lo da la plantilla; aquí solo editas los textos."
        blank={LANDING_BLANK}
        load={api.landing.get}
        save={api.landing.save}
        toBody={(f) => ({
          site_title: f.site_title.trim(),
          meta_description: f.meta_description,
          hero_title: f.hero_title.trim(),
          hero_text: f.hero_text,
          hero_primary_label: f.hero_primary_label,
          hero_secondary_label: f.hero_secondary_label,
          about_title: f.about_title || 'Sobre mí',
          about_paragraphs: clean(f.about_paragraphs),
          contact_title: f.contact_title || 'Contacto',
          contact_text: f.contact_text,
          footer_text: f.footer_text,
          tech_groups: rows(f.tech_groups, ['name']).map((g) => ({ name: g.name.trim(), is_learning_now: !!g.is_learning_now, items: clean(g.items || []) })),
          timeline_entries: rows(f.timeline_entries, ['date_label', 'title']),
          links: rows(f.links, ['label', 'url']).map((l) => ({ ...l, detail: l.detail?.trim() || null })),
        })}
      >
        {(f, set) => (
          <>
            <Card tone="soft" title="Datos generales (SEO)">
              <div className="space-y-4">
                <Field label="Título del sitio"><Input value={f.site_title} onChange={(e) => set('site_title', e.target.value)} /></Field>
                <Field label="Descripción para buscadores" counter={<Counter value={f.meta_description} max={300} />}>
                  <Textarea rows={2} value={f.meta_description} onChange={(e) => set('meta_description', e.target.value)} />
                </Field>
              </div>
            </Card>
            <Card title="Portada">
              <div className="space-y-4">
                <Field label="Título principal"><Input value={f.hero_title} onChange={(e) => set('hero_title', e.target.value)} /></Field>
                <Field label="Texto de apoyo"><Textarea value={f.hero_text} onChange={(e) => set('hero_text', e.target.value)} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Botón principal"><Input value={f.hero_primary_label} onChange={(e) => set('hero_primary_label', e.target.value)} /></Field>
                  <Field label="Botón secundario"><Input value={f.hero_secondary_label} onChange={(e) => set('hero_secondary_label', e.target.value)} /></Field>
                </div>
              </div>
            </Card>
            <Card title="Sobre mí">
              <div className="space-y-4">
                <Field label="Título de la sección"><Input value={f.about_title} onChange={(e) => set('about_title', e.target.value)} /></Field>
                <Field label="Párrafos"><StringList multiline items={f.about_paragraphs} onChange={(v) => set('about_paragraphs', v)} addLabel="Agregar párrafo" /></Field>
              </div>
            </Card>
            <Card title="Tecnologías" description="Grupos de tecnologías. Marca “Aprendiendo ahora” para resaltar un grupo.">
              <ObjectList
                items={f.tech_groups}
                onChange={(v) => set('tech_groups', v)}
                newItem={() => ({ name: '', is_learning_now: false, items: [] })}
                addLabel="Agregar grupo"
                itemTitle={(g, i) => g.name || `Grupo ${i + 1}`}
                fields={[
                  { key: 'name', label: 'Nombre del grupo', wide: true },
                  { key: 'is_learning_now', label: 'Aprendiendo ahora', type: 'bool' },
                  { key: 'items', label: 'Tecnologías', type: 'strings', addLabel: 'Agregar tecnología' },
                ]}
              />
            </Card>
            <Card title="Trayectoria">
              <ObjectList
                items={f.timeline_entries}
                onChange={(v) => set('timeline_entries', v)}
                newItem={() => ({ date_label: '', title: '', description: '' })}
                addLabel="Agregar hito"
                itemTitle={(t, i) => t.title || `Hito ${i + 1}`}
                fields={[
                  { key: 'date_label', label: 'Fecha o periodo', placeholder: '2026' },
                  { key: 'title', label: 'Título' },
                  { key: 'description', label: 'Descripción', type: 'textarea' },
                ]}
              />
            </Card>
            <Card title="Contacto y enlaces">
              <div className="space-y-4">
                <Field label="Título de la sección"><Input value={f.contact_title} onChange={(e) => set('contact_title', e.target.value)} /></Field>
                <Field label="Texto"><Textarea value={f.contact_text} onChange={(e) => set('contact_text', e.target.value)} /></Field>
                <ObjectList
                  items={f.links}
                  onChange={(v) => set('links', v)}
                  newItem={() => ({ label: '', url: '', detail: '' })}
                  addLabel="Agregar enlace"
                  itemTitle={(l, i) => l.label || `Enlace ${i + 1}`}
                  fields={[
                    { key: 'label', label: 'Texto' },
                    { key: 'url', label: 'URL', placeholder: 'https://… o mailto:…' },
                    { key: 'detail', label: 'Detalle (opcional)', wide: true },
                  ]}
                />
              </div>
            </Card>
            <Card title="Pie de página">
              <Field label="Texto"><Input value={f.footer_text} onChange={(e) => set('footer_text', e.target.value)} /></Field>
            </Card>
          </>
        )}
      </SingletonEditor>
    </NeedSite>
  )
}

/* ------------------------------------------------------------------ Sobre mí */
const ABOUT_BLANK = {
  meta_description: '', title: 'Sobre mí', intro_paragraphs: [], timeline_title: 'Línea de tiempo',
  timeline: [], learning_title: 'Aprendiendo ahora', learning_now: [],
}

export function AboutPage() {
  return (
    <NeedSite>
      <SingletonEditor
        title="Sobre mí"
        description="La página “Sobre mí” del blog."
        blank={ABOUT_BLANK}
        load={api.about.get}
        save={api.about.save}
        toBody={(f) => ({
          meta_description: f.meta_description,
          title: f.title || 'Sobre mí',
          intro_paragraphs: clean(f.intro_paragraphs),
          timeline_title: f.timeline_title,
          timeline: rows(f.timeline, ['date_label', 'title']),
          learning_title: f.learning_title,
          learning_now: clean(f.learning_now),
        })}
      >
        {(f, set) => (
          <>
            <Card tone="soft" title="Datos generales (SEO)">
              <div className="space-y-4">
                <Field label="Título de la página"><Input value={f.title} onChange={(e) => set('title', e.target.value)} /></Field>
                <Field label="Descripción para buscadores" counter={<Counter value={f.meta_description} max={160} />} hint="Máximo 160 caracteres.">
                  <Textarea rows={2} value={f.meta_description} onChange={(e) => set('meta_description', e.target.value)} />
                </Field>
              </div>
            </Card>
            <Card title="Presentación">
              <Field label="Párrafos"><StringList multiline items={f.intro_paragraphs} onChange={(v) => set('intro_paragraphs', v)} addLabel="Agregar párrafo" /></Field>
            </Card>
            <Card title="Línea de tiempo">
              <div className="space-y-4">
                <Field label="Título de la sección"><Input value={f.timeline_title} onChange={(e) => set('timeline_title', e.target.value)} /></Field>
                <ObjectList
                  items={f.timeline}
                  onChange={(v) => set('timeline', v)}
                  newItem={() => ({ date_label: '', title: '', description: '' })}
                  addLabel="Agregar hito"
                  itemTitle={(t, i) => t.title || `Hito ${i + 1}`}
                  fields={[
                    { key: 'date_label', label: 'Fecha o periodo' },
                    { key: 'title', label: 'Título' },
                    { key: 'description', label: 'Descripción', type: 'textarea' },
                  ]}
                />
              </div>
            </Card>
            <Card title="Aprendiendo ahora">
              <div className="space-y-4">
                <Field label="Título de la sección"><Input value={f.learning_title} onChange={(e) => set('learning_title', e.target.value)} /></Field>
                <StringList items={f.learning_now} onChange={(v) => set('learning_now', v)} addLabel="Agregar tema" />
              </div>
            </Card>
          </>
        )}
      </SingletonEditor>
    </NeedSite>
  )
}

/* ------------------------------------------------------------------ Contacto */
const CONTACT_BLANK = { meta_description: '', title: 'Contacto', intro: '', links_intro: '', links: [] }

export function ContactPage() {
  return (
    <NeedSite>
      <SingletonEditor
        title="Contacto"
        description="La página “Contacto” del blog. El formulario visual es parte de la plantilla; aquí editas los textos y enlaces."
        blank={CONTACT_BLANK}
        load={api.contact.get}
        save={api.contact.save}
        toBody={(f) => ({
          meta_description: f.meta_description,
          title: f.title || 'Contacto',
          intro: f.intro,
          links_intro: f.links_intro,
          links: rows(f.links, ['label', 'url']),
        })}
      >
        {(f, set) => (
          <>
            <Card tone="soft" title="Datos generales (SEO)">
              <div className="space-y-4">
                <Field label="Título de la página"><Input value={f.title} onChange={(e) => set('title', e.target.value)} /></Field>
                <Field label="Descripción para buscadores" counter={<Counter value={f.meta_description} max={160} />}>
                  <Textarea rows={2} value={f.meta_description} onChange={(e) => set('meta_description', e.target.value)} />
                </Field>
              </div>
            </Card>
            <Card title="Contenido">
              <div className="space-y-4">
                <Field label="Texto de introducción"><Textarea value={f.intro} onChange={(e) => set('intro', e.target.value)} /></Field>
                <Field label="Texto sobre los enlaces" counter={<Counter value={f.links_intro} max={200} />}>
                  <Input value={f.links_intro} onChange={(e) => set('links_intro', e.target.value)} />
                </Field>
              </div>
            </Card>
            <Card title="Enlaces">
              <ObjectList
                items={f.links}
                onChange={(v) => set('links', v)}
                newItem={() => ({ label: '', url: '' })}
                addLabel="Agregar enlace"
                itemTitle={(l, i) => l.label || `Enlace ${i + 1}`}
                fields={[
                  { key: 'label', label: 'Texto' },
                  { key: 'url', label: 'URL', placeholder: 'https://…' },
                ]}
              />
            </Card>
          </>
        )}
      </SingletonEditor>
    </NeedSite>
  )
}
