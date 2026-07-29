import { Loader2, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { isResumeStalled } from '@/components/resumes/stall'
import { isEmptyParsedData } from '@/components/resumes/empty-analysis'
import { RelevanceBadge } from '@/components/resumes/RelevanceBadge'
import { ResumeFeedbackCard } from '@/components/resumes/ResumeFeedbackCard'
import type { ResumeDetail as ResumeDetailType } from '@/types/resume'

interface ResumeDetailProps {
  detail: ResumeDetailType
  onRetry: () => void
  isRetrying?: boolean
  now?: Date
}

export function ResumeDetail({ detail, onRetry, isRetrying = false, now = new Date() }: ResumeDetailProps) {
  const failedToParse = detail.parsed_data !== null && isEmptyParsedData(detail.parsed_data)

  if (!detail.parsed_data || failedToParse) {
    const isStalled = !detail.parsed_data && isResumeStalled(detail.created_at, now)

    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center text-muted-foreground">
          {failedToParse ? (
            <>
              <AlertTriangle />
              <p>Analysis didn&apos;t produce usable results — this can happen occasionally.</p>
              <Button onClick={onRetry} disabled={isRetrying}>
                Retry analysis
              </Button>
            </>
          ) : isStalled ? (
            <>
              <Loader2 className="animate-spin" />
              <p>Taking longer than expected to analyze this resume.</p>
              <Button onClick={onRetry} disabled={isRetrying}>
                Retry analysis
              </Button>
            </>
          ) : (
            <>
              <Loader2 className="animate-spin" />
              <p>Still analyzing this resume — this can take a moment.</p>
            </>
          )}
        </CardContent>
      </Card>
    )
  }

  const { skills, experience, projects, education, additional_sections, summary, feedback } = detail.parsed_data

  return (
    <div className="space-y-4">
      <ResumeFeedbackCard feedback={feedback} />

      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{summary}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {skills.map(({ skill, relevance }) => (
            <span key={skill} className="inline-flex items-center gap-1">
              <span className="text-sm">{skill}</span>
              <RelevanceBadge tier={relevance} />
            </span>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Experience</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {experience.map((job, i) => (
            <div key={i}>
              <div className="flex items-center gap-2">
                <p className="font-medium">{job.title}</p>
                <RelevanceBadge tier={job.relevance} />
              </div>
              <p className="text-sm text-muted-foreground">
                {job.company} · {job.duration}
              </p>
              <p className="mt-1 text-sm">{job.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {projects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {projects.map((project, i) => (
              <div key={i}>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{project.title}</p>
                  <RelevanceBadge tier={project.relevance} />
                </div>
                {(project.technologies || project.duration) && (
                  <p className="text-sm text-muted-foreground">
                    {[project.technologies, project.duration].filter(Boolean).join(' · ')}
                  </p>
                )}
                <p className="mt-1 text-sm">{project.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Education</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {education.map((entry, i) => (
            <div key={i}>
              <div className="flex items-center gap-2">
                <p className="font-medium">{entry.degree}</p>
                <RelevanceBadge tier={entry.relevance} />
              </div>
              <p className="text-sm text-muted-foreground">
                {entry.institution} · {entry.year}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {additional_sections.map((section) => (
        <Card key={section.section_name}>
          <CardHeader>
            <CardTitle>{section.section_name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {section.items.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <p className="text-sm">{item.text}</p>
                <RelevanceBadge tier={item.relevance} />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
