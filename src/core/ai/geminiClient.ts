import { GoogleGenerativeAI } from '@google/generative-ai'
import { Card, GenerateRequest, CardContent } from '@/types'
import { AI_CONFIG } from '@/constants/config'
import { validateCard } from '@/utils/validation'
import { generateId, generateContentHash } from '@/utils/hash'
import { logger } from '@/utils/logger'
import { buildSystemPrompt, buildUserPrompt } from './prompts'
import { historyService } from '@/features/history/historyService'

interface RawCardData {
  type: string
  language: string
  topic: string
  difficulty: string
  question: string
  answer: string
  explanation: string
  wrongFeedback?: string
  options?: string[]
  timeLimit?: number
}

interface GeminiResponse {
  cards: RawCardData[]
}

export class GeminiClient {
  private client: GoogleGenerativeAI
  private model: string

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('Gemini API key is required')
    }
    this.client = new GoogleGenerativeAI(apiKey)
    this.model = AI_CONFIG.MODEL
  }

  async generateCards(request: GenerateRequest, recentContents: string[] = []): Promise<Card[]> {
    logger.info('Generating cards with duplicate prevention', { request })

    try {
      // Get recent content from history to avoid duplicates
      const historyContents = await this.getRecentContentsFromHistory(request)
      const allRecentContents = [...recentContents, ...historyContents]

      const genAI = this.client.getGenerativeModel({ model: this.model })
      const prompt = this.buildPrompt(request, allRecentContents)

      const result = await genAI.generateContent({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: AI_CONFIG.TEMPERATURE,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: AI_CONFIG.MAX_TOKENS,
        },
      })

      const text = result.response.text()
      logger.debug('Received AI response', { textLength: text.length })

      const parsed = this.parseResponse(text)
      const validated = await this.validateAndFilterDuplicates(parsed.cards)

      if (validated.length === 0) {
        logger.warn('No unique cards generated, retrying...')

        // Retry once with more explicit duplicate prevention
        const retryPrompt = this.buildPromptWithStrictDuplicatePrevention(
          request,
          allRecentContents
        )
        const retryResult = await genAI.generateContent({
          contents: [{ role: 'user', parts: [{ text: retryPrompt }] }],
          generationConfig: {
            temperature: AI_CONFIG.TEMPERATURE + 0.1, // Slightly higher temperature for variety
            topK: 40,
            topP: 0.95,
            maxOutputTokens: AI_CONFIG.MAX_TOKENS,
          },
        })

        const retryText = retryResult.response.text()
        const retryParsed = this.parseResponse(retryText)
        const retryValidated = await this.validateAndFilterDuplicates(retryParsed.cards)

        if (retryValidated.length === 0) {
          throw new Error('Failed to generate unique cards after retry')
        }

        return retryValidated
      }

      logger.info('Cards generated successfully', {
        count: validated.length,
        uniqueCount: validated.length,
      })

      return validated
    } catch (error) {
      logger.error('Failed to generate cards', { error })
      throw new Error(error instanceof Error ? error.message : 'Failed to generate cards')
    }
  }

  private async getRecentContentsFromHistory(request: GenerateRequest): Promise<string[]> {
    try {
      const contents: string[] = []

      // Get recent cards for each topic
      for (const topic of request.topics) {
        const recent = await historyService.getRecentCards(request.language, topic, 10)
        contents.push(...recent)
      }

      logger.debug('Retrieved recent contents from history', { count: contents.length })
      return contents
    } catch (error) {
      logger.error('Failed to get recent contents from history', { error })
      return []
    }
  }

  private buildPrompt(request: GenerateRequest, recentContents: string[]): string {
    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildUserPrompt(request, recentContents)
    return `${systemPrompt}\n\n${userPrompt}`
  }

  private buildPromptWithStrictDuplicatePrevention(
    request: GenerateRequest,
    recentContents: string[]
  ): string {
    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildUserPrompt(request, recentContents)

    const strictDuplicateWarning = `

⚠️ CRITICAL: The following questions have been used recently and must NOT be repeated:
${recentContents
  .slice(0, 20)
  .map((c, i) => `${i + 1}. ${c.substring(0, 100)}...`)
  .join('\n')}

You MUST generate completely different questions with:
- Different code examples
- Different scenarios
- Different edge cases
- Different variable names and contexts

BE CREATIVE and AVOID ANY SIMILARITY to the above questions.`

    return `${systemPrompt}\n\n${userPrompt}${strictDuplicateWarning}`
  }

  private parseResponse(text: string): GeminiResponse {
    try {
      const cleanText = text
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim()
      return JSON.parse(cleanText) as GeminiResponse
    } catch (error) {
      logger.error('Failed to parse AI response', { error, text: text.substring(0, 200) })
      throw new Error('Invalid JSON response from AI')
    }
  }

  private async validateAndFilterDuplicates(rawCards: RawCardData[]): Promise<Card[]> {
    const validCards: Card[] = []
    const now = Date.now()
    let duplicateCount = 0

    for (const rawCard of rawCards) {
      try {
        const content: CardContent = {
          question: rawCard.question,
          answer: rawCard.answer,
          explanation: rawCard.explanation,
          wrongFeedback: rawCard.wrongFeedback,
          options: rawCard.options,
          timeLimit: rawCard.timeLimit,
        }

        const card: Card = {
          id: generateId(),
          type: rawCard.type as Card['type'],
          language: rawCard.language,
          topic: rawCard.topic,
          difficulty: rawCard.difficulty as Card['difficulty'],
          content,
          source: 'ai',
          aiModel: this.model,
          createdAt: now,
          status: 'new',
          masteryScore: 0,
          intervalDays: 1,
          easeFactor: 2.5,
          reviewCount: 0,
          timesSeen: 0,
          timesCorrect: 0,
          timesWrong: 0,
        }

        // Validate schema
        const validated = validateCard(card)
        if (!validated) {
          logger.warn('Card failed schema validation', { rawCard })
          continue
        }

        // Check for duplicates
        const contentHash = generateContentHash(validated)
        const existing = await historyService.getCardByHash(contentHash)

        if (existing) {
          duplicateCount++
          logger.debug('Duplicate card detected', {
            question: validated.content.question.substring(0, 50),
          })
          continue
        }

        validCards.push(validated)
      } catch (error) {
        logger.warn('Skipping invalid card', { error, rawCard })
      }
    }

    if (duplicateCount > 0) {
      logger.info('Filtered duplicate cards', {
        duplicateCount,
        uniqueCount: validCards.length,
      })
    }

    return validCards
  }
}

export const geminiClient = new GeminiClient(AI_CONFIG.GEMINI_API_KEY)
