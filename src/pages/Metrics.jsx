import { useState } from 'react'
import { Eye, Users } from 'lucide-react'
import { api } from '../api/client'
import { useBlogs } from '../store'
import { Card, Empty, ErrorBox, PageHeader, Spinner, Tabs, useLoad } from '../components/ui'
import { NeedSite } from './Sites'

export default function Metrics() {
  return (
    <NeedSite>
      <Page />
    </NeedSite>
  )
}

const fmt = (n) => new Intl.NumberFormat('es-MX').format(n)
const shortDay = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })

// Barras de visitas por día en SVG (sin librerías). Las fechas del eje salen del primer, medio y último día.
function DayChart({ days }) {
  if (!days.length) return <p className="text-sm text-muted">Sin datos en este periodo.</p>
  const W = 640, H = 180, PAD = 24
  const max = Math.max(1, ...days.map((d) => d.visitas))
  const step = (W - PAD * 2) / days.length
  const bar = Math.max(2, step * 0.7)
  const label = (d) => `${shortDay(d.fecha)}: ${fmt(d.visitas)} visitas, ${fmt(d.visitantesUnicos)} visitantes`
  const ticks = [0, Math.floor((days.length - 1) / 2), days.length - 1]
  return (
    <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full" role="img" aria-label="Visitas por día">
      <line x1={PAD} x2={W - PAD} y1={H} y2={H} className="stroke-line" />
      {days.map((d, i) => {
        const h = Math.round((d.visitas / max) * (H - 16))
        return (
          <rect key={d.fecha} x={PAD + i * step + (step - bar) / 2} y={H - h} width={bar} height={h} rx={Math.min(4, bar / 2)} className="fill-emerald">
            <title>{label(d)}</title>
          </rect>
        )
      })}
      {ticks.map((i, k) => (
        <text key={i} x={PAD + i * step + step / 2} y={H + 16} textAnchor={k === 0 ? 'start' : k === 2 ? 'end' : 'middle'} className="fill-muted text-[11px]">
          {shortDay(days[i].fecha)}
        </text>
      ))}
      <text x={PAD} y={10} className="fill-muted text-[11px]">máx. {fmt(max)}</text>
    </svg>
  )
}

function Ranking({ items, name, count, empty }) {
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>
  const max = Math.max(1, ...items.map(count))
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={name(it)} className="text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate font-medium">{name(it)}</span>
            <span className="shrink-0 tabular-nums text-muted">{fmt(count(it))}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-soft">
            <div className="h-full rounded-full bg-emerald" style={{ width: `${(count(it) / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function Page() {
  const { blog, blogId } = useBlogs()
  const [days, setDays] = useState(30)
  const { data, loading, error } = useLoad(() => api.metrics(blogId, days), [blogId, days])
  const empty = data && data.visitas === 0
  const porDia = data?.porDia ?? []
  const topArticulos = data?.topArticulos ?? []
  const referidores = data?.referidores ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Métricas"
        description={`Visitas de ${blog.name} en los últimos ${days} días.`}
        actions={
          <Tabs compact value={days} onChange={setDays} options={[
            { value: 7, label: '7 días' }, { value: 30, label: '30 días' }, { value: 90, label: '90 días' },
          ]} />
        }
      />
      {loading ? <Spinner /> : error ? <ErrorBox>{error}</ErrorBox> : (
        <>
          {data.simulado && (
            <p className="rounded-2xl bg-custard/50 px-4 py-3 text-sm">
              Datos de ejemplo: el CMS está con <code>USE_MOCKS=true</code>. Con <code>false</code> verás las visitas reales de tu blog.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card tone="willow">
              <Eye className="h-5 w-5 opacity-70" strokeWidth={1.8} />
              <p className="mt-4 text-4xl font-semibold tabular-nums">{fmt(data.visitas)}</p>
              <p className="text-sm opacity-75">Visitas</p>
            </Card>
            <Card tone="custard">
              <Users className="h-5 w-5 opacity-70" strokeWidth={1.8} />
              <p className="mt-4 text-4xl font-semibold tabular-nums">{fmt(data.visitantesUnicos)}</p>
              <p className="text-sm opacity-75">Visitantes únicos</p>
            </Card>
          </div>

          {empty && !data.simulado ? (
            <Empty title="Aún no hay visitas registradas">
              Las visitas se cuentan cuando el blog se genera con la dirección de la API de métricas configurada
              (<code>METRICS_PUBLIC_URL</code> en el CMS) y se vuelve a publicar. Pulsa “Generar sitio” y sube el nuevo .zip.
            </Empty>
          ) : (
            <>
              <Card title="Visitas por día">
                <DayChart days={porDia} />
              </Card>
              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Artículos más vistos">
                  <Ranking items={topArticulos} name={(p) => p.ruta} count={(p) => p.visitas} empty="Sin datos todavía." />
                </Card>
                <Card title="De dónde llegan">
                  <Ranking items={referidores} name={(r) => r.origen} count={(r) => r.visitas} empty="Todas las visitas fueron directas o internas." />
                </Card>
              </div>
            </>
          )}
          <p className="text-xs text-muted">
            Sin cookies ni IPs guardadas: los visitantes únicos se cuentan con un código anónimo irreversible. Se respeta “No rastrear” del navegador.
          </p>
        </>
      )}
    </div>
  )
}