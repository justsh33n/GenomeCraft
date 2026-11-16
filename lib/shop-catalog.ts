export type GameMode = "scientist" | "fun" | "educational"

export type NodeKind = "geneticNode" | "environmentNode" | "psychologicalNode"

export interface CatalogTrait {
  id: string
  label: string
  description: string
  value: number | string
  type?: string
  options?: string[]
}

export interface CatalogItem {
  id: string
  shop: GameMode
  name: string
  description: string
  cost: number
  nodeType?: NodeKind
  traits?: CatalogTrait[]
}

export const MODE_LABELS: Record<GameMode, { name: string; shop: string }> = {
  fun: { name: "Fun Mode", shop: "Fun" },
  scientist: { name: "Research Mode", shop: "Research" },
  educational: { name: "Educational Mode", shop: "Learning" },
}

// Server and client share this list: the server charges the cost listed here, never one sent by the browser.
export const SHOP_CATALOG: CatalogItem[] = [
  // Fun shop. The ids and costs below match the items already sold in the Fun DNA Shop.
  { id: "premium-traits", shop: "fun", name: "Premium Genetic Traits", description: "Unlock exclusive genetic traits for more diverse DNA combinations", cost: 200, nodeType: "geneticNode" },
  { id: "rare-environments", shop: "fun", name: "Rare Environmental Factors", description: "Add unique environmental influences to your simulations", cost: 150, nodeType: "environmentNode" },
  { id: "advanced-psychology", shop: "fun", name: "Advanced Psychological Traits", description: "Unlock complex psychological factors for deeper simulations", cost: 250, nodeType: "psychologicalNode" },
  { id: "celebrity-template", shop: "fun", name: "Celebrity Template", description: "Start from a celebrity life blueprint", cost: 300 },
  { id: "historical-template", shop: "fun", name: "Historical Figure Template", description: "Start from a historical figure blueprint", cost: 350 },
  { id: "future-template", shop: "fun", name: "Future Human Template", description: "Start from a future human blueprint", cost: 400 },
  { id: "luck-booster", shop: "fun", name: "Luck Booster", description: "Luck seems to follow you everywhere", cost: 300, nodeType: "geneticNode" },
  { id: "xp-multiplier", shop: "fun", name: "XP Multiplier", description: "Boost the XP you earn", cost: 150 },
  { id: "coin-magnet", shop: "fun", name: "Coin Magnet", description: "Boost the coins you earn", cost: 100 },
  { id: "party-mode", shop: "fun", name: "Party Mode Traits", description: "Celebration and social traits for epic life events", cost: 250, nodeType: "psychologicalNode" },
  { id: "genius-pack", shop: "fun", name: "Genius Traits Bundle", description: "Five high-intelligence traits for brilliant lives", cost: 350, nodeType: "geneticNode" },
  { id: "daily-special", shop: "fun", name: "Daily Special Trait", description: "Boosted creativity with unique bonuses", cost: 120, nodeType: "geneticNode" },

  // Research shop
  {
    id: "gwas-variant-pack",
    shop: "scientist",
    name: "GWAS Variant Pack",
    description: "Well-studied variants from genome-wide association studies: APOE, FTO and BDNF.",
    cost: 180,
    nodeType: "geneticNode",
    traits: [
      { id: "apoe-e4", label: "APOE e4 Allele", description: "Apolipoprotein E variant linked to lipid metabolism and late-life cognition", value: 40 },
      { id: "fto-rs9939609", label: "FTO rs9939609", description: "Common variant associated with body mass and appetite regulation", value: 50 },
      { id: "bdnf-val66met", label: "BDNF Val66Met", description: "Variant affecting activity-dependent release of brain-derived neurotrophic factor", value: 55 },
    ],
  },
  {
    id: "epigenetic-markers",
    shop: "scientist",
    name: "Epigenetic Marker Set",
    description: "Methylation and histone markers that change how genes are expressed.",
    cost: 220,
    nodeType: "environmentNode",
    traits: [
      { id: "dna-methylation-age", label: "DNA Methylation Age", description: "Biological age estimated from CpG methylation patterns", value: 50 },
      { id: "histone-acetylation", label: "Histone Acetylation", description: "Chromatin openness that influences transcription", value: 50 },
    ],
  },
  {
    id: "neuro-endophenotypes",
    shop: "scientist",
    name: "Neuro Endophenotypes",
    description: "Measurable brain-level traits used in psychiatric genetics research.",
    cost: 260,
    nodeType: "psychologicalNode",
    traits: [
      { id: "working-memory-capacity", label: "Working Memory Capacity", description: "Short-term storage and manipulation of information", value: 60 },
      { id: "stress-reactivity", label: "HPA Stress Reactivity", description: "Cortisol response to acute stress", value: 55 },
    ],
  },

  // Educational shop
  {
    id: "mendel-classics",
    shop: "educational",
    name: "Mendel's Pea Traits",
    description: "The classic traits from Mendel's pea plant experiments.",
    cost: 120,
    nodeType: "geneticNode",
    traits: [
      { id: "pea-plant-height", label: "Pea Plant Height", description: "Tall versus short, a classic dominant and recessive pair", value: 50 },
      { id: "seed-shape", label: "Seed Shape", description: "Round versus wrinkled seeds", value: 50 },
    ],
  },
  {
    id: "inheritance-patterns",
    shop: "educational",
    name: "Inheritance Patterns",
    description: "Dominant and recessive alleles to experiment with.",
    cost: 160,
    nodeType: "geneticNode",
    traits: [
      { id: "dominant-allele", label: "Dominant Allele", description: "One copy is enough to show the trait", value: 70 },
      { id: "recessive-allele", label: "Recessive Allele", description: "Two copies are needed to show the trait", value: 30 },
      { id: "codominance", label: "Codominance", description: "Both alleles show up at the same time", value: 50 },
    ],
  },
  {
    id: "lab-conditions",
    shop: "educational",
    name: "Lab Conditions",
    description: "Controlled environments for running clean experiments.",
    cost: 140,
    nodeType: "environmentNode",
    traits: [
      { id: "controlled-lab", label: "Controlled Lab Setting", description: "Keeps outside influences steady so one variable changes at a time", value: 50 },
      { id: "nutrition-level", label: "Nutrition Level", description: "How well fed the subject is during development", value: 60 },
    ],
  },

  // Traits for older Fun items that were never wired into the game's canvas helper.
]

