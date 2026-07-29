import { describe, it, expect } from 'vitest'
import { isEmptyParsedData } from '@/components/resumes/empty-analysis'
import type { ParsedResumeData } from '@/types/resume'

const emptyFeedback = { overall_score: 5, feedback_text: '', strengths: [], weaknesses: [], suggestions: [] }

const empty: ParsedResumeData = {
  skills: [],
  experience: [],
  projects: [],
  education: [],
  additional_sections: [],
  summary: '',
  feedback: emptyFeedback,
}

describe('isEmptyParsedData', () => {
  it('returns true when every section and the summary are empty (the truncated-response signature)', () => {
    expect(isEmptyParsedData(empty)).toBe(true)
  })

  it('returns true when summary is only whitespace', () => {
    expect(isEmptyParsedData({ ...empty, summary: '   ' })).toBe(true)
  })

  it('returns false when skills has content', () => {
    expect(isEmptyParsedData({ ...empty, skills: [{ skill: 'Python', relevance: 'good' }] })).toBe(false)
  })

  it('returns false when only the summary has content', () => {
    expect(isEmptyParsedData({ ...empty, summary: 'A capable engineer.' })).toBe(false)
  })

  it('returns false when only additional_sections has content', () => {
    expect(
      isEmptyParsedData({
        ...empty,
        additional_sections: [{ section_name: 'Awards', items: [{ text: 'Best in Show', relevance: 'good' }] }],
      })
    ).toBe(false)
  })
})
