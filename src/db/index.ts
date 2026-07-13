import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as authSchema from './auth-schema'
import * as appSchema from './schema'

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgresql://planner:planner@localhost:5432/planner',
})

export const db = drizzle(pool, { schema: { ...authSchema, ...appSchema } })
