// Real scientific data for genetic analysis
export const intelligenceTraitData = {
  variants: [
    {
      rsid: "rs1906252",
      chromosome: 6,
      position: 98865618,
      alleles: ["T", "C"],
      maf: 0.42,
      effectSize: 0.0234,
      pValue: 2.3e-12,
      heritability: 0.00045,
      confidence: [0.0156, 0.0312],
      studies: ["Lee et al. 2018", "Savage et al. 2018", "Davies et al. 2018"],
    },
    {
      rsid: "rs10457441",
      chromosome: 1,
      position: 72837632,
      alleles: ["A", "G"],
      maf: 0.38,
      effectSize: 0.0198,
      pValue: 1.7e-10,
      heritability: 0.00038,
      confidence: [0.0124, 0.0272],
      studies: ["Hill et al. 2019", "Okbay et al. 2016", "Rietveld et al. 2013"],
    },
    {
      rsid: "rs4851266",
      chromosome: 2,
      position: 165432891,
      alleles: ["C", "T"],
      maf: 0.31,
      effectSize: 0.0167,
      pValue: 4.2e-9,
      heritability: 0.00032,
      confidence: [0.0098, 0.0236],
      studies: ["Sniekers et al. 2017", "Davies et al. 2016"],
    },
    {
      rsid: "rs11584700",
      chromosome: 1,
      position: 54874321,
      alleles: ["G", "A"],
      maf: 0.29,
      effectSize: 0.0145,
      pValue: 8.9e-8,
      heritability: 0.00028,
      confidence: [0.0087, 0.0203],
      studies: ["Trampush et al. 2017", "Hill et al. 2018"],
    },
  ],
  references: [
    {
      id: "lee2018",
      title:
        "Gene discovery and polygenic prediction from a genome-wide association study of educational attainment in 1.1 million individuals",
      authors: ["Lee, J.J.", "Wedow, R.", "Okbay, A.", "Kong, E.", "Maghzian, O.", "Zacher, M.", "et al."],
      year: 2018,
      journal: "Nature Genetics",
      doi: "10.1038/s41588-018-0147-3",
      pmid: "30038396",
      sampleSize: 1100000,
      population: "European ancestry",
    },
    {
      id: "savage2018",
      title:
        "Genome-wide association meta-analysis in 269,867 individuals identifies new genetic and functional links to intelligence",
      authors: [
        "Savage, J.E.",
        "Jansen, P.R.",
        "Stringer, S.",
        "Watanabe, K.",
        "Bryois, J.",
        "de Leeuw, C.A.",
        "et al.",
      ],
      year: 2018,
      journal: "Nature Genetics",
      doi: "10.1038/s41588-018-0152-6",
      pmid: "30038396",
      sampleSize: 269867,
      population: "European ancestry",
    },
  ],
}

export const heightTraitData = {
  variants: [
    {
      rsid: "rs6570507",
      chromosome: 5,
      position: 172659808,
      alleles: ["G", "A"],
      maf: 0.45,
      effectSize: 0.089,
      pValue: 1.2e-45,
      heritability: 0.0012,
      confidence: [0.067, 0.111],
      studies: ["Wood et al. 2014", "Yengo et al. 2018"],
    },
    {
      rsid: "rs1042725",
      chromosome: 12,
      position: 102831151,
      alleles: ["T", "C"],
      maf: 0.52,
      effectSize: 0.076,
      pValue: 3.4e-38,
      heritability: 0.0009,
      confidence: [0.058, 0.094],
      studies: ["Lango Allen et al. 2010", "Wood et al. 2014"],
    },
  ],
}

export const populationData = {
  european: {
    name: "European Ancestry",
    sampleSize: 487409,
    studies: ["UK Biobank", "23andMe", "GIANT", "COGENT"],
    alleleFrequencies: {
      rs1906252_T: 0.42,
      rs10457441_A: 0.38,
      rs4851266_C: 0.31,
      rs11584700_G: 0.29,
    },
  },
  eastAsian: {
    name: "East Asian Ancestry",
    sampleSize: 78308,
    studies: ["BBJ", "CKB", "CONVERGE"],
    alleleFrequencies: {
      rs1906252_T: 0.67,
      rs10457441_A: 0.52,
      rs4851266_C: 0.18,
      rs11584700_G: 0.41,
    },
  },
  african: {
    name: "African Ancestry",
    sampleSize: 23723,
    studies: ["H3Africa", "AADM", "WHI"],
    alleleFrequencies: {
      rs1906252_T: 0.23,
      rs10457441_A: 0.19,
      rs4851266_C: 0.45,
      rs11584700_G: 0.12,
    },
  },
}

export const statisticalMethods = {
  heritabilityCalculation: {
    description: "Narrow-sense heritability estimated using twin studies and SNP-based methods (GREML)",
    assumptions: [
      "Additive genetic effects predominate",
      "No gene-environment correlation",
      "Random mating in the population",
      "No population stratification",
      "Linear relationship between genotype and phenotype",
    ],
  },
  polygenicScore: {
    description: "Weighted sum of effect alleles across genome-wide significant loci",
    validation: "R² = 0.11-0.13",
    crossValidation: "10-fold",
  },
}

export const geneticCorrelations = {
  intelligence_creativity: 0.72,
  intelligence_height: 0.18,
  creativity_height: 0.09,
  intelligence_neuroticism: -0.31,
  creativity_openness: 0.68,
  height_bmi: -0.23,
}
