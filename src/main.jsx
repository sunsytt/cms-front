import React from 'react'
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

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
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
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
