import type { Meeting, PlannedSection } from '#/domain/planner/types'
import { meetingsOverlap, toMinutes, type ConflictPair } from '#/domain/planner/engine'

const days = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const start = 8 * 60
const end = 22 * 60 + 30
const pixelsPerMinute = 0.72

const colors = [
  'bg-blue-100 border-blue-600 text-blue-950',
  'bg-violet-100 border-violet-600 text-violet-950',
  'bg-emerald-100 border-emerald-600 text-emerald-950',
  'bg-amber-100 border-amber-600 text-amber-950',
  'bg-rose-100 border-rose-600 text-rose-950',
]

type CalendarEvent = { item: PlannedSection; meeting: Meeting; colorIndex: number; column: number; columns: number }

export function layoutDayEvents(schedule: PlannedSection[], day: number): CalendarEvent[] {
  const events = schedule.flatMap((item, colorIndex) => item.section.meetings.filter((meeting) => meeting.day === day).map((meeting) => ({ item, meeting, colorIndex, column: 0, columns: 1 })))
    .sort((first, second) => toMinutes(first.meeting.start) - toMinutes(second.meeting.start) || toMinutes(first.meeting.end) - toMinutes(second.meeting.end))
  let startIndex = 0
  while (startIndex < events.length) {
    let endIndex = startIndex + 1
    let clusterEnd = toMinutes(events[startIndex].meeting.end)
    while (endIndex < events.length && toMinutes(events[endIndex].meeting.start) < clusterEnd) {
      clusterEnd = Math.max(clusterEnd, toMinutes(events[endIndex].meeting.end))
      endIndex++
    }
    const columnEnds: number[] = []
    for (const event of events.slice(startIndex, endIndex)) {
      let column = columnEnds.findIndex((columnEnd) => columnEnd <= toMinutes(event.meeting.start))
      if (column === -1) { column = columnEnds.length; columnEnds.push(toMinutes(event.meeting.end)) }
      else columnEnds[column] = toMinutes(event.meeting.end)
      event.column = column
    }
    const columns = Math.max(1, columnEnds.length)
    for (const event of events.slice(startIndex, endIndex)) event.columns = columns
    startIndex = endIndex
  }
  return events
}

export function meetingHasConflict(item: PlannedSection, meeting: Meeting, conflictPairs: ConflictPair[]) {
  return conflictPairs.some((pair) => {
    const other = pair.first.section.id === item.section.id ? pair.second : pair.second.section.id === item.section.id ? pair.first : null
    return other?.section.meetings.some((candidate) => meetingsOverlap(meeting, candidate)) ?? false
  })
}

export function WeeklyCalendar({ schedule, conflictPairs = [] }: { schedule: PlannedSection[]; conflictPairs?: ConflictPair[] }) {
  if (!schedule.length) {
    return <div className="grid min-h-96 place-items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 text-center text-sm text-slate-500">Selecione disciplinas para visualizar sua semana.</div>
  }
  const height = (end - start) * pixelsPerMinute
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <div className="grid min-w-[840px] grid-cols-[64px_repeat(6,minmax(120px,1fr))]">
        <div className="sticky left-0 z-20 border-b border-r border-slate-200 bg-slate-50" />
        {days.map((day) => <div key={day} className="border-b border-r border-slate-200 bg-slate-50 px-2 py-3 text-center text-xs font-bold text-slate-600">{day}</div>)}
        <div className="sticky left-0 z-10 border-r border-slate-200 bg-white" style={{ height }}>
          {Array.from({ length: 15 }, (_, index) => 8 + index).map((hour) => <span key={hour} className="absolute right-2 -translate-y-1/2 text-[10px] text-slate-400" style={{ top: (hour * 60 - start) * pixelsPerMinute }}>{String(hour).padStart(2, '0')}:00</span>)}
        </div>
        {days.map((day, dayIndex) => (
          <div key={day} className="relative border-r border-slate-200 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_42px,#eef2f7_43px)]" style={{ height }}>
            {layoutDayEvents(schedule, dayIndex + 1).map(({ item, meeting, colorIndex, column, columns }) => {
              const conflicting = meetingHasConflict(item, meeting, conflictPairs)
              const gap = 4
              return <div key={`${item.section.id}-${meeting.start}`} className={`absolute overflow-hidden rounded-lg border-l-4 p-2 shadow-sm ${conflicting ? 'border-red-700 bg-red-100 text-red-950 ring-1 ring-red-300' : colors[colorIndex % colors.length]}`} style={{ top: (toMinutes(meeting.start) - start) * pixelsPerMinute, height: Math.max(46, (toMinutes(meeting.end) - toMinutes(meeting.start)) * pixelsPerMinute - 3), left: `calc(${column * (100 / columns)}% + ${gap}px)`, width: `calc(${100 / columns}% - ${gap + gap / columns}px)` }}>
                <strong className="block text-[11px] leading-tight">{item.subject.name}</strong>
                <span className="mt-1 block text-[10px]">{meeting.start}–{meeting.end} · {item.section.label}</span>
                <span className="block truncate text-[9px] opacity-70">{item.section.professors.join(', ') || 'Professor não definido'}</span>
                {meeting.location && <span className="block truncate text-[9px] opacity-60">{meeting.location}</span>}
                {conflicting && <span className="mt-1 block text-[9px] font-black uppercase">Conflito</span>}
              </div>
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
