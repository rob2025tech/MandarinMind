import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import Animated, {
  FadeIn,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { VocabularyItem, ReviewQueueItem } from '@/store/types';
import { vocabularyData } from '@/data/vocabulary';

interface QuizCardProps {
  item: ReviewQueueItem;
  word: VocabularyItem;
  showPinyin: boolean;
  onAnswer: (correct: boolean) => void;
}

function getDistractors(correctWord: VocabularyItem, direction: string): string[] {
  const pool = vocabularyData.filter((w) => w.id !== correctWord.id);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);

  return shuffled.slice(0, 3).map((w) => {
    switch (direction) {
      case 'char_to_meaning':
        return w.english;
      case 'meaning_to_char':
        return w.simplified;
      case 'char_to_pinyin':
        return w.pinyin;
      case 'pinyin_to_char':
        return w.simplified;
      default:
        return w.english;
    }
  });
}

function getCorrectAnswer(word: VocabularyItem, direction: string): string {
  switch (direction) {
    case 'char_to_meaning':
      return word.english;
    case 'meaning_to_char':
      return word.simplified;
    case 'char_to_pinyin':
      return word.pinyin;
    case 'pinyin_to_char':
      return word.simplified;
    default:
      return word.english;
  }
}

function getPrompt(word: VocabularyItem, direction: string): string {
  switch (direction) {
    case 'char_to_meaning':
    case 'char_to_pinyin':
      return word.simplified;
    case 'meaning_to_char':
      return word.english;
    case 'pinyin_to_char':
      return word.pinyin;
    default:
      return word.simplified;
  }
}

function getDirectionLabel(direction: string): string {
  switch (direction) {
    case 'char_to_meaning':
      return 'Character → Meaning';
    case 'meaning_to_char':
      return 'Meaning → Character';
    case 'char_to_pinyin':
      return 'Character → Pinyin';
    case 'pinyin_to_char':
      return 'Pinyin → Character';
    default:
      return '';
  }
}

