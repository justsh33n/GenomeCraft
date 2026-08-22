import { educationalExplanations } from "./educational-content"

export interface NodeInfo {
  id: string
  type: string
  label: string
}

export interface EducationalInsight {
  title: string
  description: string
  keyPoints: string[]
  realWorldExample: string
  interactionEffect?: string
}

export function generateEducationalContent(nodes: NodeInfo[]): {
  overview: string
  insights: EducationalInsight[]
  interactions: string[]
  studyQuestions: string[]
} {
  const geneticNodes = nodes.filter((n) => n.type === "geneticNode")
  const environmentNodes = nodes.filter((n) => n.type === "environmentNode")
  const psychologicalNodes = nodes.filter((n) => n.type === "psychologicalNode")

  // Generate overview
  let overview = generateOverview(geneticNodes.length, environmentNodes.length, psychologicalNodes.length)

  // Generate detailed insights for each node
  const insights: EducationalInsight[] = []

  geneticNodes.forEach((node) => {
    insights.push(generateGeneticInsight(node))
  })

  environmentNodes.forEach((node) => {
    insights.push(generateEnvironmentalInsight(node))
  })

  psychologicalNodes.forEach((node) => {
    insights.push(generatePsychologicalInsight(node))
  })

  // Generate interaction analysis
  const interactions = generateInteractions(geneticNodes, environmentNodes, psychologicalNodes)

  // Generate study questions
  const studyQuestions = generateStudyQuestions(nodes)

  return {
    overview,
    insights,
    interactions,
    studyQuestions,
  }
}

function generateOverview(genetic: number, environmental: number, psychological: number): string {
  let overview = "This example demonstrates "

  if (genetic > 0 && environmental > 0 && psychological > 0) {
    overview +=
      "the complex interplay between genetic predispositions, environmental factors, and psychological traits. This illustrates how human development requires integration across multiple biological and social levels."
  } else if (genetic > 0 && environmental > 0) {
    overview +=
      "gene-environment interactions, showing how inherited genetic factors are expressed differently depending on environmental conditions. This is a fundamental concept in behavioral genetics."
  } else if (genetic > 0 && psychological > 0) {
    overview +=
      "how genetic factors influence psychological traits and cognitive abilities. This explores the biological basis of behavior and mental processes."
  } else if (environmental > 0 && psychological > 0) {
    overview +=
      "environmental effects on psychological development, demonstrating how experiences shape mental processes and personality."
  } else if (genetic > 0) {
    overview += "genetic factors in human traits, exploring how DNA influences physical and behavioral characteristics."
  } else if (environmental > 0) {
    overview +=
      "environmental influences on development, showing how experiences and surroundings shape who we become."
  } else {
    overview += "psychological factors that influence behavior, cognition, and emotional responses."
  }

  return overview
}

function generateGeneticInsight(node: NodeInfo): EducationalInsight {
  const commonExplanations: Record<string, EducationalInsight> = {
    "comt-val158met": {
      title: "COMT Gene and Cognitive Function",
      description:
        "The COMT (Catechol-O-Methyltransferase) gene codes for an enzyme that breaks down dopamine in the prefrontal cortex. The Val158Met polymorphism creates two variants with different enzyme activity levels.",
      keyPoints: [
        "Val/Val variant: Faster dopamine clearance, better under stress but slower baseline cognition",
        "Met/Met variant: Slower dopamine clearance, better baseline cognition but more stress-sensitive",
        "Demonstrates how single nucleotide polymorphisms (SNPs) can affect complex traits",
        "Example of trade-offs in evolution - no 'perfect' genotype",
      ],
      realWorldExample:
        "Studies show Met/Met individuals often perform better on memory tasks in calm conditions, while Val/Val individuals maintain performance better under stress. This is why different genotypes persist in populations.",
      interactionEffect:
        "Interacts strongly with stress exposure: high stress can impair Met/Met carriers more than Val/Val carriers.",
    },
    "bdnf-val66met": {
      title: "BDNF and Neuroplasticity",
      description:
        "Brain-Derived Neurotrophic Factor (BDNF) is crucial for neuron survival, growth, and plasticity. The Val66Met polymorphism affects how well this protein is secreted and functions.",
      keyPoints: [
        "BDNF promotes neurogenesis (creation of new neurons)",
        "Essential for learning and memory formation",
        "Met allele associated with reduced activity-dependent BDNF secretion",
        "Demonstrates molecular basis of learning differences",
      ],
      realWorldExample:
        "Met carriers may show slightly reduced memory performance and hippocampal volume, but also might have advantages in pattern separation tasks.",
      interactionEffect: "Exercise and enriched environments can boost BDNF levels, potentially compensating for genetic variants.",
    },
    "5httlpr": {
      title: "Serotonin Transporter and Emotional Response",
      description:
        "The serotonin transporter gene (5-HTTLPR) regulates serotonin reuptake in the brain. Different allele lengths create varying expression levels, affecting mood regulation and stress response.",
      keyPoints: [
        "Short (S) allele: Lower serotonin transporter expression",
        "Long (L) allele: Higher transporter expression",
        "Classic example of gene-environment interaction",
        "Influenced the development of personalized medicine",
      ],
      realWorldExample:
        "Caspi et al. (2003) found that individuals with S allele showed higher depression rates only when exposed to childhood adversity - illustrating gene-environment interaction.",
      interactionEffect:
        "Strongly interacts with early life stress and trauma. Protective environments can buffer genetic risk.",
    },
  }

  return (
    commonExplanations[node.id] || {
      title: `${node.label} and Genetic Influence`,
      description:
        educationalExplanations[node.id] ||
        "This genetic factor contributes to trait variation through complex molecular mechanisms.",
      keyPoints: [
        "Influences trait expression through protein production",
        "Interacts with other genes and environmental factors",
        "Part of polygenic trait architecture",
      ],
      realWorldExample: "Research continues to uncover the specific mechanisms of this genetic variant.",
    }
  )
}

