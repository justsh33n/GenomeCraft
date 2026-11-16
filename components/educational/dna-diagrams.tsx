"use client"

/**
 * Lightweight, dependency-free SVG diagrams for Educational Mode lessons.
 *
 * These are hand-built SVG (no charting or 3D libraries) so they stay small,
 * render instantly, scale to any viewport and inherit the existing dark theme.
 */

const BASE_COLORS = {
  A: "#34d399", // emerald - Adenine
  T: "#fb7185", // rose    - Thymine
  G: "#38bdf8", // sky     - Guanine
  C: "#fbbf24", // amber   - Cytosine
} as const

type Base = keyof typeof BASE_COLORS

const BASE_NAMES: Record<Base, string> = {
  A: "Adenine",
  T: "Thymine",
  G: "Guanine",
  C: "Cytosine",
}

const COMPLEMENT: Record<Base, Base> = { A: "T", T: "A", G: "C", C: "G" }

// Helix geometry. One full turn spans TURN px and holds 10 rungs, which is
// why the lesson text can say "about once every 10 base pairs".
const WIDTH = 200
const HEIGHT = 336
const CENTER_X = WIDTH / 2
const AMPLITUDE = 52
const TURN = 120
const RUNG_SPACING = 12

/** Left-strand base sequence, repeated down the helix. */
const SEQUENCE: Base[] = ["A", "T", "G", "C", "A", "G", "T", "C", "G", "A"]

const strandX = (y: number, side: 1 | -1) => CENTER_X + side * AMPLITUDE * Math.sin((2 * Math.PI * y) / TURN)

/** Builds a smooth polyline path for one sugar-phosphate backbone. */
const buildStrandPath = (side: 1 | -1) => {
  const points: string[] = []
  for (let y = 0; y <= HEIGHT; y += 4) {
    points.push(`${strandX(y, side).toFixed(2)},${y}`)
  }
  return `M ${points.join(" L ")}`
}

