import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResumeDetail } from '@/components/resumes/ResumeDetail'
import type { ResumeDetail as ResumeDetailType } from '@/types/resume'

const NOW = new Date('2026-01-01T00:05:00Z')

const baseDetail: ResumeDetailType = {
  id: 'abc',
  filename: 'my-resume.pdf',
  is_active: true,
  created_at: '2026-01-01T00:04:50Z',
  parsed_data: null,
}

describe('ResumeDetail', () => {
  it('shows a processing message while parsed_data is null and under the stall threshold', () => {
    render(<ResumeDetail detail={baseDetail} onRetry={vi.fn()} now={NOW} />)

    expect(screen.getByText(/still analyzing/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /retry analysis/i })).not.toBeInTheDocument()
  })

  it('shows a retry action once past the stall threshold', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const stalledDetail = { ...baseDetail, created_at: '2026-01-01T00:00:00Z' }

    render(<ResumeDetail detail={stalledDetail} onRetry={onRetry} now={NOW} />)

    expect(screen.getByText(/taking longer than expected/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /retry analysis/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('shows a retry action when parsed_data came back but every section is empty', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const emptyParsedDetail = {
      ...baseDetail,
      created_at: NOW.toISOString(),
      parsed_data: {
        skills: [],
        experience: [],
        projects: [],
        education: [],
        additional_sections: [],
        summary: '',
        feedback: { overall_score: 5, feedback_text: '', strengths: [], weaknesses: [], suggestions: [] },
      },
    }

    render(<ResumeDetail detail={emptyParsedDetail} onRetry={onRetry} now={NOW} />)

    expect(screen.getByText(/didn.t produce usable results/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /retry analysis/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('renders parsed data, relevance badges, and feedback once analyzed', () => {
    const analyzedDetail: ResumeDetailType = {
      ...baseDetail,
      parsed_data: {
        skills: [
          { skill: 'Python', relevance: 'exceptional' },
          { skill: 'React', relevance: 'good' },
        ],
        experience: [
          {
            title: 'Engineer',
            company: 'Acme',
            duration: '2020 - 2023',
            description: 'Built things',
            relevance: 'better',
          },
        ],
        projects: [],
        education: [{ degree: 'BSc CS', institution: 'State University', year: '2019', relevance: 'good' }],
        additional_sections: [],
        summary: 'A capable engineer.',
        feedback: {
          overall_score: 8.4,
          feedback_text: 'Strong technical resume with clear impact.',
          strengths: ['Quantified achievements'],
          weaknesses: ['Missing a projects section'],
          suggestions: ['Add a link to your portfolio'],
        },
      },
    }

    render(<ResumeDetail detail={analyzedDetail} onRetry={vi.fn()} now={NOW} />)

    expect(screen.getByText('A capable engineer.')).toBeInTheDocument()
    expect(screen.getByText('Python')).toBeInTheDocument()
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('Engineer')).toBeInTheDocument()
    expect(screen.getByText(/Acme/)).toBeInTheDocument()
    expect(screen.getByText('BSc CS')).toBeInTheDocument()
    expect(screen.getByText(/State University/)).toBeInTheDocument()

    // Feedback card
    expect(screen.getByText('8.4')).toBeInTheDocument()
    expect(screen.getByText('Strong technical resume with clear impact.')).toBeInTheDocument()
    expect(screen.getByText('Quantified achievements')).toBeInTheDocument()
    expect(screen.getByText('Missing a projects section')).toBeInTheDocument()
    expect(screen.getByText('Add a link to your portfolio')).toBeInTheDocument()

    // Relevance badges — one per skill/experience/education item
    expect(screen.getByText('Exceptional')).toBeInTheDocument()
    expect(screen.getAllByText('Good')).toHaveLength(2) // React skill + education entry
    expect(screen.getByText('Better')).toBeInTheDocument()

    // No Projects card when there are no projects
    expect(screen.queryByText('Projects')).not.toBeInTheDocument()
  })

  it('renders projects and additional sections when present', () => {
    const analyzedDetail: ResumeDetailType = {
      ...baseDetail,
      parsed_data: {
        skills: [],
        experience: [],
        projects: [
          {
            title: 'AI Interview Simulator',
            description: 'Mock interview app with AI-generated feedback.',
            technologies: 'FastAPI, Next.js',
            duration: '2026',
            relevance: 'exceptional',
          },
          { title: 'CLI Tool', description: 'A small utility.', relevance: 'good' },
        ],
        education: [],
        additional_sections: [
          {
            section_name: 'Certifications',
            items: [{ text: 'AWS Certified Solutions Architect', relevance: 'better' }],
          },
        ],
        summary: '',
        feedback: {
          overall_score: 6,
          feedback_text: '',
          strengths: [],
          weaknesses: [],
          suggestions: [],
        },
      },
    }

    render(<ResumeDetail detail={analyzedDetail} onRetry={vi.fn()} now={NOW} />)

    expect(screen.getByText('Projects')).toBeInTheDocument()
    expect(screen.getByText('AI Interview Simulator')).toBeInTheDocument()
    expect(screen.getByText('FastAPI, Next.js · 2026')).toBeInTheDocument()
    expect(screen.getByText('Mock interview app with AI-generated feedback.')).toBeInTheDocument()
    // Second project has no technologies/duration — that line shouldn't render at all
    expect(screen.getByText('CLI Tool')).toBeInTheDocument()
    expect(screen.getByText('A small utility.')).toBeInTheDocument()

    expect(screen.getByText('Certifications')).toBeInTheDocument()
    expect(screen.getByText('AWS Certified Solutions Architect')).toBeInTheDocument()

    expect(screen.getByText('Exceptional')).toBeInTheDocument()
    expect(screen.getAllByText('Good')).toHaveLength(1)
    expect(screen.getByText('Better')).toBeInTheDocument()
  })
})
