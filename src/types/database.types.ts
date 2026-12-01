export interface Profile {
  id: string
  username: string | null
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface FlashcardSet {
  id: string
  owner_id: string
  title: string
  description: string | null
  is_public: boolean
  created_at: string
  updated_at: string
  profiles?: Profile
  cards?: Card[]
  card_count?: number
}

export interface Card {
  id: string
  set_id: string
  term: string
  definition: string
  phonetic?: string | null
  example_sentence?: string | null
  position: number
  image_url: string | null
  created_at: string
}

export interface StudyProgress {
  id: string
  user_id: string
  card_id: string
  status: 'new' | 'learning' | 'mastered'
  incorrect_count: number
  correct_count: number
  last_reviewed: string
}

export interface SetStudySession {
  id?: string
  user_id?: string
  set_id: string
  last_mode: 'flashcard' | 'learn' | 'grammar' | 'dictation' | 'speak' | 'match' | 'test' | 'translate'
  last_card_index: number
  last_batch_index?: number
  updated_at?: string
}

export type FolderColor = 'indigo' | 'blue' | 'emerald' | 'amber' | 'rose' | 'purple'

export interface Folder {
  id: string
  owner_id: string
  name: string
  description: string | null
  color: FolderColor | string
  created_at: string
  updated_at: string
  set_count?: number
  folder_sets?: { set_id: string }[]
}

export interface FolderSet {
  id: string
  folder_id: string
  set_id: string
  added_at: string
}
