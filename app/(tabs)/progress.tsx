import React, { useMemo } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';
import { vocabularyData } from '@/data/vocabulary';
import { PerformanceChart } from '@/components/performance-chart';

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { sessionLogs, currentStreak, getMasteryStats, getOverallAccuracy, getWeakWords, getLast7DaysPerformance } =
    useAppStore();

  const stats = getMasteryStats();
  const accuracy = getOverallAccuracy();
  const weakWordIds = getWeakWords();
  const performanceData = getLast7DaysPerformance();
  const totalWords = stats.newCount + stats.learningCount + stats.masteredCount;
  const totalSessions = sessionLogs.length;
  const totalReviews = sessionLogs.reduce((sum, l) => sum + l.totalReviewed, 0);

  // Donut chart data
  const donutSize = 160;
  const donutStroke = 18;
  const radius = (donutSize - donutStroke) / 2;
  const circumference = radius * 2 * Math.PI;

  const masteredPct = totalWords > 0 ? stats.masteredCount / totalWords : 0;
  const learningPct = totalWords > 0 ? stats.learningCount / totalWords : 0;
  const newPct = totalWords > 0 ? stats.newCount / totalWords : 0;

  // Streak calendar (last 30 days)
  const streakDays = useMemo(() => {
    const days: { date: string; active: boolean }[] = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const hasSession = sessionLogs.some(
        (log) => new Date(log.date).toISOString().split('T')[0] === dateStr
      );
      days.push({ date: dateStr, active: hasSession });
    }
    return days;
  }, [sessionLogs]);

  const weakWords = useMemo(
    () => weakWordIds.map((id) => vocabularyData.find((w) => w.id === id)).filter(Boolean),
    [weakWordIds]
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 24, paddingHorizontal: 20 }}
    >
      <Text style={{ color: Colors.textPrimary, fontSize: 28, fontFamily: Fonts.bold, marginBottom: 24 }}>
        Progress
      </Text>

      {/* Donut Chart */}
      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 20,
          borderCurve: 'continuous',
          padding: 24,
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <Text style={{ color: Colors.textPrimary, fontSize: 16, fontFamily: Fonts.semiBold, marginBottom: 16 }}>
          Mastery Breakdown
        </Text>
        <View style={{ width: donutSize, height: donutSize, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={donutSize} height={donutSize} style={{ position: 'absolute' }}>
            {/* Background */}
            <Circle
              stroke={Colors.surfaceLight}
              fill="none"
              cx={donutSize / 2}
              cy={donutSize / 2}
              r={radius}
              strokeWidth={donutStroke}
            />
            {/* Mastered */}
            <Circle
              stroke={Colors.success}
              fill="none"
              cx={donutSize / 2}
              cy={donutSize / 2}
              r={radius}
              strokeWidth={donutStroke}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference - masteredPct * circumference}
              strokeLinecap="round"
              rotation="-90"
              origin={`${donutSize / 2}, ${donutSize / 2}`}
            />
            {/* Learning */}
            <Circle
              stroke={Colors.accent}
              fill="none"
              cx={donutSize / 2}
              cy={donutSize / 2}
              r={radius}
              strokeWidth={donutStroke}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference - learningPct * circumference}
              strokeLinecap="round"
              rotation={`${-90 + masteredPct * 360}`}
              origin={`${donutSize / 2}, ${donutSize / 2}`}
            />
            {/* New */}
            <Circle
              stroke={Colors.primary}
              fill="none"
              cx={donutSize / 2}
              cy={donutSize / 2}
              r={radius}
              strokeWidth={donutStroke}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference - newPct * circumference}
              strokeLinecap="round"
              rotation={`${-90 + (masteredPct + learningPct) * 360}`}
              origin={`${donutSize / 2}, ${donutSize / 2}`}
            />
          </Svg>
          <Text
            style={{
              color: Colors.textPrimary,
              fontSize: 24,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
          >
            {totalWords}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            words
          </Text>
        </View>

        {/* Legend */}
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.success }} />
            <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
              Mastered ({stats.masteredCount})
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.accent }} />
            <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
              Learning ({stats.learningCount})
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary }} />
            <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
              New ({stats.newCount})
            </Text>
          </View>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: Colors.surface,
            borderRadius: 14,
            borderCurve: 'continuous',
            padding: 16,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: Colors.primary,
              fontSize: 24,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
          >
            {currentStreak}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            Day Streak
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: Colors.surface,
            borderRadius: 14,
            borderCurve: 'continuous',
            padding: 16,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: Colors.accent,
              fontSize: 24,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
          >
            {totalSessions}
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            Sessions
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: Colors.surface,
            borderRadius: 14,
            borderCurve: 'continuous',
            padding: 16,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: Colors.success,
              fontSize: 24,
              fontFamily: Fonts.bold,
              fontVariant: ['tabular-nums'],
            }}
          >
            {accuracy}%
          </Text>
          <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
            Accuracy
          </Text>
        </View>
      </View>

      {/* Total reviews */}
      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 14,
          borderCurve: 'continuous',
          padding: 16,
          marginBottom: 16,
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Text style={{ color: Colors.textSecondary, fontSize: 14, fontFamily: Fonts.regular }}>
          Total Reviews
        </Text>
        <Text
          style={{
            color: Colors.textPrimary,
            fontSize: 14,
            fontFamily: Fonts.bold,
            fontVariant: ['tabular-nums'],
          }}
        >
          {totalReviews}
        </Text>
      </View>

      {/* Performance Chart */}
      <View style={{ marginBottom: 16 }}>
        <PerformanceChart data={performanceData} />
      </View>

      {/* Streak Calendar */}
      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 16,
          borderCurve: 'continuous',
          padding: 16,
          marginBottom: 16,
        }}
      >
        <Text style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 12 }}>
          Study Calendar (Last 30 Days)
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
          {streakDays.map((day, i) => (
            <View
              key={i}
              style={{
                width: 22,
                height: 22,
                borderRadius: 4,
                borderCurve: 'continuous',
                backgroundColor: day.active ? Colors.success : Colors.surfaceLight,
                opacity: day.active ? 1 : 0.5,
              }}
            />
          ))}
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
          }}
        >
          <Text style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.semiBold, marginBottom: 12 }}>
            Weak Words Spotlight
          </Text>
          {weakWords.slice(0, 5).map((word) =>
            word ? (
              <View
                key={word.id}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 8,
                  borderBottomWidth: 0.5,
                  borderBottomColor: Colors.border,
                }}
              >
                <Text selectable style={{ color: Colors.textPrimary, fontSize: 16 }}>
                  {word.simplified}
                </Text>
                <Text style={{ color: Colors.textSecondary, fontSize: 13, fontFamily: Fonts.regular }}>
                  {word.pinyin} - {word.english}
                </Text>
              </View>
            ) : null
          )}
        </View>
      )}

      {/* Empty state */}
      {totalSessions === 0 && (
        <View style={{ alignItems: 'center', paddingTop: 20 }}>
          <Text style={{ color: Colors.textSecondary, fontSize: 14, fontFamily: Fonts.regular, textAlign: 'center' }}>
            Complete your first session to see detailed progress stats!
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
