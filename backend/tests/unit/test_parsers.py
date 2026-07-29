from app.ai.parsers import ParsedResumeData, ResumeFeedback, parse_resume_analysis


def test_parse_well_formed_json():
    raw = """
    {
      "skills": [{"skill": "Python", "relevance": "exceptional"}, {"skill": "FastAPI", "relevance": "better"}],
      "experience": [{"title": "SWE", "company": "Acme", "duration": "2020-2023", "description": "Built APIs", "relevance": "better"}],
      "projects": [{"title": "Interview Simulator", "description": "AI mock interview app", "technologies": "FastAPI, Next.js", "duration": "2026", "relevance": "exceptional"}],
      "education": [{"degree": "BSc CS", "institution": "MIT", "year": "2020", "relevance": "good"}],
      "additional_sections": [{"section_name": "Certifications", "items": [{"text": "AWS SAA", "relevance": "better"}]}],
      "summary": "Experienced backend engineer.",
      "feedback": {
        "overall_score": 8.0,
        "feedback_text": "Strong technical resume.",
        "strengths": ["Clear impact statements"],
        "weaknesses": ["Missing quantified metrics"],
        "suggestions": ["Add numbers to bullet points"]
      }
    }
    """
    result = parse_resume_analysis(raw)
    assert result.skills == [
        {"skill": "Python", "relevance": "exceptional"},
        {"skill": "FastAPI", "relevance": "better"},
    ]
    assert result.experience[0]["title"] == "SWE"
    assert result.experience[0]["relevance"] == "better"
    assert result.projects[0]["title"] == "Interview Simulator"
    assert result.projects[0]["technologies"] == "FastAPI, Next.js"
    assert result.projects[0]["relevance"] == "exceptional"
    assert result.education[0]["degree"] == "BSc CS"
    assert result.education[0]["relevance"] == "good"
    assert result.additional_sections[0]["section_name"] == "Certifications"
    assert result.additional_sections[0]["items"][0]["text"] == "AWS SAA"
    assert result.additional_sections[0]["items"][0]["relevance"] == "better"
    assert "backend" in result.summary
    assert result.feedback.overall_score == 8.0
    assert result.feedback.feedback_text == "Strong technical resume."
    assert result.feedback.strengths == ["Clear impact statements"]
    assert result.feedback.weaknesses == ["Missing quantified metrics"]
    assert result.feedback.suggestions == ["Add numbers to bullet points"]


def test_parse_json_embedded_in_prose():
    raw = """
    Sure, here is the analysis:
    {"skills": [{"skill": "Go", "relevance": "fantastic"}], "experience": [], "education": [], "summary": "Go developer."}
    Hope that helps!
    """
    result = parse_resume_analysis(raw)
    assert result.skills == [{"skill": "Go", "relevance": "fantastic"}]


def test_parse_returns_empty_on_no_json():
    result = parse_resume_analysis("Sorry, I cannot parse this.")
    assert result.skills == []
    assert result.experience == []
    assert result.summary == ""
    assert result.feedback.overall_score == 5.0


def test_parse_returns_empty_on_invalid_json():
    result = parse_resume_analysis("{not valid json}")
    assert isinstance(result, ParsedResumeData)


def test_parse_handles_missing_fields():
    raw = '{"skills": [{"skill": "Python", "relevance": "good"}]}'
    result = parse_resume_analysis(raw)
    assert result.skills == [{"skill": "Python", "relevance": "good"}]
    assert result.experience == []
    assert result.summary == ""
    assert result.feedback.overall_score == 5.0


def test_parse_falls_back_to_empty_when_skills_are_plain_strings():
    # Old pre-relevance-tier format (list[str]) no longer validates against
    # the list[dict] field — the whole response falls back to safe defaults
    # rather than partially parsing, consistent with any other malformed AI output.
    raw = '{"skills": ["Python", "FastAPI"], "summary": "test"}'
    result = parse_resume_analysis(raw)
    assert result.skills == []
    assert result.summary == ""


def test_parsed_resume_data_defaults():
    data = ParsedResumeData()
    assert data.skills == []
    assert data.experience == []
    assert data.projects == []
    assert data.education == []
    assert data.additional_sections == []
    assert data.summary == ""
    assert data.feedback == ResumeFeedback()
    assert data.feedback.overall_score == 5.0


def test_resume_feedback_clamps_score_above_10():
    feedback = ResumeFeedback(overall_score=15.0)
    assert feedback.overall_score == 10.0


def test_resume_feedback_clamps_score_below_0():
    feedback = ResumeFeedback(overall_score=-3.0)
    assert feedback.overall_score == 0.0


def test_resume_feedback_defaults():
    feedback = ResumeFeedback()
    assert feedback.overall_score == 5.0
    assert feedback.feedback_text == ""
    assert feedback.strengths == []
    assert feedback.weaknesses == []
    assert feedback.suggestions == []
