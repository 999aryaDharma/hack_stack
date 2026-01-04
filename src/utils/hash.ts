import { Card } from '@/types'

export function generateContentHash(card: Card): string {
  const contentString = `${card.content.question}-${card.content.answer}-${card.topic}-${card.language}-${card.type}`
  return simpleHash(contentString)
}

function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
