import React, { useMemo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { vocabularyData } from '@/data/vocabulary';
import { ProgressRing } from '@/components/progress-ring';

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { sessionLogs, wordProgress, reviewWeakWords } = useAppStore();

  const lastSession = sessionLogs[sessionLogs.length - 1];

  const accuracy = lastSession && lastSession.totalReviewed > 0
    ? Math.round((lastSession.correctCount / lastSession.totalReviewed) * 100)
    : 0;

  const weakWords = useMemo(() => {
    if (!lastSession) return [];
    return lastSession.weakWords
      .map((id) => vocabularyData.find((w) => w.id === id))
      .filter(Boolean);
  }, [lastSession]);

  const newlyMastered = useMemo(() => {
    if (!lastSession) return 0;
    // Count words that were mastered during this session
    return Object.values(wordProgress).filter(
      (p) => p.masteryTier === 'mastered' && p.correctStreak === 5
    ).length;
  }, [wordProgress, lastSession]);

  const handleReviewWeak = () => {
    if (lastSession && lastSession.weakWords.length > 0) {
      reviewWeakWords(lastSession.weakWords);
      router.push('/(tabs)/session');
    }
  };

  if (!lastSession) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <Text style={{ color: Colors.textSecondary, fontSize: 16, fontFamily: Fonts.regular }}>
          No session results to show.
        </Text>
        <Pressable
          onPress={() => router.push('/(tabs)')}
          style={{
            marginTop: 20,
            backgroundColor: Colors.surface,
            paddingVertical: 14,
            paddingHorizontal: 32,
            borderRadius: 12,
            borderCurve: 'continuous',
          }}
        >
          <Text style={{ color: Colors.textPrimary, fontSize: 16, fontFamily: Fonts.medium }}>
            Back to Home
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 24,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 20,
        alignItems: 'center',
      }}
    >
      {/* Header */}
      <Text style={{ color: Colors.textPrimary, fontSize: 28, fontFamily: Fonts.bold, marginBottom: 24 }}>
        Session Summary
      </Text>

      {/* Accuracy Ring */}
      <ProgressRing
        size={160}
        strokeWidth={12}
        progress={accuracy / 100}
        color={accuracy >= 80 ? Colors.success : accuracy >= 50 ? Colors.accent : Colors.error}
        label="Accuracy"
        value={`${accuracy}%`}
        backgroundColor={Colors.surfaceLight}
      />

      {/* Stats */}
      <View style={{ flexDirection: 'row', gap: 40, marginTop: 28, marginBottom: 28 }}>
        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 24,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
          >
            {lastSession.totalReviewed}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            Total Reviewed
          </Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 24,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
          >
            {newlyMastered}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            New Words Learned
          </Text>
        </View>
      </View>

      {/* Weak Words */}
      {weakWords.length > 0 && (
        <View
          style={{
            backgroundColor: Colors.surface,
            borderRadius: 16,
            borderCurve: 'continuous',
            padding: 16,
            width: '100%',
            marginBottom: 20,
          }}
        >
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 16,
              fontFamily: Fonts.bold,
              marginBottom: 12,
            }}
          >
            Weak Words
          </Text>
          {weakWords.map((word, idx) =>
            word ? (
              <View
                key={word.id}
                style={{
                  paddingVertical: 8,
                  borderBottomWidth: idx < weakWords.length - 1 ? 0.5 : 0,
                  borderBottomColor: Colors.border,
                }}
              >
                <Text style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.regular }}>
                  {idx + 1}. {word.simplified} ({word.pinyin}) - {word.english}
                </Text>
              </View>
            ) : null
          )}
        </View>
      )}

      {/* Buttons */}
      {weakWords.length > 0 && (
        <Pressable
          onPress={handleReviewWeak}
          style={({ pressed }) => ({
            backgroundColor: Colors.primary,
            paddingVertical: 16,
            borderRadius: 14,
            borderCurve: 'continuous',
            alignItems: 'center',
            width: '100%',
            marginBottom: 12,
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <Text style={{ color: '#FFF', fontSize: 16, fontFamily: Fonts.bold }}>
            Review Weak Words
          </Text>
        </Pressable>
      )}

      <Pressable
        onPress={() => router.push('/(tabs)')}
        style={({ pressed }) => ({
          backgroundColor: Colors.surface,
          paddingVertical: 16,
          borderRadius: 14,
          borderCurve: 'continuous',
          alignItems: 'center',
          width: '100%',
          opacity: pressed ? 0.9 : 1,
        })}
      >
        <Text style={{ color: Colors.textPrimary, fontSize: 16, fontFamily: Fonts.semiBold }}>
          Continue
        </Text>
      </Pressable>

      {/* Mastery gained */}
      {newlyMastered > 0 && (
        <Text
          style={{
            color: Colors.success,
            fontSize: 14,
            fontFamily: Fonts.semiBold,
            marginTop: 16,
          }}
        >
          Mastery Gained: +{newlyMastered} words
        </Text>
      )}
    </ScrollView>
  );
}
