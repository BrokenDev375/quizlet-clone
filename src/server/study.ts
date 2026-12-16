import 'server-only'
import { z } from 'zod'
import { id, ApiError } from './http'
import type { Card } from '@/types/database.types'
import { checkAnswer, advanceProgress } from '@/lib/quiz/question-generator'

const questionType = z.enum(['mc_term_to_def', 'mc_def_to_term', 'true_false', 'written', 'cloze_fill_blank'])
const state = z.object({
  cardId: id,
  level: z.enum(['new', 'learning', 'mastered']),
  correctStreak: z.int().nonnegative(),
  incorrectCount: z.int().nonnegative(),
  testedTypes: z.array(questionType).max(5),
})

export const generation = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('test'), setId: id, questionCount: z.int().min(1).max(500),
    enabledTypes: z.array(questionType).min(1).max(5).transform(types => [...new Set(types)]),
  }),
  z.object({
    mode: z.literal('learn'), setId: id, batchSize: z.int().min(1).max(50).default(6),
    progress: z.record(id, state).optional(),
  }),
])

export const submission = z.object({
  setId: id,
  answers: z.array(z.object({
    cardId: id, type: questionType, answer: z.string(), tfDisplayDef: z.string().optional(),
    previous: state.optional(),
  })).min(1).max(500),
})

// Practice results are returned to the caller. Only the sync endpoint persists progress.
export function grade(cards: Card[], answers: z.infer<typeof submission>['answers']) {
  const byId = new Map(cards.map(c => [c.id, c]))
  const results = answers.map(({ cardId, type, answer, tfDisplayDef, previous }) => {
    const card = byId.get(cardId)
    if (!card || (previous && previous.cardId !== cardId) || (type === 'true_false' && tfDisplayDef === undefined)) {
      throw new ApiError(400, 'Câu hỏi không hợp lệ.')
    }
    const target = type === 'true_false' ? String(tfDisplayDef === card.definition)
      : type === 'mc_term_to_def' ? card.definition : card.term
    const isCorrect = checkAnswer(type, answer, target)
    const progress = previous && advanceProgress(previous, type, isCorrect)
    return { cardId, isCorrect, progress }
  })
  const correctCount = results.filter(r => r.isCorrect).length
  return { results, correctCount, score: Math.round(correctCount * 100 / results.length) }
}
