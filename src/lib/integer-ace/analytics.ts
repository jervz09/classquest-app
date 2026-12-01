export type MathQuestAnalyticsAttempt = {
  score: number;
  studentId: string;
};

export type MathQuestAnalyticsSummary = {
  completions: number;
  averageScore: number;
  activeStudents: number;
  needsSupport: number;
};

export function normalizeMathQuestScore(score: number, totalQuestions: number) {
  if (totalQuestions > 0 && score <= totalQuestions) {
    return Math.round((score / totalQuestions) * 100);
  }
  return score;
}

export function summarizeMathQuestAttempts(attempts: MathQuestAnalyticsAttempt[]): MathQuestAnalyticsSummary {
  return {
    completions: attempts.length,
    averageScore: attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length) : 0,
    activeStudents: new Set(attempts.map((attempt) => attempt.studentId)).size,
    needsSupport: attempts.filter((attempt) => attempt.score < 60).length,
  };
}
