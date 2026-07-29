import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RelevanceBadge } from '@/components/resumes/RelevanceBadge'
import { RELEVANCE_TIER_ORDER, RELEVANCE_TIER_LABELS } from '@/components/resumes/relevance'

describe('RelevanceBadge', () => {
  it.each(RELEVANCE_TIER_ORDER)('renders the label for tier "%s"', (tier) => {
    render(<RelevanceBadge tier={tier} />)
    expect(screen.getByText(RELEVANCE_TIER_LABELS[tier])).toBeInTheDocument()
  })
})

describe('relevance helpers', () => {
  it('orders tiers from lowest to highest relevance', () => {
    expect(RELEVANCE_TIER_ORDER).toEqual(['limited', 'good', 'better', 'fantastic', 'exceptional'])
  })

  it('has a label for every tier in the order list', () => {
    for (const tier of RELEVANCE_TIER_ORDER) {
      expect(RELEVANCE_TIER_LABELS[tier]).toBeTruthy()
    }
  })
})
