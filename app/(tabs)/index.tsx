import React, { useEffect } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { ProgressRing } from '@/components/progress-ring';
import { PerformanceChart } from '@/components/performance-chart';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    initializeProgress,
    getDueCount,
    getMasteryStats,
    getOverallAccuracy,
    currentStreak,
    getLast7DaysPerformance,
    startSession,
  } = useAppStore();

  useEffect(() => {
    initializeProgress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dueCount = getDueCount();
  const stats = getMasteryStats();
  const accuracy = getOverallAccuracy();
  const performanceData = getLast7DaysPerformance();
  const totalWords = stats.newCount + stats.learningCount + stats.masteredCount;

  const handleStartSession = () => {
    startSession();
    router.push('/(tabs)/session');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 24, paddingHorizontal: 20 }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View
            style={{
              backgroundColor: Colors.primary,
              width: 36,
              height: 36,
              borderRadius: 10,
              borderCurve: 'continuous',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '800' }}>汉</Text>
          </View>
          <Text style={{ color: Colors.textPrimary, fontSize: 18, fontFamily: Fonts.bold }}>
            MandarinMind
          </Text>
        </View>
        <Pressable onPress={() => router.push('/settings')}>
          <Ionicons name="settings-outline" size={22} color={Colors.textSecondary} />
        </Pressable>
      </View>

      {/* Greeting */}
      <Text
        style={{
          color: Colors.textPrimary,
          fontSize: 28,
          fontFamily: Fonts.bold,
          marginBottom: 24,
        }}
      >
        Hi, Alex!
      </Text>

      {/* Due Count Ring */}
      <View style={{ alignItems: 'center', marginBottom: 12 }}>
        <ProgressRing
          size={140}
          strokeWidth={10}
          progress={Math.min(dueCount / (totalWords || 1), 1)}
          color={Colors.primary}
          label=""
          value={dueCount}
          backgroundColor={Colors.surfaceLight}
        />
        <Text
          style={{
            color: Colors.primary,
            fontSize: 14,
            fontFamily: Fonts.bold,
            marginTop: -4,
          }}
        >
          DUE
        </Text>
        <Text
          style={{
            color: Colors.textSecondary,
            fontSize: 13,
            fontFamily: Fonts.regular,
            marginTop: 4,
          }}
        >
          {"Today's reviews"}
        </Text>
      </View>

      {/* Start Session Button */}
      <Pressable
        onPress={handleStartSession}
        style={({ pressed }) => ({
          backgroundColor: Colors.primary,
          paddingVertical: 16,
          borderRadius: 14,
          borderCurve: 'continuous',
          alignItems: 'center',
          marginVertical: 20,
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}
      >
        <Text style={{ color: '#FFF', fontSize: 17, fontFamily: Fonts.bold }}>
          Start Session
        </Text>
      </Pressable>

      {/* Stats Row */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
          paddingVertical: 16,
          marginBottom: 20,
        }}
      >
        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 16,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
            selectable
          >
            {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            Streak
          </Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 16,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
            selectable
          >
            {stats.masteredCount} words
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            Mastered
          </Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 16,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
            selectable
          >
            {accuracy}%
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            Accuracy
          </Text>
        </View>
      </View>

      {/* Mastery Progress Rings */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
          marginBottom: 24,
        }}
      >
        <ProgressRing
          size={72}
          strokeWidth={6}
          progress={totalWords > 0 ? stats.newCount / totalWords : 0}
          color={Colors.accent}
          label="New"
          value={stats.newCount}
          backgroundColor={Colors.surfaceLight}
        />
        <ProgressRing
          size={72}
          strokeWidth={6}
          progress={totalWords > 0 ? stats.learningCount / totalWords : 0}
          color="#FFA726"
          label="Learning"
          value={stats.learningCount}
          backgroundColor={Colors.surfaceLight}
        />
        <ProgressRing
          size={72}
          strokeWidth={6}
          progress={totalWords > 0 ? stats.masteredCount / totalWords : 0}
          color={Colors.success}
          label="Mastered"
          value={stats.masteredCount}
          backgroundColor={Colors.surfaceLight}
        />
      </View>

      {/* Performance Chart */}
      <PerformanceChart data={performanceData} />
    </ScrollView>
  );
}
