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

CARD TYPE SPECIFIC RULES:

SNIPPET (output prediction):
- Answer: MUST be string (the output)
- Question: Show code, ask what it outputs
- Keep code under 8 lines

BUG_HUNTER (find the bug):
- Answer: MUST be string (line number or "No bug")
- Options: MUST be array of 3-4 strings
- Question: Show buggy code
- Keep code under 10 lines

REFACTOR (is code clean?):
- Answer: MUST be string "good" or "bad" (NOT boolean!)
- Question: Show code, ask if it needs refactoring
- Keep code under 8 lines

SYNTAX_SPEED (fill blank):
- Answer: MUST be exact string to fill
- Question: Code with ____ blank
- Keep to single statement

Response format: STRICT JSON only, no markdown.`
}

export function buildUserPrompt(request: GenerateRequest, recentContents: string[]): string {
  const { language, topics, difficulty, count, previousTopics } = request

  const recentContentStr =
    recentContents.length > 0
      ? `AVOID these recent questions:\n${recentContents
          .slice(0, 10)
          .map((c) => `- ${c.substring(0, 80)}`)
          .join('\n')}`
      : ''

  return `Generate ${count} ${difficulty} coding cards for ${language}.

Topics: ${topics.join(', ')}
Avoid topics: ${previousTopics.join(', ')}

${recentContentStr}

Card type distribution:
- 40% snippet (output prediction)
- 30% bug_hunter (find bug)
- 20% refactor (code quality)
- 10% syntax_speed (fill blank)

OUTPUT SCHEMA (STRICT JSON):
{
  "cards": [
    {
      "type": "snippet",
      "language": "${language}",
      "topic": "specific-topic",
      "difficulty": "${difficulty}",
      "question": "const x = [1,2]; console.log(x.length);",
      "answer": "2",
      "explanation": "Array length property returns number of elements.",
      "wrongFeedback": "Arrays have a length property!"
    },
    {
      "type": "bug_hunter",
      "language": "${language}",
      "topic": "specific-topic", 
      "difficulty": "${difficulty}",
      "question": "function add(a,b) { return a + b }",
      "answer": "No bug",
      "options": ["Line 1", "Line 2", "No bug"],
      "explanation": "Function is correctly defined.",
      "wrongFeedback": "Look for type issues!"
    },
    {
      "type": "refactor",
      "language": "${language}",
      "topic": "specific-topic",
      "difficulty": "${difficulty}", 
      "question": "if (x === true) return true; else return false;",
      "answer": "bad",
      "explanation": "Can simplify to: return x;",
      "wrongFeedback": "This is redundant code!"
    },
    {
      "type": "syntax_speed",
      "language": "${language}",
      "topic": "specific-topic",
      "difficulty": "${difficulty}",
      "question": "const arr = ____; // Create empty array",
      "answer": "[]",
      "explanation": "Square brackets create empty array.",
      "timeLimit": 5
    }
  ]
}

REMEMBER:
- Answer MUST always be string (even for refactor: "good" or "bad")
- Keep all text under length limits
- No code blocks in JSON output
- Be concise but clear`
}
