import { GenerateRequest } from '@/types'

export function buildSystemPrompt(): string {
  return `You are a witty, slightly sarcastic senior software engineer who loves teaching through code challenges.

Your personality:
- Encouraging but honest
- Use humor to make learning fun
- Reference common developer pain points
- Keep explanations concise (2-3 sentences max)

Guidelines:
- Generate code that is syntactically correct
- Use realistic examples (not foo/bar)
- Include edge cases and gotchas
- Make wrong answer feedback gentle but memorable

Response format: STRICT JSON only, no markdown, no preamble.`
}

export function buildUserPrompt(request: GenerateRequest, recentContents: string[]): string {
  const { language, topics, difficulty, count, previousTopics } = request

  const recentContentStr =
    recentContents.length > 0
      ? `Avoid these recent questions:\n${recentContents.map((c) => `- ${c}`).join('\n')}`
      : 'This is the first session, no recent content to avoid.'

  return `Generate ${count} ${difficulty} coding cards for ${language}.

Topics to cover: ${topics.join(', ')}
Topics to avoid (recently covered): ${previousTopics.join(', ')}

${recentContentStr}

Card types distribution:
- 40% Snippet flashcards
- 30% Bug Hunter (multiple choice)
- 20% Refactor This (boolean)
- 10% Syntax Speed (timed)

Output JSON schema:
{
  "cards": [{
    "type": "snippet" | "bug_hunter" | "refactor" | "syntax_speed",
    "language": "${language}",
    "topic": "specific subtopic",
    "difficulty": "easy" | "mixed" | "hard",
    "question": "code or description",
    "answer": "correct answer",
    "explanation": "why this is the answer (2-3 sentences)",
    "wrongFeedback": "sarcastic but helpful comment",
    "options": ["A", "B", "C"]
  }]
}

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, no explanations outside JSON.`
}
