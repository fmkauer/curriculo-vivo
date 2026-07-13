import { relations } from 'drizzle-orm'
import { jsonb, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'
import { user } from './auth-schema'

export type PlanPayload = {
  selected: string[]
  forcedSections: Record<string, string>
}

export const semesterPlans = pgTable('semester_plan', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  institution: text('institution').notNull(),
  course: text('course').notNull(),
  term: text('term').notNull(),
  payload: jsonb('payload').$type<PlanPayload>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().$onUpdate(() => new Date()).notNull(),
}, (table) => [uniqueIndex('semester_plan_user_term_idx').on(table.userId, table.institution, table.course, table.term)])

export const semesterPlanRelations = relations(semesterPlans, ({ one }) => ({
  user: one(user, { fields: [semesterPlans.userId], references: [user.id] }),
}))

export const userAcademicProfiles = pgTable('user_academic_profile', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().unique().references(() => user.id, { onDelete: 'cascade' }),
  institution: text('institution').notNull().default('ufrgs'),
  course: text('course').notNull().default('engenharia-de-producao'),
  curriculum: text('curriculum').notNull().default('2026-1'),
  completedCodes: jsonb('completed_codes').$type<string[]>().notNull().default([]),
  studentName: text('student_name'),
  enrollment: text('enrollment'),
  historyImportedAt: timestamp('history_imported_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().$onUpdate(() => new Date()).notNull(),
})

export const userAcademicProfileRelations = relations(userAcademicProfiles, ({ one }) => ({
  user: one(user, { fields: [userAcademicProfiles.userId], references: [user.id] }),
}))
