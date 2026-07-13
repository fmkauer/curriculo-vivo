import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowLeft, GraduationCap, KeyRound, LoaderCircle, UserRound } from 'lucide-react'
import { authClient, usernameToEmail } from '#/lib/auth-client'
import { Button } from '#/components/ui/button'

export const Route = createFileRoute('/entrar')({ component: AuthPage })

function AuthPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(''); setMessage(''); setLoading(true)
    const email = usernameToEmail(username)
    try {
      if (!username.trim()) throw new Error('Informe seu usuário.')
      if (mode === 'forgot') {
        const result = await authClient.requestPasswordReset({ email, redirectTo: '/redefinir-senha' })
        if (result.error) throw new Error(result.error.message)
        setMessage('Pedido criado. Solicite ao administrador o link de redefinição registrado no log.')
      } else if (mode === 'signup') {
        if (password.length < 6) throw new Error('A senha deve ter pelo menos 6 caracteres.')
        const result = await authClient.signUp.email({ name: name.trim() || username, email, password })
        if (result.error) throw new Error(result.error.message)
        await navigate({ to: '/' })
      } else {
        const result = await authClient.signIn.email({ email, password })
        if (result.error) throw new Error('Usuário ou senha incorretos.')
        await navigate({ to: '/' })
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível continuar.') }
    finally { setLoading(false) }
  }

  return <main className="grid min-h-screen place-items-center bg-gradient-to-br from-blue-950 via-blue-800 to-blue-600 p-5">
    <div className="w-full max-w-md rounded-3xl border border-white/20 bg-white p-6 shadow-2xl sm:p-8">
      <Link to="/" className="mb-7 inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-700"><ArrowLeft className="size-4" /> Voltar ao planejador</Link>
      <div className="mb-6 flex items-center gap-3"><div className="grid size-12 place-items-center rounded-2xl bg-blue-600 text-white"><GraduationCap /></div><div><h1 className="text-xl font-black">{mode === 'login' ? 'Entre na sua conta' : mode === 'signup' ? 'Crie sua conta' : 'Esqueci minha senha'}</h1><p className="text-xs text-slate-500">Salve seu histórico e seus planos</p></div></div>
      <form onSubmit={submit} className="space-y-4">
        {mode === 'signup' && <Field label="Nome" value={name} onChange={setName} placeholder="Como devemos chamar você?" />}
        <Field label="Usuário" value={username} onChange={setUsername} placeholder="ex.: fernando" autoComplete="username" />
        {mode !== 'forgot' && <Field label="Senha" value={password} onChange={setPassword} placeholder="Mínimo de 6 caracteres" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />}
        {error && <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</p>}
        {message && <p className="rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">{message}</p>}
        <Button className="w-full" disabled={loading}>{loading ? <LoaderCircle className="size-4 animate-spin" /> : mode === 'forgot' ? <KeyRound className="size-4" /> : <UserRound className="size-4" />}{mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Criar conta' : 'Gerar pedido de redefinição'}</Button>
      </form>
      <div className="mt-5 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold">
        {mode !== 'login' && <button type="button" onClick={() => setMode('login')} className="text-blue-700">Já tenho conta</button>}
        {mode !== 'signup' && <button type="button" onClick={() => setMode('signup')} className="text-blue-700">Criar conta</button>}
        {mode !== 'forgot' && <button type="button" onClick={() => setMode('forgot')} className="text-slate-500">Esqueci a senha</button>}
      </div>
    </div>
  </main>
}

function Field({ label, value, onChange, ...props }: { label: string; value: string; onChange: (value: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'>) {
  return <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-700">{label}</span><input {...props} value={value} onChange={(event) => onChange(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
}
