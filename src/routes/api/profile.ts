import { createFileRoute } from '@tanstack/react-router'
import { eq } from 'drizzle-orm'
import { auth } from '#/lib/auth'
import { db } from '#/db'
import { userAcademicProfiles } from '#/db/schema'

async function sessionFor(request: Request) {
  return auth.api.getSession({ headers: request.headers })
}

export const Route = createFileRoute('/api/profile')({
  server: { handlers: {
      GET: async ({ request }: { request: Request }) => {
        const session = await sessionFor(request)
        if (!session) return Response.json({ error: 'unauthorized' }, { status: 401 })
        const profile = await db.query.userAcademicProfiles.findFirst({ where: eq(userAcademicProfiles.userId, session.user.id) })
        return Response.json({ profile: profile ? { completedCodes: profile.completedCodes, studentName: profile.studentName, enrollment: profile.enrollment, importedAt: profile.historyImportedAt?.toISOString() ?? null } : null })
      },
      PUT: async ({ request }: { request: Request }) => {
        const session = await sessionFor(request)
        if (!session) return Response.json({ error: 'unauthorized' }, { status: 401 })
        const body = await request.json() as { completedCodes?: unknown; studentName?: unknown; enrollment?: unknown; importedAt?: unknown }
        if (!Array.isArray(body.completedCodes) || !body.completedCodes.every((code) => typeof code === 'string')) return Response.json({ error: 'invalid_profile' }, { status: 400 })
        const values = {
          id: crypto.randomUUID(), userId: session.user.id, completedCodes: [...new Set(body.completedCodes)],
          studentName: typeof body.studentName === 'string' ? body.studentName : null,
          enrollment: typeof body.enrollment === 'string' ? body.enrollment : null,
          historyImportedAt: typeof body.importedAt === 'string' ? new Date(body.importedAt) : null,
        }
        await db.insert(userAcademicProfiles).values(values).onConflictDoUpdate({ target: userAcademicProfiles.userId, set: { completedCodes: values.completedCodes, studentName: values.studentName, enrollment: values.enrollment, historyImportedAt: values.historyImportedAt, updatedAt: new Date() } })
        return Response.json({ ok: true })
      },
  } },
})
