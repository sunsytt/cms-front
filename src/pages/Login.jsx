import { useState } from 'react'
import { Lock, Sparkles } from 'lucide-react'
import { api, setToken } from '../api/client'
import { Button, ErrorBox } from '../components/ui'

export default function Login({ onDone }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { token } = await api.auth.login(password)
      setToken(token)
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-soft p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-3xl border border-line bg-surface p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-ink text-emerald"><Sparkles className="h-5 w-5" /></div>
          <div className="leading-tight">
            <p className="font-semibold">CMS Blogs</p>
            <p className="text-xs text-muted">Panel de contenido</p>
          </div>
        </div>
        <label className="block text-sm font-medium">
          Contraseña
          <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-line bg-soft px-3.5">
            <Lock className="h-4 w-4 shrink-0 text-muted" />
            <input
              type="password"
              autoFocus
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent py-2.5 text-sm outline-none"
            />
          </div>
        </label>
        {error && <ErrorBox>{error}</ErrorBox>}
        <Button type="submit" variant="dark" loading={loading} disabled={!password} className="w-full">Entrar</Button>
      </form>
    </div>
  )
}