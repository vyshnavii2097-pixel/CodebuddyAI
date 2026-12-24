export type SupportedLanguage = 'Python' | 'Java' | 'C' | 'C++' | 'JavaScript';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ResultTab =
  | 'explanation'
  | 'errors'
  | 'improved'
  | 'concepts'
  | 'chat';

export interface LineExplanation {
  lineNumber: number;
  originalCode: string;
  simpleExplanation: string;
  example: string;
}

export interface CodeIssue {
  severity: 'error' | 'warning';
  errorName: string;
  lineNumber: number;
  whyItOccurs: string;
  howToFix: string;
  correctedSnippet: string;
}

export interface ImprovedCodeResult {
  hasCorrections: boolean;
  correctedCode: string;
  explanationOfChanges: string[];
  whyCorrectionWorks: string;
}

export interface ConceptCard {
  name: string;
  category: string;
  simpleExplanation: string;
  realWorldAnalogy: string;
  codeExample: string;
}

export interface AnalysisResult {
  summary: string;
  difficulty: DifficultyLevel;
  difficultyReason: string;
  lineByLine: LineExplanation[];
  errorStatus: 'clean' | 'warnings_only' | 'errors_found';
  statusMessage: string;
  errors: CodeIssue[];
  improvedCode: ImprovedCodeResult;
  concepts: ConceptCard[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}
