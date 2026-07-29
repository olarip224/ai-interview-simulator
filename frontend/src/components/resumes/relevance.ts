import type { RelevanceTier } from '@/types/resume'

export const RELEVANCE_TIER_ORDER: RelevanceTier[] = ['limited', 'good', 'better', 'fantastic', 'exceptional']

export const RELEVANCE_TIER_LABELS: Record<RelevanceTier, string> = {
  limited: 'Limited',
  good: 'Good',
  better: 'Better',
  fantastic: 'Fantastic',
  exceptional: 'Exceptional',
}

// Single-hue sequential ramp (ordinal variant), validated with the dataviz
// skill's validate_palette.js against both surfaces — light/dark step apart
// since a dark surface needs lighter steps for the same contrast floor.
export const RELEVANCE_TIER_COLORS: Record<RelevanceTier, { light: string; dark: string }> = {
  limited: { light: '#86b6ef', dark: '#9ec5f4' },
  good: { light: '#5598e7', dark: '#6da7ec' },
  better: { light: '#2a78d6', dark: '#3987e5' },
  fantastic: { light: '#1c5cab', dark: '#256abf' },
  exceptional: { light: '#104281', dark: '#184f95' },
}
