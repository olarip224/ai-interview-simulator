import { Badge } from '@/components/ui/badge'
import { RELEVANCE_TIER_LABELS } from '@/components/resumes/relevance'
import type { RelevanceTier } from '@/types/resume'

interface RelevanceBadgeProps {
  tier: RelevanceTier
}

const TIER_CLASSES: Record<RelevanceTier, string> = {
  limited: 'border-relevance-limited text-relevance-limited',
  good: 'border-relevance-good text-relevance-good',
  better: 'border-relevance-better text-relevance-better',
  fantastic: 'border-relevance-fantastic text-relevance-fantastic',
  exceptional: 'border-relevance-exceptional text-relevance-exceptional',
}

export function RelevanceBadge({ tier }: RelevanceBadgeProps) {
  return (
    <Badge variant="outline" className={TIER_CLASSES[tier]}>
      {RELEVANCE_TIER_LABELS[tier]}
    </Badge>
  )
}
