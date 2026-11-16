export interface LearningModule {
  id: string
  title: string
  description: string
  duration: string
  difficulty: "beginner" | "intermediate" | "advanced"
  category: "genetics" | "inheritance" | "traits" | "environment" | "development"
  content: LessonContent[]
  quiz: QuizQuestion[]
  prerequisites?: string[]
  /** Revision cards seeded into the Flashcards tab for this module. */
  flashcards?: Flashcard[]
}

/** Keys of the SVG illustrations in components/educational/dna-diagrams.tsx */
export type DiagramName =
  | "dna-double-helix"
  | "base-pairing"
  | "nucleotide"
  | "central-dogma"
  | "chromosome-packaging"
  | "genome-scale"
  | "codons"

export interface LessonLink {
  label: string
  url: string
  publisher: string
}

export interface LessonStat {
  value: string
  label: string
  detail?: string
}

/** An inline comprehension check. Gives instant feedback and is never scored. */
export interface LessonCheckpoint {
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
  /** Set when the learner wrote the card themselves. */
  custom?: boolean
  moduleId?: string
}

export interface LessonContent {
  type:
    | "text"
    | "example"
    | "visual"
    | "interactive"
    | "tip"
    | "warning"
    // Richer teaching blocks
    | "objectives"
    | "data"
    | "sources"
    | "checkpoint"
    | "analogy"
    | "misconception"
  title?: string
  content: string
  visual?: string
  points?: string[]
  /** Optional key of an SVG diagram to render alongside the text. */
  diagram?: DiagramName
  /** Optional short summary shown beneath the lesson block. */
  keyTakeaway?: string
  /** type: "objectives" */
  objectives?: string[]
  /** type: "data" */
  stats?: LessonStat[]
  /** type: "sources" */
  links?: LessonLink[]
  /** type: "checkpoint" */
  checkpoint?: LessonCheckpoint
  /** type: "misconception" */
  myth?: string
  reality?: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

export interface GlossaryTerm {
  term: string
  definition: string
  examples?: string[]
  relatedTerms?: string[]
}

export const learningModules: LearningModule[] = [
  {
    id: "dna-basics",
    title: "DNA Basics: The Blueprint of Life",
    description: "Learn what DNA is and how it stores genetic information",
    duration: "15 min",
    difficulty: "beginner",
    category: "genetics",
    content: [
      {
        type: "objectives",
        title: "What you will learn",
        content:
          "This lesson takes about 15 minutes. Work through it in order, answer the quick checks as you go, then take the quiz. You need 70% to unlock the next module.",
        objectives: [
          "Describe what DNA is, where it sits in the cell, and what it is physically made of.",
          "Explain complementary base pairing and use it to write the partner of any DNA strand.",
          "Explain how roughly two metres of DNA is packaged into a nucleus six micrometres across.",
          "Trace the central dogma from DNA to RNA to protein, and read a codon.",
          "Explain why humans are more than 99.9% genetically identical yet still unique.",
        ],
      },
      {
        type: "text",
        title: "What is DNA?",
        content:
          "DNA stands for deoxyribonucleic acid. It is the molecule that stores the biological instructions making each species, and each individual, what they are. In organisms like us, called eukaryotes, almost all of it sits inside the nucleus of the cell. A small separate loop also lives inside mitochondria, the structures that generate the cell's energy, and that mitochondrial DNA is inherited only from your mother.\n\nAlmost every one of your roughly 30 trillion cells carries a complete copy of the same instruction set. A skin cell and a liver cell contain identical DNA. What makes them different is not the information they hold, but which parts of it they read.",
      },
      {
        type: "data",
        title: "The human genome by the numbers",
        content: "Keep these figures in mind. The quiz will expect them, and they appear again in later modules.",
        stats: [
          { value: "~3 billion", label: "base pairs", detail: "In one complete set of human DNA" },
          { value: "~20,000", label: "protein-coding genes", detail: "Fewer than scientists first predicted" },
          { value: "46", label: "chromosomes", detail: "23 pairs: one set from each parent" },
          { value: "~2 m", label: "of DNA per cell", detail: "Packed into a nucleus about 6 micrometres wide" },
          { value: "~1%", label: "of the genome codes protein", detail: "The rest largely regulates that 1%" },
          { value: ">99.9%", label: "identical between any two people", detail: "The remaining fraction makes you unique" },
        ],
      },
      {
        type: "example",
        title: "The building block: one nucleotide",
        content:
          "DNA is a long chain built from repeating units called nucleotides. Every nucleotide has exactly three parts, and only one of them varies:",
        points: [
          "A phosphate group, which links one nucleotide to the next.",
          "A sugar called deoxyribose, the 'deoxyribo' in deoxyribonucleic acid.",
          "A nitrogenous base, which is one of four options: A, T, G or C.",
          "The phosphate and sugar are identical in every nucleotide, so they carry no information.",
          "The base is the only part that changes, which means the base sequence is the message.",
        ],
        diagram: "nucleotide",
      },
      {
        type: "example",
        title: "The four bases and how they pair",
        content:
          "The four bases do not pair randomly. A purine always pairs with a pyrimidine, and the pairing is fixed. This is known as complementary base pairing, and the observation behind it is called Chargaff's rule.",
        points: [
          "Adenine (A), a purine, always pairs with Thymine (T) through 2 hydrogen bonds.",
          "Guanine (G), a purine, always pairs with Cytosine (C) through 3 hydrogen bonds.",
          "Because G-C pairs share three bonds rather than two, G-C rich DNA is harder to pull apart.",
          "Pairing is why the amount of A in any genome equals the amount of T, and G equals C.",
          "Fixed pairing means either strand contains enough information to rebuild the other.",
        ],
        diagram: "base-pairing",
      },
      {
        type: "visual",
        title: "The double helix",
        content:
          "Picture a ladder that has been twisted. The two uprights are sugar-phosphate backbones, and each rung is one base pair held together by hydrogen bonds. The ladder completes a full turn roughly every 10 base pairs.\n\nThe two strands run in opposite directions, which biologists call antiparallel. That detail matters later: the enzymes that copy DNA can only work in one direction, which is why replication is more complicated than it first appears.",
        diagram: "dna-double-helix",
        keyTakeaway:
          "The structure explains the function. Two complementary strands mean the molecule carries a built-in backup of its own information.",
      },
      {
        type: "checkpoint",
        content: "Check you can apply base pairing before moving on.",
        checkpoint: {
          question: "One strand of DNA reads G-A-T-T-C. What does the complementary strand read?",
          options: ["C-T-A-A-G", "G-A-T-T-C", "C-U-A-A-G", "A-G-C-C-T"],
          correctAnswer: 0,
          explanation:
            "Swap each base for its partner: G pairs with C, A with T, T with A, T with A, C with G. That gives C-T-A-A-G. Option 3 is a trap: uracil (U) belongs to RNA, never DNA.",
        },
      },
      {
        type: "text",
        title: "How we found out",
        content:
          "Swiss biochemist Friedrich Miescher first isolated DNA in 1869, but for decades almost nobody believed such a simple molecule could carry life's instructions. Most scientists backed proteins instead, because proteins were visibly more varied.\n\nThe structure was finally solved in 1953. Rosalind Franklin and Maurice Wilkins produced X-ray diffraction images at King's College London, the most famous being Photo 51, whose cross-shaped pattern is the signature of a helix. James Watson and Francis Crick used that data to build the double helix model at Cambridge. Watson, Crick and Wilkins shared the 1962 Nobel Prize; Franklin had died in 1958 and the prize is not awarded posthumously. Her contribution was underplayed for decades and is now recognised as essential.",
      },
      {
        type: "text",
        title: "Packing two metres into a nucleus",
        content:
          "Stretched end to end, the DNA in a single cell measures about two metres. The nucleus it has to fit inside is around six micrometres across. Scaled up, that is like stuffing 40 kilometres of thread into a tennis ball, in a way that still lets you find any specific centimetre on demand.\n\nThe solution is winding. DNA coils around clusters of proteins called histones to form nucleosomes, which look like beads on a string. Those beads coil into a fibre, the fibre loops and folds into chromatin, and when a cell is about to divide chromatin condenses further into the X-shaped chromosomes you see in textbooks. Chromosomes only look like that during cell division. The rest of the time DNA is far more loosely arranged, which is what lets genes be read.",
        diagram: "chromosome-packaging",
      },
      {
        type: "text",
        title: "Genes are a small part of the genome",
        content:
          "A gene is a stretch of DNA containing the instructions for one product, usually a protein. Human genes vary enormously in size, from around 1,000 bases to over a million.\n\nHere is the part that surprises most people: protein-coding genes make up only about 1% of the genome. The other 99% was once dismissed as junk DNA. We now know much of it is regulatory. It decides when a gene switches on, in which tissue, and how much product gets made. That regulation is a large part of why you have a liver and a brain rather than an undifferentiated lump of cells, despite every cell carrying identical genes.",
        diagram: "genome-scale",
      },
      {
        type: "analogy",
        content:
          "Think of your genome as a library rather than a single book. Chromosomes are the shelves, genes are individual recipes, and bases are the letters. Every cell owns the complete library. A liver cell and a neuron differ because they read different recipes, not because they own different books. The 99% non-coding DNA is the librarian deciding which recipes get opened, when, and how many copies to print.",
      },
      {
        type: "text",
        title: "From DNA to protein: the central dogma",
        content:
          "DNA is the master copy and it does not leave the nucleus. To actually use a gene, the cell makes a temporary working copy.\n\nFirst comes transcription: an enzyme reads one strand of the gene and builds a matching strand of messenger RNA. RNA differs from DNA in three ways: it uses the sugar ribose, it is usually single-stranded, and it carries uracil (U) wherever DNA would carry thymine (T).\n\nThen comes translation: the mRNA travels out to a ribosome, which reads it and assembles a chain of amino acids. That chain folds into a three-dimensional shape, and the shape determines what the protein can do. This one-way flow, DNA to RNA to protein, is called the central dogma of molecular biology.",
        diagram: "central-dogma",
      },
      {
        type: "example",
        title: "Reading the genetic code",
        content:
          "The ribosome reads mRNA three bases at a time. Each three-base group is a codon, and each codon specifies one amino acid out of the 20 used to build proteins.",
        points: [
          "There are 64 possible codons but only 20 amino acids, so most amino acids have several codons.",
          "AUG is the start codon and also codes for methionine.",
          "Three codons (UAA, UAG, UGA) are stop signals and end the protein chain.",
          "The code is nearly universal: bacteria, plants and humans read the same codons the same way.",
          "That shared code is strong evidence that all life descends from a common ancestor.",
        ],
        diagram: "codons",
      },
      {
        type: "checkpoint",
        content: "A quick check on the central dogma.",
        checkpoint: {
          question: "A gene's DNA contains the base T. What appears in the matching position of the mRNA copy?",
          options: ["T, unchanged", "A", "U", "G"],
          correctAnswer: 1,
          explanation:
            "Transcription follows base pairing, so DNA's T pairs with A in the new RNA strand. Uracil is the right answer to a different question: U replaces T in RNA wherever DNA would have had T, which happens opposite an A in the DNA template.",
        },
      },
      {
        type: "text",
        title: "Why you are unique",
        content:
          "Compare any two unrelated people and more than 99.9% of their DNA sequence is identical. Everything that distinguishes people genetically sits in the remaining sliver, which still amounts to roughly 1.4 million differences spread across the genome.\n\nMost of those differences are single-base changes called single nucleotide polymorphisms, or SNPs, pronounced snips. On average a human gene carries one to three bases that differ from person to person. A SNP can change the shape of a protein, or leave the protein alone and instead change how much of it is made, when, or in which tissue.\n\nThis is why almost no trait has a single gene behind it. Height, for example, is influenced by thousands of variants, each contributing a tiny amount, plus nutrition and health during childhood. When you build a model on the GenomeCraft canvas, that is the idea you are exploring.",
      },
      {
        type: "checkpoint",
        content: "Last check before the misconceptions.",
        checkpoint: {
          question: "Two unrelated people share more than 99.9% of their DNA sequence. What does that tell you?",
          options: [
            "Genetics has almost no influence on human differences",
            "Very small sequence differences can still have large effects",
            "The two people must be closely related",
            "Humans have unusually little genetic variation compared to other species",
          ],
          correctAnswer: 1,
          explanation:
            "A tiny percentage of 3 billion bases is still roughly 1.4 million differences. Scale matters: a single base change in the wrong place can alter a protein completely, which is how conditions like sickle cell anaemia arise.",
        },
      },
      {
        type: "misconception",
        title: "Clearing up two common mistakes",
        content: "These two trip up most students. Read them carefully.",
        myth: "Each gene controls one trait, so there is a gene 'for' intelligence, height or musical ability.",
        reality:
          "Almost all human traits are polygenic, shaped by many genes each contributing a small effect, together with environment. Single-gene traits exist but they are the exception, not the rule.",
      },
      {
        type: "misconception",
        content: "And one about what cells actually contain.",
        myth: "Different cell types contain different DNA, which is why a muscle cell differs from a nerve cell.",
        reality:
          "Nearly every cell carries the identical genome. Cell types differ because of gene expression: which genes are switched on, and how strongly. Mature red blood cells are the odd exception, since they eject their nucleus entirely.",
      },
      {
        type: "warning",
        content:
          "Your DNA is damaged constantly by ultraviolet light, chemicals and ordinary errors during copying. Cells run several repair systems that catch the overwhelming majority of it. When repair fails, the change becomes a permanent mutation. Most mutations are harmless, some are useful and supply the raw material for evolution, and a few disrupt an important gene. Cancer generally results from an accumulation of mutations in the genes that control cell division, not from one single event.",
      },
      {
        type: "text",
        title: "Why this matters outside the classroom",
        content:
          "Sequencing the first human genome took 13 years and cost roughly three billion dollars. Today a genome can be sequenced in about a day for a small fraction of that, and the consequences are already visible in everyday medicine.\n\nPharmacogenomics uses a patient's variants to pick the drug and dose most likely to work for them. Newborn screening catches treatable genetic conditions within days of birth. The COVID-19 mRNA vaccines are the central dogma turned into a tool: they deliver a synthetic mRNA instruction, your ribosomes translate it into a viral protein, and your immune system learns to recognise it. Understanding transcription and translation is what makes that design make sense.",
      },
      {
        type: "sources",
        title: "Go deeper",
        content:
          "These are the sources behind this lesson, all free and suitable for classroom use. Open them in a new tab for diagrams, animations and further reading.",
        links: [
          {
            label: "Deoxyribonucleic Acid (DNA) Fact Sheet",
            url: "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet",
            publisher: "National Human Genome Research Institute",
          },
          {
            label: "Ribonucleic Acid (RNA) Fact Sheet",
            url: "https://www.genome.gov/about-genomics/fact-sheets/Ribonucleic-Acid-Fact-Sheet",
            publisher: "National Human Genome Research Institute",
          },
          {
            label: "Chromosomes Fact Sheet",
            url: "https://www.genome.gov/about-genomics/fact-sheets/Chromosomes-Fact-Sheet",
            publisher: "National Human Genome Research Institute",
          },
          {
            label: "Talking Glossary of Genomic Terms, with audio and 3D animations",
            url: "https://www.genome.gov/genetics-glossary",
            publisher: "National Human Genome Research Institute",
          },
          {
            label: "What are DNA and Genes? Interactive basics tour",
            url: "https://learn.genetics.utah.edu/content/basics/dna/",
            publisher: "Genetic Science Learning Center, University of Utah",
          },
          {
            label: "PDB-101: explore real 3D molecular structures",
            url: "https://pdb101.rcsb.org/",
            publisher: "RCSB Protein Data Bank",
          },
          {
            label: "Free classroom films and activities on DNA and genetics",
            url: "https://www.biointeractive.org/",
            publisher: "HHMI BioInteractive",
          },
        ],
      },
      {
        type: "tip",
        title: "Before you take the quiz",
        content:
          "Make sure you can do these five things from memory: say what the three parts of a nucleotide are; write the complementary strand for any sequence; explain why DNA has to be packaged; state the order DNA to RNA to protein and what happens at each arrow; and explain how people can be 99.9% identical and still unique. If any of those feel shaky, use Previous to go back, or open the Flashcards tab to drill them.",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "What are the four nucleotides that make up DNA?",
        options: ["A, B, C, D", "A, T, G, C", "W, X, Y, Z", "1, 2, 3, 4"],
        correctAnswer: 1,
        explanation: "DNA consists of Adenine (A), Thymine (T), Guanine (G), and Cytosine (C). These four nucleotides are the alphabet of genetic information.",
      },
      {
        id: "q2",
        question: "Which nucleotide pairs with Adenine?",
        options: ["Guanine", "Thymine", "Cytosine", "Uracil"],
        correctAnswer: 1,
        explanation: "Adenine always pairs with Thymine in DNA through 2 hydrogen bonds. This is part of Chargaff's base pairing rules.",
      },
      {
        id: "q3",
        question: "Approximately how many genes do humans have?",
        options: ["1,000", "10,000", "20,000-25,000", "100,000"],
        correctAnswer: 2,
        explanation: "Humans have approximately 20,000-25,000 genes in their genome. Interestingly, this is only slightly more than a fruit fly!",
      },
      {
        id: "q4",
        question: "What is the shape of DNA called?",
        options: ["Single helix", "Double helix", "Triple helix", "Quadruple helix"],
        correctAnswer: 1,
        explanation: "DNA forms a double helix structure, discovered by Watson and Crick in 1953. This twisted ladder shape allows DNA to be compact and stable.",
      },
      {
        id: "q5",
        question: "How many chromosomes do humans have in total?",
        options: ["23", "46", "48", "92"],
        correctAnswer: 1,
        explanation: "Humans have 46 chromosomes total: 23 pairs. You inherit 23 chromosomes from your mother and 23 from your father.",
      },
      {
        id: "q6",
        question: "What is the Central Dogma of molecular biology?",
        options: ["DNA → Protein → RNA", "RNA → DNA → Protein", "DNA → RNA → Protein", "Protein → RNA → DNA"],
        correctAnswer: 2,
        explanation: "The Central Dogma states that genetic information flows from DNA to RNA to Protein. This describes how genes are expressed.",
      },
      {
        id: "q7",
        question: "Which base is found in RNA but not in DNA?",
        options: ["Adenine", "Thymine", "Uracil", "Cytosine"],
        correctAnswer: 2,
        explanation: "Uracil (U) is found in RNA instead of Thymine (T). In RNA, Uracil pairs with Adenine.",
      },
    ],
    flashcards: [
      { id: "dna-fc-1", front: "What does DNA stand for?", back: "Deoxyribonucleic acid." },
      {
        id: "dna-fc-2",
        front: "What are the three parts of a nucleotide?",
        back: "A phosphate group, a deoxyribose sugar, and one nitrogenous base (A, T, G or C). Only the base varies, so the base sequence carries the information.",
      },
      {
        id: "dna-fc-3",
        front: "Which bases pair together, and with how many hydrogen bonds?",
        back: "A pairs with T using 2 hydrogen bonds. G pairs with C using 3. This is complementary base pairing, described by Chargaff's rule.",
      },
      {
        id: "dna-fc-4",
        front: "How many base pairs and genes are in the human genome?",
        back: "About 3 billion base pairs and roughly 20,000 protein-coding genes, arranged on 23 pairs of chromosomes (46 total).",
      },
      {
        id: "dna-fc-5",
        front: "What fraction of the genome codes for protein?",
        back: "About 1%. The other ~99% is largely regulatory: it controls when, where and how much of each protein is made.",
      },
      {
        id: "dna-fc-6",
        front: "How does ~2 m of DNA fit inside a 6 micrometre nucleus?",
        back: "DNA winds around histone proteins to form nucleosomes (beads on a string), which coil into a fibre, then fold into chromatin, and condense into chromosomes during cell division.",
      },
      {
        id: "dna-fc-7",
        front: "State the central dogma.",
        back: "DNA → RNA → protein. Transcription copies a gene into mRNA; translation reads the mRNA at a ribosome to build a chain of amino acids.",
      },
      {
        id: "dna-fc-8",
        front: "Name three differences between DNA and RNA.",
        back: "RNA uses ribose instead of deoxyribose, carries uracil (U) instead of thymine (T), and is usually single-stranded.",
      },
      {
        id: "dna-fc-9",
        front: "What is a codon?",
        back: "A group of three mRNA bases that specifies one amino acid. AUG is the start codon; UAA, UAG and UGA are stop codons. 64 codons encode 20 amino acids.",
      },
      {
        id: "dna-fc-10",
        front: "If two people share >99.9% of their DNA, why are they different?",
        back: "That remaining fraction is still about 1.4 million differences, mostly single nucleotide polymorphisms (SNPs). A single base change can alter a protein's shape or how much of it is produced.",
      },
      {
        id: "dna-fc-11",
        front: "Why do a liver cell and a nerve cell differ if their DNA is identical?",
        back: "Because of gene expression. Both carry the same genome but switch on different genes. (Mature red blood cells are the exception — they eject their nucleus.)",
      },
      {
        id: "dna-fc-12",
        front: "Who contributed to discovering the double helix, and when?",
        back: "1953. Rosalind Franklin and Maurice Wilkins produced the X-ray diffraction data (Photo 51); Watson and Crick built the model. Miescher first isolated DNA back in 1869.",
      },
    ],
  },
  {
    id: "inheritance-patterns",
    title: "How Traits are Inherited",
    description: "Understand how genetic traits pass from parents to children",
    duration: "18 min",
    difficulty: "beginner",
    category: "inheritance",
    prerequisites: ["dna-basics"],
    content: [
      {
        type: "text",
        title: "Gregor Mendel: The Father of Genetics",
        content:
          "In the 1860s, an Austrian monk named Gregor Mendel conducted groundbreaking experiments with pea plants in his monastery garden. By carefully breeding peas with different traits (tall vs. short, green vs. yellow), he discovered the fundamental laws of inheritance that still guide genetics today. His work was ignored during his lifetime but rediscovered in 1900, revolutionizing biology.",
      },
      {
        type: "text",
        title: "Mendel's Three Laws",
        content:
          "Mendel discovered three fundamental principles: 1) Law of Segregation - each parent passes one allele to offspring, 2) Law of Independent Assortment - genes for different traits are inherited independently, and 3) Law of Dominance - some alleles mask others. These laws explain why you might look like your grandparents but not your parents!",
      },
      {
        type: "example",
        title: "Alleles: Different Versions of Genes",
        content: "Think of genes as recipes and alleles as different versions of that recipe. For eye color:",
        points: [
          "The 'eye color gene' exists in multiple allele versions",
          "Brown allele (B) - codes for lots of melanin pigment",
          "Blue allele (b) - codes for little melanin pigment",
          "You inherit one allele from mom, one from dad",
          "Your combination determines your eye color",
        ],
      },
      {
        type: "text",
        title: "Dominant and Recessive Explained",
        content:
          "Dominant alleles are like loud voices - they're heard even when a quiet voice (recessive allele) is present. Recessive alleles are only expressed when both copies are recessive. This isn't about strength or superiority - it's about which protein product is more visible or functional. Brown eyes are dominant because even a little melanin makes eyes look brown.",
      },
      {
        type: "example",
        title: "Genotype vs. Phenotype",
        content: "Two crucial concepts in genetics:",
        points: [
          "GENOTYPE = Your genetic code (the alleles you have): BB, Bb, or bb",
          "PHENOTYPE = Your observable traits (what you look like): brown or blue eyes",
          "BB genotype → Brown eyes phenotype",
          "Bb genotype → Brown eyes phenotype (B is dominant)",
          "bb genotype → Blue eyes phenotype (both recessive)",
          "Different genotypes can produce the same phenotype!",
        ],
      },
      {
        type: "interactive",
        content:
          "Let's practice with a Punnett Square!\n\nIf both parents have genotype Bb (brown eyes):\n\nParent 1: B or b\nParent 2: B or b\n\nPossible offspring:\n• BB (25%) - Brown eyes\n• Bb (50%) - Brown eyes  \n• bb (25%) - Blue eyes\n\nResult: 75% brown, 25% blue eyes",
      },
      {
        type: "text",
        title: "Homozygous vs. Heterozygous",
        content:
          "Homozygous means both alleles are the same (BB or bb). Heterozygous means alleles are different (Bb). Homozygous individuals breed true - BB parents only make brown-eyed children. Heterozygous individuals can have children with different traits than themselves, which is why two brown-eyed parents can have a blue-eyed child!",
      },
      {
        type: "warning",
        content:
          "Common misconception: Dominant doesn't mean 'better' or 'more common'. Many genetic diseases are caused by dominant alleles. Huntington's disease only needs one copy to appear. Dominance just describes which allele is expressed in heterozygotes.",
      },
      {
        type: "text",
        title: "Incomplete Dominance",
        content:
          "Not all traits follow simple dominant/recessive patterns! In incomplete dominance, heterozygotes show a BLEND. Example: Red flowers (RR) × White flowers (WW) = Pink flowers (RW). Neither allele is fully dominant. This is common in flowers like snapdragons and four o'clocks.",
      },
      {
        type: "text",
        title: "Codominance",
        content:
          "In codominance, BOTH alleles are fully expressed simultaneously. The best example is blood type! If you inherit an A allele from one parent and B from the other, you have AB blood type - both A and B antigens are present on your red blood cells. Neither masks the other.",
      },
      {
        type: "example",
        title: "ABO Blood Type Inheritance",
        content: "Blood type is controlled by three alleles: A, B, and O:",
        points: [
          "A and B are codominant (both expressed if present)",
          "O is recessive to both A and B",
          "Possible genotypes: AA, AO (Type A), BB, BO (Type B), AB (Type AB), OO (Type O)",
          "Parents with Type A and Type B can have Type O children if both are AO and BO!",
          "This system is crucial for blood transfusions",
        ],
      },
      {
        type: "text",
        title: "Sex-Linked Inheritance",
        content:
          "Some genes are located on sex chromosomes (X and Y). Because males have only one X chromosome (XY), they're more likely to express X-linked recessive traits. Females need two copies (XX) to show the trait. Examples include color blindness and hemophilia. This is why color blindness affects 8% of males but only 0.5% of females!",
      },
      {
        type: "text",
        title: "Beyond Simple Inheritance: Polygenic Traits",
        content:
          "Most interesting human traits aren't controlled by a single gene! Height, skin color, intelligence, and personality are POLYGENIC - influenced by many genes working together. Each gene adds a small effect. This creates continuous variation rather than discrete categories. That's why height ranges smoothly from short to tall, not just 'tall' or 'short'.",
      },
      {
        type: "tip",
        content: "Here's why genetics is probabilistic: When you flip two coins, you have a 25% chance of two heads, 50% chance of one head and one tail, and 25% chance of two tails. Genetic inheritance works the same way - it's all about probability!",
      },
      {
        type: "text",
        title: "Environmental Influences",
        content:
          "Even traits with strong genetic components are influenced by environment. Identical twins (100% identical DNA) aren't perfectly identical - they have different fingerprints, slightly different heights, and can differ in many traits. Your genes set your potential range, but environment determines where you land in that range.",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "What is a dominant allele?",
        options: [
          "An allele that is always harmful",
          "An allele that masks the effect of a recessive allele",
          "An allele that comes from the mother",
          "An allele that is rare",
        ],
        correctAnswer: 1,
        explanation:
          "A dominant allele is one that expresses its trait even when only one copy is present, masking the recessive allele in heterozygous individuals (Bb).",
      },
      {
        id: "q2",
        question: "If both parents have genotype Bb, what percentage of offspring will have bb?",
        options: ["0%", "25%", "50%", "75%"],
        correctAnswer: 1,
        explanation: "Using a Punnett square: BB (25%), Bb (50%), bb (25%). So 25% will have bb genotype.",
      },
      {
        id: "q3",
        question: "What is the difference between genotype and phenotype?",
        options: [
          "They are the same thing",
          "Genotype is genetic code, phenotype is observable traits",
          "Genotype is from mom, phenotype is from dad",
          "Phenotype is more important",
        ],
        correctAnswer: 1,
        explanation: "Genotype refers to the genetic makeup (alleles you have), while phenotype refers to the observable characteristics (what you look like).",
      },
      {
        id: "q4",
        question: "What does homozygous mean?",
        options: [
          "Having one dominant and one recessive allele",
          "Having two identical alleles",
          "Having no alleles",
          "Having three or more alleles",
        ],
        correctAnswer: 1,
        explanation: "Homozygous means having two identical alleles for a gene (BB or bb), while heterozygous means having different alleles (Bb).",
      },
      {
        id: "q5",
        question: "What is polygenic inheritance?",
        options: [
          "Inheritance from only one parent",
          "When multiple genes influence a single trait",
          "When genes skip generations",
          "When traits only appear in males",
        ],
        correctAnswer: 1,
        explanation: "Polygenic inheritance occurs when multiple genes contribute to a single trait, like height or skin color, creating continuous variation.",
      },
      {
        id: "q6",
        question: "In incomplete dominance, what happens?",
        options: [
          "The dominant allele completely masks the recessive",
          "Heterozygotes show a blend of both traits",
          "Only the recessive trait shows",
          "Neither trait is expressed",
        ],
        correctAnswer: 1,
        explanation: "In incomplete dominance, heterozygotes show an intermediate phenotype - a blend of both alleles. Example: Red × White flowers = Pink flowers.",
      },
      {
        id: "q7",
        question: "Why are males more likely to have X-linked recessive disorders?",
        options: [
          "Males have weaker immune systems",
          "Males have only one X chromosome, so one recessive allele is expressed",
          "Males inherit more mutations",
          "Males don't have Y chromosomes",
        ],
        correctAnswer: 1,
        explanation: "Males have XY chromosomes, so they only have one X. If that X has a recessive allele, it's expressed. Females have XX, so they need two recessive alleles.",
      },
    ],
  },
  {
    id: "genetic-variation",
    title: "Genetic Variation and Diversity",
    description: "Discover why everyone is unique at the genetic level",
    duration: "18 min",
    difficulty: "intermediate",
    category: "genetics",
    prerequisites: ["dna-basics", "inheritance-patterns"],
    content: [
      {
        type: "text",
        title: "What Creates Genetic Diversity?",
        content:
          "Each person (except identical twins) has a unique genetic code. This diversity comes from several sources during reproduction.",
      },
      {
        type: "example",
        title: "Sources of Genetic Variation",
        content: "Genetic diversity is created through:",
        points: [
          "Mutation - Random changes in DNA sequences",
          "Recombination - Mixing of parental chromosomes during reproduction",
          "Independent Assortment - Random distribution of chromosomes",
          "Sexual Reproduction - Combining genes from two parents",
        ],
      },
      {
        type: "text",
        title: "Why Variation Matters",
        content:
          "Genetic variation is essential for evolution and helps populations adapt to changing environments. It also explains why siblings can look and act differently.",
      },
      {
        type: "warning",
        content: "While we're all unique, humans share 99.9% of their DNA! That 0.1% makes all the difference.",
      },
      {
        type: "tip",
        content:
          "Every human has about 3-4 million genetic variants compared to the reference genome. That's what makes you, YOU!",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "What percentage of DNA do all humans share?",
        options: ["50%", "75%", "99.9%", "100%"],
        correctAnswer: 2,
        explanation: "Humans share approximately 99.9% of their DNA, with only 0.1% accounting for individual differences.",
      },
      {
        id: "q2",
        question: "What is a mutation?",
        options: [
          "Always harmful changes to DNA",
          "Any change in the DNA sequence",
          "Only changes that affect appearance",
          "Changes that skip generations",
        ],
        correctAnswer: 1,
        explanation:
          "A mutation is any change in the DNA sequence. Most are neutral, some are beneficial, and some can be harmful.",
      },
      {
        id: "q3",
        question: "Which process mixes parental chromosomes during reproduction?",
        options: ["Mutation", "Translation", "Recombination", "Transcription"],
        correctAnswer: 2,
        explanation: "Recombination (crossing over) mixes genetic material from both parents during meiosis.",
      },
    ],
  },
  {
    id: "gene-environment",
    title: "Nature vs. Nurture",
    description: "How genes and environment work together",
    duration: "22 min",
    difficulty: "intermediate",
    category: "environment",
    prerequisites: ["inheritance-patterns"],
    content: [
      {
        type: "text",
        title: "The Nature vs. Nurture Debate",
        content:
          "For centuries, scientists debated whether traits come from genetics (nature) or environment (nurture). Today, we know it's always BOTH working together!",
      },
      {
        type: "example",
        title: "Gene-Environment Interactions",
        content: "Your traits result from complex interactions:",
        points: [
          "Genes set the potential range for a trait",
          "Environment determines where you fall in that range",
          "Some genes are only activated by environmental triggers",
          "Early life experiences can affect gene expression (epigenetics)",
        ],
      },
      {
        type: "interactive",
        content:
          "Real Example: Height\n• Genes determine your potential height range (e.g., 5'6\" to 6'0\")\n• Nutrition, health, and exercise determine your actual height within that range\n• Poor nutrition can prevent you from reaching genetic potential",
      },
      {
        type: "text",
        title: "Epigenetics: Genes Responding to Environment",
        content:
          "Epigenetics studies how environmental factors can turn genes 'on' or 'off' without changing the DNA sequence itself. These changes can even be passed to future generations!",
      },
      {
        type: "tip",
        content:
          "Your lifestyle choices (diet, exercise, stress management) can literally change how your genes are expressed!",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "What does 'nature vs. nurture' refer to?",
        options: [
          "Plants vs. animals",
          "Genetics vs. environment",
          "Past vs. future",
          "Cities vs. countryside",
        ],
        correctAnswer: 1,
        explanation:
          "'Nature' refers to genetic factors while 'nurture' refers to environmental influences on development.",
      },
      {
        id: "q2",
        question: "What is epigenetics?",
        options: [
          "Study of mutations",
          "Changes to gene expression without changing DNA sequence",
          "Study of dominant genes",
          "Changes that only occur in plants",
        ],
        correctAnswer: 1,
        explanation:
          "Epigenetics studies changes in gene expression caused by mechanisms other than changes in the DNA sequence itself.",
      },
      {
        id: "q3",
        question: "Can environmental factors affect gene expression?",
        options: [
          "No, genes are fixed at birth",
          "Yes, through epigenetic mechanisms",
          "Only in the first year of life",
          "Only through harmful mutations",
        ],
        correctAnswer: 1,
        explanation:
          "Environmental factors like diet, stress, and toxins can affect gene expression through epigenetic mechanisms throughout life.",
      },
    ],
  },
  {
    id: "human-development",
    title: "Human Development: From Birth to Adulthood",
    description: "Learn about critical periods and developmental milestones",
    duration: "25 min",
    difficulty: "intermediate",
    category: "development",
    prerequisites: ["gene-environment"],
    content: [
      {
        type: "text",
        title: "Stages of Human Development",
        content:
          "Human development follows predictable stages, each with unique characteristics and critical periods where genetic and environmental factors have the greatest impact.",
      },
      {
        type: "example",
        title: "Key Developmental Periods",
        content: "Major stages of human development:",
        points: [
          "Prenatal (0-birth): Rapid cell division and organ formation",
          "Infancy (0-2): Brain growth, motor skills, attachment",
          "Childhood (2-12): Cognitive development, social skills, learning",
          "Adolescence (12-18): Identity formation, puberty, risk-taking",
          "Emerging Adulthood (18-25): Brain maturation, independence",
          "Adulthood (25+): Career, relationships, life experience",
        ],
      },
      {
        type: "text",
        title: "Critical Periods",
        content:
          "Critical periods are windows of time when the brain is especially sensitive to certain experiences. For example, language acquisition is easiest before age 7.",
      },
      {
        type: "warning",
        content:
          "The prenatal period and first 3 years of life are especially critical - adequate nutrition and stimulation are essential!",
      },
      {
        type: "interactive",
        content:
          "Brain Development Timeline:\n• Birth: 25% of adult brain size\n• Age 3: 80% of adult brain size\n• Age 5: 90% of adult brain size\n• Age 25: Full frontal lobe maturation (decision-making, impulse control)",
      },
      {
        type: "tip",
        content: "The brain doesn't fully mature until around age 25, especially the prefrontal cortex responsible for planning and judgment!",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "What is a critical period in development?",
        options: [
          "A time when growth stops",
          "A window when the brain is especially sensitive to certain experiences",
          "The teenage years only",
          "A period of rapid aging",
        ],
        correctAnswer: 1,
        explanation:
          "Critical periods are specific time windows when the brain is particularly receptive to certain environmental inputs, crucial for normal development.",
      },
      {
        id: "q2",
        question: "At what age is the human brain fully mature?",
        options: ["Age 12", "Age 18", "Age 25", "Age 30"],
        correctAnswer: 2,
        explanation:
          "The brain continues developing until around age 25, with the prefrontal cortex (responsible for decision-making) being the last area to fully mature.",
      },
      {
        id: "q3",
        question: "What percentage of adult brain size does a child have by age 3?",
        options: ["25%", "50%", "80%", "100%"],
        correctAnswer: 2,
        explanation:
          "By age 3, the brain has reached approximately 80% of its adult size, highlighting the importance of early childhood development.",
      },
    ],
  },
  {
    id: "complex-traits",
    title: "Complex Traits: Intelligence, Personality & More",
    description: "Understand how multiple genes influence psychological traits",
    duration: "20 min",
    difficulty: "advanced",
    category: "traits",
    prerequisites: ["genetic-variation", "gene-environment"],
    content: [
      {
        type: "text",
        title: "What Are Complex Traits?",
        content:
          "Complex traits are characteristics influenced by multiple genes (polygenic) and environmental factors. Unlike simple Mendelian traits, they show continuous variation in populations.",
      },
      {
        type: "example",
        title: "Examples of Complex Traits",
        content: "Common complex traits include:",
        points: [
          "Intelligence - Influenced by 1000+ genes plus education, nutrition, etc.",
          "Personality - Multiple genes interact with life experiences",
          "Mental Health - Genetic predisposition + environmental stressors",
          "Height - 700+ genetic variants plus nutrition",
          "Disease Risk - Genes + lifestyle + environment",
        ],
      },
      {
        type: "text",
        title: "Heritability Explained",
        content:
          "Heritability is the proportion of variation in a trait that can be attributed to genetic differences. For example, intelligence has ~50% heritability - meaning about half of the differences between people are due to genetic factors.",
      },
      {
        type: "warning",
        content:
          "IMPORTANT: High heritability does NOT mean a trait can't be changed! Environment still matters greatly, and heritability varies by environment.",
      },
      {
        type: "interactive",
        content:
          "Heritability Examples:\n• Height: ~80% heritable\n• Intelligence: ~50% heritable\n• Personality traits: 40-60% heritable\n• Mental health conditions: 30-80% heritable (varies by condition)",
      },
      {
        type: "tip",
        content:
          "Even highly heritable traits like height have increased over generations due to better nutrition - proving environment matters!",
      },
    ],
    quiz: [
      {
        id: "q1",
        question: "What does 'polygenic' mean?",
        options: [
          "Influenced by one gene",
          "Influenced by multiple genes",
          "Influenced only by environment",
          "Passed from only one parent",
        ],
        correctAnswer: 1,
        explanation: "Polygenic means a trait is influenced by multiple genes, each contributing a small effect.",
      },
      {
        id: "q2",
        question: "If a trait has 50% heritability, what does this mean?",
        options: [
          "50% of people inherit the trait",
          "The trait is 50% determined at birth",
          "50% of population variation is due to genetic differences",
          "The trait appears in 50% of offspring",
        ],
        correctAnswer: 2,
        explanation:
          "Heritability refers to the proportion of variation in a population that can be attributed to genetic differences, not individual determination.",
      },
      {
        id: "q3",
        question: "Can highly heritable traits be influenced by environment?",
        options: [
          "No, heritability means genes determine everything",
          "Yes, environment can still have significant effects",
          "Only during childhood",
          "Only if heritability is below 50%",
        ],
        correctAnswer: 1,
        explanation:
          "Even highly heritable traits can be significantly influenced by environmental factors. Heritability describes variation within a population, not individual destiny.",
      },
    ],
  },
]

export const glossaryTerms: GlossaryTerm[] = [
  {
    term: "Allele",
    definition: "A variant form of a gene. You inherit one allele from each parent for every gene.",
    examples: ["The allele for blue eyes", "The allele for brown eyes"],
    relatedTerms: ["Gene", "Dominant", "Recessive"],
  },
  {
    term: "Chromosome",
    definition:
      "A structure made of DNA and proteins that carries genetic information. Humans have 23 pairs of chromosomes.",
    examples: ["Sex chromosomes (X and Y)", "Autosomal chromosomes (1-22)"],
    relatedTerms: ["DNA", "Gene", "Genome"],
  },
  {
    term: "DNA (Deoxyribonucleic Acid)",
    definition: "The molecule that carries genetic instructions for life, made up of nucleotides arranged in a double helix.",
    examples: ["The DNA in your cells contains all your genetic information"],
    relatedTerms: ["Gene", "Nucleotide", "Chromosome"],
  },
  {
    term: "Dominant",
    definition:
      "An allele that expresses its trait even when only one copy is present. Represented by capital letters (e.g., B).",
    examples: ["Brown eyes are dominant over blue eyes", "The B allele for brown eyes"],
    relatedTerms: ["Recessive", "Allele", "Genotype"],
  },
  {
    term: "Epigenetics",
    definition:
      "The study of changes in gene expression that don't involve changes to the DNA sequence itself, often influenced by environment.",
    examples: ["Diet affecting gene expression", "Stress changing how genes are activated"],
    relatedTerms: ["Gene Expression", "Environment", "Heritability"],
  },
  {
    term: "Gene",
    definition:
      "A section of DNA that contains instructions for making a specific protein. Genes determine traits and characteristics.",
    examples: ["The gene for eye color", "The gene for blood type"],
    relatedTerms: ["DNA", "Allele", "Chromosome"],
  },
  {
    term: "Gene Expression",
    definition: "The process by which information from a gene is used to create a functional product, usually a protein.",
    examples: ["Turning on genes needed for growth", "Genes expressed in response to stress"],
    relatedTerms: ["Gene", "Epigenetics", "Protein"],
  },
  {
    term: "Genome",
    definition: "The complete set of genetic information in an organism. The human genome contains about 3 billion base pairs.",
    examples: ["The human genome", "Your personal genome sequence"],
    relatedTerms: ["DNA", "Chromosome", "Gene"],
  },
  {
    term: "Genotype",
    definition: "The genetic makeup of an individual - the specific alleles they carry for particular genes.",
    examples: ["BB genotype (two dominant alleles)", "Bb genotype (one dominant, one recessive)"],
    relatedTerms: ["Phenotype", "Allele", "Gene"],
  },
  {
    term: "Heritability",
    definition:
      "The proportion of variation in a trait within a population that can be attributed to genetic differences. Often expressed as a percentage.",
    examples: ["Height has about 80% heritability", "Intelligence has about 50% heritability"],
    relatedTerms: ["Polygenic", "Environment", "Complex Trait"],
  },
  {
    term: "Heterozygous",
    definition: "Having two different alleles for a particular gene (e.g., Bb).",
    examples: ["Bb for eye color (one brown, one blue allele)"],
    relatedTerms: ["Homozygous", "Allele", "Genotype"],
  },
  {
    term: "Homozygous",
    definition: "Having two identical alleles for a particular gene (e.g., BB or bb).",
    examples: ["BB (two dominant alleles)", "bb (two recessive alleles)"],
    relatedTerms: ["Heterozygous", "Allele", "Genotype"],
  },
  {
    term: "Mutation",
    definition: "A change in the DNA sequence. Can be harmful, beneficial, or neutral.",
    examples: ["Random mutations during cell division", "Mutations caused by UV radiation"],
    relatedTerms: ["DNA", "Evolution", "Genetic Variation"],
  },
  {
    term: "Nucleotide",
    definition: "The building blocks of DNA. There are four types: Adenine (A), Thymine (T), Guanine (G), and Cytosine (C).",
    examples: ["The sequence ATCG represents four nucleotides"],
    relatedTerms: ["DNA", "Base Pair", "Gene"],
  },
  {
    term: "Phenotype",
    definition: "The observable characteristics of an individual - how the genotype is expressed.",
    examples: ["Brown eyes (phenotype)", "Tall height (phenotype)"],
    relatedTerms: ["Genotype", "Gene Expression", "Trait"],
  },
  {
    term: "Polygenic",
    definition: "A trait influenced by multiple genes, each contributing a small effect.",
    examples: ["Height (influenced by 700+ genes)", "Intelligence (influenced by 1000+ genes)"],
    relatedTerms: ["Complex Trait", "Heritability", "Gene"],
  },
  {
    term: "Recessive",
    definition:
      "An allele that only expresses its trait when two copies are present. Represented by lowercase letters (e.g., b).",
    examples: ["Blue eyes are recessive to brown eyes", "The b allele for blue eyes"],
    relatedTerms: ["Dominant", "Allele", "Genotype"],
  },
  {
    term: "Trait",
    definition: "A specific characteristic or feature of an organism, such as eye color or height.",
    examples: ["Physical traits like hair color", "Psychological traits like personality"],
    relatedTerms: ["Phenotype", "Gene", "Allele"],
  },
]

export const educationalExplanations: Record<string, string> = {
  // Genetic nodes
  "comt-val158met":
    "The COMT gene affects how quickly dopamine (a brain chemical) is broken down in the prefrontal cortex. Different versions can influence cognitive performance, stress response, and executive function.",
  "apoe-e4":
    "The APOE gene comes in different versions. The E4 variant affects cholesterol metabolism and is associated with increased Alzheimer's risk, but also may have provided evolutionary advantages in certain environments.",
  "5httlpr":
    "This is a variation in the serotonin transporter gene. It influences how serotonin (a mood-regulating chemical) is recycled in the brain, affecting stress sensitivity and emotional reactivity.",
  "bdnf-val66met":
    "BDNF is like 'fertilizer for the brain' - it helps neurons grow and form connections. This genetic variant affects how well this protein works, influencing learning, memory, and neuroplasticity.",
  "drd4-vntr":
    "The DRD4 gene affects dopamine receptors in the brain. Certain variants are associated with novelty-seeking behavior and attention patterns. It's sometimes called the 'adventure gene'!",

  // Environment concepts
  "prenatal-nutrition":
    "What a mother eats during pregnancy affects fetal brain development and can have lifelong impacts. Nutrients like folic acid, omega-3 fatty acids, and protein are especially important.",
  "early-ses":
    "Socioeconomic status (family wealth/resources) affects access to nutrition, healthcare, education, and stress levels. These environmental factors interact with genes to influence development.",
  "educational-attainment":
    "Quality of education provides cognitive stimulation that literally shapes brain development. Learning experiences activate genes related to memory formation and neural connections.",
  "social-support":
    "Supportive relationships buffer stress and promote healthy development. Social connections can even affect gene expression through epigenetic mechanisms.",

  // General concepts
  "gene-environment-interaction":
    "Genes and environment work together like a recipe (genes) and cooking conditions (environment). The same recipe can produce different results depending on the conditions!",
  heritability:
    "Heritability tells us how much of the differences between people are due to genetic differences. It does NOT tell us how much of an individual's trait is due to genes.",
  "complex-traits":
    "Most interesting human traits (intelligence, personality, health) are 'complex' - influenced by many genes plus environment. There's no single 'gene for' these traits!",
}

export interface EducationalProgress {
  completedModules: string[]
  moduleScores: Record<string, number>
  totalQuizzesPassed: number
  currentStreak: number
  lastStudyDate: string
  certificates: string[]
}

export const getModuleById = (id: string): LearningModule | undefined => {
  return learningModules.find((module) => module.id === id)
}

export const getModulesByCategory = (category: string): LearningModule[] => {
  return learningModules.filter((module) => module.category === category)
}

export const getModulesByDifficulty = (difficulty: string): LearningModule[] => {
  return learningModules.filter((module) => module.difficulty === difficulty)
}

export const canAccessModule = (moduleId: string, completedModules: string[]): boolean => {
  const module = getModuleById(moduleId)
  if (!module) return false
  if (!module.prerequisites || module.prerequisites.length === 0) return true

  return module.prerequisites.every((prereq) => completedModules.includes(prereq))
}
