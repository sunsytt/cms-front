import { Eye, Users } from 'lucide-react'
import { api } from '../api/client'
import { useBlogs } from '../store'
import { Card, ErrorBox, PageHeader, Spinner, useLoad } from '../components/ui'
import { NeedSite } from './Sites'

export default function Metrics() {
  return (
    <NeedSite>
      <Page />
    </NeedSite>
  )
}

function Page() {
  const { blog, blogId } = useBlogs()
  const { data, loading, error } = useLoad(() => api.metrics(blogId), [blogId])
  const fmt = (n) => new Intl.NumberFormat('es-MX').format(n)

  return (
    <div className="space-y-6">
      <PageHeader title="Métricas" description={`Visitas de ${blog.name}, según la API de métricas.`} />
      {loading ? <Spinner /> : error ? <ErrorBox>{error}</ErrorBox> : (
        <>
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
          <Card tone="soft" title="Estado de esta sección">
            <p className="text-sm text-muted">
              Estos números vienen del cliente de métricas del CMS. Mientras la API de métricas real no esté conectada
              (<code>USE_MOCKS=true</code>), son datos de prueba. Las gráficas por día, por artículo y el rendimiento de
              Google Ads se agregan cuando esa API exista.
            </p>
          </Card>
        </>
      )}
    </div>
  )
}
