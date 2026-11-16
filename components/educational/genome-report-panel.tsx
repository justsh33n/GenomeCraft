"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"
import { X, Dna, Globe, Brain, Microscope, FlaskConical, Users, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { geneticNodes, environmentNodes, psychologicalNodes } from "@/lib/node-data"
import {
  LessonSection,
  Prose,
  StatGrid,
  SourceLinks,
  CautionNote,
  DataLabel,
} from "@/components/educational/learning-theme"
import {
  CentralDogmaDiagram,
  CodonDiagram,
  GenomeScaleDiagram,
  DnaDoubleHelixDiagram,
} from "@/components/educational/dna-diagrams"

interface GenomeReportPanelProps {
  lifeData: any
  /** The React Flow nodes the learner placed on the canvas. */
  nodes: any[]
  onClose: () => void
}

/** Look up the scientific record behind a node, which survives the friendly relabelling. */
const findSource = (id: string) =>
  geneticNodes.find((n) => n.id === id) ||
  environmentNodes.find((n) => n.id === id) ||
  psychologicalNodes.find((n) => n.id === id)

const describeLevel = (value: unknown) => {
  if (typeof value !== "number") return String(value ?? "\u2014")
  if (value < 33) return "Low"
  if (value < 66) return "Average"
  return "High"
}

export default function GenomeReportPanel({ lifeData, nodes, onClose }: GenomeReportPanelProps) {
  const genetic = useMemo(() => nodes.filter((n) => n.type === "geneticNode"), [nodes])
  const environmental = useMemo(() => nodes.filter((n) => n.type === "environmentNode"), [nodes])
  const psychological = useMemo(() => nodes.filter((n) => n.type === "psychologicalNode"), [nodes])

  // Distinct chromosomes represented, for the "at a glance" figures.
  const chromosomes = useMemo(() => {
    const set = new Set<string>()
    genetic.forEach((n) => {
      const source = findSource(n.data?.id)
      if (source && "chromosome" in source && source.chromosome) set.add(source.chromosome as string)
    })
    return Array.from(set)
  }, [genetic])

  // The gene used for the worked transcription/translation example.
  const featureGene = useMemo(() => {
    const first = genetic[0]
    if (!first) return null
    const source = findSource(first.data?.id)
    return source ? { node: first, source } : null
  }, [genetic])

  const traits = lifeData?.traits ?? {}
  const traitRows = Object.entries(traits).filter(([, v]) => typeof v === "number") as Array<[string, number]>

  return (
    <motion.div
      className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-emerald-500/30 rounded-2xl shadow-2xl w-full max-w-6xl h-[94vh] flex flex-col overflow-hidden"
        initial={{ scale: 0.95, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 22, stiffness: 300 }}
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between gap-3 p-4 sm:p-5 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0">
              <Microscope className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-white truncate">Genome Report: {lifeData?.name}</h2>
              <p className="text-sm text-slate-400">What the biology of this individual actually says</p>
            </div>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-slate-400 hover:text-white flex-shrink-0">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Overview */}
            <LessonSection
              accent="emerald"
              eyebrow="Overview"
              title={`Meet ${lifeData?.name}`}
              icon={<Users className="w-5 h-5" />}
            >
              <Prose>
                <p>
                  You built this individual by choosing genetic variants, environmental factors and psychological
                  traits. This report walks through what those choices mean biologically, in the same terms used in
                  school biology.
                </p>
                <p>
                  Every figure below comes from the nodes you actually placed. Change the canvas and generate again, and
                  the report changes with it.
                </p>
              </Prose>
              <div className="mt-6">
                <StatGrid
                  stats={[
                    {
                      value: String(genetic.length),
                      label: "genetic variants modelled",
                      detail: "Out of ~20,000 genes in a real genome",
                    },
                    {
                      value: String(chromosomes.length),
                      label: "chromosomes involved",
                      detail: chromosomes.length > 0 ? chromosomes.join(", ") : "Add genetic nodes to populate",
                    },
                    {
                      value: String(environmental.length + psychological.length),
                      label: "non-genetic factors",
                      detail: "Environment and psychology you selected",
                    },
                  ]}
                />
              </div>
            </LessonSection>

            {/* Genotype table */}
            <LessonSection
              accent="violet"
              eyebrow="Genotype"
              title="The variants you selected"
              icon={<Dna className="w-5 h-5" />}
            >
              {genetic.length === 0 ? (
                <Prose>
                  <p>
                    No genetic variants were placed on the canvas. Add nodes from the Genetic Variants tab and generate
                    again to see a genotype table here.
                  </p>
                </Prose>
              ) : (
                <>
                  <Prose>
                    <p>
                      Each row is a real human gene variant. The rsID is its reference number in public databases, and
                      the locus tells you exactly where on which chromosome it sits.
                    </p>
                  </Prose>
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-sm min-w-[640px]">
                      <thead>
                        <tr className="border-b border-slate-700">
                          <th className="text-left py-2.5 pr-4 font-medium text-slate-400 text-xs uppercase tracking-wide">
                            Gene
                          </th>
                          <th className="text-left py-2.5 pr-4 font-medium text-slate-400 text-xs uppercase tracking-wide">
                            rsID
                          </th>
                          <th className="text-left py-2.5 pr-4 font-medium text-slate-400 text-xs uppercase tracking-wide">
                            Locus
                          </th>
                          <th className="text-left py-2.5 pr-4 font-medium text-slate-400 text-xs uppercase tracking-wide">
                            Your setting
                          </th>
                          <th className="text-left py-2.5 font-medium text-slate-400 text-xs uppercase tracking-wide">
                            Effect size
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {genetic.map((node) => {
                          const source = findSource(node.data?.id) as any
                          return (
                            <tr key={node.id} className="border-b border-slate-800/70">
                              <td className="py-3 pr-4">
                                <div className="text-white font-medium">{source?.label ?? node.data?.label}</div>
                                <div className="text-xs text-slate-500">{node.data?.label}</div>
                              </td>
                              <td className="py-3 pr-4">
                                <DataLabel className="text-violet-300 text-xs">{source?.rsid ?? "\u2014"}</DataLabel>
                              </td>
                              <td className="py-3 pr-4">
                                <DataLabel className="text-slate-300 text-xs">
                                  {source?.chromosome ?? "\u2014"}
                                </DataLabel>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-slate-200">{describeLevel(node.data?.value)}</span>
                                {typeof node.data?.value === "number" && (
                                  <DataLabel className="text-xs text-slate-500 ml-1.5">
                                    ({node.data.value})
                                  </DataLabel>
                                )}
                              </td>
                              <td className="py-3">
                                <DataLabel className="text-slate-300 text-xs">
                                  {source?.effectSize !== undefined ? source.effectSize : "\u2014"}
                                </DataLabel>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-slate-500 mt-3">
                    Effect size indicates how strongly a variant is associated with an outcome in published research.
                    Values near 0.2 are small; most human traits are built from many small effects added together.
                  </p>
                </>
              )}
            </LessonSection>

            {/* Central dogma worked example */}
            <LessonSection
              accent="teal"
              eyebrow="How a gene is read"
              title={
                featureGene
                  ? `From DNA to protein: ${(featureGene.source as any).label}`
                  : "From DNA to protein"
              }
              icon={<FlaskConical className="w-5 h-5" />}
            >
              <Prose>
                {featureGene ? (
                  <p>
                    Take one of your variants, <span className="text-white font-medium">{(featureGene.source as any).label}</span>
                    {(featureGene.source as any).chromosome && (
                      <>
                        {" "}on chromosome <DataLabel className="text-teal-300">{(featureGene.source as any).chromosome}</DataLabel>
                      </>
                    )}
                    . Your cells do not use the DNA directly. They transcribe it into mRNA, then translate that into a
                    protein. The protein is what actually does the work.
                  </p>
                ) : (
                  <p>
                    Add a genetic variant to the canvas to see this worked through with one of your own genes. The
                    process below applies to every protein-coding gene.
                  </p>
                )}
              </Prose>

              <div className="mt-6 space-y-6">
                <CentralDogmaDiagram />
                <div className="rounded-xl border border-slate-700/60 bg-slate-950/40 p-4">
                  <div className="text-xs uppercase tracking-[0.14em] text-slate-500 mb-3">
                    Illustrative reading frame
                  </div>
                  <CodonDiagram />
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-4">
                The codon sequence above is a teaching example, not the real sequence of this gene. Real coding
                sequences run to thousands of bases.
              </p>
            </LessonSection>

            {/* Uniqueness */}
            <LessonSection
              accent="amber"
              eyebrow="Variation"
              title="What makes this person unique"
              icon={<Dna className="w-5 h-5" />}
            >
              <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
                <div className="lg:col-span-3 min-w-0">
                  <Prose>
                    <p>
                      Compare this individual with any unrelated person and more than 99.9% of their DNA sequence would
                      be identical. Everything distinctive sits in the remaining fraction, which still amounts to around
                      1.4 million differences.
                    </p>
                    <p>
                      You modelled {genetic.length} {genetic.length === 1 ? "variant" : "variants"}. Real human
                      variation involves millions of single nucleotide polymorphisms, each nudging an outcome slightly.
                      That is why no single node you placed determines any trait on its own.
                    </p>
                  </Prose>
                </div>
                <div className="lg:col-span-2 min-w-0 rounded-xl border border-slate-700/60 bg-slate-950/40 p-4">
                  <DnaDoubleHelixDiagram />
                </div>
              </div>
              <div className="mt-6">
                <GenomeScaleDiagram />
              </div>
            </LessonSection>

            {/* Nature and nurture */}
            <LessonSection
              accent="emerald"
              eyebrow="Gene-environment interaction"
              title="Nature and nurture together"
              icon={<Globe className="w-5 h-5" />}
            >
              <Prose>
                <p>
                  Genes set a range of possibilities; environment influences where within that range someone lands.
                  Neither side acts alone, which is why this report shows them side by side.
                </p>
              </Prose>

              <div className="grid gap-4 sm:grid-cols-2 mt-5">
                <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.06] p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Dna className="w-4 h-4 text-violet-400" />
                    <span className="text-sm font-semibold text-violet-200">Genetic factors ({genetic.length})</span>
                  </div>
                  {genetic.length === 0 ? (
                    <p className="text-sm text-slate-500">None selected.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {genetic.map((n) => (
                        <li key={n.id} className="text-sm text-slate-300 flex justify-between gap-3">
                          <span className="truncate">{n.data?.label}</span>
                          <span className="text-slate-500 flex-shrink-0">{describeLevel(n.data?.value)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-semibold text-emerald-200">
                      Environmental factors ({environmental.length})
                    </span>
                  </div>
                  {environmental.length === 0 ? (
                    <p className="text-sm text-slate-500">None selected.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {environmental.map((n) => (
                        <li key={n.id} className="text-sm text-slate-300 flex justify-between gap-3">
                          <span className="truncate">{n.data?.label}</span>
                          <span className="text-slate-500 flex-shrink-0">{String(n.data?.value ?? "\u2014")}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {psychological.length > 0 && (
                <div className="rounded-xl border border-pink-500/25 bg-pink-500/[0.06] p-4 mt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Brain className="w-4 h-4 text-pink-400" />
                    <span className="text-sm font-semibold text-pink-200">
                      Neurological and psychological ({psychological.length})
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {psychological.map((n) => (
                      <li key={n.id} className="text-sm text-slate-300 flex justify-between gap-3">
                        <span className="truncate">{n.data?.label}</span>
                        <span className="text-slate-500 flex-shrink-0">{describeLevel(n.data?.value)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </LessonSection>

            {/* Resulting trait profile */}
            {traitRows.length > 0 && (
              <LessonSection
                accent="violet"
                eyebrow="Modelled outcome"
                title="Resulting trait profile"
                icon={<Brain className="w-5 h-5" />}
              >
                <Prose>
                  <p>
                    These are the trait values the simulation produced from your combination of factors. They are
                    illustrative outputs of a teaching model, not measurements.
                  </p>
                </Prose>
                <div className="mt-5 space-y-3">
                  {traitRows.map(([trait, value]) => (
                    <div key={trait}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-300 capitalize">{trait.replace(/([A-Z])/g, " $1").trim()}</span>
                        <DataLabel className="text-slate-400 text-xs">{value}</DataLabel>
                      </div>
                      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </LessonSection>
            )}

            {/* Limits */}
            <LessonSection accent="rose" eyebrow="Read this carefully" title="What this does not mean">
              <CautionNote title="This is a teaching model, not a prediction">
                GenomeCraft uses real gene names and published effect sizes to make the concepts concrete, but the
                outcomes it generates are illustrative. No tool can read a genome and predict someone's intelligence,
                personality, career or happiness. Real traits emerge from thousands of variants interacting with
                environment, chance and individual choices across a lifetime.
              </CautionNote>
              <div className="mt-4">
                <SourceLinks
                  links={[
                    {
                      label: "Human Genomic Variation: how and why people differ",
                      url: "https://www.genome.gov/about-genomics/fact-sheets/Human-Genomic-Variation",
                      publisher: "National Human Genome Research Institute",
                    },
                    {
                      label: "Polygenic Risk Scores explained",
                      url: "https://www.genome.gov/Health/Genomics-and-Medicine/Polygenic-risk-scores",
                      publisher: "National Human Genome Research Institute",
                    },
                  ]}
                />
              </div>
            </LessonSection>
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 border-t border-slate-800 bg-slate-900/95 p-4 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500 hidden sm:block">
            Generated from the {nodes.length} {nodes.length === 1 ? "node" : "nodes"} on your canvas.
          </p>
          <div className="flex gap-3 ml-auto">
            <Button variant="outline" onClick={onClose} className="border-slate-700">
              <BookOpen className="w-4 h-4 mr-2" />
              Back to the canvas
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
