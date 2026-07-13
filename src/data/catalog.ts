import rawCatalog from './generated/catalog.json'
import type { Offering, Subject } from '#/domain/planner/types'

type RawSubject = Omit<Subject, 'blocks'>

export const course = rawCatalog.course
export const aliases = rawCatalog.aliases as Record<string, string[]>
export const aliasToCanonical = new Map(
  Object.entries(aliases).flatMap(([canonical, values]) => values.map((alias) => [alias, canonical])),
)

export const curriculumBlocks = rawCatalog.blocks.map((block) => ({
  name: block.name,
  subjects: block.subjects,
  total: block.subjects.length,
}))

const blocksBySubject = new Map<string, string[]>()
for (const block of curriculumBlocks) {
  for (const code of block.subjects) {
    blocksBySubject.set(code, [...(blocksBySubject.get(code) ?? []), block.name])
  }
}

export const subjects: Subject[] = (rawCatalog.subjects as RawSubject[]).map((subject) => ({
  ...subject,
  nature: subject.nature as Subject['nature'],
  blocks: blocksBySubject.get(subject.code) ?? [],
  allowConflict: subject.code === 'INF01074',
}))

export const offerings = rawCatalog.offerings as Offering[]
export const sectionsBySubject = Object.fromEntries(offerings.map((item) => [item.subjectCode, item.sections]))
export const subjectByCode = new Map(subjects.map((subject) => [subject.code, subject]))

export const canonicalizeCode = (code: string) => aliasToCanonical.get(code.trim().toUpperCase()) ?? code.trim().toUpperCase()
