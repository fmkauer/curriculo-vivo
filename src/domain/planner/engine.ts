import type { Meeting, PlannedSection, ScheduleResult, Section, Subject } from './types'

export const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export const meetingsOverlap = (a: Meeting, b: Meeting) =>
  a.day === b.day && toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end)

export const sectionsConflict = (a: Section, b: Section) =>
  a.meetings.some((first) => b.meetings.some((second) => meetingsOverlap(first, second)))

export const plannedSectionsConflict = (a: PlannedSection, b: PlannedSection) =>
  sectionsConflict(a.section, b.section) && !a.subject.allowConflict && !b.subject.allowConflict

export type ConflictPair = { first: PlannedSection; second: PlannedSection }

export function getConflictPairs(schedule: PlannedSection[]): ConflictPair[] {
  const pairs: ConflictPair[] = []
  for (let index = 0; index < schedule.length; index++) {
    for (let other = index + 1; other < schedule.length; other++) {
      if (plannedSectionsConflict(schedule[index], schedule[other])) pairs.push({ first: schedule[index], second: schedule[other] })
    }
  }
  return pairs
}

export function findBestConflictSchedule(
  subjects: Subject[],
  sectionsBySubject: Record<string, Section[]>,
  forcedSections: Record<string, string>,
  visitLimit = 50_000,
) {
  if (!subjects.length) return []
  const options = subjects.map((subject) => ({
    subject,
    sections: (sectionsBySubject[subject.code] ?? []).filter(
      (section) => !forcedSections[subject.code] || section.id === forcedSections[subject.code],
    ),
  })).sort((first, second) => first.sections.length - second.sections.length)
  if (options.some((option) => !option.sections.length)) return []

  let best: PlannedSection[] = []
  let bestConflicts = Number.POSITIVE_INFINITY
  let visited = 0
  const current: PlannedSection[] = []
  const walk = (index: number, conflictCount: number) => {
    if (visited++ >= visitLimit || conflictCount >= bestConflicts) return
    if (index === options.length) {
      best = [...current]
      bestConflicts = conflictCount
      return
    }
    const option = options[index]
    for (const section of option.sections) {
      const candidate = { subject: option.subject, section }
      const added = current.filter((selected) => plannedSectionsConflict(selected, candidate)).length
      current.push(candidate)
      walk(index + 1, conflictCount + added)
      current.pop()
    }
  }
  walk(0, 0)
  return best
}

export function generateSchedules(
  subjects: Subject[],
  sectionsBySubject: Record<string, Section[]>,
  forcedSections: Record<string, string>,
  limit = 100,
): ScheduleResult {
  if (subjects.length === 0) return { schedules: [], truncated: false }
  const options = subjects
    .map((subject) => ({
      subject,
      sections: (sectionsBySubject[subject.code] ?? []).filter(
        (section) => !forcedSections[subject.code] || section.id === forcedSections[subject.code],
      ),
    }))
    .sort((a, b) => a.sections.length - b.sections.length)

  if (options.some((option) => option.sections.length === 0)) return { schedules: [], truncated: false }

  const schedules: PlannedSection[][] = []
  const current: PlannedSection[] = []
  let truncated = false

  const walk = (index: number) => {
    if (schedules.length >= limit) {
      truncated = true
      return
    }
    if (index === options.length) {
      schedules.push([...current])
      return
    }
    const option = options[index]
    for (const section of option.sections) {
      const candidate = { subject: option.subject, section }
      if (!current.some((selected) => plannedSectionsConflict(selected, candidate))) {
        current.push(candidate)
        walk(index + 1)
        current.pop()
      }
    }
  }

  walk(0)
  schedules.sort((a, b) => scheduleScore(a) - scheduleScore(b))
  return { schedules, truncated }
}

export function scheduleScore(schedule: PlannedSection[]) {
  const days = new Set<number>()
  let gaps = 0
  for (let day = 1; day <= 6; day++) {
    const meetings = schedule
      .flatMap((item) => item.section.meetings)
      .filter((meeting) => meeting.day === day)
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
    if (meetings.length) days.add(day)
    for (let index = 1; index < meetings.length; index++) {
      gaps += Math.max(0, toMinutes(meetings[index].start) - toMinutes(meetings[index - 1].end))
    }
  }
  return days.size * 240 + gaps
}

export function completedMandatoryCredits(subjects: Subject[], completed: Set<string>) {
  return subjects
    .filter((subject) => completed.has(subject.code) && (subject.nature === 'Obrigatória' || subject.nature === 'Alternativa'))
    .reduce((sum, subject) => sum + subject.credits, 0)
}

export function isReleased(subject: Subject, completed: Set<string>, mandatoryCredits = Number.POSITIVE_INFINITY) {
  return subject.prerequisites.every((code) => completed.has(code)) && mandatoryCredits >= (subject.minMandatoryCredits ?? 0)
}

export function releaseReason(subject: Subject, completed: Set<string>, mandatoryCredits: number) {
  const missing = subject.prerequisites.filter((code) => !completed.has(code))
  const reasons: string[] = []
  if (missing.length) reasons.push(`Falta: ${missing.join(', ')}`)
  if (mandatoryCredits < (subject.minMandatoryCredits ?? 0)) reasons.push(`Exige ${subject.minMandatoryCredits} créditos obrigatórios`)
  return reasons.join(' · ')
}

export function findConflicts(schedule: PlannedSection[]) {
  const conflicts = new Set(getConflictPairs(schedule).flatMap((pair) => [pair.first.subject.code, pair.second.subject.code]))
  return conflicts
}
