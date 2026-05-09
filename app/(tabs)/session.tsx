import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { vocabularyData } from '@/data/vocabulary';
import { QuizCard } from '@/components/quiz-card';

export default function SessionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    session,
    settings,
    getCurrentQuestion,
    answerQuestion,
    getNextQuestion,
    endSession,
    startSession,
  } = useAppStore();

  const currentQuestion = getCurrentQuestion();
  const currentWord = currentQuestion
    ? vocabularyData.find((w) => w.id === currentQuestion.wordId)
    : null;

  const progress = session.queue.length > 0 ? (session.currentIndex + 1) / session.queue.length : 0;
  const remaining = Math.max(0, session.queue.length - session.currentIndex - 1);

  const handleAnswer = useCallback(
    (correct: boolean) => {
      answerQuestion(correct);
      // Move to next after delay
      setTimeout(() => {
        if (session.currentIndex >= session.queue.length - 1) {
          endSession();
          router.push('/results');
        } else {
          getNextQuestion();
        }
      }, 300);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session.currentIndex, session.queue.length]
  );

  // Empty state when no session active
  if (!session.isActive || !currentQuestion || !currentWord) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background,
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            backgroundColor: Colors.surface,
            borderRadius: 20,
            borderCurve: 'continuous',
            padding: 40,
            alignItems: 'center',
            gap: 16,
          }}
        >
          <Text style={{ fontSize: 48 }}>📚</Text>
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 20,
              fontFamily: Fonts.bold,
              textAlign: 'center',
            }}
          >
            No Active Session
          </Text>
          <Text
            style={{
              color: Colors.textSecondary,
              fontSize: 14,
              fontFamily: Fonts.regular,
              textAlign: 'center',
              maxWidth: 260,
            }}
          >
            Start a study session from the home screen to begin reviewing your vocabulary.
          </Text>
          <Pressable
            onPress={() => {
              startSession();
            }}
            style={({ pressed }) => ({
              backgroundColor: Colors.primary,
              paddingVertical: 14,
              paddingHorizontal: 32,
              borderRadius: 12,
              borderCurve: 'continuous',
              marginTop: 8,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <Text style={{ color: '#FFF', fontSize: 16, fontFamily: Fonts.semiBold }}>
              Start Session
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.background, paddingTop: insets.top }}>
      {/* Top bar */}
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 }}>
        {/* Progress bar */}
        <View
          style={{
            height: 4,
            backgroundColor: Colors.surfaceLight,
            borderRadius: 2,
            overflow: 'hidden',
            marginBottom: 12,
          }}
        >
          <View
            style={{
              height: '100%',
              width: `${progress * 100}%`,
              backgroundColor: Colors.primary,
              borderRadius: 2,
            }}
          />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pressable onPress={() => { endSession(); router.back(); }}>
            <Text style={{ color: Colors.textSecondary, fontSize: 14, fontFamily: Fonts.medium }}>
              ✕ End
            </Text>
          </Pressable>
          <Text
            style={{
              color: Colors.textSecondary,
              fontSize: 14,
              fontFamily: Fonts.medium,
              fontVariant: ['tabular-nums'],
            }}
          >
            {session.currentIndex + 1}/{session.queue.length}
          </Text>
        </View>
      </View>

      {/* Quiz Card */}
      <QuizCard
        key={`${currentQuestion.wordId}-${currentQuestion.attemptCount}-${session.currentIndex}`}
        item={currentQuestion}
        word={currentWord}
        showPinyin={settings.showPinyinDuringQuestion}
        onAnswer={handleAnswer}
      />

      {/* Bottom info */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 16,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: Colors.textSecondary, fontSize: 13, fontFamily: Fonts.regular }}>
          {remaining} reviews remaining
        </Text>
      </View>
    </View>
  );
}
