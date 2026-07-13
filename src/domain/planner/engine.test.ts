import { describe, expect, it } from 'vitest'
import { findBestConflictSchedule, generateSchedules, getConflictPairs, isReleased, meetingsOverlap, toMinutes } from './engine'
import type { Subject } from './types'

describe('planner engine', () => {
  it('returns no schedule for an empty selection', () => expect(generateSchedules([], {}, {})).toEqual({ schedules: [], truncated: false }))
  it('checks prerequisites and mandatory-credit thresholds', () => {
    const subject: Subject = { code: 'B', name: 'B', hours: 30, credits: 2, stage: 2, nature: 'Obrigatória', blocks: [], prerequisites: ['A'], minMandatoryCredits: 20 }
    expect(isReleased(subject, new Set(['A']), 19)).toBe(false)
    expect(isReleased(subject, new Set(['A']), 20)).toBe(true)
  })
  it('converts time to minutes', () => expect(toMinutes('18:30')).toBe(1110))
  it('does not treat touching meetings as conflicts', () => expect(meetingsOverlap({ day: 1, start: '08:30', end: '10:10' }, { day: 1, start: '10:10', end: '11:50' })).toBe(false))
  it('finds an overlap on the same day', () => expect(meetingsOverlap({ day: 2, start: '18:30', end: '20:10' }, { day: 2, start: '19:30', end: '21:10' })).toBe(true))
  it('generates only compatible schedules', () => {
    const base = { hours: 30, credits: 2, stage: 1, nature: 'Obrigatória' as const, blocks: [], prerequisites: [] }
    const subjects: Subject[] = [{ ...base, code: 'A', name: 'A' }, { ...base, code: 'B', name: 'B' }]
    const sections = {
      A: [{ id: 'A1', label: 'A', professors: [], meetings: [{ day: 1, start: '08:30', end: '10:10' }] }],
      B: [
        { id: 'B1', label: 'A', professors: [], meetings: [{ day: 1, start: '09:30', end: '11:10' }] },
        { id: 'B2', label: 'B', professors: [], meetings: [{ day: 2, start: '09:30', end: '11:10' }] },
      ],
    }
    const result = generateSchedules(subjects, sections, {})
    expect(result.schedules).toHaveLength(1)
    expect(result.schedules[0].find((item) => item.subject.code === 'B')?.section.id).toBe('B2')
  })
  it('returns the least-conflicting preview and names its conflict pair', () => {
    const base = { hours: 30, credits: 2, stage: 1, nature: 'Obrigatória' as const, blocks: [], prerequisites: [] }
    const subjects: Subject[] = [{ ...base, code: 'A', name: 'Disciplina A' }, { ...base, code: 'B', name: 'Disciplina B' }, { ...base, code: 'C', name: 'Disciplina C' }]
    const sections = {
      A: [{ id: 'A1', label: 'A', professors: [], meetings: [{ day: 1, start: '08:30', end: '10:10' }] }],
      B: [{ id: 'B1', label: 'B', professors: [], meetings: [{ day: 1, start: '09:30', end: '11:10' }] }],
      C: [{ id: 'C1', label: 'C', professors: [], meetings: [{ day: 2, start: '09:30', end: '11:10' }] }],
    }
    const preview = findBestConflictSchedule(subjects, sections, {})
    expect(preview).toHaveLength(3)
    expect(getConflictPairs(preview).map((pair) => [pair.first.subject.code, pair.second.subject.code])).toEqual([['A', 'B']])
  })
})