function generateEnvironmentalInsight(node: NodeInfo): EducationalInsight {
  const commonExplanations: Record<string, EducationalInsight> = {
    "prenatal-nutrition": {
      title: "Prenatal Nutrition and Brain Development",
      description:
        "Maternal nutrition during pregnancy provides the building blocks for fetal development, especially brain growth. Nutrient availability during critical periods can have lifelong impacts.",
      keyPoints: [
        "Folic acid prevents neural tube defects and supports brain development",
        "Omega-3 fatty acids (DHA) crucial for neuron membrane formation",
        "Protein provides amino acids for neurotransmitter synthesis",
        "Demonstrates critical periods in development",
      ],
      realWorldExample:
        "Studies of Dutch Hunger Winter (1944-45) showed lasting cognitive effects in children whose mothers experienced famine during pregnancy, demonstrating sensitive periods.",
      interactionEffect: "Can affect gene expression through epigenetic mechanisms, influencing how genes are 'read'.",
    },
    "early-ses": {
      title: "Socioeconomic Status and Development",
      description:
        "Family socioeconomic status affects access to resources, experiences, stress levels, and opportunities. It's a major environmental factor that can amplify or suppress genetic potential.",
      keyPoints: [
        "Affects access to nutrition, healthcare, and education",
        "Influences stress exposure and home enrichment",
        "Can modify heritability estimates of cognitive ability",
        "Demonstrates environmental influence on genetic expression",
      ],
      realWorldExample:
        "Hart & Risley (1995) found children from professional families heard 30 million more words by age 3 than children from families on welfare, affecting vocabulary and IQ development.",
      interactionEffect: "Lower SES environments can suppress genetic potential for intelligence, while enriched environments allow fuller expression.",
    },
    "educational-attainment": {
      title: "Education Quality and Cognitive Development",
      description:
        "Quality of education provides cognitive stimulation that literally reshapes the brain through neuroplasticity. Learning experiences activate genes related to memory and neural connections.",
      keyPoints: [
        "Enriched learning environments increase dendritic branching",
        "Education increases cognitive reserve (protection against decline)",
        "Can raise IQ scores and alter brain structure",
        "Demonstrates environment's power to shape biology",
      ],
      realWorldExample:
        "Studies show intensive early education programs can raise IQ by 10-15 points and have lasting effects on life outcomes (e.g., Perry Preschool Project).",
      interactionEffect: "Education can activate genes related to learning and memory, showing how experience affects gene expression.",
    },
  }

  return (
    commonExplanations[node.id] || {
      title: `${node.label} and Environmental Impact`,
      description:
        educationalExplanations[node.id] || "This environmental factor shapes development through various mechanisms.",
      keyPoints: [
        "Influences trait expression through experience",
        "Can interact with genetic predispositions",
        "Demonstrates environmental plasticity",
      ],
      realWorldExample: "Environmental factors often have cumulative effects across development.",
    }
  )
}

