import { api, body } from '@/server/http'
import { getCards, getSet } from '@/server/sets'
import { grade, submission } from '@/server/study'

export const POST = api(async ({ db, request }) => {
  const { setId, answers } = await body(request, submission)
  await getSet(db, setId)
  return grade(await getCards(db, setId), answers)
})
