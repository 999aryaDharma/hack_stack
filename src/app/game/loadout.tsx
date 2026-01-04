import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ArrowLeft, Play } from 'lucide-react-native'
import { colors, spacing, textStyles } from '@/core/theme'
import { Loadout, Difficulty } from '@/types'
import { LANGUAGES, getLanguageTopics } from '@/constants/languages'
import { SESSION_CONFIG } from '@/constants/config'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useStore } from '@/store/slices'

export default function LoadoutScreen() {
  const router = useRouter()
  const setLoadout = useStore((state) => state.setLoadout)

  const [selectedLanguage, setSelectedLanguage] = useState('javascript')
  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('mixed')
  const [sessionLength, setSessionLength] = useState<number>(SESSION_CONFIG.DEFAULT_SESSION_LENGTH)

  const availableTopics = getLanguageTopics(selectedLanguage)

  const handleTopicToggle = (topic: string): void => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    )
  }

  const handleStartSession = (): void => {
    const loadout: Loadout = {
      language: selectedLanguage,
      topics: selectedTopics.length > 0 ? selectedTopics : availableTopics,
      difficulty: selectedDifficulty,
      sessionLength,
    }

    setLoadout(loadout)
    router.push('/game/swipe')
  }

  const isValid = selectedLanguage && sessionLength > 0

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.foreground.primary} />
          </Pressable>
          <Text style={textStyles.displayTitle}>Loadout</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Languages */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Language</Text>
          <View style={styles.grid}>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.id}
                style={[styles.languageCard, selectedLanguage === lang.id && styles.selectedCard]}
                onPress={() => {
                  setSelectedLanguage(lang.id)
                  setSelectedTopics([])
                }}
              >
                <Text style={styles.languageIcon}>{lang.icon}</Text>
                <Text style={styles.languageName}>{lang.name}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Topics */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Topics (optional)</Text>
          <Text style={styles.sectionHint}>Leave empty for all topics</Text>
          <View style={styles.topicGrid}>
            {availableTopics.map((topic) => (
              <Pressable
                key={topic}
                style={[styles.topicChip, selectedTopics.includes(topic) && styles.selectedChip]}
                onPress={() => handleTopicToggle(topic)}
              >
                <Text
                  style={[
                    styles.topicText,
                    selectedTopics.includes(topic) && styles.selectedTopicText,
                  ]}
                >
                  {topic}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Difficulty */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Difficulty</Text>
          <View style={styles.difficultyRow}>
            {(['easy', 'mixed', 'hard'] as const).map((diff) => (
              <Pressable
                key={diff}
                style={[
                  styles.difficultyButton,
                  selectedDifficulty === diff && styles.selectedDifficulty,
                ]}
                onPress={() => setSelectedDifficulty(diff)}
              >
                <Text
                  style={[
                    styles.difficultyText,
                    selectedDifficulty === diff && styles.selectedDifficultyText,
                  ]}
                >
                  {diff.charAt(0).toUpperCase() + diff.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Session Length */}
        <View style={styles.section}>
          <Text style={textStyles.displaySubtitle}>Session Length</Text>
          <View style={styles.lengthRow}>
            {SESSION_CONFIG.SESSION_LENGTH_OPTIONS.map((length) => (
              <Pressable
                key={length}
                style={[styles.lengthButton, sessionLength === length && styles.selectedLength]}
                onPress={() => setSessionLength(length)}
              >
                <Text
                  style={[styles.lengthText, sessionLength === length && styles.selectedLengthText]}
                >
                  {length}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summary}>
          <Badge label={selectedLanguage} color="blue" />
          <Badge label={selectedDifficulty} color="yellow" />
          <Badge label={`${sessionLength} cards`} color="green" />
        </View>
      </ScrollView>

      {/* Fixed Bottom Button */}
      <View style={styles.bottomContainer}>
        <Button
          title="Start Session"
          onPress={handleStartSession}
          disabled={!isValid}
          icon={<Play size={20} color={colors.background.primary} />}
          style={{ width: '100%' }}
        />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[20],
    gap: spacing[6],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: spacing[2],
  },
  section: {
    gap: spacing[3],
  },
  sectionHint: {
    fontSize: 12,
    color: colors.foreground.tertiary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  },
  languageCard: {
    width: '48%',
    backgroundColor: colors.background.secondary,
    padding: spacing[4],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing[2],
  },
  selectedCard: {
    borderColor: colors.neon.blue,
    backgroundColor: `${colors.neon.blue}10`,
  },
  languageIcon: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.foreground.primary,
  },
  languageName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground.primary,
  },
  topicGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  topicChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: 9999,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectedChip: {
    backgroundColor: `${colors.neon.green}10`,
    borderColor: colors.neon.green,
  },
  topicText: {
    fontSize: 12,
    color: colors.foreground.secondary,
  },
  selectedTopicText: {
    color: colors.neon.green,
    fontWeight: '600',
  },
  difficultyRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  selectedDifficulty: {
    backgroundColor: `${colors.neon.yellow}10`,
    borderColor: colors.neon.yellow,
  },
  difficultyText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground.secondary,
  },
  selectedDifficultyText: {
    color: colors.neon.yellow,
  },
  lengthRow: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  lengthButton: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  selectedLength: {
    backgroundColor: `${colors.neon.green}10`,
    borderColor: colors.neon.green,
  },
  lengthText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.foreground.secondary,
  },
  selectedLengthText: {
    color: colors.neon.green,
  },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
    padding: spacing[4],
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing[4],
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
})
