export interface Preferences {}

export interface VocabularyItem {
  id: string;
  simplified: string;
  pinyin: string;
  english: string;
  exampleSentence?: string;
  frequencyRank: number;
}

export interface WordProgress {
  wordId: string;
  easeFactor: number;
  interval: number;
  correctStreak: number;
  incorrectCount: number;
  totalAttempts: number;
  accuracyHistory: boolean[];
  nextReviewTime: number;
  masteryTier: 'new' | 'learning' | 'mastered';
}

export type QuizDirection =
  | 'char_to_meaning'
  | 'meaning_to_char'
  | 'char_to_pinyin'
  | 'pinyin_to_char';

export type QuizType = 'multiple_choice' | 'typing';

export interface ReviewQueueItem {
  wordId: string;
  quizDirection: QuizDirection;
  quizType: QuizType;
  insertedAt: number;
  attemptCount: number;
}

export interface SessionLog {
  sessionId: string;
  date: number;
  totalReviewed: number;
  correctCount: number;
  weakWords: string[];
  durationSeconds: number;
}

export interface AppSettings {
  dailyGoal: number;
  typingModeEnabled: boolean;
  showPinyinDuringQuestion: boolean;
}
