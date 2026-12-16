export interface TranslateExercise {
  id: string
  keyword: string
  keywordPinyin?: string
  keywordDefinition: string
  hskLevel: string
  vietnameseSentence: string
  chineseSentence: string
  chinesePinyin: string
  hints: {
    word: string
    pinyin: string
    meaning: string
  }[]
  grammarTip?: string
}
