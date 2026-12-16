import { api, body } from '@/server/http'
import { generation } from '@/server/study'
import { getCards, getSet } from '@/server/sets'
import { readProgress } from '@/server/progress'
import { generateAdaptiveLearnBatch, generateCustomTestQuestions } from '@/lib/quiz/question-generator'

export const POST = api(async ({ db, request, userId }) => {
  const input = await body(request, generation)
  await getSet(db, input.setId)
  const cards = await getCards(db, input.setId)
  if (input.mode === 'test') return { questions: generateCustomTestQuestions(cards, input) }

  let progress = input.progress
  if (!progress && userId) {
    const rows = await readProgress(db, userId, input.setId)
    progress = Object.fromEntries(rows.map(row => [row.card_id, {
      cardId: row.card_id, level: row.status, testedTypes: [],
      correctStreak: row.correct_count, incorrectCount: row.incorrect_count,
    }]))
  }
  return { questions: generateAdaptiveLearnBatch(cards, progress ?? {}, input.batchSize) }
})
