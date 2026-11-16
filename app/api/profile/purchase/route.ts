import { NextResponse } from "next/server"
import { pool, readProfileId } from "@/lib/server/profile"
import { getCatalogItem } from "@/lib/shop-catalog"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  const profileId = readProfileId()
  if (!profileId) return NextResponse.json({ error: "No profile" }, { status: 401 })

  let itemId: unknown
  try {
    ;({ itemId } = await request.json())
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 })
  }

  const item = typeof itemId === "string" ? getCatalogItem(itemId) : undefined
  if (!item) return NextResponse.json({ error: "Unknown item" }, { status: 404 })

  const client = await pool.connect()
  try {
    await client.query("begin")
    const { rows } = await client.query<{ coins: number }>(
      "select coins from profiles where id = $1 for update",
      [profileId],
    )
    if (!rows[0]) {
      await client.query("rollback")
      return NextResponse.json({ error: "No profile" }, { status: 404 })
    }

    const owned = await client.query(
      "select 1 from profile_items where profile_id = $1 and item_id = $2",
      [profileId, item.id],
    )
    if (owned.rowCount) {
      await client.query("rollback")
      return NextResponse.json({ ok: true, coins: rows[0].coins, itemId: item.id, shop: item.shop, alreadyOwned: true })
    }

    if (rows[0].coins < item.cost) {
      await client.query("rollback")
      return NextResponse.json({ error: "Not enough coins", coins: rows[0].coins }, { status: 402 })
    }

    const updated = await client.query<{ coins: number }>(
      "update profiles set coins = coins - $2, updated_at = now() where id = $1 returning coins",
      [profileId, item.cost],
    )
    await client.query(
      "insert into profile_items (profile_id, item_id, shop) values ($1, $2, $3)",
      [profileId, item.id, item.shop],
    )
    await client.query("commit")

    return NextResponse.json({ ok: true, coins: updated.rows[0].coins, itemId: item.id, shop: item.shop })
  } catch (error) {
    await client.query("rollback").catch(() => {})
    console.error("Purchase failed", error)
    return NextResponse.json({ error: "Purchase failed" }, { status: 500 })
  } finally {
    client.release()
  }
}