// Trait lists for Fun items that already existed before this catalog.
export const FUN_ITEM_TRAITS: Record<string, CatalogTrait[]> = {
  "luck-booster": [{ id: "fortune-favored", label: "Fortune's Favor", description: "Luck seems to follow you everywhere", value: 85 }],
  "party-mode": [
    { id: "social-magnetism", label: "Social Magnetism", description: "People are naturally drawn to your charisma", value: 90 },
    { id: "celebration-master", label: "Celebration Master", description: "You know how to make every moment special", value: 80 },
    { id: "joy-spreader", label: "Joy Spreader", description: "Your happiness is contagious", value: 85 },
  ],
  "genius-pack": [
    { id: "photographic-memory", label: "Photographic Memory", description: "Perfect recall of information and experiences", value: 95 },
    { id: "pattern-recognition", label: "Pattern Recognition", description: "Exceptional ability to identify complex patterns", value: 90 },
    { id: "rapid-learning", label: "Rapid Learning", description: "Master new skills at incredible speed", value: 88 },
    { id: "analytical-genius", label: "Analytical Genius", description: "Break down complex problems effortlessly", value: 92 },
    { id: "innovation-spark", label: "Innovation Spark", description: "Revolutionary ideas come naturally", value: 89 },
  ],
}

export function getCatalogItem(itemId: string): CatalogItem | undefined {
  return SHOP_CATALOG.find((item) => item.id === itemId)
}

export function getItemTraits(itemId: string): CatalogTrait[] {
  return getCatalogItem(itemId)?.traits ?? FUN_ITEM_TRAITS[itemId] ?? []
}
