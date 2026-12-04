import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../api/client'
import { useBlogs } from '../store'
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Textarea, slugify, useToast, Select } from '../components/ui'

const TONES = ['soft', 'cream', 'willow', 'custard']
const EMPTY = { name: '', slug: '', description: '', site_url: '', design: 'base', blog_repo: '', landing_repo: '', publish_branch: 'main'  }

export function NeedSite({ children }) {
  const { blogId } = useBlogs()
  if (blogId) return children
  return (
    <Empty
      title="Aún no tienes ningún sitio"
      action={<Link to="/sitios" className="rounded-full bg-emerald px-5 py-2.5 text-sm font-medium text-[#1B2A1E]">Crear mi primer sitio</Link>}
    >
      Un sitio agrupa tus artículos, proyectos, landing y páginas. Crea uno para empezar.
    </Empty>
  )
}

export default function Sites() {
  const { blogs, blogId, select, reload } = useBlogs()
  const toast = useToast()
  const [editing, setEditing] = useState(null) // null | {id?, ...campos}
  const [slugTouched, setSlugTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const open = (b) => {
    setError(null)
    setSlugTouched(!!b)
    setEditing(b ? { ...EMPTY, ...b, site_url: b.site_url || '',blog_repo: b.blog_repo || '', landing_repo: b.landing_repo || '' } : { ...EMPTY })
  }
  const set = (k, v) => setEditing((e) => ({ ...e, [k]: v }))

  const save = async () => {
    setSaving(true)
    setError(null)
    const body = {
      name: editing.name.trim(),
      slug: editing.slug.trim(),
      description: editing.description,
      site_url: editing.site_url.trim() || null,
      design: editing.design || 'base',
      blog_repo: editing.blog_repo.trim() || null,
      landing_repo: editing.landing_repo.trim() || null,
      publish_branch: editing.publish_branch.trim() || 'main',
    }
    try {
      const saved = editing.id ? await api.blogs.update(editing.id, body) : await api.blogs.create(body)
      await reload()
      if (!editing.id) select(saved.id)
      setEditing(null)
      toast(editing.id ? 'Sitio actualizado' : 'Sitio creado')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (b) => {
    if (!confirm(`¿Eliminar "${b.name}" con todos sus artículos, proyectos y páginas? No se puede deshacer.`)) return
    try {
      await api.blogs.remove(b.id)
      await reload()
      toast('Sitio eliminado')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sitios"
        description="Cada sitio tiene su propio contenido. La URL pública es la dirección final donde vivirá el sitio (por ejemplo, tu GitHub Pages)."
        actions={<Button onClick={() => open(null)}><Plus className="h-4 w-4" /> Nuevo sitio</Button>}
      />

      {blogs.length === 0 ? (
        <Empty title="Todavía no hay sitios" action={<Button onClick={() => open(null)}>Crear sitio</Button>}>
          Crea el primero para empezar a cargar contenido.
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {blogs.map((b, i) => (
            <Card key={b.id} tone={TONES[i % TONES.length]}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-semibold">{b.name}</h3>
                  <p className="text-xs opacity-70">/{b.slug}</p>
                </div>
                {b.id === blogId ? <Badge tone="green">Activo</Badge> : (
                  <Button size="sm" variant="dark" onClick={() => select(b.id)}>Usar</Button>
                )}
              </div>
              <p className="mt-3 line-clamp-3 min-h-[3.5rem] text-sm opacity-80">{b.description || 'Sin descripción.'}</p>
              {b.site_url ? (
                <a href={b.site_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-2 hover:underline">
                  {b.site_url.replace(/^https?:\/\//, '')} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="mt-3 text-sm font-medium text-rose-700 dark:text-rose-300">Falta la URL pública: sin ella el sitio no sabe su dirección real.</p>
              )}
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="soft" onClick={() => open(b)}><Pencil className="h-3.5 w-3.5" /> Editar</Button>
                <Button size="sm" variant="danger" onClick={() => remove(b)}><Trash2 className="h-3.5 w-3.5" /> Eliminar</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Editar sitio' : 'Nuevo sitio'}
        footer={
          <>
            <Button variant="soft" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button loading={saving} onClick={save} disabled={!editing?.name?.trim() || !editing?.slug?.trim()}>Guardar</Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            {error && <ErrorBox>{error}</ErrorBox>}
            <Field label="Nombre">
              <Input
                value={editing.name}
                onChange={(e) => {
                  set('name', e.target.value)
                  if (!slugTouched) set('slug', slugify(e.target.value))
                }}
                placeholder="Frontend Diary"
              />
            </Field>
            <Field label="Identificador (slug)" hint="Solo minúsculas, números y guiones.">
              <Input
                value={editing.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug', e.target.value)
                }}
                placeholder="frontend-diary"
              />
            </Field>
            <Field label="URL pública" hint="Ej. https://sunsytt.github.io — se usa para el sitemap, canonical y el enlace de la landing al blog.">
              <Input value={editing.site_url} onChange={(e) => set('site_url', e.target.value)} placeholder="https://usuario.github.io" />
            </Field>
            <Field label="Diseño del sitio" hint="Define cómo se ven el blog y la landing al generarlos.">
              <Select value={editing.design || 'base'} onChange={(e) => set('design', e.target.value)}>
                <option value="base">Base (diseño genérico)</option>
                <option value="journal">Journal (crema y morado)</option>
              </Select>
            </Field>
            <Field label="Repositorio del blog (GitHub Pages)" hint="Formato usuario/repositorio. Ej. sunsytt/sunsytt.github.io. El repo debe tener al menos un commit.">
              <Input value={editing.blog_repo} onChange={(e) => set('blog_repo', e.target.value)} placeholder="usuario/repositorio" />
            </Field>
            <Field label="Repositorio de la landing (GitHub Pages)" hint="Puede ser otro repositorio distinto al del blog.">
              <Input value={editing.landing_repo} onChange={(e) => set('landing_repo', e.target.value)} placeholder="usuario/repositorio" />
            </Field>
            <Field label="Rama de publicación" hint="La rama que sirve GitHub Pages (main, master o gh-pages).">
              <Input value={editing.publish_branch} onChange={(e) => set('publish_branch', e.target.value)} placeholder="main" />
            </Field>
            <Field label="Descripción">
              <Textarea value={editing.description} onChange={(e) => set('description', e.target.value)} />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
