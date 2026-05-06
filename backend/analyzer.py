import os
import json
from groq import Groq

def get_client():
    return Groq(api_key=os.getenv("GROQ_API_KEY"))

def analyze_resume(resume_text: str, job_description: str) -> dict:
    client = get_client()

    prompt = f"""You are an expert ATS (Applicant Tracking System) analyzer and career coach.

Analyze the following resume against the job description. Return your analysis as a JSON object with EXACTLY this structure (no markdown, no code fences, just raw JSON):

{{
    "overall_score": <number 0-100>,
    "score_breakdown": {{
        "skills_match": <number 0-100>,
        "experience_relevance": <number 0-100>,
        "education_fit": <number 0-100>,
        "keywords_optimization": <number 0-100>
    }},
    "summary": "<2-3 sentence overall assessment>",
    "matched_skills": ["<skill1>", "<skill2>"],
    "missing_skills": ["<skill1>", "<skill2>"],
    "matched_keywords": ["<keyword1>", "<keyword2>"],
    "missing_keywords": ["<keyword1>", "<keyword2>"],
    "experience_analysis": "<paragraph analyzing how well the experience aligns>",
    "section_feedback": [
        {{
            "section": "<section name>",
            "rating": "<strong/adequate/weak>",
            "feedback": "<specific feedback>",
            "suggestion": "<specific rewrite or improvement suggestion>"
        }}
    ],
    "rewrite_suggestions": [
        {{
            "original": "<original bullet point or text from resume>",
            "improved": "<improved version with better action verbs, metrics, keywords>",
            "reason": "<why this is better>"
        }}
    ],
    "top_recommendations": ["<recommendation 1>", "<recommendation 2>", "<recommendation 3>"]
}}

RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description}

Return ONLY the JSON object. No markdown, no explanation, no code fences."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "user", "content": prompt}
        ],
        temperature=0.3
    )

    response_text = response.choices[0].message.content.strip()

    # Clean up response
    if response_text.startswith("```"):
        response_text = response_text.split("\n", 1)[1]
    if response_text.endswith("```"):
        response_text = response_text.rsplit("```", 1)[0]
    if response_text.startswith("json"):
        response_text = response_text[4:]
    response_text = response_text.strip()

    try:
        result = json.loads(response_text)
    except json.JSONDecodeError:
        result = {
            "overall_score": 0,
            "summary": "Failed to parse analysis. Please try again.",
            "raw_response": response_text,
            "error": True
        }

    return result