export function DnaDoubleHelixDiagram({ className = "" }: { className?: string }) {
  const leftPath = buildStrandPath(1)
  const rightPath = buildStrandPath(-1)

  const rungs = []
  for (let i = 0, y = RUNG_SPACING; y < HEIGHT; i++, y += RUNG_SPACING) {
    const base = SEQUENCE[i % SEQUENCE.length]
    const pair = COMPLEMENT[base]
    const xLeft = strandX(y, 1)
    const xRight = strandX(y, -1)
    // Rungs facing the viewer are drawn more opaque, which creates the
    // illusion of depth as the helix twists.
    const depth = Math.abs(Math.sin((2 * Math.PI * y) / TURN))
    const opacity = 0.35 + depth * 0.65
    const mid = (xLeft + xRight) / 2

    rungs.push(
      <g key={y} opacity={opacity}>
        <line x1={xLeft} y1={y} x2={mid} y2={y} stroke={BASE_COLORS[base]} strokeWidth={5} strokeLinecap="round" />
        <line x1={mid} y1={y} x2={xRight} y2={y} stroke={BASE_COLORS[pair]} strokeWidth={5} strokeLinecap="round" />
      </g>,
    )
  }

  return (
    <div className={className}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto max-h-[320px]"
        role="img"
        aria-labelledby="helix-title helix-desc"
        preserveAspectRatio="xMidYMid meet"
      >
        <title id="helix-title">DNA double helix structure</title>
        <desc id="helix-desc">
          Two sugar-phosphate backbones twist around each other. Coloured rungs between them represent complementary
          base pairs: adenine with thymine, and guanine with cytosine.
        </desc>

        {/* Base pairs sit behind the backbones */}
        {rungs}

        {/* Sugar-phosphate backbones */}
        <path d={leftPath} fill="none" stroke="#a78bfa" strokeWidth={5} strokeLinecap="round" />
        <path d={rightPath} fill="none" stroke="#f0abfc" strokeWidth={5} strokeLinecap="round" />
      </svg>

      {/* Legend */}
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
        {(Object.keys(BASE_COLORS) as Base[]).map((base) => (
          <div key={base} className="flex items-center gap-2">
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-900 flex-shrink-0"
              style={{ backgroundColor: BASE_COLORS[base] }}
              aria-hidden="true"
            >
              {base}
            </span>
            <span className="text-xs text-slate-300">{BASE_NAMES[base]}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 space-y-1 text-xs text-slate-400">
        <p>
          <span className="inline-block w-3 h-[3px] align-middle mr-1.5 rounded bg-[#a78bfa]" aria-hidden="true" />
          Sugar-phosphate backbone forms the two sides
        </p>
        <p>The helix completes one full twist about every 10 base pairs.</p>
      </div>
    </div>
  )
}

/** Shows why A pairs with T and G pairs with C, including hydrogen-bond counts. */
export function BasePairingDiagram({ className = "" }: { className?: string }) {
  const pairs: Array<{ left: Base; right: Base; bonds: number }> = [
    { left: "A", right: "T", bonds: 2 },
    { left: "G", right: "C", bonds: 3 },
  ]

  return (
    <div className={className}>
      <div className="space-y-3">
        {pairs.map(({ left, right, bonds }) => (
          <div
            key={`${left}${right}`}
            className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/40 p-3"
          >
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold text-slate-900 flex-shrink-0"
              style={{ backgroundColor: BASE_COLORS[left] }}
            >
              {left}
            </span>

            {/* Hydrogen bonds */}
            <svg viewBox="0 0 48 24" className="w-12 h-6 flex-shrink-0" role="img" aria-label={`${bonds} hydrogen bonds`}>
              {Array.from({ length: bonds }).map((_, i) => {
                const y = 12 + (i - (bonds - 1) / 2) * 6
                return (
                  <line
                    key={i}
                    x1={2}
                    y1={y}
                    x2={46}
                    y2={y}
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    strokeDasharray="3 2"
                    strokeLinecap="round"
                  />
                )
              })}
            </svg>

            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold text-slate-900 flex-shrink-0"
              style={{ backgroundColor: BASE_COLORS[right] }}
            >
              {right}
            </span>

            <div className="min-w-0">
              <div className="text-sm text-white font-medium">
                {BASE_NAMES[left]} – {BASE_NAMES[right]}
              </div>
              <div className="text-xs text-slate-400">{bonds} hydrogen bonds</div>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Because each base only fits its partner, one strand always predicts the other. A strand reading{" "}
        <code className="text-cyan-300">ATCG</code> must pair with <code className="text-cyan-300">TAGC</code>.
      </p>
    </div>
  )
}

/** Anatomy of a single nucleotide: phosphate, sugar and nitrogenous base. */
export function NucleotideDiagram({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <svg viewBox="0 0 340 150" className="w-full h-auto" role="img" aria-label="Structure of a nucleotide">
        {/* Backbone connectors */}
        <line x1="74" y1="68" x2="116" y2="68" stroke="#64748b" strokeWidth={2} />
        <line x1="188" y1="68" x2="228" y2="68" stroke="#64748b" strokeWidth={2} />

        {/* Phosphate */}
        <circle cx="44" cy="68" r="28" fill="#1e293b" stroke="#f0abfc" strokeWidth={2} />
        <text x="44" y="73" textAnchor="middle" fill="#f0abfc" fontSize="15" fontWeight="600">
          P
        </text>
        <text x="44" y="118" textAnchor="middle" fill="#94a3b8" fontSize="11">
          Phosphate
        </text>

        {/* Sugar (deoxyribose) drawn as a pentagon */}
        <polygon
          points="152,40 186,64 173,104 131,104 118,64"
          fill="#1e293b"
          stroke="#a78bfa"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <text x="152" y="78" textAnchor="middle" fill="#a78bfa" fontSize="13" fontWeight="600">
          Sugar
        </text>
        <text x="152" y="128" textAnchor="middle" fill="#94a3b8" fontSize="11">
          Deoxyribose
        </text>

        {/* Base */}
        <rect x="230" y="40" width="86" height="56" rx="12" fill="#1e293b" stroke="#34d399" strokeWidth={2} />
        <text x="273" y="73" textAnchor="middle" fill="#34d399" fontSize="14" fontWeight="600">
          A T G C
        </text>
        <text x="273" y="118" textAnchor="middle" fill="#94a3b8" fontSize="11">
          Nitrogenous base
        </text>
      </svg>
      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
        Every nucleotide has the same three parts. Only the base changes, and that one difference is what carries the
        information.
      </p>
    </div>
  )
}

/** DNA to RNA to protein, the central dogma. */
export function CentralDogmaDiagram({ className = "" }: { className?: string }) {
  const stages = [
    { label: "DNA", sub: "in the nucleus", color: "#a78bfa" },
    { label: "mRNA", sub: "the message", color: "#38bdf8" },
    { label: "Protein", sub: "does the work", color: "#34d399" },
  ]
  const arrows = ["transcription", "translation"]

  return (
    <div className={className}>
      <div className="flex items-stretch gap-2">
        {stages.map((stage, i) => (
          <div key={stage.label} className="flex items-stretch gap-2 flex-1 min-w-0">
            <div
              className="flex-1 min-w-0 rounded-xl border bg-slate-900/70 p-3 text-center"
              style={{ borderColor: `${stage.color}55` }}
            >
              <div className="text-sm font-semibold" style={{ color: stage.color }}>
                {stage.label}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{stage.sub}</div>
            </div>
            {i < arrows.length && (
              <div className="flex flex-col items-center justify-center flex-shrink-0 w-14">
                <svg viewBox="0 0 40 12" className="w-8 h-3" aria-hidden="true">
                  <line x1="0" y1="6" x2="30" y2="6" stroke="#64748b" strokeWidth={2} />
                  <polygon points="30,2 40,6 30,10" fill="#64748b" />
                </svg>
                <span className="text-[9px] text-slate-500 mt-1 text-center leading-tight">{arrows[i]}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400 mt-3 leading-relaxed">
        Information flows one way. DNA stays safely in the nucleus; a disposable mRNA copy carries the instructions out
        to the ribosome, which builds the protein.
      </p>
    </div>
  )
}

/** How two metres of DNA fits inside a nucleus six micrometres across. */
export function ChromosomePackagingDiagram({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <svg viewBox="0 0 400 110" className="w-full h-auto" role="img" aria-label="DNA packaging into a chromosome">
        {/* Stage 1: bare double helix */}
        <path
          d="M 6 46 Q 14 32 22 46 Q 30 60 38 46 Q 46 32 54 46 Q 62 60 70 46"
          fill="none"
          stroke="#a78bfa"
          strokeWidth={2.5}
        />
        <text x="38" y="84" textAnchor="middle" fill="#94a3b8" fontSize="10">
          Double helix
        </text>

        {/* Stage 2: beads on a string (nucleosomes) */}
        <line x1="104" y1="46" x2="176" y2="46" stroke="#64748b" strokeWidth={2} />
        {[112, 140, 168].map((cx) => (
          <circle key={cx} cx={cx} cy="46" r="9" fill="#1e293b" stroke="#38bdf8" strokeWidth={2} />
        ))}
        <text x="140" y="84" textAnchor="middle" fill="#94a3b8" fontSize="10">
          Wrapped on histones
        </text>

        {/* Stage 3: coiled fibre */}
        <path
          d="M 212 46 q 10 -16 20 0 q 10 16 20 0 q 10 -16 20 0"
          fill="none"
          stroke="#f0abfc"
          strokeWidth={7}
          strokeLinecap="round"
        />
        <text x="242" y="84" textAnchor="middle" fill="#94a3b8" fontSize="10">
          Coiled fibre
        </text>

        {/* Stage 4: condensed chromosome */}
        <g stroke="#fbbf24" strokeWidth={8} strokeLinecap="round" fill="none">
          <line x1="330" y1="24" x2="346" y2="44" />
          <line x1="362" y1="24" x2="346" y2="44" />
          <line x1="346" y1="44" x2="330" y2="66" />
          <line x1="346" y1="44" x2="362" y2="66" />
        </g>
        <text x="346" y="84" textAnchor="middle" fill="#94a3b8" fontSize="10">
          Chromosome
        </text>

        {/* Progression arrows */}
        {[84, 192, 292].map((x) => (
          <polygon key={x} points={`${x},42 ${x + 10},46 ${x},50`} fill="#475569" />
        ))}
      </svg>
      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
        Stretched out, the DNA in one cell is about 2 metres long. Wrapping it around histone proteins packs it into a
        nucleus roughly 6 micrometres across.
      </p>
    </div>
  )
}

/** Shows how little of the genome actually codes for protein. */
export function GenomeScaleDiagram({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-xs font-medium text-slate-300">The human genome</span>
          <span className="text-xs text-slate-500">~3 billion base pairs</span>
        </div>

        {/* 1% coding versus 99% everything else */}
        <div className="h-7 w-full rounded-lg overflow-hidden flex border border-slate-700">
          <div className="bg-emerald-500 flex-shrink-0" style={{ width: "1%" }} title="Protein-coding: about 1%" />
          <div className="bg-slate-700 flex-1" title="Non-coding: about 99%" />
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3">
          <span className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />~1% codes for proteins
          </span>
          <span className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 border border-slate-600" />
            ~99% regulates and does other jobs
          </span>
        </div>
      </div>
      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
        The non-coding 99% was once dismissed as "junk DNA". It is now known to control when, where and how much of each
        protein gets made.
      </p>
    </div>
  )
}

/** Reading mRNA three letters at a time into amino acids. */
export function CodonDiagram({ className = "" }: { className?: string }) {
  const codons = [
    { bases: "AUG", amino: "Met", note: "start" },
    { bases: "GCU", amino: "Ala" },
    { bases: "UUU", amino: "Phe" },
    { bases: "UAA", amino: "—", note: "stop" },
  ]

  return (
    <div className={className}>
      <div className="flex gap-2 flex-wrap">
        {codons.map((codon, i) => (
          <div key={i} className="flex-1 min-w-[72px]">
            <div className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-2 py-2 text-center">
              <div className="text-sm font-semibold tracking-[0.12em] text-sky-200">{codon.bases}</div>
            </div>
            <svg viewBox="0 0 20 14" className="w-4 h-3 mx-auto my-1" aria-hidden="true">
              <line x1="10" y1="0" x2="10" y2="8" stroke="#64748b" strokeWidth={2} />
              <polygon points="6,8 14,8 10,14" fill="#64748b" />
            </svg>
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2 py-1.5 text-center">
              <div className="text-xs font-semibold text-emerald-200">{codon.amino}</div>
              {codon.note && <div className="text-[9px] text-emerald-400/70 uppercase tracking-wide">{codon.note}</div>}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400 mt-3 leading-relaxed">
        The ribosome reads mRNA in groups of three bases called codons. Each codon names one amino acid. AUG starts the
        chain and a stop codon ends it.
      </p>
    </div>
  )
}

/** Maps a `diagram` key from lesson content to its component. */
export function LessonDiagram({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case "dna-double-helix":
      return <DnaDoubleHelixDiagram className={className} />
    case "base-pairing":
      return <BasePairingDiagram className={className} />
    case "nucleotide":
      return <NucleotideDiagram className={className} />
    case "central-dogma":
      return <CentralDogmaDiagram className={className} />
    case "chromosome-packaging":
      return <ChromosomePackagingDiagram className={className} />
    case "genome-scale":
      return <GenomeScaleDiagram className={className} />
    case "codons":
      return <CodonDiagram className={className} />
    default:
      return null
  }
}
