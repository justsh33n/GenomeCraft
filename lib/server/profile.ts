import { randomUUID } from "node:crypto"
import { Pool } from "pg"
import { cookies } from "next/headers"
import type { NextResponse } from "next/server"

export const PROFILE_COOKIE = "gc_profile"
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const globalForPool = globalThis as unknown as { __gcPool?: Pool }

export const pool =
  globalForPool.__gcPool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
if (process.env.NODE_ENV !== "production") globalForPool.__gcPool = pool

export interface ProfileRow {
  id: string
  coins: number
  xp: number
  level: number
  plan: string
}

export interface ProfilePayload {
  profile: { coins: number; xp: number; level: number; plan: string }
  items: Array<{ itemId: string; shop: string }>
}

export function readProfileId(): string | null {
  const value = cookies().get(PROFILE_COOKIE)?.value
  return value && UUID.test(value) ? value : null
}

// The cookie is the player's only credential, so it is httpOnly and scoped to this app.
export function attachProfileCookie(response: NextResponse, profileId: string) {
  response.cookies.set(PROFILE_COOKIE, profileId, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 2,
  })
}

export async function createProfile(): Promise<ProfileRow> {
  const id = randomUUID()
  const { rows } = await pool.query<ProfileRow>(
    "insert into profiles (id) values ($1) returning id, coins, xp, level, plan",
    [id],
  )
  return rows[0]
}

export async function findProfile(id: string): Promise<ProfileRow | null> {
  const { rows } = await pool.query<ProfileRow>(
    "select id, coins, xp, level, plan from profiles where id = $1",
    [id],
  )
  return rows[0] ?? null
}

export async function loadPayload(profile: ProfileRow): Promise<ProfilePayload> {
  const { rows } = await pool.query<{ item_id: string; shop: string }>(
    "select item_id, shop from profile_items where profile_id = $1 order by acquired_at",
    [profile.id],
  )
  return {
    profile: { coins: profile.coins, xp: profile.xp, level: profile.level, plan: profile.plan },
    items: rows.map((row) => ({ itemId: row.item_id, shop: row.shop })),
  }
}
