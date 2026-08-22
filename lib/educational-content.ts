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
}

export interface LessonContent {
  type: "text" | "example" | "visual" | "interactive" | "tip" | "warning"
  title?: string
  content: string
  visual?: string
  points?: string[]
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
        type: "text",
        title: "What is DNA?",
        content:
          "DNA (Deoxyribonucleic Acid) is a molecule that carries the genetic instructions for life. Think of it as a recipe book that tells your body how to build and maintain itself. Every cell in your body contains a complete copy of your DNA - that's about 3 billion base pairs of information!",
      },
      {
        type: "text",
        title: "The Discovery of DNA",
        content:
          "In 1953, James Watson and Francis Crick, along with Rosalind Franklin's crucial X-ray crystallography work, discovered DNA's double helix structure. This discovery revolutionized biology and medicine, earning Watson and Crick the Nobel Prize. Understanding DNA structure was the key to unlocking how genetic information is stored, copied, and passed on.",
      },
      {
        type: "example",
        title: "DNA Structure - The Building Blocks",
        content: "DNA is made up of four building blocks called nucleotides. These are like letters in the alphabet of life:",
        points: [
          "Adenine (A) - A purine base, always pairs with Thymine through 2 hydrogen bonds",
          "Thymine (T) - A pyrimidine base, always pairs with Adenine",
          "Guanine (G) - A purine base, always pairs with Cytosine through 3 hydrogen bonds",
          "Cytosine (C) - A pyrimidine base, always pairs with Guanine",
          "This complementary base pairing is called Chargaff's Rule",
        ],
      },
      {
        type: "visual",
        content:
          "Imagine DNA as a twisted ladder (double helix). The sides are made of sugar (deoxyribose) and phosphate molecules, while the rungs are pairs of nucleotides. The ladder twists about once every 10 base pairs, creating the iconic spiral shape.",
      },
      {
        type: "text",
        title: "How DNA Stores Information",
        content:
          "The sequence of nucleotides encodes genetic information. Just like letters form words and sentences, nucleotide sequences spell out genetic instructions. A sequence like ATCGGATC contains different information than GCTAGCTA. This sequence determines which proteins your cells make, and proteins do almost everything in your body!",
      },
      {
        type: "interactive",
        content:
          "Try it yourself! If one strand of DNA reads: ATCG, the complementary strand must read: TAGC\nThis is how DNA replicates - each strand serves as a template for making a new strand.",
      },
      {
        type: "tip",
        content: "The order of these nucleotides (like ATCGGATC) is what makes you unique! If we printed your entire genome, it would fill 200 phone books with 1,000 pages each!",
      },
      {
        type: "text",
        title: "Genes and Chromosomes",
        content:
          "Genes are specific sections of DNA that contain instructions for making proteins. Humans have about 20,000-25,000 genes organized into 23 pairs of chromosomes (46 total). You inherit one set of 23 chromosomes from your mother and one from your father. The largest chromosome (chromosome 1) has about 2,800 genes, while the smallest (chromosome 21) has about 200-300 genes.",
      },
      {
        type: "example",
        title: "From DNA to Protein",
        content: "Here's how DNA becomes a functioning protein:",
        points: [
          "1. Transcription: DNA is copied into RNA (messenger RNA or mRNA)",
          "2. RNA Processing: The mRNA is edited and prepared for translation",
          "3. Translation: Ribosomes read the mRNA and build a protein",
          "4. Protein Folding: The protein folds into its functional 3D shape",
          "This process is called the Central Dogma: DNA → RNA → Protein",
        ],
      },
      {
        type: "text",
        title: "DNA Packaging",
        content:
          "Your DNA is incredibly long - if stretched out, it would be about 2 meters long! To fit in a cell nucleus that's only 6 micrometers across, DNA wraps around proteins called histones, forming nucleosomes. These coil and fold further into chromatin, which condenses into the X-shaped chromosomes you see in textbooks.",
      },
      {
        type: "warning",
        content:
          "DNA damage occurs constantly from UV radiation, chemicals, and normal cellular processes. Fortunately, your cells have repair mechanisms that fix most damage. When these fail, mutations can occur, potentially leading to cancer or genetic diseases.",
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
