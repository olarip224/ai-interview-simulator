import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ResumeFeedbackCard } from '@/components/resumes/ResumeFeedbackCard'
import type { ResumeFeedback } from '@/types/resume'

const baseFeedback: ResumeFeedback = {
  overall_score: 7.25,
  feedback_text: 'Solid resume overall.',
  strengths: ['Clear structure'],
  weaknesses: ['Some bullets lack metrics'],
  suggestions: ['Quantify impact where possible'],
}

describe('ResumeFeedbackCard', () => {
  it('renders the overall score rounded to one decimal', () => {
    render(<ResumeFeedbackCard feedback={baseFeedback} />)
    expect(screen.getByText('7.3')).toBeInTheDocument()
  })

  it('renders feedback text, strengths, weaknesses, and suggestions', () => {
    render(<ResumeFeedbackCard feedback={baseFeedback} />)
    expect(screen.getByText('Solid resume overall.')).toBeInTheDocument()
    expect(screen.getByText('Clear structure')).toBeInTheDocument()
    expect(screen.getByText('Some bullets lack metrics')).toBeInTheDocument()
    expect(screen.getByText('Quantify impact where possible')).toBeInTheDocument()
  })

  it('omits empty sections', () => {
    render(
      <ResumeFeedbackCard
        feedback={{ ...baseFeedback, strengths: [], weaknesses: [], suggestions: [] }}
      />
    )
    expect(screen.queryByText('Strengths')).not.toBeInTheDocument()
    expect(screen.queryByText('Weaknesses')).not.toBeInTheDocument()
    expect(screen.queryByText('Suggestions')).not.toBeInTheDocument()
  })
})
