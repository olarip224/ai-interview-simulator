// ─── Shared ─────────────────────────────────────────────────────────────────

export interface PageResponse<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}

// ─── Response shapes ────────────────────────────────────────────────────────

/** Returned by GET /resumes (list item) and POST /resumes (upload) */
export interface Resume {
  id: string
  filename: string
  is_active: boolean
  is_analyzed: boolean
  created_at: string // ISO 8601
}

/** How relevant an item is to a software engineering career, lowest to highest. */
export type RelevanceTier = 'limited' | 'good' | 'better' | 'fantastic' | 'exceptional'

export interface ResumeSkill {
  skill: string
  relevance: RelevanceTier
}

export interface ResumeExperience {
  title: string
  company: string
  duration: string
  description: string
  relevance: RelevanceTier
}

export interface ResumeProject {
  title: string
  description: string
  technologies?: string
  duration?: string
  relevance: RelevanceTier
}

export interface ResumeEducation {
  degree: string
  institution: string
  year: string
  relevance: RelevanceTier
}

/** One line-item within a resume section that doesn't fit the fixed categories. */
export interface AdditionalSectionItem {
  text: string
  relevance: RelevanceTier
}

/** A resume section outside skills/experience/projects/education — e.g. Certifications, Awards. */
export interface AdditionalSection {
  section_name: string
  items: AdditionalSectionItem[]
}

/** Overall resume critique — mirrors interview/coding-challenge feedback shapes. */
export interface ResumeFeedback {
  overall_score: number
  feedback_text: string
  strengths: string[]
  weaknesses: string[]
  suggestions: string[]
}

export interface ParsedResumeData {
  skills: ResumeSkill[]
  experience: ResumeExperience[]
  projects: ResumeProject[]
  education: ResumeEducation[]
  additional_sections: AdditionalSection[]
  summary: string
  feedback: ResumeFeedback
}

/** Returned by GET /resumes/{id} and POST /resumes/{id}/analyze */
export interface ResumeDetail {
  id: string
  filename: string
  is_active: boolean
  created_at: string // ISO 8601
  parsed_data: ParsedResumeData | null
}
