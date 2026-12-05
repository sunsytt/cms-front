import { AlertTriangle, Download, Rocket, ExternalLink, UploadCloud } from 'lucide-react'
import { useBlogs } from '../store'
import { Badge, Button, Card, Empty, ErrorBox, PageHeader, Spinner, fmtDate, fmtWhen, useLoad, useToast } from '../components/ui'
import { CalendarClock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { NeedSite } from './Sites'
import { useEffect, useRef, useState } from 'react'
import { api, downloadFile } from '../api/client'


export default function Publish() {
  return (
    <NeedSite>
      <Page />
    </NeedSite>
  )
}

function Downloads({ result }) {
  const toast = useToast()
  const items = [
    ['Blog', result?.blog?.zipUrl],
    ['Landing', result?.landing?.zipUrl],
  ].filter(([, url]) => url)
  if (!items.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(([label, url]) => (
        <button
          key={label}
          type="button"
          onClick={() => downloadFile(url, `${label.toLowerCase()}.zip`).catch((e) => toast(e.message, 'error'))}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-surface hover:opacity-90"
        >
          <Download className="h-4 w-4" /> {label} (.zip)
        </button>
      ))}
    </div>
  )
}

/** Botones para subir el blog y la landing a GitHub Pages, con el resultado de la última subida. */
function GitHubPublish({ build, blog, onDone }) {
  const toast = useToast()
  const [busy, setBusy] = useState(null)
  const [err, setErr] = useState(null)
  const kinds = [
    ['blog', 'Blog', blog?.blog_repo],
    ['landing', 'Landing', blog?.landing_repo],
  ].filter(([kind]) => build.result?.[kind])
  if (!kinds.length) return null

  const go = async (kind) => {
    setBusy(kind)
    setErr(null)
    try {
      await api.builds.publish(build.id, kind)
      toast('Publicado en GitHub. Pages tarda uno o dos minutos en actualizarse.', 'ok')
      await onDone(build.id)
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-3 border-t border-line pt-4">
      <p className="text-sm font-medium">Publicar en GitHub Pages</p>
      {kinds.map(([kind, label, repo]) => {
        const done = build.result?.published?.[kind]
        return (
          <div key={kind} className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 text-sm">
              <p className="font-medium">{label} {repo ? <span className="font-normal text-muted">→ {repo}</span> : null}</p>
              {done ? (
                <p className="text-xs text-muted">
                  Subido {fmtDate(done.at)} · commit {done.commit.slice(0, 7)}{done.mock ? ' (simulado)' : ''}{' '}
                  {!done.mock && <a href={done.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline">ver sitio <ExternalLink className="h-3 w-3" /></a>}
                </p>
              ) : !repo ? (
                <p className="text-xs text-muted">Falta el repositorio. Configúralo en <Link to="/sitios" className="underline">Sitios</Link>.</p>
              ) : null}
            </div>
            {repo && (
              <Button variant="dark" loading={busy === kind} disabled={busy !== null} onClick={() => go(kind)}>
                <UploadCloud className="h-4 w-4" /> {done ? 'Volver a publicar' : 'Publicar'}
              </Button>
            )}
          </div>
        )
      })}
      {err && <ErrorBox>{err}</ErrorBox>}
    </div>
  )
}

function Page() {
  const { blog, blogId } = useBlogs()
  const toast = useToast()
  const { data, loading, error, reload } = useLoad(() => api.builds.list(blogId), [blogId])
  const posts = useLoad(() => api.posts.list(blogId), [blogId])
  const scheduled = (posts.data || []).filter((p) => p.status === 'scheduled').sort((a, b) => a.publish_at.localeCompare(b.publish_at))
  const [running, setRunning] = useState(false)
  const [last, setLast] = useState(null)
  const [runError, setRunError] = useState(null)

  const run = async () => {
    setRunning(true)
    setRunError(null)
    setLast(null)
    try {
      const started = await api.builds.run(blogId)
      await waitFor(started.id)
    } catch (e) {
      setRunError(e.message)
      setRunning(false)
    }
  }

  // La generación corre en el servidor; se consulta cada 3 s hasta que deja de estar "running".
  const waitFor = async (id) => {
    setRunning(true)
    try {
      for (;;) {
        const b = await api.builds.get(id)
        if (!mounted.current) return
        if (b.status !== 'running') {
          setLast(b)
          toast(b.error ? 'La generación terminó con errores' : 'Sitio generado', b.error ? 'error' : 'ok')
          reload()
          return
        }
        await new Promise((r) => setTimeout(r, 3000))
      }
    } catch (e) {
      if (mounted.current) setRunError(e.message)
    } finally {
      if (mounted.current) setRunning(false)
    }
  }

  const mounted = useRef(true)
  useEffect(() => () => { mounted.current = false }, [])
  // Si al entrar ya hay una generación en curso (por ejemplo la automática), se retoma.
  const resumed = useRef(false)
  useEffect(() => {
    const cur = (data || []).find((b) => b.status === 'running')
    if (cur && !resumed.current) {
      resumed.current = true
      waitFor(cur.id)
    }
  }, [data])

  const afterPublish = async (id) => {
    const fresh = await api.builds.get(id)
    if (last?.id === id) setLast(fresh)
    reload()
  }

  const builds = [...(data || [])].sort((a, b) => b.id - a.id)
  const current = last || builds[0]
  const failed = (b) => !!b?.error || b?.status === 'failed'
  const label = (b, ok, bad) => (b?.status === 'running' ? 'En curso…' : failed(b) ? bad : ok)
  const tone = (b) => (b?.status === 'running' ? 'yellow' : failed(b) ? 'red' : 'green')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Publicar"
        description="Genera el blog y la landing a partir del contenido actual. Cuando termine, puedes publicarlo en GitHub Pages desde aquí (configura los repositorios en Sitios) o descargar los .zip."      
      />

      <Card tone="willow">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-lg font-semibold">Generar “{blog?.name}”</p>
            <p className="mt-1 max-w-xl text-sm opacity-80">
              La primera vez puede tardar unos minutos mientras el Builder compila Astro. No cierres esta pestaña.
            </p>
          </div>
          <Button variant="dark" loading={running} onClick={run}><Rocket className="h-4 w-4" /> {running ? 'Generando…' : 'Generar sitio'}</Button>
        </div>
      </Card>

      {!blog?.site_url && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-custard/50 px-4 py-3 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Este sitio no tiene <b>URL pública</b>. El sitemap, los canonical y el enlace de la landing al blog saldrán incompletos. Configúrala en <b>Sitios</b>.</p>
        </div>
      )}
      {runError && <ErrorBox>{runError}</ErrorBox>}

      {scheduled.length > 0 && (
        <Card tone="cream" title="Próximas publicaciones" description="A esa hora el CMS genera el sitio automáticamente (mientras esté encendido). Aparecerá aquí en el historial.">
          <ul className="space-y-1">
            {scheduled.map((p) => (
              <li key={p.id}>
                <Link to={`/articulos/${p.id}`} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 text-sm transition hover:bg-surface/60">
                  <span className="flex min-w-0 items-center gap-2"><CalendarClock className="h-4 w-4 shrink-0" /><span className="truncate font-medium">{p.title}</span></span>
                  <span className="shrink-0 text-xs tabular-nums">{fmtWhen(p.publish_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {current && (
        <Card title={last ? 'Resultado' : 'Última generación'} actions={<Badge tone={failed(current) ? 'red' : 'green'}>{failed(current) ? 'Con errores' : 'Correcta'}</Badge>}>
          <p className="text-sm text-muted">Generación #{current.id} · {fmtDate(current.finished_at || current.requested_at)}</p>
          {current.error && <div className="mt-3"><ErrorBox><pre className="whitespace-pre-wrap font-sans">{current.error}</pre></ErrorBox></div>}
          {current.result?.mock && (
            <p className="mt-3 rounded-2xl bg-soft px-4 py-3 text-sm">Modo simulado: el CMS está con <code>USE_MOCKS=true</code> y no genera archivos reales. Cámbialo a <code>false</code> en el <code>.env</code> del CMS.</p>
          )}
          {current.result?.warnings?.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm">
              {current.result.warnings.map((w, i) => (
                <li key={i} className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" /> {w}</li>
              ))}
            </ul>
          )}
          {current.result && !current.error && (
            <div className="mt-4 space-y-3">
              {(current.result.blog || current.result.landing) && (
                <p className="text-sm text-muted">
                  {current.result.blog && <>Blog: {current.result.blog.publishedPosts ?? current.result.blog.posts ?? '—'} artículos publicados. </>}
                  {current.result.landing && 'Landing generada.'}
                </p>
              )}
              <Downloads result={current.result} />
              <GitHubPublish build={current} blog={blog} onDone={afterPublish} />
            </div>
          )}
        </Card>
      )}

      <div>
        <h2 className="mb-3 text-base font-semibold">Historial</h2>
        {error && <ErrorBox>{error}</ErrorBox>}
        {loading ? <Spinner /> : builds.length === 0 ? (
          <Empty title="Aún no has generado este sitio">Pulsa “Generar sitio” para crear la primera versión.</Empty>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
            {builds.slice(0, 15).map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <div>
                  <p className="text-sm font-medium">Generación #{b.id}</p>
                  <p className="text-xs text-muted">{fmtDate(b.requested_at)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Downloads result={b.result} />
                  <Badge tone={tone(b)}>{label(b, 'Correcta', 'Error')}</Badge>                
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
