export interface GrammarResult {
  level: string
  letter: string
  scores: number
}

export interface TestResult extends GrammarResult {
  completedAt: string
}

export interface UserWithGrammar {
  id: number
  email: string
  firstName?: string
  lastName?: string
  grammarResult?: GrammarResult
}