RESUME_ANALYSIS_PROMPT = """\
You are an expert resume analyst and technical recruiter reviewing this resume specifically \
for software engineering (SWE) roles. Analyze every section actually present in the resume \
below — do not skip any of them.

For every skill, work experience entry, project, education entry, and item in any other \
section, rate how relevant it is to a software engineering career using exactly one of these \
five tiers (listed lowest to highest):
- "limited": tangential or unrelated to software engineering
- "good": generally useful professional or technical experience, but not SWE-specific
- "better": directly relevant to software engineering
- "fantastic": strong, in-demand, or clearly impactful for a SWE role
- "exceptional": standout, rare, or exceptionally impactful for a SWE role

Extract these fixed sections whenever the resume has them: skills, work experience, \
projects (personal, academic, hackathon, or open-source projects — very common on SWE \
resumes, extract every one you find), and education.

The resume may also contain other sections that don't fit those categories — for example \
certifications, publications, awards, volunteer experience, leadership, or extracurriculars. \
Capture every one of these under "additional_sections" so nothing on the resume is skipped, \
using the section's own heading as section_name and one item per bullet/entry.

Also write an honest overall assessment of the resume as a whole, similar to what a \
professional resume reviewer or online resume grader would produce: an overall_score from \
0-10, 2-4 sentences of feedback_text explaining where it's strong and how strong, and \
concrete lists of strengths, weaknesses, and actionable suggestions for improvement. Be \
specific and honest, not just encouraging — call out real weaknesses if they exist, and \
factor in every section you found, not just skills and experience.

Respond ONLY with a JSON object in exactly this format — no prose, no markdown fences. Omit \
entries for sections the resume doesn't actually have (use an empty array), but never omit a \
section the resume does have:
{{
  "skills": [
    {{"skill": "Python", "relevance": "exceptional"}}
  ],
  "experience": [
    {{
      "title": "Job Title",
      "company": "Company Name",
      "duration": "2020 - 2023",
      "description": "Brief description of responsibilities",
      "relevance": "better"
    }}
  ],
  "projects": [
    {{
      "title": "Project Name",
      "description": "Brief description of what it does and your role",
      "technologies": "React, Node.js, PostgreSQL",
      "duration": "Spring 2024",
      "relevance": "fantastic"
    }}
  ],
  "education": [
    {{
      "degree": "Degree Name",
      "institution": "Institution Name",
      "year": "2020",
      "relevance": "good"
    }}
  ],
  "additional_sections": [
    {{
      "section_name": "Certifications",
      "items": [
        {{"text": "AWS Certified Solutions Architect (2023)", "relevance": "better"}}
      ]
    }}
  ],
  "summary": "2-3 sentence professional summary of the candidate",
  "feedback": {{
    "overall_score": 7.5,
    "feedback_text": "2-4 sentences on overall resume quality and impact, covering every section present",
    "strengths": ["Specific strength 1", "Specific strength 2"],
    "weaknesses": ["Specific weakness 1"],
    "suggestions": ["Specific actionable suggestion 1", "Specific actionable suggestion 2"]
  }}
}}

Resume text:
{resume_text}
"""
