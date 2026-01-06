import { GoogleGenerativeAI } from '@google/generative-ai'
import { Card, GenerateRequest, CardContent } from '@/types'
import { AI_CONFIG } from '@/constants/config'
import { validateCard, sanitizeCard } from '@/utils/validation'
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
    if (!apiKey || apiKey === 'your_api_key_here') {
      logger.warn('Gemini API key not configured')
      this.client = null as any
    } else {
      this.client = new GoogleGenerativeAI(apiKey)
    }
    this.model = AI_CONFIG.MODEL
  }

  async generateCards(request: GenerateRequest, recentContents: string[] = []): Promise<Card[]> {
    // Check if API key is configured
    if (!this.client) {
      logger.warn('Gemini API not configured, using bundled cards')
      throw new Error('Gemini API not configured')
    }

    logger.info('Generating cards with duplicate prevention', { request })

    try {
      const historyContents = await this.getRecentContentsFromHistory(request)
      const allRecentContents = [...recentContents, ...historyContents]

      const genAI = this.client.getGenerativeModel({
        model: this.model,
        generationConfig: {
          temperature: AI_CONFIG.TEMPERATURE,
          topK: 40,
          topP: 0.95,
        },
      })

      const prompt = this.buildPrompt(request, allRecentContents)

      const result = await genAI.generateContent(prompt)

      if (!result.response) {
        throw new Error('No response from Gemini API')
      }

      const text = result.response.text()
      logger.debug('Received AI response', { textLength: text.length })

      const parsed = this.parseResponse(text)
      const validated = await this.validateAndFilterDuplicates(parsed.cards, request)

      if (validated.length === 0) {
        logger.warn('No unique cards generated, retrying...')
        const retryPrompt = this.buildPromptWithStrictDuplicatePrevention(
          request,
          allRecentContents
        )
        const retryResult = await genAI.generateContent(retryPrompt)

        if (!retryResult.response) {
          throw new Error('No response from Gemini API on retry')
        }

        const retryText = retryResult.response.text()
        const retryParsed = this.parseResponse(retryText)
        const retryValidated = await this.validateAndFilterDuplicates(retryParsed.cards, request)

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

  private async validateAndFilterDuplicates(
    rawCards: RawCardData[],
    request: GenerateRequest
  ): Promise<Card[]> {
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
          language: request.language,
          topic: rawCard.topic,
          difficulty: request.difficulty,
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

        const validated = validateCard(card)
        if (!validated) {
          logger.warn('Card failed schema validation', { rawCard })
          continue
        }

        // Sanitize to ensure length limits
        const sanitized = sanitizeCard(validated)

        const contentHash = generateContentHash(sanitized)
        const existing = await historyService.getCardByHash(contentHash)

        if (existing) {
          duplicateCount++
          logger.debug('Duplicate card detected', {
            question: sanitized.content.question.substring(0, 50),
          })
          continue
        }

        validCards.push(sanitized)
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
