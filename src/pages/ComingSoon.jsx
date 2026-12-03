import { Plug, ShieldCheck } from 'lucide-react'
import { Card, PageHeader } from '../components/ui'

const INFO = {
  conexiones: {
    icon: Plug,
    title: 'Conexiones',
    text: 'Vincular servicios externos: Google Ads (solo lectura, para ver el rendimiento de campañas) y los destinos de despliegue como GitHub Pages.',
    needs: ['Usuarios y propiedad de cada sitio', 'Guardar tokens cifrados', 'Flujo OAuth con Google y publicación en GitHub Pages desde el servidor'],
  },
  seguridad: {
    icon: ShieldCheck,
    title: 'Seguridad',
    text: 'Cuentas, sesiones, claves de acceso entre servicios y registro de actividad.',
    needs: ['Inicio de sesión y usuarios en la API', 'Claves entre el CMS, el Builder y las métricas'],
  },
}

export default function ComingSoon({ page }) {
  const { icon: Icon, title, text, needs } = INFO[page]
  return (
    <div className="space-y-6">
      <PageHeader title={title} description="Esta sección es de una etapa posterior." />
      <Card tone="cream">
        <Icon className="h-7 w-7 opacity-70" strokeWidth={1.6} />
        <p className="mt-4 max-w-xl text-[15px]">{text}</p>
        <p className="mt-5 text-sm font-semibold">Antes hace falta en el backend:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm opacity-80">
          {needs.map((n) => <li key={n}>{n}</li>)}
        </ul>
      </Card>
    </div>
  )
}
