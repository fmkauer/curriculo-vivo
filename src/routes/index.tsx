import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { PlannerApp } from '#/components/planner/planner-app'
import { CourseHistoryOnboarding, type AcademicProfile } from '#/components/onboarding/course-history-onboarding'

export const Route = createFileRoute('/')({ component: Home })

const profileKey = 'planeja-ufrgs-academic-profile'

function Home() {
  const [profile, setProfile] = useState<AcademicProfile | null | undefined>(undefined)
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    const local = localStorage.getItem(profileKey)
    const localProfile = local ? JSON.parse(local) as AcademicProfile : null
    fetch('/api/profile')
      .then(async (response) => response.ok ? (await response.json()).profile as AcademicProfile | null : localProfile)
      .then(setProfile)
      .catch(() => setProfile(localProfile))
  }, [])

  if (profile === undefined) return <div className="grid min-h-screen place-items-center bg-slate-50 text-blue-700"><div className="text-center"><LoaderCircle className="mx-auto size-8 animate-spin" /><p className="mt-3 text-xs font-bold">Carregando seu planejamento…</p></div></div>
  if (!profile || editing) return <CourseHistoryOnboarding initial={profile} onComplete={async (next) => {
    localStorage.setItem(profileKey, JSON.stringify(next))
    await fetch('/api/profile', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(next) }).catch(() => undefined)
    setProfile(next)
    setEditing(false)
  }} />
  return <PlannerApp completedCodes={profile.completedCodes} onEditHistory={() => setEditing(true)} />
}
