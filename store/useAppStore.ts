import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  WordProgress,
  ReviewQueueItem,
  SessionLog,
  AppSettings,
  QuizDirection,
  QuizType,
} from './types';
import { vocabularyData } from '@/data/vocabulary';

// SRS Algorithm constants
const DEFAULT_EASE_FACTOR = 2.5;
const MIN_EASE_FACTOR = 1.3;

const QUIZ_DIRECTIONS: QuizDirection[] = [
  'char_to_meaning',
  'meaning_to_char',
  'char_to_pinyin',
  'pinyin_to_char',
];

interface SessionState {
  isActive: boolean;
  queue: ReviewQueueItem[];
  currentIndex: number;
  results: { wordId: string; correct: boolean }[];
  startTime: number;
  sessionId: string;
}

interface AppState {
  // Word progress
  wordProgress: Record<string, WordProgress>;

  // Session
  session: SessionState;

  // Session logs
  sessionLogs: SessionLog[];

  // Settings
  settings: AppSettings;

  // Streak tracking
  lastStudyDate: string | null;
  currentStreak: number;

  // Actions
  initializeProgress: () => void;
  startSession: () => void;
  answerQuestion: (correct: boolean) => void;
  getCurrentQuestion: () => ReviewQueueItem | null;
  endSession: () => void;
  getNextQuestion: () => void;
  reviewWeakWords: (wordIds: string[]) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  resetProgress: () => void;

  // Computed helpers
  getDueCount: () => number;
  getMasteryStats: () => { newCount: number; learningCount: number; masteredCount: number };
  getOverallAccuracy: () => number;
  getWeakWords: () => string[];
  getLast7DaysPerformance: () => { date: string; accuracy: number }[];
}

function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

