/** One skill a rubric assesses. Deliberately minimal: only what the checks read. */
export interface RubricItem {
  name: string;
  description?: string;
  expectations?: string[];
  suggestedQuestions?: string[];
}
