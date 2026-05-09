import React from 'react';
import { View, Text, Pressable, ScrollView, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Fonts } from '@/constants/Typography';
import { useAppStore } from '@/store/useAppStore';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { settings, updateSettings, resetProgress } = useAppStore();

  const handleReset = () => {
    if (typeof window !== 'undefined' && window.confirm) {
      if (window.confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
        resetProgress();
      }
    } else {
      Alert.alert(
        'Reset Progress',
        'Are you sure you want to reset all progress? This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Reset', style: 'destructive', onPress: () => resetProgress() },
        ]
      );
    }
  };

  const goalOptions = [10, 15, 20, 30, 50, 75, 100];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: Colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 20,
      }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </Pressable>
        <Text style={{ color: Colors.textPrimary, fontSize: 24, fontFamily: Fonts.bold }}>
          Settings
        </Text>
      </View>

      {/* Daily Goal */}
      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 16,
          borderCurve: 'continuous',
          padding: 16,
          marginBottom: 16,
        }}
      >
        <Text style={{ color: Colors.textPrimary, fontSize: 16, fontFamily: Fonts.semiBold, marginBottom: 4 }}>
          Daily Review Goal
        </Text>
        <Text style={{ color: Colors.textSecondary, fontSize: 13, fontFamily: Fonts.regular, marginBottom: 14 }}>
          How many words to review per session
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {goalOptions.map((goal) => (
              <Pressable
                key={goal}
                onPress={() => {
                  updateSettings({ dailyGoal: goal });
                }}
                style={{
                  backgroundColor: settings.dailyGoal === goal ? Colors.primary : Colors.surfaceLight,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 10,
                  borderCurve: 'continuous',
                  minWidth: 48,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    color: settings.dailyGoal === goal ? '#FFF' : Colors.textSecondary,
                    fontSize: 14,
                    fontFamily: Fonts.semiBold,
                  }}
                >
                  {goal}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Quiz Settings */}
      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 16,
          borderCurve: 'continuous',
          padding: 16,
          marginBottom: 16,
          gap: 16,
        }}
      >
        <Text style={{ color: Colors.textPrimary, fontSize: 16, fontFamily: Fonts.semiBold }}>
          Quiz Options
        </Text>

        {/* Typing mode */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.medium }}>
              Typing Mode
            </Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
              Type pinyin instead of multiple choice
            </Text>
          </View>
          <Switch
            value={settings.typingModeEnabled}
            onValueChange={(val) => updateSettings({ typingModeEnabled: val })}
            trackColor={{ false: Colors.surfaceLight, true: Colors.primary }}
            thumbColor="#FFF"
          />
        </View>

        {/* Show pinyin */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: Colors.textPrimary, fontSize: 14, fontFamily: Fonts.medium }}>
              Show Pinyin During Question
            </Text>
            <Text style={{ color: Colors.textSecondary, fontSize: 12, fontFamily: Fonts.regular }}>
              Display pinyin below character prompts
            </Text>
          </View>
          <Switch
            value={settings.showPinyinDuringQuestion}
            onValueChange={(val) => updateSettings({ showPinyinDuringQuestion: val })}
            trackColor={{ false: Colors.surfaceLight, true: Colors.primary }}
            thumbColor="#FFF"
          />
        </View>
      </View>

      {/* Danger Zone */}
      <View
        style={{
          backgroundColor: Colors.surface,
          borderRadius: 16,
          borderCurve: 'continuous',
          padding: 16,
          marginBottom: 16,
        }}
      >
        <Text style={{ color: Colors.textPrimary, fontSize: 16, fontFamily: Fonts.semiBold, marginBottom: 12 }}>
          Data
        </Text>
        <Pressable
          onPress={handleReset}
          style={({ pressed }) => ({
            backgroundColor: 'rgba(244, 67, 54, 0.1)',
            borderWidth: 1,
            borderColor: Colors.error,
            paddingVertical: 14,
            borderRadius: 12,
            borderCurve: 'continuous',
            alignItems: 'center',
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Text style={{ color: Colors.error, fontSize: 15, fontFamily: Fonts.semiBold }}>
            Reset All Progress
          </Text>
        </Pressable>
      </View>

      {/* App Info */}
      <View style={{ alignItems: 'center', marginTop: 20 }}>
        <Text style={{ color: Colors.textMuted, fontSize: 12, fontFamily: Fonts.regular }}>
          MandarinMind v1.0.0
        </Text>
        <Text style={{ color: Colors.textMuted, fontSize: 11, fontFamily: Fonts.regular, marginTop: 4 }}>
          160 vocabulary words • SM-2 algorithm
        </Text>
      </View>
    </ScrollView>
  );
}