function getQuizType(direction: QuizDirection, typingEnabled: boolean): QuizType {
  if (!typingEnabled) return 'multiple_choice';
  // Only pinyin recall uses typing
  if (direction === 'char_to_pinyin') return 'typing';
  return 'multiple_choice';
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      wordProgress: {},
      session: {
        isActive: false,
        queue: [],
        currentIndex: 0,
        results: [],
        startTime: 0,
        sessionId: '',
      },
      sessionLogs: [],
      settings: {
        dailyGoal: 20,
        typingModeEnabled: false,
        showPinyinDuringQuestion: false,
      },
      lastStudyDate: null,
      currentStreak: 0,

      initializeProgress: () => {
        const { wordProgress } = get();
        const now = Date.now();
        const newProgress: Record<string, WordProgress> = { ...wordProgress };

        vocabularyData.forEach((word) => {
          if (!newProgress[word.id]) {
            newProgress[word.id] = {
              wordId: word.id,
              easeFactor: DEFAULT_EASE_FACTOR,
              interval: 0,
              correctStreak: 0,
              incorrectCount: 0,
              totalAttempts: 0,
              accuracyHistory: [],
              nextReviewTime: now,
              masteryTier: 'new',
            };
          }
        });

        set({ wordProgress: newProgress });
      },

      startSession: () => {
        const state = get();
        state.initializeProgress();

        const { wordProgress, settings } = get();
        const now = Date.now();
        const dailyGoal = settings.dailyGoal;

        // Build queue: overdue items first, then new items
        const allWords = vocabularyData.map((w) => w.id);
        const overdueWords = allWords
          .filter((id) => {
            const prog = wordProgress[id];
            return prog && prog.nextReviewTime <= now && prog.masteryTier !== 'new';
          })
          .sort((a, b) => wordProgress[a].nextReviewTime - wordProgress[b].nextReviewTime);

        const newWords = allWords.filter((id) => {
          const prog = wordProgress[id];
          return prog && prog.masteryTier === 'new';
        });

        // Mix overdue + new, capped at daily goal
        const selectedWords = [
          ...overdueWords.slice(0, dailyGoal),
          ...newWords.slice(0, Math.max(0, dailyGoal - overdueWords.length)),
        ].slice(0, dailyGoal);

        // Create queue with varied quiz directions
        const queue: ReviewQueueItem[] = selectedWords.map((wordId, idx) => {
          const direction = QUIZ_DIRECTIONS[idx % QUIZ_DIRECTIONS.length];
          return {
            wordId,
            quizDirection: direction,
            quizType: getQuizType(direction, settings.typingModeEnabled),
            insertedAt: now + idx,
            attemptCount: 0,
          };
        });

        // Update streak
        const today = getTodayString();
        let newStreak = state.currentStreak;
        if (state.lastStudyDate) {
          const lastDate = new Date(state.lastStudyDate);
          const todayDate = new Date(today);
          const diffDays = Math.floor(
            (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (diffDays === 1) {
            newStreak += 1;
          } else if (diffDays > 1) {
            newStreak = 1;
          }
        } else {
          newStreak = 1;
        }

        set({
          session: {
            isActive: true,
            queue,
            currentIndex: 0,
            results: [],
            startTime: Date.now(),
            sessionId: generateSessionId(),
          },
          lastStudyDate: today,
          currentStreak: newStreak,
        });
      },

      getCurrentQuestion: () => {
        const { session } = get();
        if (!session.isActive || session.currentIndex >= session.queue.length) return null;
        return session.queue[session.currentIndex];
      },

      answerQuestion: (correct: boolean) => {
        const state = get();
        const { session, wordProgress } = state;
        const currentItem = session.queue[session.currentIndex];
        if (!currentItem) return;

        const progress = { ...wordProgress[currentItem.wordId] };
        progress.totalAttempts += 1;
        progress.accuracyHistory = [...progress.accuracyHistory.slice(-9), correct];

        if (correct) {
          progress.correctStreak += 1;
          progress.easeFactor = Math.max(
            MIN_EASE_FACTOR,
            progress.easeFactor + 0.1
          );
          const newInterval = progress.interval === 0 ? 1 : Math.ceil(progress.interval * progress.easeFactor);
          progress.interval = newInterval;
          progress.nextReviewTime = Date.now() + newInterval * 24 * 60 * 60 * 1000;

          // Update mastery tier
          if (progress.correctStreak >= 5 && progress.interval >= 21) {
            progress.masteryTier = 'mastered';
          } else if (progress.correctStreak >= 1) {
            progress.masteryTier = 'learning';
          }
        } else {
          progress.correctStreak = 0;
          progress.incorrectCount += 1;
          progress.easeFactor = Math.max(MIN_EASE_FACTOR, progress.easeFactor - 0.2);
          progress.interval = 1;
          progress.nextReviewTime = Date.now() + 24 * 60 * 60 * 1000;
          progress.masteryTier = progress.totalAttempts > 0 ? 'learning' : 'new';

          // Re-insert incorrect item near front (within next 3 positions) if under 3 attempts
          if (currentItem.attemptCount < 2) {
            const insertPos = Math.min(
              session.currentIndex + 1 + Math.floor(Math.random() * 3),
              session.queue.length
            );
            const reinsertItem: ReviewQueueItem = {
              ...currentItem,
              attemptCount: currentItem.attemptCount + 1,
              insertedAt: Date.now(),
            };
            const newQueue = [...session.queue];
            newQueue.splice(insertPos, 0, reinsertItem);
            set({
              session: {
                ...session,
                queue: newQueue,
                results: [...session.results, { wordId: currentItem.wordId, correct }],
              },
              wordProgress: { ...wordProgress, [currentItem.wordId]: progress },
            });
            return;
          }
        }

        set({
          session: {
            ...session,
            results: [...session.results, { wordId: currentItem.wordId, correct }],
          },
          wordProgress: { ...wordProgress, [currentItem.wordId]: progress },
        });
      },

      getNextQuestion: () => {
        const { session } = get();
        if (session.currentIndex < session.queue.length - 1) {
          set({
            session: { ...session, currentIndex: session.currentIndex + 1 },
          });
        }
      },

      endSession: () => {
        const { session, sessionLogs } = get();
        const duration = Math.floor((Date.now() - session.startTime) / 1000);
        const correctCount = session.results.filter((r) => r.correct).length;

        // Identify weak words (incorrect answers)
        const weakWordIds = [
          ...new Set(session.results.filter((r) => !r.correct).map((r) => r.wordId)),
        ];

        const log: SessionLog = {
          sessionId: session.sessionId,
          date: Date.now(),
          totalReviewed: session.results.length,
          correctCount,
          weakWords: weakWordIds,
          durationSeconds: duration,
        };

        set({
          session: {
            isActive: false,
            queue: [],
            currentIndex: 0,
            results: [],
            startTime: 0,
            sessionId: '',
          },
          sessionLogs: [...sessionLogs, log],
        });
      },

      reviewWeakWords: (wordIds: string[]) => {
        const { settings } = get();
        const now = Date.now();

        const queue: ReviewQueueItem[] = wordIds.map((wordId, idx) => {
          const direction = QUIZ_DIRECTIONS[idx % QUIZ_DIRECTIONS.length];
          return {
            wordId,
            quizDirection: direction,
            quizType: getQuizType(direction, settings.typingModeEnabled),
            insertedAt: now + idx,
            attemptCount: 0,
          };
        });

        set({
          session: {
            isActive: true,
            queue,
            currentIndex: 0,
            results: [],
            startTime: Date.now(),
            sessionId: generateSessionId(),
          },
        });
      },

      updateSettings: (newSettings: Partial<AppSettings>) => {
        const { settings } = get();
        set({ settings: { ...settings, ...newSettings } });
      },

      resetProgress: () => {
        set({
          wordProgress: {},
          sessionLogs: [],
          currentStreak: 0,
          lastStudyDate: null,
        });
      },

      getDueCount: () => {
        const { wordProgress } = get();
        const now = Date.now();
        return Object.values(wordProgress).filter(
          (p) => p.nextReviewTime <= now || p.masteryTier === 'new'
        ).length;
      },

      getMasteryStats: () => {
        const { wordProgress } = get();
        const all = Object.values(wordProgress);
        return {
          newCount: all.filter((p) => p.masteryTier === 'new').length,
          learningCount: all.filter((p) => p.masteryTier === 'learning').length,
          masteredCount: all.filter((p) => p.masteryTier === 'mastered').length,
        };
      },

      getOverallAccuracy: () => {
        const { wordProgress } = get();
        const all = Object.values(wordProgress);
        const totalAttempts = all.reduce((sum, p) => sum + p.totalAttempts, 0);
        if (totalAttempts === 0) return 0;
        const correctTotal = all.reduce(
          (sum, p) => sum + p.accuracyHistory.filter(Boolean).length,
          0
        );
        const historyTotal = all.reduce((sum, p) => sum + p.accuracyHistory.length, 0);
        if (historyTotal === 0) return 0;
        return Math.round((correctTotal / historyTotal) * 100);
      },

      getWeakWords: () => {
        const { wordProgress } = get();
        return Object.values(wordProgress)
          .filter((p) => {
            if (p.totalAttempts < 3) return false;
            const correct = p.accuracyHistory.filter(Boolean).length;
            return correct / p.accuracyHistory.length < 0.6;
          })
          .map((p) => p.wordId);
      },

      getLast7DaysPerformance: () => {
        const { sessionLogs } = get();
        const days: { date: string; accuracy: number }[] = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const dayLogs = sessionLogs.filter(
            (log) => new Date(log.date).toISOString().split('T')[0] === dateStr
          );
          if (dayLogs.length > 0) {
            const totalReviewed = dayLogs.reduce((s, l) => s + l.totalReviewed, 0);
            const totalCorrect = dayLogs.reduce((s, l) => s + l.correctCount, 0);
            days.push({
              date: dateStr,
              accuracy: totalReviewed > 0 ? Math.round((totalCorrect / totalReviewed) * 100) : 0,
            });
          } else {
            days.push({ date: dateStr, accuracy: 0 });
          }
        }
        return days;
      },
    }),
    {
      name: 'MandarinMind-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        wordProgress: state.wordProgress,
        sessionLogs: state.sessionLogs,
        settings: state.settings,
        lastStudyDate: state.lastStudyDate,
        currentStreak: state.currentStreak,
      }),
    }
  )
);
