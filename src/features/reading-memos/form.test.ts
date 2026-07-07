import { describe, expect, it } from 'vitest'
import {
  normalizeTags,
  parseReadingMemoForm,
  validateReadingMemoForm,
  validateReadingMemoFormField,
} from './form'
import type { ReadingMemoFormValues } from './types'

const validValues: ReadingMemoFormValues = {
  title: '達人プログラマー',
  author: 'Andrew Hunt',
  status: 'reading',
  rating: '5',
  tagsText: '設計, TypeScript, 設計',
  note: '実装判断の章を読み返す。',
}

describe('reading memo form', () => {
  it('normalizes comma separated tags', () => {
    expect(normalizeTags(' 設計, TypeScript, , typescript, 読書 ')).toEqual([
      '設計',
      'TypeScript',
      '読書',
    ])
  })

  it('validates required title', () => {
    expect(
      validateReadingMemoForm({
        ...validValues,
        title: '   ',
      }),
    ).toMatchObject({
      title: 'タイトルを入力してください。',
    })
  })

  it('validates a single field', () => {
    expect(
      validateReadingMemoFormField('title', {
        ...validValues,
        title: '',
      }),
    ).toBe('タイトルを入力してください。')
    expect(validateReadingMemoFormField('title', validValues)).toBeUndefined()
  })

  it('validates text length limits', () => {
    expect(
      validateReadingMemoForm({
        ...validValues,
        title: 'a'.repeat(101),
        author: 'b'.repeat(101),
        note: 'c'.repeat(2001),
      }),
    ).toMatchObject({
      title: 'タイトルは100文字以内で入力してください。',
      author: '著者は100文字以内で入力してください。',
      note: 'メモ本文は2000文字以内で入力してください。',
    })
  })

  it('validates tag count', () => {
    expect(
      validateReadingMemoForm({
        ...validValues,
        tagsText: 'a,b,c,d,e,f,g,h,i,j,k',
      }),
    ).toHaveProperty('tagsText', 'タグは10個以内で入力してください。')
  })

  it('validates tag length', () => {
    expect(
      validateReadingMemoForm({
        ...validValues,
        tagsText: '123456789012345678901',
      }),
    ).toHaveProperty('tagsText', 'タグは1つ20文字以内で入力してください。')
  })

  it('parses valid form values into create input', () => {
    expect(parseReadingMemoForm(validValues)).toEqual({
      success: true,
      data: {
        title: '達人プログラマー',
        author: 'Andrew Hunt',
        status: 'reading',
        rating: 5,
        tags: ['設計', 'TypeScript'],
        note: '実装判断の章を読み返す。',
      },
    })
  })

  it('parses half-step rating values', () => {
    expect(
      parseReadingMemoForm({
        ...validValues,
        rating: '3.5',
      }),
    ).toEqual({
      success: true,
      data: {
        title: '達人プログラマー',
        author: 'Andrew Hunt',
        status: 'reading',
        rating: 3.5,
        tags: ['設計', 'TypeScript'],
        note: '実装判断の章を読み返す。',
      },
    })
  })

  it('returns field errors when parsing invalid values', () => {
    expect(
      parseReadingMemoForm({
        ...validValues,
        title: '',
      }),
    ).toEqual({
      success: false,
      errors: {
        title: 'タイトルを入力してください。',
      },
    })
  })

  it('omits empty optional author and rating from parsed input', () => {
    expect(
      parseReadingMemoForm({
        ...validValues,
        author: '  ',
        rating: '',
      }),
    ).toEqual({
      success: true,
      data: {
        title: '達人プログラマー',
        status: 'reading',
        tags: ['設計', 'TypeScript'],
        note: '実装判断の章を読み返す。',
      },
    })
  })
})
