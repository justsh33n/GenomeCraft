"use client"

import { ArrowRight, Check, Coins, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SHOP_CATALOG, MODE_LABELS, type GameMode } from "@/lib/shop-catalog"

const KIND_LABEL = {
  geneticNode: "Genetic",
  environmentNode: "Environment",
  psychologicalNode: "Psychological",
} as const

interface ModeShopProps {
  shop: GameMode
  coins: number
  ownedItemIds: string[]
  onBuy: (itemId: string) => void
  onUse: (itemId: string, nodeType: string) => void
}

export default function ModeShop({ shop, coins, ownedItemIds, onBuy, onUse }: ModeShopProps) {
  const items = SHOP_CATALOG.filter((item) => item.shop === shop)

  return (
    <ScrollArea className="h-[55vh]" style={{ touchAction: "pan-y" }} type="always">
      <div className="space-y-3 px-4 py-3 pb-8">
        <p className="text-sm text-slate-400">
          {MODE_LABELS[shop].name} packs add nodes you can use in any mode. Anything you buy stays yours.
        </p>
        {items.map((item) => {
          const owned = ownedItemIds.includes(item.id)
          const affordable = coins >= item.cost
          return (
            <div key={item.id} className="rounded-lg border border-slate-700 bg-slate-800/50 p-4">
              <div className="mb-1 flex items-start justify-between gap-3">
                <h3 className="text-sm font-medium text-white">{item.name}</h3>
                <div className="flex shrink-0 items-center gap-1 rounded-full bg-black/40 px-2 py-0.5">
                  <Coins className="h-3.5 w-3.5 text-yellow-400" aria-hidden="true" />
                  <span className="text-xs font-medium text-white">{item.cost}</span>
                </div>
              </div>
              <p className="mb-2 text-sm text-slate-300">{item.description}</p>
              {item.traits && (
                <ul className="mb-3 flex flex-wrap gap-1.5">
                  {item.traits.map((trait) => (
                    <li
                      key={trait.id}
                      className="rounded-full border border-slate-600 px-2 py-0.5 text-xs text-slate-300"
                    >
                      {trait.label}
                    </li>
                  ))}
                  {item.nodeType && (
                    <li className="rounded-full bg-purple-500/20 px-2 py-0.5 text-xs text-purple-200">
                      {KIND_LABEL[item.nodeType]}
                    </li>
                  )}
                </ul>
              )}
              {owned ? (
                <div className="flex gap-2">
                  <Button className="flex-1 cursor-default bg-green-600 hover:bg-green-600" disabled>
                    <Check className="mr-1 h-4 w-4" /> Owned
                  </Button>
                  {item.nodeType && (
                    <Button
                      className="bg-blue-600 px-3 hover:bg-blue-700"
                      onClick={() => onUse(item.id, item.nodeType as string)}
                      title="Add to DNA canvas"
                    >
                      <ArrowRight className="h-4 w-4" />
                      <span className="sr-only">Add to canvas</span>
                    </Button>
                  )}
                </div>
              ) : (
                <Button
                  className={`w-full ${
                    affordable
                      ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700"
                      : "cursor-not-allowed bg-slate-700 opacity-70"
                  }`}
                  disabled={!affordable}
                  onClick={() => onBuy(item.id)}
                >
                  {affordable ? (
                    <>Buy for {item.cost} coins</>
                  ) : (
                    <>
                      <Lock className="mr-1 h-4 w-4" /> Need {item.cost - coins} more coins
                    </>
                  )}
                </Button>
              )}
            </div>
          )
        })}
      </div>
    </ScrollArea>
  )
}
