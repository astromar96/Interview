import coreConcepts from '../content/01-OOD-Core-Concepts.md?raw'
import interviewQuestions from '../content/02-Top-5-OOD-Interview-Questions.md?raw'
import designPatterns from '../content/03-Design-Patterns-Cheatsheet.md?raw'

export interface Document {
  id: string
  title: string
  shortTitle: string
  content: string
}

export const documents: Document[] = [
  {
    id: 'core-concepts',
    title: 'Object-Oriented Design - Core Concepts Study Guide',
    shortTitle: 'Core Concepts',
    content: coreConcepts,
  },
  {
    id: 'interview-questions',
    title: 'Top 5 OOD Interview Questions',
    shortTitle: 'Interview Questions',
    content: interviewQuestions,
  },
  {
    id: 'design-patterns',
    title: 'Design Patterns Cheatsheet',
    shortTitle: 'Design Patterns',
    content: designPatterns,
  },
]
