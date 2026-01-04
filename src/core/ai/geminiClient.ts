import { GoogleGenerativeAI } from '@google/generative-ai'
import { Card, GenerateRequest, CardContent } from '@/types'
import { AI_CONFIG } from '@/constants/config'
import { validateCard } from '@/utils/validation'
import { generateId } from '@/utils/hash'
import { logger } from '@/utils/logger'
import { buildSystemPrompt, buildUserPrompt } from './prompts'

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
    logger.info('Generating cards', { request })

    try {
      const genAI = this.client.getGenerativeModel({ model: this.model })

      const prompt = this.buildPrompt(request, recentContents)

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
      const validated = this.validateCards(parsed.cards)

      logger.info('Cards generated successfully', { count: validated.length })

      return validated
    } catch (error) {
      logger.error('Failed to generate cards', { error })
      throw new Error(error instanceof Error ? error.message : 'Failed to generate cards')
    }
  }

  private buildPrompt(request: GenerateRequest, recentContents: string[]): string {
    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildUserPrompt(request, recentContents)
    return `${systemPrompt}\n\n${userPrompt}`
  }

  private parseResponse(text: string): GeminiResponse {
    try {
      const cleanText = text
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim()
      return JSON.parse(cleanText) as GeminiResponse
    } catch (error) {
      logger.error('Failed to parse AI response', { error, text })
      throw new Error('Invalid JSON response from AI')
    }
  }

  private validateCards(rawCards: RawCardData[]): Card[] {
    const validCards: Card[] = []
    const now = Date.now()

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

        const validated = validateCard(card)
        if (validated) {
          validCards.push(validated)
        }
      } catch (error) {
        logger.warn('Skipping invalid card', { error, rawCard })
      }
    }

    if (validCards.length === 0) {
      throw new Error('No valid cards generated')
    }

    return validCards
  }
}

export const geminiClient = new GeminiClient(AI_CONFIG.GEMINI_API_KEY)
