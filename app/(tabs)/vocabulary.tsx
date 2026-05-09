import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { vocabularyData } from '@/data/vocabulary';
import { WordProgress } from '@/store/types';

type FilterType = 'all' | 'due' | 'weak' | 'mastered';
type SortType = 'frequency' | 'due' | 'difficulty';

function getMasteryColor(tier: string): string {
  switch (tier) {
    case 'mastered':
      return Colors.success;
    case 'learning':
      return Colors.accent;
    default:
      return Colors.primary;
  }
}

export default function VocabularyScreen() {
  const insets = useSafeAreaInsets();
  const { wordProgress, getWeakWords } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('frequency');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const weakWordIds = useMemo(() => getWeakWords(), [wordProgress]);

  const filteredWords = useMemo(() => {
    let words = vocabularyData.filter((w) => {
      const matchesSearch =
        searchQuery === '' ||
        w.simplified.includes(searchQuery) ||
        w.pinyin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.english.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });

    switch (filter) {
      case 'due':
        words = words.filter((w) => {
          const prog = wordProgress[w.id];
          return !prog || prog.nextReviewTime <= Date.now() || prog.masteryTier === 'new';
        });
        break;
      case 'weak':
        words = words.filter((w) => weakWordIds.includes(w.id));
        break;
      case 'mastered':
        words = words.filter((w) => wordProgress[w.id]?.masteryTier === 'mastered');
        break;
    }

    switch (sortBy) {
      case 'frequency':
        words.sort((a, b) => a.frequencyRank - b.frequencyRank);
        break;
      case 'due':
        words.sort((a, b) => {
          const progA = wordProgress[a.id];
          const progB = wordProgress[b.id];
          return (progA?.nextReviewTime || 0) - (progB?.nextReviewTime || 0);
        });
        break;
      case 'difficulty':
        words.sort((a, b) => {
          const progA = wordProgress[a.id];
          const progB = wordProgress[b.id];
          const accA = progA?.accuracyHistory.length
            ? progA.accuracyHistory.filter(Boolean).length / progA.accuracyHistory.length
            : 1;
          const accB = progB?.accuracyHistory.length
            ? progB.accuracyHistory.filter(Boolean).length / progB.accuracyHistory.length
            : 1;
          return accA - accB;
        });
        break;
    }

    return words;
  }, [searchQuery, filter, sortBy, wordProgress, weakWordIds]);

  const getNextReviewText = (prog: WordProgress | undefined): string => {
    if (!prog || prog.masteryTier === 'new') return 'Not started';
    const diff = prog.nextReviewTime - Date.now();
    if (diff <= 0) return 'Due now';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 24) return `In ${hours}h`;
    const days = Math.floor(hours / 24);
    return days === 1 ? 'Tomorrow' : `In ${days} days`;
  };

  const getAccuracyPercent = (prog: WordProgress | undefined): string => {
    if (!prog || prog.accuracyHistory.length === 0) return '—';
    const correct = prog.accuracyHistory.filter(Boolean).length;
    return `${Math.round((correct / prog.accuracyHistory.length) * 100)}%`;
  };

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'due', label: 'Due Now' },
    { key: 'weak', label: 'Weak' },
    { key: 'mastered', label: 'Mastered' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, paddingTop: insets.top + 12 }}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
        <Text style={{ color: Colors.textPrimary, fontSize: 28, fontFamily: Fonts.bold, marginBottom: 16 }}>
          Vocabulary
        </Text>

        {/* Search + Controls */}
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: Colors.surface,
              borderRadius: 12,
              borderCurve: 'continuous',
              paddingHorizontal: 12,
              gap: 8,
            }}
          >
            <Ionicons name="search" size={18} color={Colors.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search words..."
              placeholderTextColor={Colors.textMuted}
              style={{
                flex: 1,
                color: Colors.textPrimary,
                fontSize: 15,
                fontFamily: Fonts.regular,
                paddingVertical: 12,
              }}
            />
          </View>
          <Pressable
            onPress={() => setShowFilters(!showFilters)}
            style={{
              backgroundColor: Colors.surface,
              padding: 12,
              borderRadius: 12,
              borderCurve: 'continuous',
            }}
          >
            <Ionicons name="filter" size={18} color={Colors.textSecondary} />
          </Pressable>
        </View>

        {/* Filter chips */}
        {showFilters && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={{ marginTop: 12, gap: 10 }}
          >
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {filters.map((f) => (
                  <Pressable
                    key={f.key}
                    onPress={() => setFilter(f.key)}
                    style={{
                      backgroundColor: filter === f.key ? Colors.primary : Colors.surfaceLight,
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 20,
                      borderCurve: 'continuous',
                    }}
                  >
                    <Text
                      style={{
                        color: filter === f.key ? '#FFF' : Colors.textSecondary,
                        fontSize: 13,
                        fontFamily: Fonts.medium,
                      }}
                    >
                      {f.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {(['frequency', 'due', 'difficulty'] as SortType[]).map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => setSortBy(s)}
                    style={{
                      backgroundColor: sortBy === s ? Colors.accent : Colors.surfaceLight,
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 20,
                      borderCurve: 'continuous',
                    }}
                  >
                    <Text
                      style={{
                        color: sortBy === s ? '#000' : Colors.textSecondary,
                        fontSize: 13,
                        fontFamily: Fonts.medium,
                      }}
                    >
                      {s === 'frequency' ? 'Frequency' : s === 'due' ? 'Due Date' : 'Difficulty'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </Animated.View>
        )}
      </View>

      {/* Word List */}
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 10 }}
        showsVerticalScrollIndicator={false}
      >
        {filteredWords.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 36, marginBottom: 12 }}>🔍</Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 15, fontFamily: Fonts.regular }}>
              No words found
            </Text>
          </View>
        ) : (
          filteredWords.map((word, index) => {
            const prog = wordProgress[word.id];
            const tier = prog?.masteryTier || 'new';
            const isExpanded = expandedId === word.id;

            return (
              <Pressable
                key={word.id}
                onPress={() => setExpandedId(isExpanded ? null : word.id)}
                style={{
                  backgroundColor: Colors.surface,
                  borderRadius: 14,
                  borderCurve: 'continuous',
                  padding: 14,
                  borderLeftWidth: 3,
                  borderLeftColor: getMasteryColor(tier),
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                      <Text
                        style={{
                          color: Colors.textMuted,
                          fontSize: 12,
                          fontFamily: Fonts.regular,
                          fontVariant: ['tabular-nums'],
                        }}
                      >
                        {index + 1}.
                      </Text>
                      <Text selectable style={{ color: Colors.textPrimary, fontSize: 24 }}>
                        {word.simplified}
                      </Text>
                    </View>
                    <Text style={{ color: Colors.textSecondary, fontSize: 13, fontFamily: Fonts.regular, marginTop: 2 }}>
                      ({word.pinyin}) - {word.english}{' '}
                      <Text style={{ color: getMasteryColor(tier), fontFamily: Fonts.medium }}>
                        [{tier.charAt(0).toUpperCase() + tier.slice(1)}]
                      </Text>
                    </Text>
                  </View>
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={Colors.textSecondary}
                  />
                </View>

                {isExpanded && (
                  <Animated.View
                    entering={FadeIn.duration(200)}
                    style={{
                      marginTop: 12,
                      paddingTop: 12,
                      borderTopWidth: 0.5,
                      borderTopColor: Colors.border,
                      gap: 8,
                    }}
                  >
                    {word.exampleSentence && (
                      <View>
                        <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.semiBold }}>
                          Example:
                        </Text>
                        <Text selectable style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.regular }}>
                          {word.exampleSentence}
                        </Text>
                      </View>
                    )}
                    <View style={{ flexDirection: 'row', gap: 20 }}>
                      <View>
                        <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.semiBold }}>
                          Accuracy:
                        </Text>
                        <Text style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.medium }}>
                          {getAccuracyPercent(prog)}
                        </Text>
                      </View>
                      <View>
                        <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.semiBold }}>
                          Next Review:
                        </Text>
                        <Text style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.medium }}>
                          {getNextReviewText(prog)}
                        </Text>
                      </View>
                    </View>
                  </Animated.View>
                )}
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
