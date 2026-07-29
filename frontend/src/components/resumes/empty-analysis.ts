import type { ParsedResumeData } from '@/types/resume'

/**
 * True when analysis "succeeded" (parsed_data isn't null) but every section came
 * back empty — the real-world signature of the AI response getting truncated
 * mid-JSON before parsing, which silently falls back to empty defaults server-side
 * with no error surfaced. A genuinely empty resume is possible but rare enough that
 * offering a retry here is the right default.
 */
export function isEmptyParsedData(data: ParsedResumeData): boolean {
  return (
    data.skills.length === 0 &&
    data.experience.length === 0 &&
    data.projects.length === 0 &&
    data.education.length === 0 &&
    data.additional_sections.length === 0 &&
    data.summary.trim() === ''
  )
}