function generatePsychologicalInsight(node: NodeInfo): EducationalInsight {
  const commonExplanations: Record<string, EducationalInsight> = {
    "executive-function": {
      title: "Executive Function and Prefrontal Cortex",
      description:
        "Executive functions are cognitive control processes that regulate goal-directed behavior. They depend on prefrontal cortex development, which continues into the mid-20s.",
      keyPoints: [
        "Includes planning, working memory, and cognitive flexibility",
        "Prefrontal cortex is last brain region to fully mature",
        "Can be improved through practice and training",
        "Predicts academic and life success",
      ],
      realWorldExample:
        "The famous 'marshmallow test' showed that children who could delay gratification (executive control) had better outcomes decades later in various life domains.",
      interactionEffect:
        "Develops through interaction of genetic factors, brain maturation, and practice/experience. Stress can impair executive function.",
    },
    "working-memory": {
      title: "Working Memory and Information Processing",
      description:
        "Working memory is the ability to temporarily hold and manipulate information. It's central to reasoning, learning, and comprehension.",
      keyPoints: [
        "Capacity is limited (typically 7±2 items)",
        "Highly correlated with general intelligence (g)",
        "Can be improved through training",
        "Relies on prefrontal and parietal cortex networks",
      ],
      realWorldExample:
        "Working memory is what lets you hold a phone number in mind while dialing, or remember what you just read while comprehending the next sentence.",
      interactionEffect: "Affected by genetics, practice, and state factors like stress and sleep. BDNF gene variants influence working memory.",
    },
    "emotional-regulation": {
      title: "Emotional Regulation and Development",
      description:
        "Emotional regulation is the ability to modulate emotional responses. It develops gradually through childhood as limbic-prefrontal connections strengthen.",
      keyPoints: [
        "Involves cortical control over limbic (emotional) systems",
        "Develops through social learning and brain maturation",
        "Critical for mental health and social relationships",
        "Can be enhanced through mindfulness and therapy",
      ],
      realWorldExample:
        "Children's tantrums decrease with age as prefrontal cortex develops and they learn regulation strategies from caregivers.",
      interactionEffect:
        "Genetic factors (e.g., serotonin genes) interact with parenting quality to determine emotional regulation ability.",
    },
  }

  return (
    commonExplanations[node.id] || {
      title: `${node.label} and Psychological Function`,
      description: "This psychological factor influences behavior, cognition, and emotional responses.",
      keyPoints: [
        "Develops through brain maturation and experience",
        "Can be modified through learning and practice",
        "Influences daily functioning and well-being",
      ],
      realWorldExample: "Psychological traits emerge from complex brain-behavior relationships.",
    }
  )
}

function generateInteractions(
  genetic: NodeInfo[],
  environmental: NodeInfo[],
  psychological: NodeInfo[]
): string[] {
  const interactions: string[] = []

  if (genetic.length > 0 && environmental.length > 0) {
    interactions.push(
      "**Gene-Environment Correlation**: Your genetic factors and environmental exposures are not independent. Genes can influence which environments you experience (e.g., intelligent individuals may seek out more stimulating environments)."
    )
    interactions.push(
      "**Gene-Environment Interaction**: The same genetic variant can have different effects in different environments. For example, genetic risk for depression may only manifest under high stress."
    )
  }

  if (genetic.length > 0 && psychological.length > 0) {
    interactions.push(
      "**Biological Basis of Psychology**: Psychological traits have genetic foundations. Twin studies show personality is 40-60% heritable, demonstrating genetic influence on mental processes."
    )
  }

  if (environmental.length > 0 && psychological.length > 0) {
    interactions.push(
      "**Environmental Shaping**: Experiences sculpt psychological traits through learning, neuroplasticity, and behavioral conditioning. Early environments are especially influential."
    )
  }

  if (genetic.length > 1) {
    interactions.push(
      "**Polygenic Effects**: Multiple genes combine to influence traits. Each gene contributes a small effect, and their combined action creates trait variation."
    )
  }

  if (environmental.length > 1) {
    interactions.push(
      "**Cumulative Environmental Impact**: Multiple environmental factors combine and interact. Early environments set trajectories that later environments can modify."
    )
  }

  if (interactions.length === 0) {
    interactions.push(
      "**Multiple Influences**: Human traits result from complex interactions between biological, psychological, and social factors across development."
    )
  }

  return interactions
}

function generateStudyQuestions(nodes: NodeInfo[]): string[] {
  const questions: string[] = []

  if (nodes.some((n) => n.type === "geneticNode")) {
    questions.push("How might different genetic variants affect the expression of these traits? What are the mechanisms?")
    questions.push("What does research tell us about the heritability of these traits? What does heritability mean?")
  }

  if (nodes.some((n) => n.type === "environmentNode")) {
    questions.push(
      "How do these environmental factors interact with genetic predispositions? Can you identify specific mechanisms?"
    )
    questions.push(
      "Are there critical periods when these environmental factors have the greatest impact? Why do critical periods exist?"
    )
  }

  if (nodes.some((n) => n.type === "psychologicalNode")) {
    questions.push("How do these psychological traits develop across the lifespan? What role does brain maturation play?")
    questions.push("Can these psychological abilities be improved through training? What does this tell us about plasticity?")
  }

  if (nodes.length > 2) {
    questions.push(
      "How do the factors you selected interact with each other? Are there synergistic effects or conflicts?"
    )
    questions.push(
      "If you changed just one factor, how might the outcomes differ? What does this reveal about causation vs. correlation?"
    )
  }

  questions.push("How might this example relate to real-world policy decisions in education, healthcare, or social services?")
  questions.push(
    "What ethical considerations arise from understanding genetic and environmental influences on human traits?"
  )

  return questions
}
