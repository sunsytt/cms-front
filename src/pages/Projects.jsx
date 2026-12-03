import { useState } from 'react'
import { ExternalLink, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { api } from '../api/client'
import { useBlogs } from '../store'
import { Badge, Button, Card, Empty, ErrorBox, Field, Input, Modal, PageHeader, Spinner, StringList, Textarea, Toggle, useLoad, useToast } from '../components/ui'
import { NeedSite } from './Sites'

const BLANK = { title: '', description: '', image_url: '', technologies: [], role: '', learnings: '', repo_url: '', featured: false, position: 0 }
const TONES = ['soft', 'cream', 'willow', 'custard']

export default function Projects() {
  return (
    <NeedSite>
      <List />
    </NeedSite>
  )
}

function List() {
  const { blogId } = useBlogs()
  const toast = useToast()
  const { data, loading, error, reload } = useLoad(() => api.projects.list(blogId), [blogId])
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState(null)

  const items = [...(data || [])].sort((a, b) => a.position - b.position || a.id - b.id)
  const open = (p) => {
    setFormError(null)
    setEditing(p ? { ...BLANK, ...p, image_url: p.image_url || '', repo_url: p.repo_url || '' } : { ...BLANK, position: items.length })
  }
  const set = (k, v) => setEditing((e) => ({ ...e, [k]: v }))

  const save = async () => {
    setSaving(true)
    setFormError(null)
    const body = {
      title: editing.title.trim(),
      description: editing.description.trim(),
      image_url: editing.image_url.trim() || null,
      technologies: editing.technologies.map((t) => t.trim()).filter(Boolean),
      role: editing.role,
      learnings: editing.learnings,
      repo_url: editing.repo_url.trim() || null,
      featured: editing.featured,
      position: Number(editing.position) || 0,
    }
    try {
      if (editing.id) await api.projects.update(editing.id, body)
      else await api.projects.create(blogId, body)
      setEditing(null)
      reload()
      toast('Proyecto guardado')
    } catch (e) {
      setFormError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (p) => {
    if (!confirm(`¿Eliminar "${p.title}"?`)) return
    try {
      await api.projects.remove(p.id)
      reload()
      toast('Proyecto eliminado')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Proyectos"
        description="Los destacados salen en la página de inicio del blog; todos aparecen en la página de proyectos."
        actions={<Button onClick={() => open(null)}><Plus className="h-4 w-4" /> Nuevo proyecto</Button>}
      />
      {error && <ErrorBox>{error}</ErrorBox>}
      {loading ? <Spinner /> : items.length === 0 ? (
        <Empty title="Aún no hay proyectos" action={<Button onClick={() => open(null)}>Agregar proyecto</Button>}>
          Cuenta en qué has trabajado: tecnologías, tu rol y qué aprendiste.
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((p, i) => (
            <Card key={p.id} tone={TONES[i % TONES.length]}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold">{p.title}</h3>
                {p.featured && <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-xs font-medium text-surface"><Star className="h-3 w-3" /> Destacado</span>}
              </div>
              <p className="mt-2 line-clamp-3 text-sm opacity-80">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.technologies.map((t) => <Badge key={t} tone="gray">{t}</Badge>)}
              </div>
              {p.repo_url && (
                <a href={p.repo_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium hover:underline">
                  Repositorio <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="soft" onClick={() => open(p)}><Pencil className="h-3.5 w-3.5" /> Editar</Button>
                <Button size="sm" variant="danger" onClick={() => remove(p)}><Trash2 className="h-3.5 w-3.5" /> Eliminar</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Editar proyecto' : 'Nuevo proyecto'}
        footer={
          <>
            <Button variant="soft" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button loading={saving} onClick={save} disabled={!editing?.title?.trim() || !editing?.description?.trim()}>Guardar</Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            {formError && <ErrorBox>{formError}</ErrorBox>}
            <Field label="Título"><Input value={editing.title} onChange={(e) => set('title', e.target.value)} /></Field>
            <Field label="Descripción"><Textarea value={editing.description} onChange={(e) => set('description', e.target.value)} /></Field>
            <Field label="Tecnologías"><StringList items={editing.technologies} onChange={(v) => set('technologies', v)} placeholder="React" addLabel="Agregar tecnología" /></Field>
            <Field label="Mi rol"><Input value={editing.role} onChange={(e) => set('role', e.target.value)} /></Field>
            <Field label="Qué aprendí"><Textarea value={editing.learnings} onChange={(e) => set('learnings', e.target.value)} /></Field>
            <Field label="Repositorio (URL)"><Input value={editing.repo_url} onChange={(e) => set('repo_url', e.target.value)} placeholder="https://github.com/…" /></Field>
            <Field label="Imagen (URL)"><Input value={editing.image_url} onChange={(e) => set('image_url', e.target.value)} /></Field>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Toggle checked={editing.featured} onChange={(v) => set('featured', v)} label="Mostrar en el inicio" />
              <Field label="Orden" className="w-28"><Input type="number" min="0" value={editing.position} onChange={(e) => set('position', e.target.value)} /></Field>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
