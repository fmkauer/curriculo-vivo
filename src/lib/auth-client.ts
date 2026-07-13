import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient()

export const usernameToEmail = (username: string) =>
  `${username.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '')}@planeja.local`
