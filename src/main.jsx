import React, { useEffect, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import { BlogProvider, TemplatesProvider } from './store'
import { ToastProvider } from './components/ui'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Sites from './pages/Sites'
import Posts from './pages/Posts'
import PostEditor from './pages/PostEditor'
import Projects from './pages/Projects'
import Templates from './pages/Templates'
import TemplateEditor from './pages/TemplateEditor'
import { AboutPage, ContactPage, LandingPage } from './pages/Singletons'
import Publish from './pages/Publish'
import Metrics from './pages/Metrics'
import ComingSoon from './pages/ComingSoon'
import Login from './pages/Login'
import { api, getToken } from './api/client'

/** Pide la contraseña si el servidor la exige y no hay una sesión vigente. */
function AuthGate({ children }) {
  const [state, setState] = useState('checking') // checking | login | ok | error
  const check = async () => {
    try {
      const { required } = await api.auth.status()
      setState(!required || getToken() ? 'ok' : 'login')
    } catch {
      setState('error')
    }
  }
  useEffect(() => {
    check()
    const onExpired = () => setState('login')
    window.addEventListener('cms-auth-expired', onExpired)
    return () => window.removeEventListener('cms-auth-expired', onExpired)
  }, [])
  if (state === 'checking') return null
  if (state === 'login') return <Login onDone={() => setState('ok')} />
  if (state === 'error') return <div className="p-8 text-sm">No se pudo conectar con el CMS API. Revisa que esté encendido y vuelve a cargar la página.</div>
  return children
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthGate>
          <BlogProvider>
            <TemplatesProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="sitios" element={<Sites />} />
                  <Route path="articulos" element={<Posts />} />
                  <Route path="articulos/nuevo" element={<PostEditor />} />
                  <Route path="articulos/:id" element={<PostEditor />} />
                  <Route path="proyectos" element={<Projects />} />
                  <Route path="landing" element={<LandingPage />} />
                  <Route path="sobre-mi" element={<AboutPage />} />
                  <Route path="contacto" element={<ContactPage />} />
                  <Route path="publicar" element={<Publish />} />
                  <Route path="metricas" element={<Metrics />} />
                  <Route path="plantillas" element={<Templates />} />
                  <Route path="plantillas/:id" element={<TemplateEditor />} />
                  <Route path="conexiones" element={<ComingSoon page="conexiones" />} />
                  <Route path="seguridad" element={<ComingSoon page="seguridad" />} />
                  <Route path="*" element={<Dashboard />} />
                </Route>
              </Routes>
            </TemplatesProvider>
          </BlogProvider>
        </AuthGate>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
