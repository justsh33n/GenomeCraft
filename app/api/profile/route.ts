import { NextResponse } from "next/server"
import {
  attachProfileCookie,
  createProfile,
  findProfile,
  loadPayload,
  pool,
  readProfileId,
} from "@/lib/server/profile"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const existingId = readProfileId()
    const existing = existingId ? await findProfile(existingId) : null
    const profile = existing ?? (await createProfile())

    const response = NextResponse.json(await loadPayload(profile))
    if (!existing) attachProfileCookie(response, profile.id)
    return response
  } catch (error) {
    console.error("Failed to load profile", error)
    return NextResponse.json({ error: "Could not load profile" }, { status: 500 })
  }
}

function toInt(value: unknown, min: number, max: number): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null
  return Math.min(max, Math.max(min, Math.floor(value)))
}

export async function PATCH(request: Request) {
  const profileId = readProfileId()
  if (!profileId) return NextResponse.json({ error: "No profile" }, { status: 401 })

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 })
  }

  const coins = toInt(body.coins, 0, 10_000_000)
  const xp = toInt(body.xp, 0, 10_000_000)
  const level = toInt(body.level, 1, 1000)

  try {
    // Plan is never accepted from the browser; only a verified payment may change it.
    const { rowCount } = await pool.query(
      `update profiles
         set coins = coalesce($2, coins),
             xp = coalesce($3, xp),
             level = coalesce($4, level),
             updated_at = now()
       where id = $1`,
      [profileId, coins, xp, level],
    )
    if (!rowCount) return NextResponse.json({ error: "No profile" }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Failed to save profile", error)
    return NextResponse.json({ error: "Could not save profile" }, { status: 500 })
  }
}
