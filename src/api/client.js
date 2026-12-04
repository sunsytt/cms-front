// Cliente de la API del CMS. El front habla SOLO con el CMS (como pide el diagrama del maestro).
export const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function formatDetail(detail) {
  if (!detail) return null
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((d) => `${(d.loc || []).filter((p) => p !== 'body').join('.') || 'campo'}: ${d.msg}`)
      .join(' · ')
  }
  return JSON.stringify(detail)
}

async function request(method, path, body) {
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, `No se pudo conectar con el CMS API en ${BASE}`)
  }
  if (res.status === 204) return null
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    /* respuesta sin JSON */
  }
  if (!res.ok) throw new ApiError(res.status, formatDetail(data?.detail) || res.statusText || 'Error')
  return data
}

const get = (p) => request('GET', p)
const post = (p, b) => request('POST', p, b)
const put = (p, b) => request('PUT', p, b)
const del = (p) => request('DELETE', p)

export const api = {
  blogs: {
    list: () => get('/api/blogs'),
    create: (d) => post('/api/blogs', d),
    update: (id, d) => put(`/api/blogs/${id}`, d),
    remove: (id) => del(`/api/blogs/${id}`),
  },
  posts: {
    list: (blogId) => get(`/api/blogs/${blogId}/posts`),
    get: (id) => get(`/api/posts/${id}`),
    create: (blogId, d) => post(`/api/blogs/${blogId}/posts`, d),
    update: (id, d) => put(`/api/posts/${id}`, d),
    remove: (id) => del(`/api/posts/${id}`),
  },
  projects: {
    list: (blogId) => get(`/api/blogs/${blogId}/projects`),
    create: (blogId, d) => post(`/api/blogs/${blogId}/projects`, d),
    update: (id, d) => put(`/api/projects/${id}`, d),
    remove: (id) => del(`/api/projects/${id}`),
  },
  templates: {
    list: () => get('/api/templates'),
    options: () => get('/api/templates/options'),
    get: (id) => get(`/api/templates/${id}`),
    create: (d) => post('/api/templates', d),
    update: (id, d) => put(`/api/templates/${id}`, d),
    remove: (id) => del(`/api/templates/${id}`),
  },
  landing: {
    get: (blogId) => get(`/api/blogs/${blogId}/landing`),
    save: (blogId, d) => put(`/api/blogs/${blogId}/landing`, d),
  },
  about: {
    get: (blogId) => get(`/api/blogs/${blogId}/about`),
    save: (blogId, d) => put(`/api/blogs/${blogId}/about`, d),
  },
  contact: {
    get: (blogId) => get(`/api/blogs/${blogId}/contact`),
    save: (blogId, d) => put(`/api/blogs/${blogId}/contact`, d),
  },
  builds: {
    run: (blogId) => post('/api/build', { blogId }),
    get: (id) => get(`/api/build/${id}`),
    list: (blogId) => get(`/api/blogs/${blogId}/builds`),
    publish: (id, kind) => post(`/api/build/${id}/publish/${kind}`, {}),
  },
  metrics: (blogId, days = 30) => get(`/api/metrics/${blogId}?days=${days}`),
}

/** Devuelve null si el recurso aún no existe (404) en lugar de lanzar. */
export async function orNull(promise) {
  try {
    return await promise
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null
    throw e
  }
}
