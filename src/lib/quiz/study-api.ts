import { request } from '@/lib/api'
import type { Card, StudyProgress } from '@/types/database.types'
import {
  generateAdaptiveLearnBatch, generateCustomTestQuestions, checkAnswer,
  type CardProgressState, type QuestionType, type QuizQuestion,
} from './question-generator'

export async function loadProgress(setId: string, userId: string) {
  const { progress } = await request<{ progress: Pick<StudyProgress, 'card_id' | 'status' | 'correct_count' | 'incorrect_count'>[] }>(
    'progress/' + setId, 'GET', undefined, userId,
  )
  return Object.fromEntries(progress.map(item => [item.card_id, item]))
}

export async function saveProgress(setId: string, userId: string, state: CardProgressState) {
  await request('progress/sync', 'POST', {
    setId,
    progress: [{
      card_id: state.cardId, status: state.level,
      correct_count: state.correctStreak, incorrect_count: state.incorrectCount,
    }],
  }, userId)
}

export async function learnBatch(setId: string, cards: Card[], progress: Record<string, CardProgressState>) {
  try {
    const data = await request<{ questions: QuizQuestion[] }>('study/generate', 'POST', {
      mode: 'learn', setId, progress, batchSize: 6,
    })
    if (data.questions.every(q => q.card.id in progress)) return data.questions
  } catch { /* Fall back to cards already loaded on this device. */ }
  return generateAdaptiveLearnBatch(cards, progress, 6)
}

export async function testQuestions(setId: string, cards: Card[], questionCount: number, enabledTypes: QuestionType[]) {
  if (questionCount <= 500) {
    try {
      const data = await request<{ questions: QuizQuestion[] }>('study/generate', 'POST', {
        mode: 'test', setId, questionCount, enabledTypes,
      })
      if (data.questions.length) return data.questions
    } catch { /* Support previously loaded sets offline. */ }
  }
  return generateCustomTestQuestions(cards, { questionCount, enabledTypes })
}

export async function gradeTest(setId: string, questions: QuizQuestion[], responses: Record<string, string>) {
  const answered = questions.map(q => ({ ...q, userResponse: responses[q.id] ?? '' }))
  if (questions.length <= 500) {
    try {
      const answers = answered.map(q => ({
        cardId: q.card.id, type: q.type, answer: q.userResponse, tfDisplayDef: q.tfDisplayDef,
      }))
      const data = await request<{ results: { isCorrect: boolean }[] }>('study/submit', 'POST', { setId, answers })
      return answered.map((q, i) => ({ ...q, isCorrect: data.results[i].isCorrect }))
    } catch { /* Grade locally if the connection drops during a test. */ }
  }
  return answered.map(q => ({ ...q, isCorrect: checkAnswer(q.type, q.userResponse, q.targetAnswer) }))
}
