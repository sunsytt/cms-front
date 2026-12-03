import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api/client'

const Ctx = createContext(null)
export const useBlogs = () => useContext(Ctx)

const KEY = 'cms-blog-id'
const read = () => {
  try {
    return Number(localStorage.getItem(KEY)) || null
  } catch {
    return null
  }
}

export function BlogProvider({ children }) {
  const [blogs, setBlogs] = useState([])
  const [selected, setSelected] = useState(read)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    try {
      const list = await api.blogs.list()
      setBlogs(list)
      setError(null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const blog = useMemo(
    () => blogs.find((b) => b.id === selected) || blogs[0] || null,
    [blogs, selected],
  )

  const select = (id) => {
    setSelected(id)
    try {
      localStorage.setItem(KEY, String(id))
    } catch {
      /* sin almacenamiento */
    }
  }

  return (
    <Ctx.Provider value={{ blogs, blog, blogId: blog?.id ?? null, select, reload, loading, error }}>
      {children}
    </Ctx.Provider>
  )
}

/* ------------------------------------------------------------------ Plantillas (compartidas por el editor y la página de plantillas) */
const TCtx = createContext(null)
export const useTemplates = () => useContext(TCtx)

export function TemplatesProvider({ children }) {
  const [state, setState] = useState({ templates: [], options: null, loading: true, error: null })

  const reload = useCallback(async () => {
    try {
      const [templates, options] = await Promise.all([api.templates.list(), api.templates.options()])
      setState({ templates, options, loading: false, error: null })
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }))
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return <TCtx.Provider value={{ ...state, reload }}>{children}</TCtx.Provider>
}
