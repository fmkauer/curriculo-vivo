import { useMemo, useRef, useState } from 'react'
import { Check, ChevronRight, FileText, GraduationCap, LoaderCircle, Search, Upload, X } from 'lucide-react'
import { subjects } from '#/data/catalog'
import { parseHistoryPdf, type ImportedHistory } from '#/domain/history/parse-history'
import { Button } from '#/components/ui/button'

export type AcademicProfile = {
  completedCodes: string[]
  studentName?: string | null
  enrollment?: string | null
  importedAt?: string | null
}

export function CourseHistoryOnboarding({ initial, onComplete }: { initial?: AcademicProfile | null; onComplete: (profile: AcademicProfile) => Promise<void> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [completed, setCompleted] = useState(new Set(initial?.completedCodes ?? []))
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState<number | 'all'>('all')
  const [imported, setImported] = useState<ImportedHistory | null>(null)
  const [importing, setImporting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const visible = useMemo(() => subjects.filter((subject) => {
    const query = search.toLocaleLowerCase('pt-BR')
    return (!query || `${subject.code} ${subject.name}`.toLocaleLowerCase('pt-BR').includes(query)) && (stage === 'all' || subject.stage === stage)
  }), [search, stage])

  const importFile = async (file?: File) => {
    if (!file) return
    setImporting(true); setError('')
    try {
      const result = await parseHistoryPdf(file)
      if (!result.items.length) throw new Error('Não encontrei disciplinas concluídas neste PDF. Confirme se é o “Histórico do Curso” da UFRGS.')
      setImported(result)
      setCompleted(new Set(result.items.map((item) => item.code)))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível ler o PDF.')
    } finally { setImporting(false) }
  }

  const toggle = (code: string) => setCompleted((current) => {
    const next = new Set(current)
    if (next.has(code)) next.delete(code); else next.add(code)
    return next
  })

  const credits = subjects.filter((subject) => completed.has(subject.code)).reduce((sum, subject) => sum + subject.credits, 0)

  return <div className="min-h-screen bg-[#f5f7fb] text-slate-950">
    <header className="border-b border-blue-950/10 bg-gradient-to-br from-blue-950 via-blue-800 to-blue-600 text-white">
      <div className="mx-auto max-w-6xl px-5 py-8"><div className="mb-5 flex items-center gap-3"><div className="grid size-11 place-items-center rounded-2xl bg-white/15"><GraduationCap /></div><div><strong className="text-lg">Planeja UFRGS</strong><p className="text-xs text-blue-100">Configure seu ponto de partida</p></div></div><p className="text-sm font-semibold text-blue-200">ETAPA 1 DE 2</p><h1 className="mt-2 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Quais disciplinas você já cursou?</h1><p className="mt-2 max-w-2xl text-sm text-blue-100">Isso permite calcular pré-requisitos, créditos e o melhor caminho para os próximos semestres.</p></div>
    </header>

    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-5">
      <section className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div className="flex gap-3"><div className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700"><FileText /></div><div><h2 className="font-extrabold">Importe seu Histórico do Curso</h2><p className="mt-1 text-xs text-slate-500">Envie o PDF do Portal do Aluno. Aprovadas, matriculadas e liberações com crédito serão marcadas.</p></div></div><input ref={inputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(event) => importFile(event.target.files?.[0])} /><Button onClick={() => inputRef.current?.click()} disabled={importing}>{importing ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}{importing ? 'Lendo histórico…' : 'Selecionar PDF'}</Button></div>
        {error && <div className="mt-4 flex gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700"><X className="size-4 shrink-0" />{error}</div>}
        {imported && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><div className="flex items-center gap-2 font-bold"><Check className="size-4" /> Histórico importado: {imported.items.length} disciplinas reconhecidas</div><p className="mt-1 text-xs">{imported.studentName ? `${imported.studentName} · ` : ''}{imported.items.filter((item) => item.status === 'Matriculado').length} matriculadas consideradas concluídas no planejamento.</p>{imported.ignoredCodes.length > 0 && <p className="mt-2 text-[11px] text-amber-800">Ignoradas por não pertencerem ao currículo atual: {imported.ignoredCodes.join(', ')}.</p>}</div>}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4"><div className="flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar disciplina ou código" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-blue-500" /></label><select value={stage} onChange={(event) => setStage(event.target.value === 'all' ? 'all' : Number(event.target.value))} className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold"><option value="all">Todas as etapas</option>{Array.from({ length: 10 }, (_, index) => index + 1).map((value) => <option key={value} value={value}>Etapa {value}</option>)}</select></div><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-500">Revise o resultado e ajuste manualmente se necessário.</p><div className="flex gap-2"><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">{completed.size} disciplinas</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">{credits} créditos</span></div></div></div>
        <div className="grid max-h-[52vh] gap-2 overflow-y-auto p-3 sm:grid-cols-2 lg:grid-cols-3">{visible.map((subject) => <label key={subject.code} className={`flex cursor-pointer gap-3 rounded-xl border p-3 transition ${completed.has(subject.code) ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-100' : 'border-slate-200 hover:border-slate-300'}`}><input type="checkbox" checked={completed.has(subject.code)} onChange={() => toggle(subject.code)} className="mt-0.5 size-4 accent-blue-600" /><span><strong className="block text-xs leading-snug">{subject.name}</strong><span className="mt-1 block text-[11px] text-slate-500">{subject.code} · {subject.credits} cr. · etapa {subject.stage ?? 'livre'}</span></span></label>)}</div>
      </section>

      <div className="sticky bottom-4 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur"><p className="hidden text-xs text-slate-500 sm:block">Você poderá editar seu histórico depois.</p><Button className="ml-auto" disabled={saving} onClick={async () => { setSaving(true); await onComplete({ completedCodes: [...completed], studentName: imported?.studentName, enrollment: imported?.enrollment, importedAt: imported ? new Date().toISOString() : null }); setSaving(false) }}>{saving ? <LoaderCircle className="size-4 animate-spin" /> : null}Continuar para o planejador <ChevronRight className="size-4" /></Button></div>
    </main>
  </div>
}
