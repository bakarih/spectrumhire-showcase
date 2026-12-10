import type { RubricItem } from './types';

export function rubricText(items: RubricItem[]): string {
  return items
    .map(
      (i) =>
        `- ${i.name}: ${i.description ?? ''}
  expects: ${i.expectations?.join(' | ') ?? ''}
  questions: ${i.suggestedQuestions?.join('; ') ?? ''}`
    )
    .join('\n');
}
