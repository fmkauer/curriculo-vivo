import { describe, expect, it } from 'vitest'
import { offerings, subjects } from './catalog'

describe('generated academic catalog', () => {
  it('contains the complete curriculum and all supplied sections', () => {
    expect(subjects).toHaveLength(78)
    expect(offerings.reduce((sum, offering) => sum + offering.sections.length, 0)).toBe(138)
  })
  it('has valid meetings and unique subject codes', () => {
    expect(new Set(subjects.map((subject) => subject.code)).size).toBe(subjects.length)
    for (const offering of offerings) for (const section of offering.sections) for (const meeting of section.meetings) {
      expect(meeting.day).toBeGreaterThanOrEqual(1)
      expect(meeting.day).toBeLessThanOrEqual(6)
      expect(meeting.start < meeting.end).toBe(true)
    }
  })
})
