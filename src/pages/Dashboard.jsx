import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock, Check, Circle, FileText, FolderKanban, Rocket } from 'lucide-react'
import { api, orNull } from '../api/client'
import { useBlogs } from '../store'
import { Badge, Button, Card, ErrorBox, PageHeader, Spinner, fmtDate, fmtWhen, useLoad } from '../components/ui'
import { NeedSite } from './Sites'

export default function Dashboard() {
  return (
    <NeedSite>
      <Home />
    </NeedSite>
  )
}

function Stat({ tone, icon: Icon, value, label, to }) {
  return (
    <Link to={to} className="block transition hover:-translate-y-0.5">
      <Card tone={tone} className="h-full">
        <Icon className="h-5 w-5 opacity-70" strokeWidth={1.8} />
        <p className="mt-4 text-3xl font-semibold tabular-nums">{value}</p>
        <p className="text-sm opacity-75">{label}</p>
      </Card>
    </Link>
  )
}

function Home() {
  const { blog, blogId } = useBlogs()
  const { data, loading, error } = useLoad(async () => {
    const [posts, projects, builds, landing, about, contact] = await Promise.all([
      api.posts.list(blogId),
      api.projects.list(blogId),
      api.builds.list(blogId),
      orNull(api.landing.get(blogId)),
      orNull(api.about.get(blogId)),
      orNull(api.contact.get(blogId)),
    ])
    return { posts, projects, builds, landing, about, contact }
  }, [blogId])

  if (loading) return <Spinner />
  if (error) return <ErrorBox>{error}</ErrorBox>

  const { posts, projects, builds, landing, about, contact } = data
  const published = posts.filter((p) => p.status === 'published').length
  const scheduled = posts.filter((p) => p.status === 'scheduled').sort((a, b) => a.publish_at.localeCompare(b.publish_at))
  const drafts = posts.filter((p) => p.status === 'draft').length
  const last = [...builds].sort((a, b) => b.id - a.id)[0]
  const checklist = [
    { ok: !!blog.site_url, label: 'URL pública del sitio', to: '/sitios' },
    { ok: published > 0, label: 'Al menos un artículo publicado', to: '/articulos' },
    { ok: projects.length > 0, label: 'Proyectos cargados', to: '/proyectos' },
    { ok: !!landing, label: 'Landing con contenido', to: '/landing' },
    { ok: !!about, label: 'Página Sobre mí', to: '/sobre-mi' },
    { ok: !!contact, label: 'Página Contacto', to: '/contacto' },
  ]
  const done = checklist.filter((c) => c.ok).length

  return (
    <div className="space-y-6">
      <PageHeader title={blog.name} description={blog.description || 'Resumen del contenido de tu sitio.'} actions={
        <Link to="/publicar"><Button><Rocket className="h-4 w-4" /> Generar sitio</Button></Link>
      } />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat tone="soft" icon={FileText} value={published} label="Artículos publicados" to="/articulos" />
        <Stat tone="cream" icon={FileText} value={drafts} label="Borradores" to="/articulos" />
        <Stat tone="custard" icon={CalendarClock} value={scheduled.length} label="Programados" to="/articulos" />
        <Stat tone="willow" icon={FolderKanban} value={projects.length} label="Proyectos" to="/proyectos" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Antes de publicar" description={`${done} de ${checklist.length} listo`}>
          <ul className="space-y-1">
            {checklist.map((c) => (
              <li key={c.label}>
                <Link to={c.to} className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm transition hover:bg-soft">
                  {c.ok ? (
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald text-[#1B2A1E]"><Check className="h-3 w-3" strokeWidth={3} /></span>
                  ) : (
                    <Circle className="h-5 w-5 text-muted" />
                  )}
                  <span className={c.ok ? 'text-muted' : 'font-medium'}>{c.label}</span>
                  {!c.ok && <ArrowRight className="ml-auto h-4 w-4 text-muted" />}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Próximas publicaciones" description={scheduled.length ? 'El CMS regenera el sitio solo a esa hora.' : undefined}>
          {scheduled.length === 0 ? (
            <p className="text-sm text-muted">No tienes artículos programados. Elige “Programar” al editar un artículo.</p>
          ) : (
            <ul className="space-y-1">
              {scheduled.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link to={`/articulos/${p.id}`} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm transition hover:bg-soft">
                    <span className="truncate font-medium">{p.title}</span>
                    <span className="shrink-0 text-xs tabular-nums text-muted">{fmtWhen(p.publish_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Última generación" tone="soft" className="lg:col-span-2">
          {last ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Badge tone={last.status === 'running' ? 'yellow' : last.error || last.status === 'failed' ? 'red' : 'green'}>
                  {last.status === 'running' ? 'En curso…' : last.error || last.status === 'failed' ? 'Con errores' : 'Correcta'}
                </Badge>
                <span className="text-muted">#{last.id} · {fmtDate(last.finished_at || last.requested_at)}</span>
              </div>
              {last.error && <p className="line-clamp-4 text-rose-700 dark:text-rose-300">{last.error}</p>}
              <Link to="/publicar" className="inline-flex items-center gap-1.5 font-medium text-deep hover:underline">
                Ver detalle y descargas <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-muted">Todavía no has generado este sitio.</p>
          )}
        </Card>
      </div>
    </div>
  )
}
