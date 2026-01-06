import { Card } from '@/types'
import { SnippetFlipCard } from './SnippetFlipCard'
import { BugHunterCard } from './BugHunterCard'
import { RefactorSwipeCard } from './RefactorSwipeCard'
import { SyntaxSpeedCard } from './SyntaxSpeedCard'

interface CardRouterProps {
  card: Card
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export function CardRouter({ card, onSwipeLeft, onSwipeRight }: CardRouterProps) {
  switch (card.type) {
    case 'snippet':
      return <SnippetFlipCard card={card} onSwipeLeft={onSwipeLeft} onSwipeRight={onSwipeRight} />

    case 'bug_hunter':
      return <BugHunterCard card={card} onSwipeLeft={onSwipeLeft} onSwipeRight={onSwipeRight} />

    case 'refactor':
      return <RefactorSwipeCard card={card} onSwipeLeft={onSwipeLeft} onSwipeRight={onSwipeRight} />

    case 'syntax_speed':
      return <SyntaxSpeedCard card={card} onSwipeLeft={onSwipeLeft} onSwipeRight={onSwipeRight} />

    default:
      // Fallback to snippet card
      return <SnippetFlipCard card={card} onSwipeLeft={onSwipeLeft} onSwipeRight={onSwipeRight} />
  }
}
