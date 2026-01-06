import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Modal,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Search, Calendar } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { historyService } from '@/features/history/historyService'
import { Card } from '@/types'
import { HistoryCard } from '@/components/history/HistoryCard'
import { Badge } from '@/components/ui/Badge'

export default function HistoryScreen() {
  const [languages, setLanguages] = useState<string[]>([])
  const [selectedLanguage, setSelectedLanguage] = useState<string>('')
  const [cards, setCards] = useState<Card[]>([])
  const [filteredCards, setFilteredCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)

  useEffect(() => {
    loadLanguages()
  }, [])

  useEffect(() => {
    if (selectedLanguage) {
      loadCardsByLanguage(selectedLanguage)
    }
  }, [selectedLanguage])

  useEffect(() => {
    filterCards()
  }, [cards, searchQuery, selectedTopic])

  const loadLanguages = async (): Promise<void> => {
    try {
      const langList = await historyService.getAllLanguages()
      setLanguages(langList)
      if (langList.length > 0) {
        setSelectedLanguage(langList[0])
      }
    } catch (error) {
      console.error('Error loading languages:', error)
    }
  }

  const loadCardsByLanguage = async (language: string): Promise<void> => {
    setLoading(true)
    try {
      const cardsList = await historyService.getCardsByLanguage(language)
      setCards(cardsList)
    } catch (error) {
      console.error('Error loading cards:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterCards = (): void => {
    let filtered = cards

    if (searchQuery) {
      filtered = filtered.filter(
        (card) =>
          card.content.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          card.topic.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (selectedTopic) {
      filtered = filtered.filter((card) => card.topic === selectedTopic)
    }

    setFilteredCards(filtered)
  }

  const getUniqueTopics = (): string[] => {
    const topics = new Set(cards.map((card) => card.topic))
    return Array.from(topics).sort()
  }

  const renderLanguageSelector = (): React.ReactNode => (
    <View style={styles.languageSelector}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {languages.map((lang) => (
          <Pressable
            key={lang}
            style={[styles.languageChip, selectedLanguage === lang && styles.languageChipActive]}
            onPress={() => setSelectedLanguage(lang)}
          >
            <Text
              style={[
                styles.languageChipText,
                selectedLanguage === lang && styles.languageChipTextActive,
              ]}
            >
              {lang}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )

  const renderSearchBar = (): React.ReactNode => (
    <View style={styles.searchContainer}>
      <View style={styles.searchBar}>
        <Search size={20} color={colors.foreground.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search cards..."
          placeholderTextColor={colors.foreground.tertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
    </View>
  )

  const renderTopicFilter = (): React.ReactNode => {
    const topics = getUniqueTopics()
    if (topics.length === 0) return null

    return (
      <View style={styles.topicFilter}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Pressable
            style={[styles.topicChip, !selectedTopic && styles.topicChipActive]}
            onPress={() => setSelectedTopic(null)}
          >
            <Text style={[styles.topicChipText, !selectedTopic && styles.topicChipTextActive]}>
              All Topics
            </Text>
          </Pressable>

          {topics.map((topic) => (
            <Pressable
              key={topic}
              style={[styles.topicChip, selectedTopic === topic && styles.topicChipActive]}
              onPress={() => setSelectedTopic(topic)}
            >
              <Text
                style={[
                  styles.topicChipText,
                  selectedTopic === topic && styles.topicChipTextActive,
                ]}
              >
                {topic}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    )
  }

  const renderHeader = (): React.ReactNode => (
    <View style={styles.header}>
      <Text style={textStyles.displayTitle}>Card History</Text>
      <View style={styles.headerStats}>
        <Badge label={`${cards.length} total`} color="blue" />
        <Badge label={`${filteredCards.length} shown`} color="green" />
      </View>
    </View>
  )

  const renderCard = ({ item }: { item: Card }): React.ReactElement => (
    <HistoryCard card={item} onPress={() => setSelectedCard(item)} />
  )

  const renderDetailModal = (): React.ReactNode => (
    <Modal
      visible={!!selectedCard}
      animationType="fade"
      transparent={true}
      onRequestClose={() => setSelectedCard(null)}
    >
      <View style={styles.modalOverlay}>
        <Pressable style={styles.modalBackdrop} onPress={() => setSelectedCard(null)} />
        <View style={styles.modalContent}>
          {selectedCard && <HistoryCard card={selectedCard} />}
          <Pressable style={styles.closeButton} onPress={() => setSelectedCard(null)}>
            <Text style={styles.closeButtonText}>Close</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )

  const renderEmpty = (): React.ReactNode => (
    <View style={styles.emptyState}>
      <Calendar size={48} color={colors.foreground.tertiary} />
      <Text style={textStyles.displaySubtitle}>No cards yet</Text>
      <Text style={textStyles.bodySmall}>
        {searchQuery
          ? 'No cards match your search'
          : 'Generated cards will appear here as you play'}
      </Text>
    </View>
  )

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.neon.blue} />
          <Text style={textStyles.bodyBase}>Loading history...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        {renderHeader()}
        {languages.length > 0 && renderLanguageSelector()}
        {renderSearchBar()}
        {renderTopicFilter()}

        <FlatList
          data={filteredCards}
          renderItem={renderCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
        />

        {renderDetailModal()}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
    padding: spacing[4],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[4],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[4],
  },
  headerStats: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  languageSelector: {
    marginBottom: spacing[3],
  },
  languageChip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    marginRight: spacing[2],
    borderRadius: 9999,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  languageChipActive: {
    backgroundColor: `${colors.neon.blue}20`,
    borderColor: colors.neon.blue,
  },
  languageChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground.secondary,
  },
  languageChipTextActive: {
    color: colors.neon.blue,
  },
  searchContainer: {
    marginBottom: spacing[3],
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: colors.foreground.primary,
  },
  topicFilter: {
    marginBottom: spacing[3],
  },
  topicChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    marginRight: spacing[2],
    borderRadius: 9999,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topicChipActive: {
    backgroundColor: `${colors.neon.green}20`,
    borderColor: colors.neon.green,
  },
  topicChipText: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  topicChipTextActive: {
    color: colors.neon.green,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: spacing[20],
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[12],
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: spacing[4],
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: colors.background.primary, // Or transparent if HistoryCard handles bg
    borderRadius: 24,
    // padding: spacing[4], // HistoryCard has padding
    justifyContent: 'center',
  },
  closeButton: {
    alignSelf: 'center',
    marginTop: spacing[4],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  closeButtonText: {
    color: colors.foreground.primary,
    fontWeight: '600',
  },
})
