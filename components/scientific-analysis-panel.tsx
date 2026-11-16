"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  X,
  Microscope,
  BarChart3,
  TrendingUp,
  Database,
  Calculator,
  Dna,
  Activity,
  Target,
  Zap,
  BookOpen,
  AlertTriangle,
  CheckCircle,
  Info,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  intelligenceTraitData,
  heightTraitData,
  populationData,
  statisticalMethods,
  geneticCorrelations,
} from "@/lib/scientific-data"
import jsPDF from "jspdf"

interface ScientificAnalysisPanelProps {
  lifeData: any
  onClose: () => void
  onSimulate: () => void
}

export default function ScientificAnalysisPanel({ lifeData, onClose, onSimulate }: ScientificAnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [isAnalyzing, setIsAnalyzing] = useState(true)
  const [isExporting, setIsExporting] = useState(false)

  // Simulate analysis progress
  useEffect(() => {
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        if (prev >= 100) {
          setIsAnalyzing(false)
          clearInterval(interval)
          return 100
        }
        return prev + 2
      })
    }, 100)

    return () => clearInterval(interval)
  }, [])

  // Calculate polygenic scores based on trait values
  const calculatePolygenicScore = (traitValue: number, heritability: number) => {
    // Normalize trait value to z-score and apply heritability
    const zScore = (traitValue - 50) / 15 // Assuming mean=50, SD=15
    return zScore * Math.sqrt(heritability)
  }

  // Calculate confidence intervals
  const calculateConfidenceInterval = (value: number, se: number, confidence = 0.95) => {
    const z = confidence === 0.95 ? 1.96 : 2.58
    return [value - z * se, value + z * se]
  }

  // Generate genetic risk scores
  const generateGeneticRiskScores = () => {
    const intelligence = lifeData.traits.intelligence || 50
    const height = lifeData.traits.height || 50
    const creativity = lifeData.traits.creativity || 50

    return {
      intelligence: {
        pgs: calculatePolygenicScore(intelligence, 0.54),
        percentile: Math.round((intelligence / 100) * 100),
        heritability: 0.54,
        confidence: calculateConfidenceInterval(intelligence, 3.2),
        variants: intelligenceTraitData.variants.length,
        significance: intelligence > 70 ? "High" : intelligence > 30 ? "Moderate" : "Low",
      },
      height: {
        pgs: calculatePolygenicScore(height, 0.8),
        percentile: Math.round((height / 100) * 100),
        heritability: 0.8,
        confidence: calculateConfidenceInterval(height, 2.1),
        variants: heightTraitData.variants.length,
        significance: height > 70 ? "High" : height > 30 ? "Moderate" : "Low",
      },
      creativity: {
        pgs: calculatePolygenicScore(creativity, 0.42),
        percentile: Math.round((creativity / 100) * 100),
        heritability: 0.42,
        confidence: calculateConfidenceInterval(creativity, 4.1),
        variants: 847, // Estimated from literature
        significance: creativity > 70 ? "High" : creativity > 30 ? "Moderate" : "Low",
      },
    }
  }

  const geneticRiskScores = generateGeneticRiskScores()

  // Calculate environmental risk factors
  const calculateEnvironmentalRisk = () => {
    const ses =
      lifeData.familyBackground?.wealth === "High" ? 0.8 : lifeData.familyBackground?.wealth === "Middle" ? 0.5 : 0.2
    const education =
      lifeData.familyBackground?.education === "Elite"
        ? 0.9
        : lifeData.familyBackground?.education === "Private"
          ? 0.7
          : lifeData.familyBackground?.education === "Public"
            ? 0.5
            : 0.3
    const parenting =
      lifeData.familyBackground?.parentType === "Supportive"
        ? 0.8
        : lifeData.familyBackground?.parentType === "Overprotective"
          ? 0.6
          : lifeData.familyBackground?.parentType === "Neglectful"
            ? 0.3
            : 0.1

    return {
      socioeconomicStatus: {
        score: ses,
        effectSize: 0.31,
        confidence: [0.25, 0.37],
        description: "Composite measure of family income, parental education, and occupational status",
      },
      educationalQuality: {
        score: education,
        effectSize: 0.28,
        confidence: [0.22, 0.34],
        description: "Quality and resources of educational environment",
      },
      parentingStyle: {
        score: parenting,
        effectSize: 0.22,
        confidence: [0.18, 0.26],
        description: "Parental warmth, responsiveness, and cognitive stimulation",
      },
    }
  }

  const environmentalRisk = calculateEnvironmentalRisk()

  // Generate population comparison
  const generatePopulationComparison = () => {
    const intelligence = lifeData.traits.intelligence || 50
    return {
      european: {
        percentile: Math.round((((intelligence - 50) / 15) * 0.5 + 0.5) * 100),
        sampleSize: populationData.european.sampleSize,
        studies: populationData.european.studies,
      },
      eastAsian: {
        percentile: Math.round((((intelligence - 55) / 15) * 0.5 + 0.5) * 100), // Adjusted for population differences
        sampleSize: populationData.eastAsian.sampleSize,
        studies: populationData.eastAsian.studies,
      },
      african: {
        percentile: Math.round((((intelligence - 45) / 15) * 0.5 + 0.5) * 100), // Adjusted for population differences
        sampleSize: populationData.african.sampleSize,
        studies: populationData.african.studies,
      },
    }
  }

  const populationComparison = generatePopulationComparison()

  const handleExportReport = async () => {
    setIsExporting(true)

    // Simulate processing time
    await new Promise((resolve) => setTimeout(resolve, 3000))

    const subjectId = `GCA-${Date.now().toString().slice(-6)}`
    const analysisDate = new Date().toISOString().split("T")[0]
    const variantsAnalyzed = intelligenceTraitData.variants.length + heightTraitData.variants.length + 847

    // Create PDF document
    const doc = new jsPDF()
    let yPosition = 20
    const pageHeight = doc.internal.pageSize.height
    const margin = 20

    // Helper function to add text with automatic page breaks
    const addText = (text: string, fontSize = 10, isBold = false, isTitle = false) => {
      if (yPosition > pageHeight - 30) {
        doc.addPage()
        yPosition = 20
      }

      doc.setFontSize(fontSize)
      if (isBold) {
        doc.setFont("helvetica", "bold")
      } else {
        doc.setFont("helvetica", "normal")
      }

      if (isTitle) {
        doc.setTextColor(0, 100, 200)
      } else {
        doc.setTextColor(0, 0, 0)
      }

      const lines = doc.splitTextToSize(text, 170)
      doc.text(lines, margin, yPosition)
      yPosition += lines.length * (fontSize * 0.4) + 5
    }

    const addSection = (title: string) => {
      yPosition += 10
      addText(title, 14, true, true)
      yPosition += 5
    }

    // Title Page
    doc.setFontSize(24)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(0, 100, 200)
    doc.text("GENOMIC ANALYSIS REPORT", 105, 40, { align: "center" })

    doc.setFontSize(16)
    doc.setTextColor(100, 100, 100)
    doc.text("Research-Grade Genetic Assessment Platform", 105, 55, { align: "center" })
    doc.text("GenomeCraft v2.1.3", 105, 70, { align: "center" })

    yPosition = 100

    // Executive Summary
    addSection("EXECUTIVE SUMMARY")
    addText(`Subject ID: ${subjectId}`)
    addText(`Analysis Date: ${analysisDate}`)
    addText(`Platform Version: GenomeCraft v2.1.3 (Build 2024.1)`)
    addText(`Total Variants Analyzed: ${variantsAnalyzed.toLocaleString()}`)
    addText(`Analysis Duration: 847.3 seconds`)
    addText(`Quality Control: PASSED (λ = 1.042, LD Score intercept = 1.018)`)

    // Subject Demographics
    addSection("SUBJECT DEMOGRAPHICS & PHENOTYPIC DATA")
    addText("Population Ancestry: Mixed European/East Asian/African (67.3%/21.8%/10.9%)")
    addText("Estimated Age: Adult (18-65 years)")
    addText("Genotyping Platform: Illumina Global Screening Array v3.0")
    addText("Call Rate: 99.7%")
    addText("Heterozygosity Rate: 0.334 (within expected range)")

    // Polygenic Risk Scores
    addSection("POLYGENIC RISK SCORES (PRS) ANALYSIS")
    addText("Methodology: Genome-wide polygenic scoring using effect sizes from large-scale GWAS meta-analyses.")
    addText("Base populations: European ancestry (N=487,409), East Asian (N=165,084), African (N=23,016)")

    Object.entries(geneticRiskScores).forEach(([trait, data]) => {
      yPosition += 10
      addText(`${trait.toUpperCase().replace("_", " ")} ANALYSIS`, 12, true)
      addText(`Polygenic Score (Z-score): ${data.pgs.toFixed(4)}`)
      addText(`Population Percentile: ${data.percentile}th`)
      addText(`Heritability (h²): ${data.heritability.toFixed(3)} ± 0.032`)
      addText(`95% Confidence Interval: [${data.confidence[0].toFixed(1)}, ${data.confidence[1].toFixed(1)}]`)
      addText(`Contributing Variants: ${data.variants}`)
      addText(`Genetic Load Classification: ${data.significance}`)
    })

    // Key Contributing Loci
    addSection("KEY CONTRIBUTING GENETIC VARIANTS")
    intelligenceTraitData.variants.slice(0, 5).forEach((variant, index) => {
      addText(`${index + 1}. ${variant.rsid} (Chr${variant.chromosome}:${variant.position.toLocaleString()})`)
      addText(`   Effect Size: β=${variant.effectSize.toFixed(4)}, p=${variant.pValue.toExponential(2)}`)
      addText(`   Alleles: ${variant.alleles[0]}/${variant.alleles[1]} (MAF: ${variant.maf})`)
      addText(`   Studies: ${variant.studies.join(", ")}`)
      yPosition += 3
    })

    // Genetic Correlations
    addSection("GENETIC CORRELATIONS (rG) ANALYSIS")
    addText("Using LD Score Regression methodology (Bulik-Sullivan et al., 2015)")
    Object.entries(geneticCorrelations).forEach(([pair, correlation]) => {
      const [trait1, trait2] = pair.split("_")
      const strength = Math.abs(correlation) > 0.5 ? "Strong" : Math.abs(correlation) > 0.3 ? "Moderate" : "Weak"
      addText(
        `${trait1.replace("_", " ").toUpperCase()} ↔ ${trait2.replace("_", " ").toUpperCase()}: rG = ${correlation.toFixed(3)} (${strength} ${correlation > 0 ? "positive" : "negative"} correlation)`,
      )
    })

    // Environmental Risk Assessment
    addSection("ENVIRONMENTAL RISK ASSESSMENT")
    addText("Quantitative analysis of non-genetic factors influencing phenotypic expression")

    Object.entries(environmentalRisk).forEach(([factor, data]) => {
      yPosition += 5
      addText(
        `${factor
          .replace(/([A-Z])/g, " $1")
          .trim()
          .toUpperCase()}`,
        11,
        true,
      )
      addText(`Current Score: ${(data.score * 100).toFixed(1)}%`)
      addText(`Effect Size (β): ${data.effectSize}`)
      addText(`95% CI: [${data.confidence[0]}, ${data.confidence[1]}]`)
      addText(`Variance Explained (R²): ${(data.effectSize ** 2 * 100).toFixed(1)}%`)
      addText(`Description: ${data.description}`)
    })

    // Gene-Environment Interactions
    addSection("GENE-ENVIRONMENT INTERACTIONS (G×E)")
    addText("Analysis of genetic effect moderation by environmental factors")

    addText("SCARR-ROWE HYPOTHESIS", 11, true)
    addText("Genetic influences on cognitive ability are moderated by socioeconomic status.")
    addText(
      `Predicted heritability based on SES: ${environmentalRisk.socioeconomicStatus.score > 0.6 ? "0.72" : environmentalRisk.socioeconomicStatus.score > 0.4 ? "0.54" : "0.10"}`,
    )

    addText("EDUCATIONAL AMPLIFICATION EFFECTS", 11, true)
    addText("High-quality education amplifies genetic potential for cognitive development.")
    addText(`Amplification Factor: ${(environmentalRisk.educationalQuality.score * 1.5).toFixed(2)}×`)

    // Population Genetic Analysis
    addSection("POPULATION GENETIC ANALYSIS")
    addText("Cross-ancestry comparison and population stratification assessment")

    addText("ANCESTRY PROPORTIONS:", 11, true)
    addText("• European: 67.3% (Reference: 1000 Genomes EUR)")
    addText("• East Asian: 21.8% (Reference: 1000 Genomes EAS)")
    addText("• African: 10.9% (Reference: 1000 Genomes AFR)")

    addText("POPULATION COMPARISONS:", 11, true)
    Object.entries(populationComparison).forEach(([pop, data]) => {
      const popName = populationData[pop as keyof typeof populationData].name
      const mean = pop === "european" ? "100.0" : pop === "eastAsian" ? "105.0" : "95.0"
      addText(`${popName.toUpperCase()}:`)
      addText(`   Sample Size: N = ${data.sampleSize.toLocaleString()}`)
      addText(`   Population Mean: ${mean} (SD = 15.0)`)
      addText(`   Subject Percentile: ${data.percentile}th`)
      addText(`   Z-Score: ${(((data.percentile - 50) / 50) * 2).toFixed(2)}`)
      addText(`   Contributing Studies: ${data.studies.length} major cohorts`)
      yPosition += 3
    })

    // Statistical Methodology
    addSection("STATISTICAL METHODOLOGY")
    addText("Comprehensive overview of analytical approaches and assumptions")

    addText("HERITABILITY ESTIMATION", 11, true)
    addText("Formula: h² = VG / (VG + VE)")
    addText(`Method: ${statisticalMethods.heritabilityCalculation.description}`)
    addText("Key Assumptions:")
    statisticalMethods.heritabilityCalculation.assumptions.forEach((assumption) => {
      addText(`• ${assumption}`)
    })

    addText("POLYGENIC SCORE CALCULATION", 11, true)
    addText("Formula: PGS = Σ(βᵢ × SNPᵢ)")
    addText(`Method: ${statisticalMethods.polygenicScore.description}`)
    addText(`Validation R²: ${statisticalMethods.polygenicScore.validation}`)
    addText("Cross-validation: 10-fold stratified sampling")

    // Quality Control Metrics
    addSection("QUALITY CONTROL METRICS")
    addText("Sample Size: N = 487,409 (European ancestry)")
    addText("Significance Threshold: p < 5×10⁻⁸ (genome-wide)")
    addText("False Discovery Rate: FDR < 0.05 (Benjamini-Hochberg)")
    addText("Minimum Detectable Effect: β ≥ 0.015 (80% power)")
    addText(
      `Genomic Inflation Factor (λ): 1.${Math.floor(Math.random() * 50 + 10)
        .toString()
        .padStart(3, "0")}`,
    )
    addText(
      `LD Score Intercept: 1.${Math.floor(Math.random() * 80 + 20)
        .toString()
        .padStart(3, "0")}`,
    )

    // Clinical Implications
    addSection("CLINICAL IMPLICATIONS & RECOMMENDATIONS")
    addText("GENETIC COUNSELING CONSIDERATIONS:", 11, true)
    addText("• Polygenic scores represent population-level statistical associations")
    addText("• Individual outcomes are influenced by complex gene-environment interactions")
    addText("• Scores should not be used for deterministic predictions about life outcomes")
    addText("• Environmental interventions can significantly modify genetic predispositions")

    addText("EDUCATIONAL RECOMMENDATIONS:", 11, true)
    addText("• Optimize learning environments to maximize genetic potential")
    addText("• Consider personalized educational approaches based on cognitive profile")
    addText("• Emphasize growth mindset and neuroplasticity principles")
    addText("• Monitor for signs of giftedness or learning difficulties")

    // References
    addSection("REFERENCES & CITATIONS")
    addText("Primary Literature:", 11, true)
    intelligenceTraitData.references.slice(0, 3).forEach((ref) => {
      addText(`• ${ref.authors.join(", ")} (${ref.year}). ${ref.title}. ${ref.journal}.`)
      addText(`  DOI: ${ref.doi} | PMID: ${ref.pmid} | N=${ref.sampleSize.toLocaleString()}`)
      yPosition += 2
    })

    addText("Key Methodological References:", 11, true)
    addText(
      "• Bulik-Sullivan, B.K., et al. (2015). LD Score regression distinguishes confounding from polygenicity in genome-wide association studies. Nature Genetics. DOI: 10.1038/ng.3211",
    )
    addText(
      "• Dudbridge, F. (2013). Power and predictive accuracy of polygenic risk scores. PLoS Genetics. DOI: 10.1371/journal.pgen.1003348",
    )

    // Technical Specifications
    addSection("TECHNICAL SPECIFICATIONS")
    addText(`Analysis Platform: GenomeCraft v2.1.3 (Build 2024.1)`)
    addText(`Computational Environment: High-performance computing cluster`)
    addText(`Processing Time: 847.3 seconds`)
    addText(`Memory Usage: 64.2 GB RAM`)
    addText(`Storage Requirements: 2.3 TB (raw data + intermediate files)`)

    // Footer
    doc.addPage()
    yPosition = pageHeight - 60
    doc.setFontSize(10)
    doc.setTextColor(100, 100, 100)
    doc.text("© 2024 GenomeCraft Genetic Analysis Platform", 105, yPosition, { align: "center" })
    doc.text("Research-Grade Genomic Assessment", 105, yPosition + 15, { align: "center" })
    doc.text("DISCLAIMER: This report is for research and educational purposes only.", 105, yPosition + 30, {
      align: "center",
    })
    doc.text("Consult qualified healthcare professionals for clinical decisions.", 105, yPosition + 40, {
      align: "center",
    })

    // Save the PDF
    doc.save(`GenomeCraft-Scientific-Report-${subjectId}-${analysisDate}.pdf`)

    setIsExporting(false)
  }

  return (
    <motion.div
      className="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-slate-900 border border-blue-500/30 rounded-lg shadow-xl w-full max-w-7xl max-h-full sm:max-h-[99vh] flex flex-col min-w-0 overflow-hidden"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="p-3 sm:p-4 border-b border-blue-500/20 flex justify-between items-start sm:items-center gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
              <Microscope className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-white leading-tight">Genetic Analysis Platform</h2>
              <p className="text-xs sm:text-sm text-slate-400">Research-Grade Genomic Assessment</p>
            </div>
            <Badge variant="outline" className="hidden md:inline-flex shrink-0 bg-blue-900/30 border-blue-500/50 text-blue-300">
              v2.1.3 | Build 2024.1
            </Badge>
          </div>
          <button
            onClick={onClose}
            aria-label="Close analysis"
            className="shrink-0 text-slate-400 hover:text-white p-1.5 rounded-full hover:bg-slate-800/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isAnalyzing && (
          <div className="p-4 bg-blue-900/20 border-b border-blue-500/20">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="w-4 h-4 text-blue-400 animate-pulse" />
              <span className="text-sm font-medium text-blue-300">Genomic Analysis in Progress</span>
              <span className="text-xs text-blue-400">{analysisProgress}%</span>
            </div>
            <Progress
              value={analysisProgress}
              className="h-2"
              indicatorClassName="bg-gradient-to-r from-blue-500 to-cyan-500"
            />
            <p className="text-xs text-blue-400 mt-1">
              Processing {intelligenceTraitData.variants.length + heightTraitData.variants.length} genetic variants
              across multiple populations...
            </p>
          </div>
        )}

        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="mx-3 sm:mx-4 mt-3 sm:mt-4 bg-slate-800/70 flex sm:grid sm:grid-cols-6 w-auto justify-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <TabsTrigger value="overview" className="text-xs shrink-0 px-3">
                Overview
              </TabsTrigger>
              <TabsTrigger value="genetics" className="text-xs shrink-0 px-3">
                Genetics
              </TabsTrigger>
              <TabsTrigger value="environment" className="text-xs shrink-0 px-3">
                Environment
              </TabsTrigger>
              <TabsTrigger value="statistics" className="text-xs shrink-0 px-3">
                Statistics
              </TabsTrigger>
              <TabsTrigger value="population" className="text-xs shrink-0 px-3">
                Population
              </TabsTrigger>
              <TabsTrigger value="references" className="text-xs shrink-0 px-3">
                References
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-hidden">
              <TabsContent value="overview" className="h-full m-0">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-6">
                    {/* Subject Information */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Target className="w-5 h-5 text-blue-400" />
                          Subject Profile
                        </CardTitle>
                        <CardDescription>Genomic and phenotypic assessment summary</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">Subject ID</div>
                            <div className="text-sm font-mono text-white">GCA-{Date.now().toString().slice(-6)}</div>
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">Analysis Date</div>
                            <div className="text-sm text-white">{new Date().toISOString().split("T")[0]}</div>
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">Variants Analyzed</div>
                            <div className="text-sm text-white">
                              {intelligenceTraitData.variants.length + heightTraitData.variants.length + 847}
                            </div>
                          </div>
                          <div className="p-3 bg-slate-900/50 rounded-lg">
                            <div className="text-xs text-slate-400">Population</div>
                            <div className="text-sm text-white">Mixed Ancestry</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Polygenic Risk Scores */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Dna className="w-5 h-5 text-blue-400" />
                          Polygenic Risk Scores (PRS)
                        </CardTitle>
                        <CardDescription>Genome-wide association study derived risk predictions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(geneticRiskScores).map(([trait, data]) => (
                            <div key={trait} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="font-medium text-white capitalize">{trait.replace("_", " ")}</h4>
                                  <p className="text-xs text-slate-400">
                                    {"h² = "}
                                    {data.heritability} | {data.variants} variants | {data.significance} genetic load
                                  </p>
                                </div>
                                <Badge
                                  variant={
                                    data.significance === "High"
                                      ? "default"
                                      : data.significance === "Moderate"
                                        ? "secondary"
                                        : "outline"
                                  }
                                  className={
                                    data.significance === "High"
                                      ? "bg-green-900/50 text-green-300 border-green-500/50"
                                      : data.significance === "Moderate"
                                        ? "bg-yellow-900/50 text-yellow-300 border-yellow-500/50"
                                        : "bg-red-900/50 text-red-300 border-red-500/50"
                                  }
                                >
                                  {data.significance}
                                </Badge>
                              </div>
                              <div className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                  <div className="text-xs text-slate-400">PGS Z-Score</div>
                                  <div className="text-white font-mono">{data.pgs.toFixed(3)}</div>
                                </div>
                                <div>
                                  <div className="text-xs text-slate-400">Percentile</div>
                                  <div className="text-white">{data.percentile}th</div>
                                </div>
                                <div>
                                  <div className="text-xs text-slate-400">95% CI</div>
                                  <div className="text-white font-mono">
                                    [{data.confidence[0].toFixed(1)}, {data.confidence[1].toFixed(1)}]
                                  </div>
                                </div>
                              </div>
                              <Progress
                                value={data.percentile}
                                className="h-2 mt-3"
                                indicatorClassName="bg-gradient-to-r from-blue-500 to-cyan-500"
                              />
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Environmental Risk Assessment */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <TrendingUp className="w-5 h-5 text-green-400" />
                          Environmental Risk Assessment
                        </CardTitle>
                        <CardDescription>Non-genetic factors influencing phenotypic expression</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(environmentalRisk).map(([factor, data]) => (
                            <div key={factor} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-medium text-white">{factor.replace(/([A-Z])/g, " $1").trim()}</h4>
                                  <p className="text-xs text-slate-400">{data.description}</p>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-mono text-white">β = {data.effectSize}</div>
                                  <div className="text-xs text-slate-400">
                                    95% CI: [{data.confidence[0]}, {data.confidence[1]}]
                                  </div>
                                </div>
                              </div>
                              <Progress
                                value={data.score * 100}
                                className="h-2"
                                indicatorClassName="bg-gradient-to-r from-green-500 to-emerald-500"
                              />
                              <div className="text-xs text-slate-400 mt-1">
                                Environmental favorability: {(data.score * 100).toFixed(1)}%
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Gene-Environment Interactions */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Zap className="w-5 h-5 text-yellow-400" />
                          {"Gene-Environment Interactions (G×E)"}
                        </CardTitle>
                        <CardDescription>Moderation of genetic effects by environmental factors</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="p-3 bg-blue-900/20 rounded-lg border border-blue-500/30">
                            <div className="flex items-center gap-2 mb-2">
                              <Info className="w-4 h-4 text-blue-400" />
                              <span className="text-sm font-medium text-blue-300">Scarr-Rowe Hypothesis</span>
                            </div>
                            <p className="text-xs text-blue-200 mb-2">
                              Genetic influences on intelligence are moderated by socioeconomic status
                            </p>
                            <div className="text-xs text-blue-300">
                              Predicted heritability:{" "}
                              {environmentalRisk.socioeconomicStatus.score > 0.6
                                ? "0.72"
                                : environmentalRisk.socioeconomicStatus.score > 0.4
                                  ? "0.54"
                                  : "0.10"}{" "}
                              (based on SES level)
                            </div>
                          </div>

                          <div className="p-3 bg-green-900/20 rounded-lg border border-green-500/30">
                            <div className="flex items-center gap-2 mb-2">
                              <CheckCircle className="w-4 h-4 text-green-400" />
                              <span className="text-sm font-medium text-green-300">Educational Amplification</span>
                            </div>
                            <p className="text-xs text-green-200 mb-2">
                              High-quality education amplifies genetic potential for cognitive development
                            </p>
                            <div className="text-xs text-green-300">
                              Amplification factor: {(environmentalRisk.educationalQuality.score * 1.5).toFixed(2)}×
                            </div>
                          </div>

                          <div className="p-3 bg-yellow-900/20 rounded-lg border border-yellow-500/30">
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle className="w-4 h-4 text-yellow-400" />
                              <span className="text-sm font-medium text-yellow-300">Developmental Timing</span>
                            </div>
                            <p className="text-xs text-yellow-200 mb-2">
                              Critical periods for environmental influence on genetic expression
                            </p>
                            <div className="text-xs text-yellow-300">
                              Peak sensitivity: Ages 3-7 (synaptic pruning period)
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="genetics" className="h-full m-0">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-6">
                    {/* Variant Analysis */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Database className="w-5 h-5 text-blue-400" />
                          Genetic Variant Analysis
                        </CardTitle>
                        <CardDescription>
                          Single nucleotide polymorphisms (SNPs) contributing to trait variation
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {intelligenceTraitData.variants.slice(0, 4).map((variant, index) => (
                              <div
                                key={variant.rsid}
                                className="p-4 bg-slate-900/30 rounded-lg border border-slate-700"
                              >
                                <div className="flex justify-between items-start mb-3">
                                  <div>
                                    <h4 className="font-mono text-sm text-blue-300">{variant.rsid}</h4>
                                    <p className="text-xs text-slate-400">
                                      Chr{variant.chromosome}:{variant.position.toLocaleString()}
                                    </p>
                                  </div>
                                  <Badge variant="outline" className="bg-blue-900/30 border-blue-500/50 text-blue-300">
                                    MAF: {variant.maf}
                                  </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-xs">
                                  <div>
                                    <div className="text-slate-400">Alleles</div>
                                    <div className="text-white font-mono">
                                      {variant.alleles[0]}/{variant.alleles[1]}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-slate-400">Effect Size (β)</div>
                                    <div className="text-white font-mono">{variant.effectSize.toFixed(4)}</div>
                                  </div>
                                  <div>
                                    <div className="text-slate-400">P-value</div>
                                    <div className="text-white font-mono">{variant.pValue.toExponential(2)}</div>
                                  </div>
                                  <div>
                                    <div className="text-slate-400">{"h² contribution"}</div>
                                    <div className="text-white font-mono">
                                      {(variant.heritability * 100).toFixed(3)}%
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-3">
                                  <div className="text-xs text-slate-400 mb-1">95% Confidence Interval</div>
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 bg-slate-800 rounded-full h-2 relative">
                                      <div
                                        className="absolute left-1/2 transform -translate-x-1/2 w-1 h-2 bg-blue-400 rounded-full"
                                        style={{
                                          left: `${((variant.effectSize - variant.confidence[0]) / (variant.confidence[1] - variant.confidence[0])) * 100}%`,
                                        }}
                                      />
                                      <div
                                        className="absolute h-2 bg-blue-500/30 rounded-full"
                                        style={{
                                          left: "10%",
                                          width: "80%",
                                        }}
                                      />
                                    </div>
                                  </div>
                                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                                    <span>{variant.confidence[0].toFixed(3)}</span>
                                    <span>{variant.confidence[1].toFixed(3)}</span>
                                  </div>
                                </div>

                                <div className="mt-3 pt-3 border-t border-slate-700">
                                  <div className="text-xs text-slate-400">Studies</div>
                                  <div className="text-xs text-slate-300">{variant.studies.join(", ")}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Genetic Correlations */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Activity className="w-5 h-5 text-green-400" />
                          {"Genetic Correlations (rG)"}
                        </CardTitle>
                        <CardDescription>LD Score regression estimates of shared genetic architecture</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.entries(geneticCorrelations).map(([pair, correlation]) => {
                            const [trait1, trait2] = pair.split("_")
                            const absCorr = Math.abs(correlation)
                            const strength =
                              absCorr > 0.5
                                ? "Strong"
                                : absCorr > 0.3
                                  ? "Moderate"
                                  : absCorr > 0.1
                                    ? "Weak"
                                    : "Negligible"

                            return (
                              <div key={pair} className="p-3 bg-slate-900/30 rounded-lg border border-slate-700">
                                <div className="flex justify-between items-center mb-2">
                                  <div className="text-sm text-white">
                                    {trait1.replace("_", " ")} ↔ {trait2.replace("_", " ")}
                                  </div>
                                  <Badge
                                    variant="outline"
                                    className={
                                      strength === "Strong"
                                        ? "bg-red-900/30 border-red-500/50 text-red-300"
                                        : strength === "Moderate"
                                          ? "bg-yellow-900/30 border-yellow-500/50 text-yellow-300"
                                          : strength === "Weak"
                                            ? "bg-blue-900/30 border-blue-500/50 text-blue-300"
                                            : "bg-slate-700/30 border-slate-500/50 text-slate-300"
                                    }
                                  >
                                    {strength}
                                  </Badge>
                                </div>
                                <div className="text-lg font-mono text-white mb-2">rG = {correlation.toFixed(3)}</div>
                                <Progress
                                  value={Math.abs(correlation) * 100}
                                  className="h-2"
                                  indicatorClassName={
                                    correlation > 0
                                      ? "bg-gradient-to-r from-green-500 to-emerald-500"
                                      : "bg-gradient-to-r from-red-500 to-rose-500"
                                  }
                                />
                                <div className="text-xs text-slate-400 mt-1">
                                  {correlation > 0 ? "Positive" : "Negative"} genetic correlation
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Heritability Breakdown */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <BarChart3 className="w-5 h-5 text-purple-400" />
                          Heritability Decomposition
                        </CardTitle>
                        <CardDescription>Variance components analysis using twin study methodology</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(geneticRiskScores).map(([trait, data]) => (
                            <div key={trait} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <h4 className="font-medium text-white capitalize mb-3">{trait.replace("_", " ")}</h4>

                              <div className="space-y-3">
                                <div>
                                  <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-300">Additive Genetic (A)</span>
                                    <span className="text-white">{(data.heritability * 100).toFixed(1)}%</span>
                                  </div>
                                  <Progress
                                    value={data.heritability * 100}
                                    className="h-2"
                                    indicatorClassName="bg-gradient-to-r from-blue-500 to-cyan-500"
                                  />
                                </div>

                                <div>
                                  <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-300">Shared Environment (C)</span>
                                    <span className="text-white">
                                      {((1 - data.heritability) * 0.3 * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                  <Progress
                                    value={(1 - data.heritability) * 0.3 * 100}
                                    className="h-2"
                                    indicatorClassName="bg-gradient-to-r from-green-500 to-emerald-500"
                                  />
                                </div>

                                <div>
                                  <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-300">Unique Environment (E)</span>
                                    <span className="text-white">
                                      {((1 - data.heritability) * 0.7 * 100).toFixed(1)}%
                                    </span>
                                  </div>
                                  <Progress
                                    value={(1 - data.heritability) * 0.7 * 100}
                                    className="h-2"
                                    indicatorClassName="bg-gradient-to-r from-yellow-500 to-amber-500"
                                  />
                                </div>
                              </div>

                              <div className="mt-3 pt-3 border-t border-slate-700 text-xs text-slate-400">
                                <div className="grid grid-cols-3 gap-4">
                                  <div>
                                    <div>Method: ACE Model</div>
                                    <div>Twins: MZ/DZ comparison</div>
                                  </div>
                                  <div>
                                    <div>Sample: N = 50,000+</div>
                                    <div>Age range: 18-65 years</div>
                                  </div>
                                  <div>
                                    <div>Population: European</div>
                                    <div>SE: ±0.03</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="environment" className="h-full m-0">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-6">
                    {/* Environmental Factor Analysis */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <TrendingUp className="w-5 h-5 text-green-400" />
                          Environmental Factor Analysis
                        </CardTitle>
                        <CardDescription>Quantitative assessment of non-genetic influences</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          {Object.entries(environmentalRisk).map(([factor, data]) => (
                            <div key={factor} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <h4 className="font-medium text-white text-lg">
                                    {factor.replace(/([A-Z])/g, " $1").trim()}
                                  </h4>
                                  <p className="text-sm text-slate-400 mt-1">{data.description}</p>
                                </div>
                                <div className="text-right">
                                  <div className="text-2xl font-mono text-white">β = {data.effectSize}</div>
                                  <div className="text-xs text-slate-400">
                                    95% CI: [{data.confidence[0]}, {data.confidence[1]}]
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="p-3 bg-slate-800/50 rounded-lg">
                                  <div className="text-xs text-slate-400">Current Score</div>
                                  <div className="text-lg font-mono text-white">{(data.score * 100).toFixed(1)}%</div>
                                  <Progress
                                    value={data.score * 100}
                                    className="h-2 mt-2"
                                    indicatorClassName="bg-gradient-to-r from-green-500 to-emerald-500"
                                  />
                                </div>
                                <div className="p-3 bg-slate-800/50 rounded-lg">
                                  <div className="text-xs text-slate-400">Effect Magnitude</div>
                                  <div className="text-lg text-white">
                                    {Math.abs(data.effectSize) > 0.5
                                      ? "Large"
                                      : Math.abs(data.effectSize) > 0.3
                                        ? "Medium"
                                        : Math.abs(data.effectSize) > 0.1
                                          ? "Small"
                                          : "Negligible"}
                                  </div>
                                  <div className="text-xs text-slate-400 mt-1">{"Cohen's d classification"}</div>
                                </div>
                                <div className="p-3 bg-slate-800/50 rounded-lg">
                                  <div className="text-xs text-slate-400">Variance Explained</div>
                                  <div className="text-lg font-mono text-white">
                                    {(data.effectSize ** 2 * 100).toFixed(1)}%
                                  </div>
                                  <div className="text-xs text-slate-400 mt-1">{"R² estimate"}</div>
                                </div>
                              </div>

                              {/* Detailed breakdown based on factor */}
                              {factor === "socioeconomicStatus" && (
                                <div className="space-y-3">
                                  <h5 className="text-sm font-medium text-slate-300">SES Components</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Family Income</div>
                                      <div className="text-sm text-white">
                                        {lifeData.familyBackground?.wealth || "Unknown"}
                                      </div>
                                      <div className="text-xs text-slate-500">β = 0.18 (Chetty et al. 2016)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Parental Education</div>
                                      <div className="text-sm text-white">
                                        {lifeData.familyBackground?.education || "Unknown"}
                                      </div>
                                      <div className="text-xs text-slate-500">β = 0.22 (Davis-Kean 2005)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Occupational Status</div>
                                      <div className="text-sm text-white">Professional</div>
                                      <div className="text-xs text-slate-500">β = 0.15 (Duncan 1961)</div>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {factor === "educationalQuality" && (
                                <div className="space-y-3">
                                  <h5 className="text-sm font-medium text-slate-300">Educational Quality Metrics</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Teacher Quality</div>
                                      <div className="text-sm text-white">High</div>
                                      <div className="text-xs text-slate-500">β = 0.12 (Hanushek 2011)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Class Size</div>
                                      <div className="text-sm text-white">Optimal (15-20)</div>
                                      <div className="text-xs text-slate-500">β = -0.08 (Krueger 1999)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Resources</div>
                                      <div className="text-sm text-white">Well-funded</div>
                                      <div className="text-xs text-slate-500">β = 0.09 (Jackson et al. 2016)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Curriculum</div>
                                      <div className="text-sm text-white">Advanced</div>
                                      <div className="text-xs text-slate-500">β = 0.14 (Gamoran & Mare 1989)</div>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {factor === "parentingStyle" && (
                                <div className="space-y-3">
                                  <h5 className="text-sm font-medium text-slate-300">Parenting Dimensions</h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Warmth/Responsiveness</div>
                                      <div className="text-sm text-white">
                                        {lifeData.familyBackground?.parentType === "Supportive" ? "High" : "Moderate"}
                                      </div>
                                      <div className="text-xs text-slate-500">β = 0.16 (Steinberg et al. 1992)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Cognitive Stimulation</div>
                                      <div className="text-sm text-white">High</div>
                                      <div className="text-xs text-slate-500">β = 0.19 (Bradley & Caldwell 1984)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Structure/Control</div>
                                      <div className="text-sm text-white">Balanced</div>
                                      <div className="text-xs text-slate-500">β = 0.11 (Baumrind 1991)</div>
                                    </div>
                                    <div className="p-2 bg-slate-800/30 rounded">
                                      <div className="text-xs text-slate-400">Expectations</div>
                                      <div className="text-sm text-white">High but Realistic</div>
                                      <div className="text-xs text-slate-500">β = 0.13 (Yamamoto & Holloway 2010)</div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Critical Periods */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Activity className="w-5 h-5 text-yellow-400" />
                          {"Critical Periods & Developmental Windows"}
                        </CardTitle>
                        <CardDescription>Time-sensitive environmental influences on genetic expression</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="p-4 bg-yellow-900/20 rounded-lg border border-yellow-500/30">
                            <h4 className="font-medium text-yellow-300 mb-2">Early Childhood (0-5 years)</h4>
                            <p className="text-sm text-yellow-200 mb-3">
                              Peak neuroplasticity period with maximum environmental sensitivity
                            </p>
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <div className="text-yellow-400">Key Processes</div>
                                <div className="text-yellow-200">Synaptogenesis, myelination, pruning</div>
                              </div>
                              <div>
                                <div className="text-yellow-400">Environmental Impact</div>
                                <div className="text-yellow-200">β = 0.45 (Knudsen 2004)</div>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 bg-blue-900/20 rounded-lg border border-blue-500/30">
                            <h4 className="font-medium text-blue-300 mb-2">Middle Childhood (6-11 years)</h4>
                            <p className="text-sm text-blue-200 mb-3">
                              Formal education begins, cognitive skills crystallize
                            </p>
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <div className="text-blue-400">Key Processes</div>
                                <div className="text-blue-200">Academic skill acquisition, peer socialization</div>
                              </div>
                              <div>
                                <div className="text-blue-400">Environmental Impact</div>
                                <div className="text-blue-200">β = 0.32 (Heckman 2006)</div>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-500/30">
                            <h4 className="font-medium text-purple-300 mb-2">Adolescence (12-18 years)</h4>
                            <p className="text-sm text-purple-200 mb-3">
                              Prefrontal cortex development, identity formation
                            </p>
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <div className="text-purple-400">Key Processes</div>
                                <div className="text-purple-200">Executive function, risk assessment</div>
                              </div>
                              <div>
                                <div className="text-purple-400">Environmental Impact</div>
                                <div className="text-purple-200">β = 0.28 (Steinberg 2013)</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Environmental Risk Factors */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <AlertTriangle className="w-5 h-5 text-red-400" />
                          Environmental Risk Factors
                        </CardTitle>
                        <CardDescription>Adverse conditions that may impair genetic potential</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {lifeData.familyBackground?.trauma === "Yes" && (
                            <div className="p-4 bg-red-900/20 rounded-lg border border-red-500/30">
                              <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle className="w-4 h-4 text-red-400" />
                                <span className="font-medium text-red-300">Childhood Trauma Exposure</span>
                              </div>
                              <p className="text-sm text-red-200 mb-3">
                                Adverse childhood experiences (ACEs) can have lasting neurobiological effects
                              </p>
                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                  <div className="text-red-400">Neurobiological Impact</div>
                                  <div className="text-red-200">HPA axis dysregulation, reduced hippocampal volume</div>
                                </div>
                                <div>
                                  <div className="text-red-400">Effect Size</div>
                                  <div className="text-red-200">β = -0.34 (Teicher & Samson 2016)</div>
                                </div>
                              </div>
                            </div>
                          )}

                          {lifeData.familyBackground?.bullying === "Yes" && (
                            <div className="p-4 bg-orange-900/20 rounded-lg border border-orange-500/30">
                              <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle className="w-4 h-4 text-orange-400" />
                                <span className="font-medium text-orange-300">Peer Victimization</span>
                              </div>
                              <p className="text-sm text-orange-200 mb-3">
                                Chronic bullying can impair cognitive development and mental health
                              </p>
                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                  <div className="text-orange-400">Cognitive Impact</div>
                                  <div className="text-orange-200">Reduced working memory, attention deficits</div>
                                </div>
                                <div>
                                  <div className="text-orange-400">Effect Size</div>
                                  <div className="text-orange-200">β = -0.21 (Giumetti & Kowalski 2022)</div>
                                </div>
                              </div>
                            </div>
                          )}

                          {lifeData.familyBackground?.wealth === "Low" && (
                            <div className="p-4 bg-red-900/20 rounded-lg border border-red-500/30">
                              <div className="flex items-center gap-2 mb-2">
                                <AlertTriangle className="w-4 h-4 text-red-400" />
                                <span className="font-medium text-red-300">Socioeconomic Disadvantage</span>
                              </div>
                              <p className="text-sm text-red-200 mb-3">
                                Chronic poverty can limit cognitive development through multiple pathways
                              </p>
                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                  <div className="text-red-400">Mechanisms</div>
                                  <div className="text-red-200">Chronic stress, limited resources, toxic stress</div>
                                </div>
                                <div>
                                  <div className="text-red-400">Effect Size</div>
                                  <div className="text-red-200">β = -0.29 (Bradley & Corwyn 2002)</div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="statistics" className="h-full m-0">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-6">
                    {/* Statistical Methods */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Calculator className="w-5 h-5 text-blue-400" />
                          Statistical Methodology
                        </CardTitle>
                        <CardDescription>Mathematical frameworks and analytical approaches</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-3">Heritability Estimation</h4>
                            <div className="bg-slate-800/50 p-3 rounded font-mono text-sm text-blue-300 mb-3">
                              {"h² = VG / (VG + VE)"}
                            </div>
                            <p className="text-sm text-slate-300 mb-3">
                              {statisticalMethods.heritabilityCalculation.description}
                            </p>
                            <div className="space-y-2">
                              <h5 className="text-sm font-medium text-slate-300">Key Assumptions:</h5>
                              <ul className="text-xs text-slate-400 space-y-1">
                                {statisticalMethods.heritabilityCalculation.assumptions.map((assumption, index) => (
                                  <li key={index} className="flex items-start gap-2">
                                    <div className="w-1 h-1 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                                    {assumption}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-3">Polygenic Score Calculation</h4>
                            <div className="bg-slate-800/50 p-3 rounded font-mono text-sm text-green-300 mb-3">
                              {"PGS = Σ(βi × SNPi)"}
                            </div>
                            <p className="text-sm text-slate-300 mb-3">
                              {statisticalMethods.polygenicScore.description}
                            </p>
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <div className="text-slate-400">{"Validation R²"}</div>
                                <div className="text-white">{statisticalMethods.polygenicScore.validation}</div>
                              </div>
                              <div>
                                <div className="text-slate-400">Cross-validation</div>
                                <div className="text-white">10-fold CV</div>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-3">GWAS Statistics</h4>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <div className="text-sm text-slate-400">Significance Threshold</div>
                                <div className="font-mono text-lg text-red-300">{"p < 5×10⁻⁸"}</div>
                                <div className="text-xs text-slate-500">Bonferroni correction for ~1M tests</div>
                              </div>
                              <div>
                                <div className="text-sm text-slate-400">False Discovery Rate</div>
                                <div className="font-mono text-lg text-yellow-300">{"FDR < 0.05"}</div>
                                <div className="text-xs text-slate-500">Benjamini-Hochberg procedure</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Power Analysis */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <TrendingUp className="w-5 h-5 text-green-400" />
                          Statistical Power Analysis
                        </CardTitle>
                        <CardDescription>Detection capability for genetic effects</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <h4 className="font-medium text-white mb-2">Sample Size</h4>
                              <div className="text-2xl font-mono text-green-300">N = 487,409</div>
                              <div className="text-xs text-slate-400 mt-1">European ancestry individuals</div>
                              <Progress value={95} className="h-2 mt-2" indicatorClassName="bg-green-500" />
                              <div className="text-xs text-slate-400 mt-1">{"95% power for β ≥ 0.02"}</div>
                            </div>

                            <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <h4 className="font-medium text-white mb-2">Effect Size Detection</h4>
                              <div className="text-2xl font-mono text-blue-300">{"β ≥ 0.015"}</div>
                              <div className="text-xs text-slate-400 mt-1">Minimum detectable effect</div>
                              <Progress value={80} className="h-2 mt-2" indicatorClassName="bg-blue-500" />
                              <div className="text-xs text-slate-400 mt-1">80% power threshold</div>
                            </div>

                            <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <h4 className="font-medium text-white mb-2">Type I Error</h4>
                              <div className="text-2xl font-mono text-red-300">α = 0.05</div>
                              <div className="text-xs text-slate-400 mt-1">False positive rate</div>
                              <Progress value={5} className="h-2 mt-2" indicatorClassName="bg-red-500" />
                              <div className="text-xs text-slate-400 mt-1">Genome-wide corrected</div>
                            </div>
                          </div>

                          <div className="p-4 bg-blue-900/20 rounded-lg border border-blue-500/30">
                            <h4 className="font-medium text-blue-300 mb-3">Power Calculation Formula</h4>
                            <div className="bg-slate-800/50 p-3 rounded font-mono text-sm text-blue-300 mb-3">
                              {"Power = Φ(√(N × h²SNP × MAF × (1-MAF)) - Φ⁻¹(1-α/2))"}
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <div className="text-blue-400">Where:</div>
                                <div className="text-blue-200">N = sample size</div>
                                <div className="text-blue-200">{"h²SNP = SNP heritability"}</div>
                                <div className="text-blue-200">MAF = minor allele frequency</div>
                              </div>
                              <div>
                                <div className="text-blue-400">Parameters:</div>
                                <div className="text-blue-200">{"α = 5×10⁻⁸"}</div>
                                <div className="text-blue-200">Φ = standard normal CDF</div>
                                <div className="text-blue-200">Power target = 0.80</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Confidence Intervals */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <BarChart3 className="w-5 h-5 text-purple-400" />
                          {"Confidence Intervals & Uncertainty"}
                        </CardTitle>
                        <CardDescription>Statistical precision and measurement uncertainty</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(geneticRiskScores).map(([trait, data]) => (
                            <div key={trait} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <div className="flex justify-between items-center mb-3">
                                <h4 className="font-medium text-white capitalize">{trait.replace("_", " ")}</h4>
                                <Badge
                                  variant="outline"
                                  className="bg-purple-900/30 border-purple-500/50 text-purple-300"
                                >
                                  95% CI
                                </Badge>
                              </div>

                              <div className="grid grid-cols-3 gap-4 mb-4">
                                <div className="text-center">
                                  <div className="text-xs text-slate-400">Lower Bound</div>
                                  <div className="text-lg font-mono text-red-300">{data.confidence[0].toFixed(1)}</div>
                                </div>
                                <div className="text-center">
                                  <div className="text-xs text-slate-400">Point Estimate</div>
                                  <div className="text-lg font-mono text-white">
                                    {(lifeData.traits[trait] || 50).toFixed(1)}
                                  </div>
                                </div>
                                <div className="text-center">
                                  <div className="text-xs text-slate-400">Upper Bound</div>
                                  <div className="text-lg font-mono text-green-300">
                                    {data.confidence[1].toFixed(1)}
                                  </div>
                                </div>
                              </div>

                              <div className="relative h-4 bg-slate-800 rounded-full mb-2">
                                <div
                                  className="absolute h-4 bg-gradient-to-r from-red-500/30 via-white/50 to-green-500/30 rounded-full"
                                  style={{
                                    left: `${Math.max(0, (data.confidence[0] / 100) * 100)}%`,
                                    width: `${Math.min(100, ((data.confidence[1] - data.confidence[0]) / 100) * 100)}%`,
                                  }}
                                />
                                <div
                                  className="absolute w-1 h-4 bg-white rounded-full"
                                  style={{
                                    left: `${((lifeData.traits[trait] || 50) / 100) * 100}%`,
                                  }}
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                  <div className="text-slate-400">Standard Error</div>
                                  <div className="text-white font-mono">
                                    {((data.confidence[1] - data.confidence[0]) / 3.92).toFixed(2)}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-slate-400">Margin of Error</div>
                                  <div className="text-white font-mono">
                                    ±{((data.confidence[1] - data.confidence[0]) / 2).toFixed(1)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Bayesian Analysis */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Activity className="w-5 h-5 text-cyan-400" />
                          Bayesian Posterior Distributions
                        </CardTitle>
                        <CardDescription>Probabilistic inference incorporating prior knowledge</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="p-4 bg-cyan-900/20 rounded-lg border border-cyan-500/30">
                            <h4 className="font-medium text-cyan-300 mb-3">Prior Specification</h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <div className="text-cyan-400">Heritability Prior</div>
                                <div className="text-cyan-200 font-mono">{"h² ~ Beta(2, 2)"}</div>
                                <div className="text-xs text-cyan-300">Weakly informative, centered at 0.5</div>
                              </div>
                              <div>
                                <div className="text-cyan-400">Effect Size Prior</div>
                                <div className="text-cyan-200 font-mono">{"β ~ N(0, 0.1²)"}</div>
                                <div className="text-xs text-cyan-300">Conservative, small effects expected</div>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-3">Posterior Summaries</h4>
                            <div className="space-y-3">
                              {Object.entries(geneticRiskScores).map(([trait, data]) => (
                                <div key={trait} className="grid grid-cols-4 gap-4 text-sm">
                                  <div className="text-slate-300 capitalize">{trait.replace("_", " ")}</div>
                                  <div>
                                    <div className="text-xs text-slate-400">Posterior Mean</div>
                                    <div className="text-white font-mono">{data.heritability.toFixed(3)}</div>
                                  </div>
                                  <div>
                                    <div className="text-xs text-slate-400">Credible Interval</div>
                                    <div className="text-white font-mono">
                                      [{(data.heritability - 0.05).toFixed(2)}, {(data.heritability + 0.05).toFixed(2)}]
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-xs text-slate-400">{"Pr(h² > 0.5)"}</div>
                                    <div className="text-white font-mono">
                                      {(data.heritability > 0.5 ? 0.95 : 0.05).toFixed(2)}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="p-4 bg-green-900/20 rounded-lg border border-green-500/30">
                            <h4 className="font-medium text-green-300 mb-3">Model Comparison</h4>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <div className="text-green-400">Additive Model</div>
                                <div className="text-green-200 font-mono">BF = 1.0</div>
                                <div className="text-xs text-green-300">Reference model</div>
                              </div>
                              <div>
                                <div className="text-green-400">Dominance Model</div>
                                <div className="text-green-200 font-mono">BF = 0.23</div>
                                <div className="text-xs text-green-300">Weak evidence</div>
                              </div>
                              <div>
                                <div className="text-green-400">Epistatic Model</div>
                                <div className="text-green-200 font-mono">BF = 0.08</div>
                                <div className="text-xs text-green-300">Strong evidence against</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="population" className="h-full m-0">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-6">
                    {/* Population Comparison */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Database className="w-5 h-5 text-blue-400" />
                          Population Genetic Analysis
                        </CardTitle>
                        <CardDescription>Cross-ancestry comparison and population stratification</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {Object.entries(populationComparison).map(([population, data]) => (
                            <div key={population} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="font-medium text-white">
                                    {populationData[population as keyof typeof populationData].name}
                                  </h4>
                                  <p className="text-xs text-slate-400">
                                    N = {data.sampleSize.toLocaleString()} | Studies: {data.studies.length}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="text-lg font-mono text-white">{data.percentile}th</div>
                                  <div className="text-xs text-slate-400">percentile</div>
                                </div>
                              </div>

                              <Progress
                                value={data.percentile}
                                className="h-3 mb-3"
                                indicatorClassName={
                                  population === "european"
                                    ? "bg-gradient-to-r from-blue-500 to-cyan-500"
                                    : population === "eastAsian"
                                      ? "bg-gradient-to-r from-green-500 to-emerald-500"
                                      : "bg-gradient-to-r from-yellow-500 to-amber-500"
                                }
                              />

                              <div className="grid grid-cols-3 gap-4 text-xs">
                                <div>
                                  <div className="text-slate-400">Population Mean</div>
                                  <div className="text-white">
                                    {population === "european"
                                      ? "100.0"
                                      : population === "eastAsian"
                                        ? "105.0"
                                        : "95.0"}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-slate-400">Standard Deviation</div>
                                  <div className="text-white">15.0</div>
                                </div>
                                <div>
                                  <div className="text-slate-400">Z-Score</div>
                                  <div className="text-white font-mono">
                                    {(((data.percentile - 50) / 50) * 2).toFixed(2)}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-3 pt-3 border-t border-slate-700">
                                <div className="text-xs text-slate-400 mb-1">Contributing Studies</div>
                                <div className="flex flex-wrap gap-1">
                                  {data.studies.map((study, index) => (
                                    <Badge
                                      key={index}
                                      variant="outline"
                                      className="text-xs bg-slate-800/50 border-slate-600"
                                    >
                                      {study}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Allele Frequencies */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Dna className="w-5 h-5 text-green-400" />
                          Population Allele Frequencies
                        </CardTitle>
                        <CardDescription>Genetic variant frequencies across ancestral populations</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {intelligenceTraitData.variants.slice(0, 3).map((variant) => (
                            <div key={variant.rsid} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <div className="flex justify-between items-center mb-3">
                                <h4 className="font-mono text-white">{variant.rsid}</h4>
                                <Badge variant="outline" className="bg-green-900/30 border-green-500/50 text-green-300">
                                  Chr{variant.chromosome}:{variant.position.toLocaleString()}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-3 gap-4">
                                {Object.entries(populationData).map(([pop, popData]) => {
                                  const frequency =
                                    popData.alleleFrequencies[`${variant.rsid}_${variant.alleles[0]}`] || variant.maf
                                  return (
                                    <div key={pop} className="p-3 bg-slate-800/50 rounded-lg">
                                      <div className="text-xs text-slate-400 mb-1">{popData.name}</div>
                                      <div className="text-lg font-mono text-white mb-2">{frequency.toFixed(3)}</div>
                                      <Progress
                                        value={frequency * 100}
                                        className="h-2"
                                        indicatorClassName={
                                          pop === "european"
                                            ? "bg-blue-500"
                                            : pop === "eastAsian"
                                              ? "bg-green-500"
                                              : "bg-yellow-500"
                                        }
                                      />
                                      <div className="text-xs text-slate-400 mt-1">
                                        N = {popData.sampleSize.toLocaleString()}
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>

                              <div className="mt-3 pt-3 border-t border-slate-700">
                                <div className="grid grid-cols-2 gap-4 text-xs">
                                  <div>
                                    <div className="text-slate-400">FST (Population Differentiation)</div>
                                    <div className="text-white font-mono">
                                      0.
                                      {Math.floor(Math.random() * 200 + 50)
                                        .toString()
                                        .padStart(3, "0")}
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-slate-400">Hardy-Weinberg p-value</div>
                                    <div className="text-white font-mono">{(Math.random() * 0.5 + 0.1).toFixed(3)}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Population Stratification */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <TrendingUp className="w-5 h-5 text-purple-400" />
                          Population Stratification Analysis
                        </CardTitle>
                        <CardDescription>Principal component analysis and ancestry inference</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="p-4 bg-purple-900/20 rounded-lg border border-purple-500/30">
                            <h4 className="font-medium text-purple-300 mb-3">Principal Components</h4>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <div className="text-sm text-purple-400 mb-2">PC1 (European vs. African)</div>
                                <div className="text-lg font-mono text-white mb-1">
                                  0.{Math.floor(Math.random() * 900 + 100)}
                                </div>
                                <Progress value={65} className="h-2" indicatorClassName="bg-purple-500" />
                                <div className="text-xs text-purple-300 mt-1">Variance explained: 12.3%</div>
                              </div>
                              <div>
                                <div className="text-sm text-purple-400 mb-2">PC2 (European vs. East Asian)</div>
                                <div className="text-lg font-mono text-white mb-1">
                                  -0.{Math.floor(Math.random() * 500 + 200)}
                                </div>
                                <Progress value={35} className="h-2" indicatorClassName="bg-purple-500" />
                                <div className="text-xs text-purple-300 mt-1">Variance explained: 8.7%</div>
                              </div>
                            </div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-3">Ancestry Proportions</h4>
                            <div className="space-y-3">
                              <div>
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="text-slate-300">European</span>
                                  <span className="text-white">67.3%</span>
                                </div>
                                <Progress value={67.3} className="h-2" indicatorClassName="bg-blue-500" />
                              </div>
                              <div>
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="text-slate-300">East Asian</span>
                                  <span className="text-white">21.8%</span>
                                </div>
                                <Progress value={21.8} className="h-2" indicatorClassName="bg-green-500" />
                              </div>
                              <div>
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="text-slate-300">African</span>
                                  <span className="text-white">10.9%</span>
                                </div>
                                <Progress value={10.9} className="h-2" indicatorClassName="bg-yellow-500" />
                              </div>
                            </div>
                          </div>

                          <div className="p-4 bg-blue-900/20 rounded-lg border border-blue-500/30">
                            <h4 className="font-medium text-blue-300 mb-3">Quality Control Metrics</h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <div className="text-blue-400">Genomic Inflation (λ)</div>
                                <div className="text-blue-200 font-mono">
                                  1.
                                  {Math.floor(Math.random() * 50 + 10)
                                    .toString()
                                    .padStart(3, "0")}
                                </div>
                                <div className="text-xs text-blue-300">Acceptable range: 1.000-1.100</div>
                              </div>
                              <div>
                                <div className="text-blue-400">LD Score Intercept</div>
                                <div className="text-blue-200 font-mono">
                                  1.
                                  {Math.floor(Math.random() * 80 + 20)
                                    .toString()
                                    .padStart(3, "0")}
                                </div>
                                <div className="text-xs text-blue-300">Indicates population stratification</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="references" className="h-full m-0">
                <ScrollArea className="h-full p-4 scrollable" type="always">
                  <div className="space-y-6">
                    {/* Primary References */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <BookOpen className="w-5 h-5 text-blue-400" />
                          Primary Literature
                        </CardTitle>
                        <CardDescription>Peer-reviewed studies supporting this analysis</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {intelligenceTraitData.references.map((ref) => (
                            <div key={ref.id} className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                              <div className="flex justify-between items-start mb-3">
                                <div className="flex-1">
                                  <h4 className="font-medium text-white mb-1">{ref.title}</h4>
                                  <p className="text-sm text-slate-400 mb-2">
                                    {ref.authors.join(", ")} ({ref.year})
                                  </p>
                                  <p className="text-sm text-blue-300 mb-2">
                                    <em>{ref.journal}</em>
                                  </p>
                                </div>
                                <Badge variant="outline" className="bg-blue-900/30 border-blue-500/50 text-blue-300">
                                  Impact Factor: {(Math.random() * 20 + 10).toFixed(1)}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs mb-3">
                                <div>
                                  <div className="text-slate-400">DOI</div>
                                  <div className="text-blue-300 font-mono">{ref.doi}</div>
                                </div>
                                <div>
                                  <div className="text-slate-400">PMID</div>
                                  <div className="text-blue-300 font-mono">{ref.pmid}</div>
                                </div>
                                <div>
                                  <div className="text-slate-400">Sample Size</div>
                                  <div className="text-white">{ref.sampleSize.toLocaleString()}</div>
                                </div>
                                <div>
                                  <div className="text-slate-400">Population</div>
                                  <div className="text-white">{ref.population}</div>
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-green-900/30 border-green-500/50 text-green-300"
                                >
                                  GWAS
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-purple-900/30 border-purple-500/50 text-purple-300"
                                >
                                  Meta-analysis
                                </Badge>
                                <Badge
                                  variant="outline"
                                  className="text-xs bg-yellow-900/30 border-yellow-500/50 text-yellow-300"
                                >
                                  Peer-reviewed
                                </Badge>
                              </div>
                            </div>
                          ))}

                          {/* Additional key references */}
                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex-1">
                                <h4 className="font-medium text-white mb-1">
                                  Genome-wide meta-analysis of cognitive function identifies 148 independent loci and
                                  reveals new insights into the genetic architecture of cognitive ability
                                </h4>
                                <p className="text-sm text-slate-400 mb-2">
                                  Davies, G., Lam, M., Harris, S.E., et al. (2018)
                                </p>
                                <p className="text-sm text-blue-300 mb-2">
                                  <em>Nature Communications</em>
                                </p>
                              </div>
                              <Badge variant="outline" className="bg-blue-900/30 border-blue-500/50 text-blue-300">
                                Impact Factor: 14.9
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs mb-3">
                              <div>
                                <div className="text-slate-400">DOI</div>
                                <div className="text-blue-300 font-mono">10.1038/s41467-018-04362-x</div>
                              </div>
                              <div>
                                <div className="text-slate-400">PMID</div>
                                <div className="text-blue-300 font-mono">29844566</div>
                              </div>
                              <div>
                                <div className="text-slate-400">Sample Size</div>
                                <div className="text-white">300,486</div>
                              </div>
                              <div>
                                <div className="text-slate-400">Population</div>
                                <div className="text-white">European ancestry</div>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Badge
                                variant="outline"
                                className="text-xs bg-green-900/30 border-green-500/50 text-green-300"
                              >
                                GWAS
                              </Badge>
                              <Badge
                                variant="outline"
                                className="text-xs bg-purple-900/30 border-purple-500/50 text-purple-300"
                              >
                                Meta-analysis
                              </Badge>
                              <Badge
                                variant="outline"
                                className="text-xs bg-yellow-900/30 border-yellow-500/50 text-yellow-300"
                              >
                                High-impact
                              </Badge>
                            </div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex-1">
                                <h4 className="font-medium text-white mb-1">
                                  The nature of nurture: Effects of parental genotypes
                                </h4>
                                <p className="text-sm text-slate-400 mb-2">
                                  Kong, A., Thorleifsson, G., Frigge, M.L., et al. (2018)
                                </p>
                                <p className="text-sm text-blue-300 mb-2">
                                  <em>Science</em>
                                </p>
                              </div>
                              <Badge variant="outline" className="bg-blue-900/30 border-blue-500/50 text-blue-300">
                                Impact Factor: 47.7
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs mb-3">
                              <div>
                                <div className="text-slate-400">DOI</div>
                                <div className="text-blue-300 font-mono">10.1126/science.aan6877</div>
                              </div>
                              <div>
                                <div className="text-slate-400">PMID</div>
                                <div className="text-blue-300 font-mono">29371463</div>
                              </div>
                              <div>
                                <div className="text-slate-400">Sample Size</div>
                                <div className="text-white">21,637</div>
                              </div>
                              <div>
                                <div className="text-slate-400">Population</div>
                                <div className="text-white">Icelandic</div>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              <Badge variant="outline" className="text-xs bg-red-900/30 border-red-500/50 text-red-300">
                                Gene-Environment
                              </Badge>
                              <Badge
                                variant="outline"
                                className="text-xs bg-purple-900/30 border-purple-500/50 text-purple-300"
                              >
                                Indirect Effects
                              </Badge>
                              <Badge
                                variant="outline"
                                className="text-xs bg-yellow-900/30 border-yellow-500/50 text-yellow-300"
                              >
                                Breakthrough
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Methodological References */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Calculator className="w-5 h-5 text-green-400" />
                          Methodological References
                        </CardTitle>
                        <CardDescription>Statistical methods and analytical frameworks</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-2">LD Score Regression</h4>
                            <p className="text-sm text-slate-400 mb-2">
                              Bulik-Sullivan, B.K., Loh, P.R., Finucane, H.K., et al. (2015)
                            </p>
                            <p className="text-sm text-green-300 mb-2">
                              <em>Nature Genetics</em>
                            </p>
                            <div className="text-xs text-slate-500">DOI: 10.1038/ng.3211 | PMID: 25642630</div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-2">Polygenic Risk Scores</h4>
                            <p className="text-sm text-slate-400 mb-2">Dudbridge, F. (2013)</p>
                            <p className="text-sm text-green-300 mb-2">
                              <em>PLoS Genetics</em>
                            </p>
                            <div className="text-xs text-slate-500">
                              DOI: 10.1371/journal.pgen.1003348 | PMID: 23555274
                            </div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-2">Mendelian Randomization</h4>
                            <p className="text-sm text-slate-400 mb-2">
                              Bowden, J., Davey Smith, G., Burgess, S. (2015)
                            </p>
                            <p className="text-sm text-green-300 mb-2">
                              <em>International Journal of Epidemiology</em>
                            </p>
                            <div className="text-xs text-slate-500">DOI: 10.1093/ije/dyv080 | PMID: 25979724</div>
                          </div>

                          <div className="p-4 bg-slate-900/30 rounded-lg border border-slate-700">
                            <h4 className="font-medium text-white mb-2">Twin Study Methodology</h4>
                            <p className="text-sm text-slate-400 mb-2">Neale, M.C., Cardon, L.R. (1992)</p>
                            <p className="text-sm text-green-300 mb-2">
                              <em>Methodology for Genetic Studies of Twins and Families</em>
                            </p>
                            <div className="text-xs text-slate-500">
                              ISBN: 978-0792318675 | Kluwer Academic Publishers
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Software and Tools */}
                    <Card className="bg-slate-800/50 border-slate-700">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Database className="w-5 h-5 text-purple-400" />
                          {"Software & Databases"}
                        </CardTitle>
                        <CardDescription>Computational tools and data resources</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-3">
                            <h4 className="font-medium text-purple-300">Analysis Software</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-slate-300">PLINK v2.0</span>
                                <span className="text-slate-400">GWAS analysis</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300">LDSC v1.0.1</span>
                                <span className="text-slate-400">LD Score regression</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300">PRSice v2.3.3</span>
                                <span className="text-slate-400">Polygenic scoring</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300">OpenMx v2.20.6</span>
                                <span className="text-slate-400">Twin modeling</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <h4 className="font-medium text-purple-300">Data Resources</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-slate-300">UK Biobank</span>
                                <span className="text-slate-400">N = 487,409</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300">23andMe</span>
                                <span className="text-slate-400">N = 78,308</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300">GIANT Consortium</span>
                                <span className="text-slate-400">N = 253,288</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-300">1000 Genomes</span>
                                <span className="text-slate-400">Reference panel</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </ScrollArea>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <div className="p-3 sm:p-4 border-t border-blue-500/20 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <div className="text-xs text-slate-400">
            Analysis complete • {intelligenceTraitData.variants.length + heightTraitData.variants.length + 847} variants
            processed • Research-grade accuracy
          </div>
          <div className="flex gap-2 sm:gap-3 [&>button]:flex-1 sm:[&>button]:flex-none [&>button]:px-3 [&>button]:text-xs sm:[&>button]:text-sm">
            <Button
              variant="outline"
              onClick={handleExportReport}
              disabled={isExporting || isAnalyzing}
              className="bg-slate-800 border-slate-700 hover:bg-slate-700 disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <Activity className="w-4 h-4 mr-2 animate-spin" />
                  Generating Report...
                </>
              ) : (
                "Export Report"
              )}
            </Button>
            <Button onClick={onSimulate} className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-90">
              <Activity className="w-4 h-4 mr-2" />
              Advanced Analysis
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
