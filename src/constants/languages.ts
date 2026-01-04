export interface Language {
  id: string
  name: string
  icon: string
  color: string
  topics: string[]
}

export const LANGUAGES: Language[] = [
  {
    id: 'javascript',
    name: 'JavaScript',
    icon: 'JS',
    color: '#F7DF1E',
    topics: [
      'arrays',
      'objects',
      'functions',
      'closures',
      'promises',
      'async-await',
      'prototypes',
      'this-keyword',
      'es6-features',
      'event-loop',
    ],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    icon: 'TS',
    color: '#3178C6',
    topics: [
      'types',
      'interfaces',
      'generics',
      'enums',
      'type-guards',
      'utility-types',
      'decorators',
      'modules',
      'advanced-types',
      'type-inference',
    ],
  },
  {
    id: 'python',
    name: 'Python',
    icon: 'PY',
    color: '#3776AB',
    topics: [
      'lists',
      'dictionaries',
      'functions',
      'classes',
      'generators',
      'decorators',
      'context-managers',
      'comprehensions',
      'async-io',
      'type-hints',
    ],
  },
  {
    id: 'go',
    name: 'Go',
    icon: 'GO',
    color: '#00ADD8',
    topics: [
      'slices',
      'maps',
      'structs',
      'interfaces',
      'goroutines',
      'channels',
      'defer',
      'pointers',
      'error-handling',
      'concurrency',
    ],
  },
  {
    id: 'rust',
    name: 'Rust',
    icon: 'RS',
    color: '#CE422B',
    topics: [
      'ownership',
      'borrowing',
      'lifetimes',
      'traits',
      'enums',
      'pattern-matching',
      'error-handling',
      'smart-pointers',
      'concurrency',
      'unsafe-code',
    ],
  },
]

export function getLanguageById(id: string): Language | undefined {
  return LANGUAGES.find((lang) => lang.id === id)
}

export function getLanguageTopics(languageId: string): string[] {
  const language = getLanguageById(languageId)
  return language?.topics || []
}
