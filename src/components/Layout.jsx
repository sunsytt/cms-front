import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3, ChevronRight, FileText, FolderKanban, Globe, KeyRound, LayoutDashboard, LayoutTemplate,
  Menu, Moon, Plug, Rocket, ShieldCheck, Sparkles, Sun, User, Mail, PanelTop, LogOut,
} from 'lucide-react'
import { useBlogs } from '../store'
import { cx, ErrorBox, Spinner } from './ui'
import { getToken, logout } from '../api/client'

const MAIN = [
  { to: '/', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/articulos', label: 'Artículos', icon: FileText },
  { to: '/proyectos', label: 'Proyectos', icon: FolderKanban },
  { to: '/plantillas', label: 'Plantillas', icon: LayoutTemplate },
  { to: '/landing', label: 'Landing', icon: PanelTop },
  { to: '/sobre-mi', label: 'Sobre mí', icon: User },
  { to: '/contacto', label: 'Contacto', icon: Mail },
  { to: '/publicar', label: 'Publicar', icon: Rocket },
  { to: '/metricas', label: 'Métricas', icon: BarChart3 },
]
const SETTINGS = [{ to: '/sitios', label: 'Sitios', icon: Globe }]
const SOON = [
  { to: '/conexiones', label: 'Conexiones', icon: Plug },
  { to: '/seguridad', label: 'Seguridad', icon: ShieldCheck },
]

const TITLES = Object.fromEntries([...MAIN, ...SETTINGS, ...SOON].map((i) => [i.to, i.label]))

function NavItem({ to, label, icon: Icon, end, soon, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        cx(
          'flex items-center gap-3 rounded-full px-3.5 py-2 text-sm transition',
          isActive ? 'bg-surface font-medium text-ink shadow-sm' : 'text-ink/75 hover:bg-surface/60 hover:text-ink',
        )
      }
    >
      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
      <span className="flex-1">{label}</span>
      {soon && <span className="rounded-full bg-custard/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink">pronto</span>}
    </NavLink>
  )
}

function Group({ title, children }) {
  return (
    <div className="mt-6">
      <p className="mb-2 px-3.5 text-xs font-medium text-muted">{title}</p>
      <nav className="space-y-0.5">{children}</nav>
    </div>
  )
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('cms-theme', next ? 'dark' : 'light')
    } catch {
      /* sin almacenamiento */
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className="flex w-full items-center gap-3 rounded-full px-3.5 py-2 text-sm text-ink/75 transition hover:bg-surface/60 hover:text-ink"
    >
      {dark ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />}
      {dark ? 'Tema claro' : 'Tema oscuro'}
    </button>
  )
}

function Sidebar({ onNavigate }) {
  const { blog } = useBlogs()
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-gradient-to-b from-soft via-cream/70 to-willow/40 p-5">
      <div className="flex items-center gap-3 px-1">
        <div className="grid h-10 w-10 place-items-center rounded-2xl bg-ink text-emerald">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <p className="font-semibold">CMS Blogs</p>
          <p className="text-xs text-muted">Panel de contenido</p>
        </div>
      </div>

      <Group title="Menú principal">
        {MAIN.map((i) => <NavItem key={i.to} {...i} onClick={onNavigate} />)}
      </Group>
      <Group title="Configuración">
        {SETTINGS.map((i) => <NavItem key={i.to} {...i} onClick={onNavigate} />)}
      </Group>
      <Group title="Próximas etapas">
        {SOON.map((i) => <NavItem key={i.to} {...i} soon onClick={onNavigate} />)}
      </Group>
        {getToken() && (
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-full px-3.5 py-2 text-sm text-ink/75 transition hover:bg-surface/60 hover:text-ink"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.8} /> Cerrar sesión
          </button>
        )}

      <div className="mt-auto pt-6">
        <ThemeToggle />
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-surface/70 p-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald text-sm font-semibold text-[#1B2A1E]">
            {(blog?.name || '?').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium">{blog?.name || 'Sin sitio'}</p>
            <p className="truncate text-xs text-muted">{blog?.site_url?.replace(/^https?:\/\//, '') || 'sin URL pública'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Layout() {
  const { blogs, blog, select, loading, error, reload } = useBlogs()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const section = pathname.startsWith('/articulos') ? 'Artículos' : pathname.startsWith('/plantillas') ? 'Plantillas' : TITLES[pathname] || 'Panel'

  useEffect(() => setOpen(false), [pathname])

  return (
    <div className="mx-auto flex h-full max-w-[1440px] p-3 sm:p-5">
      <div className="relative flex min-w-0 flex-1 overflow-hidden rounded-[2rem] bg-surface shadow-shell ring-1 ring-black/5">
        {/* Barra lateral (escritorio) */}
        <aside className="hidden w-[272px] shrink-0 lg:block">
          <Sidebar />
        </aside>
        {/* Barra lateral (móvil) */}
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setOpen(false)}>
            <div className="absolute inset-0 bg-ink/40" />
            <aside className="absolute inset-y-3 left-3 w-[280px] overflow-hidden rounded-[2rem] shadow-shell" onClick={(e) => e.stopPropagation()}>
              <Sidebar onNavigate={() => setOpen(false)} />
            </aside>
          </div>
        )}

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-line px-4 py-2.5 text-sm">
              <span className="truncate text-muted">{blog?.name || 'Sin sitio'}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
              <span className="truncate font-medium">{section}</span>
            </div>
            {blogs.length > 1 && (
              <select
                aria-label="Sitio activo"
                value={blog?.id}
                onChange={(e) => select(Number(e.target.value))}
                className="max-w-[10rem] rounded-2xl border border-line bg-surface px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald/50"
              >
                {blogs.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-8">
            <div className="mx-auto max-w-5xl">
              {loading ? (
                <Spinner />
              ) : error ? (
                <div className="space-y-4">
                  <ErrorBox>
                    <p className="font-medium">{error}</p>
                    <p className="mt-1">
                      Enciende el CMS (<code>uvicorn app.main:app --port 8000</code> dentro de <code>cms-api</code>) y, si usa otra
                      dirección, cámbiala en <code>.env</code> con <code>VITE_API_URL</code>.
                    </p>
                  </ErrorBox>
                  <button onClick={reload} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-surface">Reintentar</button>
                </div>
              ) : (
                <Outlet />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