export function QuizCard({ item, word, showPinyin, onAnswer }: QuizCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [typingInput, setTypingInput] = useState('');
  const [options, setOptions] = useState<string[]>([]);

  const correctAnswer = getCorrectAnswer(word, item.quizDirection);
  const prompt = getPrompt(word, item.quizDirection);
  const directionLabel = getDirectionLabel(item.quizDirection);
  const isCharPrompt = item.quizDirection === 'char_to_meaning' || item.quizDirection === 'char_to_pinyin';
  const isPinyinPrompt = item.quizDirection === 'pinyin_to_char';

  useEffect(() => {
    if (item.quizType === 'multiple_choice') {
      const distractors = getDistractors(word, item.quizDirection);
      const allOptions = [correctAnswer, ...distractors].sort(() => Math.random() - 0.5);
      setOptions(allOptions);
    }
    setSelectedAnswer(null);
    setIsRevealed(false);
    setTypingInput('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.wordId, item.quizDirection, item.attemptCount]);

  const handleSelectOption = (option: string) => {
    if (isRevealed) return;
    setSelectedAnswer(option);
    setIsRevealed(true);
    const isCorrect = option === correctAnswer;
    setTimeout(() => onAnswer(isCorrect), 1200);
  };

  const handleSubmitTyping = () => {
    if (isRevealed) return;
    setIsRevealed(true);
    // Normalize: remove tone marks for comparison, accept tone numbers
    const normalizedInput = typingInput.trim().toLowerCase();
    const normalizedCorrect = correctAnswer.toLowerCase();
    const isCorrect =
      normalizedInput === normalizedCorrect ||
      normalizedInput.replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g, (c) => {
        const map: Record<string, string> = {
          ā: 'a', á: 'a', ǎ: 'a', à: 'a',
          ē: 'e', é: 'e', ě: 'e', è: 'e',
          ī: 'i', í: 'i', ǐ: 'i', ì: 'i',
          ō: 'o', ó: 'o', ǒ: 'o', ò: 'o',
          ū: 'u', ú: 'u', ǔ: 'u', ù: 'u',
          ǖ: 'v', ǘ: 'v', ǚ: 'v', ǜ: 'v',
        };
        return map[c] || c;
      }) === normalizedCorrect.replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g, (c) => {
        const map: Record<string, string> = {
          ā: 'a', á: 'a', ǎ: 'a', à: 'a',
          ē: 'e', é: 'e', ě: 'e', è: 'e',
          ī: 'i', í: 'i', ǐ: 'i', ì: 'i',
          ō: 'o', ó: 'o', ǒ: 'o', ò: 'o',
          ū: 'u', ú: 'u', ǔ: 'u', ù: 'u',
          ǖ: 'v', ǘ: 'v', ǚ: 'v', ǜ: 'v',
        };
        return map[c] || c;
      });
    setTimeout(() => onAnswer(isCorrect), 1200);
  };

  const getOptionStyle = (option: string) => {
    if (!isRevealed) {
      return {
        backgroundColor: Colors.surfaceLight,
        borderColor: Colors.border,
      };
    }
    if (option === correctAnswer) {
      return {
        backgroundColor: 'rgba(76, 175, 80, 0.15)',
        borderColor: Colors.success,
      };
    }
    if (option === selectedAnswer && option !== correctAnswer) {
      return {
        backgroundColor: 'rgba(244, 67, 54, 0.15)',
        borderColor: Colors.error,
      };
    }
    return {
      backgroundColor: Colors.surfaceLight,
      borderColor: Colors.border,
    };
  };

  return (
    <Animated.View
      entering={SlideInRight.duration(300)}
      exiting={SlideOutLeft.duration(200)}
      style={{ flex: 1, padding: 20, justifyContent: 'center' }}
    >
      {/* Direction Label */}
      <View
        style={{
          backgroundColor: Colors.surface,
          alignSelf: 'center',
          paddingHorizontal: 16,
          paddingVertical: 8,
          borderRadius: 20,
          borderCurve: 'continuous',
          marginBottom: 24,
        }}
      >
        <Text style={{ color: Colors.textSecondary, fontSize: 13, fontFamily: Fonts.medium }}>
          {directionLabel}
        </Text>
      </View>

      {/* Prompt */}
      <View style={{ alignItems: 'center', marginBottom: 32 }}>
        <Text
          selectable
          style={{
            fontSize: isCharPrompt ? 80 : isPinyinPrompt ? 36 : 22,
            color: Colors.textPrimary,
            fontFamily: isCharPrompt ? undefined : Fonts.semiBold,
            textAlign: 'center',
            lineHeight: isCharPrompt ? 96 : isPinyinPrompt ? 44 : 32,
          }}
        >
          {prompt}
        </Text>
        {/* Show pinyin below character if enabled */}
        {showPinyin && isCharPrompt && (
          <Text
            style={{
              fontSize: 20,
              color: Colors.accent,
              fontFamily: Fonts.regular,
              marginTop: 8,
            }}
          >
            {word.pinyin}
          </Text>
        )}
        {/* After reveal, show pinyin */}
        {isRevealed && isCharPrompt && !showPinyin && (
          <Animated.Text
            entering={FadeIn.duration(300)}
            style={{
              fontSize: 20,
              color: Colors.accent,
              fontFamily: Fonts.regular,
              marginTop: 8,
            }}
          >
            {word.pinyin}
          </Animated.Text>
        )}
      </View>

      {/* Feedback overlay */}
      {isRevealed && (
        <Animated.View
          entering={FadeIn.duration(200)}
          style={{
            alignSelf: 'center',
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 12,
            borderCurve: 'continuous',
            backgroundColor:
              selectedAnswer === correctAnswer || (!selectedAnswer && typingInput.trim().toLowerCase() === correctAnswer.toLowerCase())
                ? Colors.success
                : Colors.error,
            marginBottom: 16,
          }}
        >
          <Text style={{ color: '#FFF', fontSize: 16, fontFamily: Fonts.bold }}>
            {selectedAnswer === correctAnswer ? '✓ Correct!' : '✗ Incorrect'}
          </Text>
        </Animated.View>
      )}

      {/* Multiple choice options */}
      {item.quizType === 'multiple_choice' && (
        <View style={{ gap: 12 }}>
          {options.map((option, index) => {
            const optionStyle = getOptionStyle(option);
            return (
              <Pressable
                key={`${option}-${index}`}
                onPress={() => handleSelectOption(option)}
                disabled={isRevealed}
                style={{
                  ...optionStyle,
                  paddingVertical: 14,
                  paddingHorizontal: 20,
                  borderRadius: 12,
                  borderCurve: 'continuous',
                  borderWidth: 1.5,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Text
                  style={{
                    color: Colors.textPrimary,
                    fontSize: 16,
                    fontFamily: Fonts.medium,
                    flex: 1,
                  }}
                >
                  {String.fromCharCode(65 + index)}. {option}
                </Text>
                {isRevealed && option === correctAnswer && (
                  <Text style={{ color: Colors.success, fontSize: 18 }}>✓</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Typing input */}
      {item.quizType === 'typing' && (
        <View style={{ gap: 12 }}>
          <TextInput
            value={typingInput}
            onChangeText={setTypingInput}
            placeholder="Type pinyin here..."
            placeholderTextColor={Colors.textMuted}
            editable={!isRevealed}
            onSubmitEditing={handleSubmitTyping}
            autoCapitalize="none"
            autoCorrect={false}
            style={{
              backgroundColor: Colors.surfaceLight,
              borderColor: isRevealed
                ? typingInput.trim().toLowerCase() === correctAnswer.toLowerCase()
                  ? Colors.success
                  : Colors.error
                : Colors.border,
              borderWidth: 1.5,
              borderRadius: 12,
              borderCurve: 'continuous',
              paddingVertical: 14,
              paddingHorizontal: 20,
              color: Colors.textPrimary,
              fontSize: 18,
              fontFamily: Fonts.regular,
            }}
          />
          {!isRevealed && (
            <Pressable
              onPress={handleSubmitTyping}
              style={{
                backgroundColor: Colors.primary,
                paddingVertical: 14,
                borderRadius: 12,
                borderCurve: 'continuous',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFF', fontSize: 16, fontFamily: Fonts.semiBold }}>
                Check Answer
              </Text>
            </Pressable>
          )}
          {isRevealed && (
            <Animated.View entering={FadeIn}>
              <Text
                style={{
                  color: Colors.textSecondary,
                  fontSize: 14,
                  fontFamily: Fonts.regular,
                  textAlign: 'center',
                }}
              >
                Correct answer: <Text style={{ color: Colors.accent }}>{correctAnswer}</Text>
              </Text>
            </Animated.View>
          )}
        </View>
      )}
    </Animated.View>
  );
}
