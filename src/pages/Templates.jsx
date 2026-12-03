import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, Lock, Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../api/client'
import { useBlogs, useTemplates } from '../store'
import { themeVars } from '../lib/theme'
import { Badge, Button, Card, Empty, ErrorBox, PageHeader, Spinner, useToast } from '../components/ui'

/** Miniatura de una plantilla: título, texto, un bloque y el acento, con sus colores y tipografías. */
export function TemplateThumb({ template, fonts }) {
  return (
    <div className="apv pointer-events-none select-none !p-4" style={{ ...themeVars(template, fonts), fontSize: 13, maxWidth: 'none' }} aria-hidden="true">
      <h1 style={{ fontSize: '1.45em', margin: 0 }}>Título del artículo</h1>
      <p className="apv-meta" style={{ margin: '.2em 0 .6em' }}>Frontend · 21 sep 2026</p>
      <p style={{ margin: '0 0 .6em' }}>Un párrafo con <a>un enlace</a> y <b>negrita</b>.</p>
      <div className="bloque bloque-nota" style={{ margin: 0, padding: '.5rem .75rem' }}>
        <p style={{ margin: 0 }}><b>Nota:</b> así se ve un bloque.</p>
      </div>
    </div>
  )
}

export default function Templates() {
  const { blog, reload: reloadBlogs } = useBlogs()
  const { templates, options, loading, error, reload } = useTemplates()
  const toast = useToast()
  const nav = useNavigate()
  const [busy, setBusy] = useState(null)

  const duplicate = async (t) => {
    setBusy(t.id)
    try {
      const copy = await api.templates.create({
        name: `${t.name} (copia)`,
        description: t.description,
        tokens: t.tokens,
        blocks: t.blocks,
      })
      await reload()
      nav(`/plantillas/${copy.id}`)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  const setDefault = async (templateId) => {
    setBusy(templateId ?? 'none')
    try {
      await api.blogs.update(blog.id, { default_template_id: templateId })
      await reloadBlogs()
      toast(templateId ? 'Plantilla aplicada a todo el sitio' : 'El sitio vuelve a su diseño original')
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  const remove = async (t) => {
    if (!confirm(`¿Eliminar la plantilla "${t.name}"? Los artículos que la usan volverán a la predeterminada del sitio.`)) return
    try {
      await api.templates.remove(t.id)
      await Promise.all([reload(), reloadBlogs()])
      toast('Plantilla eliminada')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plantillas"
        description="Cada plantilla define el diseño de los artículos: colores, tipografías, anchos y el estilo de los bloques (Nota, Consejo, Advertencia y Cita). Elige una para todo el sitio o una distinta por artículo."
        actions={
          blog?.default_template_id && (
            <Button variant="soft" loading={busy === 'none'} onClick={() => setDefault(null)}>Volver al diseño original</Button>
          )
        }
      />
      {error && <ErrorBox>{error}</ErrorBox>}
      {loading ? <Spinner /> : templates.length === 0 ? (
        <Empty title="No hay plantillas">No se pudieron cargar las plantillas incluidas.</Empty>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {templates.map((t) => {
            const isDefault = blog?.default_template_id === t.id
            return (
              <Card key={t.id} className="flex flex-col !p-4 sm:!p-5">
                <TemplateThumb template={t} fonts={options?.fonts} />
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold">{t.name}</h3>
                  {t.is_builtin ? <Badge tone="gray"><Lock className="mr-1 h-3 w-3" />Incluida</Badge> : <Badge tone="soft">Personalizada</Badge>}
                  {isDefault && <Badge tone="green">Predeterminada del sitio</Badge>}
                </div>
                <p className="mt-1 min-h-[2.5rem] text-sm text-muted">{t.description || 'Sin descripción.'}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {!isDefault && (
                    <Button size="sm" variant="dark" loading={busy === t.id} onClick={() => setDefault(t.id)} disabled={!blog}>Usar en el sitio</Button>
                  )}
                  {t.is_builtin ? (
                    <Button size="sm" variant="soft" loading={busy === t.id} onClick={() => duplicate(t)}><Copy className="h-3.5 w-3.5" /> Duplicar para editar</Button>
                  ) : (
                    <>
                      <Button size="sm" variant="soft" onClick={() => nav(`/plantillas/${t.id}`)}><Pencil className="h-3.5 w-3.5" /> Editar</Button>
                      <Button size="sm" variant="soft" loading={busy === t.id} onClick={() => duplicate(t)}><Copy className="h-3.5 w-3.5" /> Duplicar</Button>
                      <Button size="sm" variant="danger" onClick={() => remove(t)}><Trash2 className="h-3.5 w-3.5" /> Eliminar</Button>
                    </>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
      <p className="flex items-center gap-2 text-sm text-muted"><Plus className="h-4 w-4" /> Para crear una nueva, duplica cualquiera y cámbiale lo que quieras.</p>
    </div>
  )
}
