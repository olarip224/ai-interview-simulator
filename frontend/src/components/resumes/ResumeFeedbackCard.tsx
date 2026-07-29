import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ResumeFeedback } from '@/types/resume'

interface ResumeFeedbackCardProps {
  feedback: ResumeFeedback
}

export function ResumeFeedbackCard({ feedback }: ResumeFeedbackCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Feedback</span>
          <span className="text-2xl font-bold">{feedback.overall_score.toFixed(1)}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p>{feedback.feedback_text}</p>

        {feedback.strengths.length > 0 && (
          <div>
            <p className="text-sm font-medium">Strengths</p>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {feedback.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}

        {feedback.weaknesses.length > 0 && (
          <div>
            <p className="text-sm font-medium">Weaknesses</p>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {feedback.weaknesses.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {feedback.suggestions.length > 0 && (
          <div>
            <p className="text-sm font-medium">Suggestions</p>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {feedback.suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
