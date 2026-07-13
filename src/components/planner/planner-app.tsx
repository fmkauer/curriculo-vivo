import { useEffect, useMemo, useState } from 'react'
import { BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, CircleAlert, GraduationCap, History, LogIn, Search, Trash2 } from 'lucide-react'
import { curriculumBlocks, course, sectionsBySubject, subjects } from '#/data/catalog'
import { completedMandatoryCredits, findBestConflictSchedule, generateSchedules, getConflictPairs, isReleased, releaseReason } from '#/domain/planner/engine'
import { Button } from '#/components/ui/button'
import { WeeklyCalendar } from './weekly-calendar'

const storageKey = 'planeja-ufrgs-2026-2'

export function PlannerApp({ completedCodes, onEditHistory }: { completedCodes: string[]; onEditHistory: () => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const completed = useMemo(() => new Set(completedCodes), [completedCodes])
  const [forced, setForced] = useState<Record<string, string>>({})
  const [search, setSearch] = useState('')
  const [nature, setNature] = useState('Todas')
  const [onlyReleased, setOnlyReleased] = useState(false)
  const [alternative, setAlternative] = useState(0)
  const [draftLoaded, setDraftLoaded] = useState(false)
  const mandatoryCredits = useMemo(() => completedMandatoryCredits(subjects, completed), [completed])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
      setSelected(new Set(saved.selected ?? []))
      setForced(saved.forced ?? {})
    } catch { /* rascunho inválido é ignorado */ }
    finally { setDraftLoaded(true) }
  }, [])

  useEffect(() => {
    if (!draftLoaded) return
    localStorage.setItem(storageKey, JSON.stringify({ selected: [...selected], forced }))
  }, [selected, forced, draftLoaded])

  const offered = subjects.filter((subject) => sectionsBySubject[subject.code]?.length && !completed.has(subject.code))
  const visible = offered.filter((subject) => {
    const matchesSearch = `${subject.code} ${subject.name}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (nature === 'Todas' || subject.nature === nature) && (!onlyReleased || isReleased(subject, completed, mandatoryCredits))
  })
  const selectedSubjects = subjects.filter((subject) => selected.has(subject.code))
  const result = useMemo(() => generateSchedules(selectedSubjects, sectionsBySubject, forced), [selectedSubjects, forced])
  const safeAlternative = result.schedules.length ? Math.min(alternative, result.schedules.length - 1) : 0
  const conflictSchedule = useMemo(() => result.schedules.length ? [] : findBestConflictSchedule(selectedSubjects, sectionsBySubject, forced), [result.schedules.length, selectedSubjects, forced])
  const schedule = result.schedules[safeAlternative] ?? conflictSchedule
  const conflictPairs = useMemo(() => getConflictPairs(conflictSchedule), [conflictSchedule])
  const credits = selectedSubjects.reduce((sum, subject) => sum + subject.credits, 0)

  const toggle = (code: string) => {
    setAlternative(0)
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(code)) next.delete(code)
      else next.add(code)
      return next
    })
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-950">
      <header className="border-b border-blue-950/15 bg-gradient-to-br from-blue-950 via-blue-800 to-blue-600 text-white">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-5 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20"><GraduationCap /></div>
            <div><h1 className="text-xl font-extrabold tracking-tight">Planeja UFRGS</h1><p className="text-xs text-blue-100">Planejamento acadêmico aberto e colaborativo</p></div>
          </div>
          <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20" onClick={() => window.location.assign('/entrar')}><LogIn className="size-4" /> Entrar</Button>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-5 lg:px-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div><div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700"><BookOpen className="size-4" /> {course.institution}</div><h2 className="text-2xl font-black tracking-tight">{course.name}</h2><p className="mt-1 text-sm text-slate-500">Currículo {course.curriculum} · Oferta {course.term}</p></div>
          <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={onEditHistory}><History className="size-4" /> Editar histórico</Button><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700"><span className="mr-1 inline-block size-2 rounded-full bg-emerald-500" /> Dados comunitários</span></div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[420px_minmax(0,1fr)]">
          <aside className="self-start rounded-2xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:overflow-hidden">
            <div className="border-b border-slate-100 p-4">
              <div className="mb-4 flex items-center justify-between"><h3 className="font-extrabold">Escolha as disciplinas</h3><span className="text-xs font-semibold text-slate-400">{visible.length} disponíveis</span></div>
              <label className="relative block"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome ou código" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
              <div className="mt-3 grid grid-cols-2 gap-2"><select value={nature} onChange={(event) => setNature(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold"><option>Todas</option><option>Obrigatória</option><option>Eletiva</option></select><label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 text-xs font-semibold"><input type="checkbox" checked={onlyReleased} onChange={(event) => setOnlyReleased(event.target.checked)} className="accent-blue-600" /> Só liberadas</label></div>
              <div className="mt-4 grid grid-cols-3 gap-2"><Kpi value={credits} label="créditos" /><Kpi value={selected.size} label="disciplinas" /><Kpi value={result.schedules.length} label="grades" /></div>
            </div>
            <div className="space-y-2 overflow-y-auto p-3 xl:max-h-[calc(100vh-290px)]">
              {visible.map((subject) => {
                const released = isReleased(subject, completed, mandatoryCredits)
                const checked = selected.has(subject.code)
                return <article key={subject.code} className={`rounded-xl border p-3 transition ${checked ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-100' : 'border-slate-200 hover:border-slate-300'} ${!released ? 'opacity-60' : ''}`}>
                  <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" checked={checked} disabled={!released} onChange={() => toggle(subject.code)} className="mt-0.5 size-4 accent-blue-600" /><span className="min-w-0 flex-1"><strong className="block text-xs leading-snug">{subject.name}</strong><span className="mt-1 block text-[11px] text-slate-500">{subject.code} · etapa {subject.stage} · {subject.credits} cr.</span><span className="mt-2 flex flex-wrap gap-1"><Tag>{subject.nature}</Tag>{subject.blocks.map((block) => <Tag key={block}>{block}</Tag>)}{released ? <Tag green>Liberada</Tag> : <Tag red>{releaseReason(subject, completed, mandatoryCredits)}</Tag>}</span></span></label>
                  {checked && sectionsBySubject[subject.code].length > 1 && <select value={forced[subject.code] ?? ''} onChange={(event) => setForced((current) => ({ ...current, [subject.code]: event.target.value }))} className="mt-3 h-9 w-full rounded-lg border border-blue-200 bg-white px-2 text-xs"><option value="">Escolher melhor turma automaticamente</option>{sectionsBySubject[subject.code].map((item) => <option key={item.id} value={item.id}>Turma {item.label} · {item.meetings.map((meeting) => `${meeting.start}–${meeting.end}`).join(' / ')} · {item.professors.join(', ') || 'Professor não definido'}</option>)}</select>}
                </article>
              })}
            </div>
          </aside>

          <section className="min-w-0 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="flex items-center gap-2 font-extrabold"><CalendarDays className="size-5 text-blue-600" /> Sua semana</h3><p className="mt-1 text-xs text-slate-500">As melhores combinações aparecem primeiro</p></div><div className="flex items-center gap-2"><Button variant="outline" size="icon" aria-label="Grade anterior" disabled={result.schedules.length < 2} onClick={() => setAlternative((safeAlternative - 1 + result.schedules.length) % result.schedules.length)}><ChevronLeft className="size-4" /></Button><span className="min-w-28 text-center text-xs font-bold text-slate-600">{result.schedules.length ? `${safeAlternative + 1} de ${result.schedules.length}` : 'Sem alternativa'}</span><Button variant="outline" size="icon" aria-label="Próxima grade" disabled={result.schedules.length < 2} onClick={() => setAlternative((safeAlternative + 1) % result.schedules.length)}><ChevronRight className="size-4" /></Button><Button variant="ghost" size="icon" aria-label="Limpar" disabled={!selected.size} onClick={() => { setSelected(new Set()); setForced({}); setAlternative(0) }}><Trash2 className="size-4" /></Button></div></div>
              {selected.size > 0 && !result.schedules.length && <div className="mb-4 flex gap-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-900"><CircleAlert className="mt-0.5 size-5 shrink-0" /><div><strong>Esta seleção tem {conflictPairs.length} conflito(s) de horário.</strong><p className="mt-0.5 text-xs">A combinação com menos conflitos está desenhada abaixo. Troque uma turma ou remova uma disciplina.</p>{conflictPairs.length > 0 && <ul className="mt-2 space-y-1 text-xs font-semibold">{conflictPairs.map((pair) => <li key={`${pair.first.section.id}-${pair.second.section.id}`}>• {pair.first.subject.name} (turma {pair.first.section.label}) × {pair.second.subject.name} (turma {pair.second.section.label})</li>)}</ul>}</div></div>}
              {result.schedules.length > 0 && <div className="mb-4 flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"><Check className="size-5 shrink-0" /><span><strong>Grade válida.</strong> {result.schedules.length} combinação(ões) encontrada(s){result.truncated ? ' — mostrando as 100 melhores' : ''}.</span></div>}
              <WeeklyCalendar schedule={schedule} conflictPairs={conflictPairs} />
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="mb-3 font-extrabold">Disciplinas nesta grade</h3>{schedule.length ? <div className="space-y-2">{schedule.map((item) => <div key={item.subject.code} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs"><span><strong className="block">{item.subject.name}</strong><span className="text-slate-500">{item.section.professors.join(', ')}</span></span><span className="shrink-0 rounded-lg bg-white px-2 py-1 font-bold ring-1 ring-slate-200">Turma {item.section.label}</span></div>)}</div> : <p className="text-sm text-slate-400">Sua seleção aparecerá aqui.</p>}</div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h3 className="mb-3 font-extrabold">Progresso por bloco</h3><div className="space-y-3">{curriculumBlocks.map((block) => { const completedInBlock = block.subjects.filter((code) => completed.has(code)).length; const additions = selectedSubjects.filter((subject) => block.subjects.includes(subject.code) && !completed.has(subject.code)).length; const progress = Math.min(100, ((completedInBlock + additions) / block.total) * 100); return <div key={block.name}><div className="mb-1 flex justify-between text-xs"><span className="font-semibold">{block.name}</span><span className="text-slate-500">{completedInBlock}{additions ? ` + ${additions}` : ''}/{block.total}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} /></div></div> })}</div></div>
            </div>
          </section>
        </div>
      </main>
      <footer className="mx-auto flex max-w-[1600px] flex-wrap justify-between gap-3 px-5 py-8 text-xs text-slate-400"><span>Projeto comunitário independente · não afiliado oficialmente à UFRGS</span><span>Dados abertos · confira sempre no Portal do Aluno</span></footer>
    </div>
  )
}

function Kpi({ value, label }: { value: number; label: string }) { return <div className="rounded-xl bg-slate-50 p-2 text-center"><strong className="block text-lg text-slate-900">{value}</strong><span className="text-[10px] text-slate-500">{label}</span></div> }
function Tag({ children, green, red }: { children: React.ReactNode; green?: boolean; red?: boolean }) { return <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${green ? 'bg-emerald-100 text-emerald-700' : red ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{children}</span> }
