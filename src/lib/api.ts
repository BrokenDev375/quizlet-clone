import type { FlashcardSet, Profile } from '@/types/database.types'
import type { EnrichedCard } from './quiz/card-serialization'

export class RequestError extends Error {
  constructor(readonly status: number, message: string) { super(message) }
}

export async function request<T>(path: string, method = 'GET', data?: unknown, expectedUser?: string, signal?: AbortSignal): Promise<T> {
  const headers = new Headers()
  if (data !== undefined) headers.set('Content-Type', 'application/json')
  if (expectedUser) headers.set('X-Study-User', expectedUser)
  const response = await fetch('/api/' + path, {
    method, headers, signal, cache: 'no-store', body: data === undefined ? undefined : JSON.stringify(data),
  })
  const payload = await response.json()
  if (!response.ok) throw new RequestError(response.status, payload.error ?? 'Không thể tải dữ liệu.')
  return payload
}

// Use the same server-verified cookie as the library and study APIs.
export async function getViewer() {
  const { user } = await request<{ user: { id: string } | null }>(
    'auth/me', 'GET', undefined, undefined, AbortSignal.timeout(15_000),
  )
  return user
}

export function getSetDetail(setId: string) {
  return request<{ set: FlashcardSet; cards: EnrichedCard[] }>('sets/' + encodeURIComponent(setId))
}

export function listSets(query?: string) {
  return request<{ sets: FlashcardSet[] }>(query === undefined ? 'sets' : 'sets?scope=public&q=' + encodeURIComponent(query))
}

export function publicProfile(username: string) {
  return request<{ profile: Profile; sets: FlashcardSet[] }>('profiles/' + encodeURIComponent(username))
}
