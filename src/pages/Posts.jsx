import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { api } from '../api/client'
import { useBlogs } from '../store'
import { Badge, Button, Empty, ErrorBox, Input, PageHeader, Spinner, Tabs, fmtWhen, useLoad } from '../components/ui'
import { NeedSite } from './Sites'

const STATUS = {
  draft: { label: 'Borrador', tone: 'yellow' },
  scheduled: { label: 'Programado', tone: 'soft' },
  published: { label: 'Publicado', tone: 'green' },
}

export default function Posts() {
  return (
    <NeedSite>
      <PostsList />
    </NeedSite>
  )
}

function PostsList() {
  const { blogId } = useBlogs()
  const nav = useNavigate()
  const { data, loading, error } = useLoad(() => api.posts.list(blogId), [blogId])
  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')

  const posts = useMemo(
    () => [...(data || [])].sort((a, b) => b.pub_date.localeCompare(a.pub_date)),
    [data],
  )
  const shown = posts.filter(
    (p) =>
      (tab === 'all' || p.status === tab) &&
      (!q || `${p.title} ${p.category} ${p.tags.join(' ')}`.toLowerCase().includes(q.toLowerCase())),
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Artículos"
        description="Los publicados se incluyen al generar el sitio; los borradores no."
        actions={<Button onClick={() => nav('/articulos/nuevo')}><Plus className="h-4 w-4" /> Nuevo artículo</Button>}
      />
      {error && <ErrorBox>{error}</ErrorBox>}
      {loading ? (
        <Spinner />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs
              value={tab}
              onChange={setTab}
              options={[
                { value: 'all', label: 'Todos', count: posts.length },
                { value: 'published', label: 'Publicados', count: posts.filter((p) => p.status === 'published').length },
                { value: 'scheduled', label: 'Programados', count: posts.filter((p) => p.status === 'scheduled').length },
                { value: 'draft', label: 'Borradores', count: posts.filter((p) => p.status === 'draft').length },
              ]}
            />
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input aria-label="Buscar artículos" className="pl-10" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>

          {shown.length === 0 ? (
            <Empty title={posts.length ? 'Nada coincide con el filtro' : 'Aún no hay artículos'} action={!posts.length && <Button onClick={() => nav('/articulos/nuevo')}>Escribir el primero</Button>}>
              {posts.length ? 'Prueba con otra búsqueda o pestaña.' : 'Empieza escribiendo tu primer artículo.'}
            </Empty>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
              {shown.map((p) => (
                <li key={p.id}>
                  <Link to={`/articulos/${p.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-soft/60">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.title}</p>
                      <p className="mt-0.5 truncate text-[13px] text-muted">{p.description}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge tone="soft">{p.category}</Badge>
                        {p.tags.slice(0, 4).map((t) => <Badge key={t} tone="gray">{t}</Badge>)}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <Badge tone={STATUS[p.status].tone}>{STATUS[p.status].label}</Badge>
                      <span className="text-xs tabular-nums text-muted">{p.status === 'scheduled' ? fmtWhen(p.publish_at) : p.pub_date}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
