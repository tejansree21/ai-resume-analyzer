from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
import os
import tempfile

from extractor import extract_text_from_pdf
from analyzer import analyze_resume

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
async def analyze(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):
    """Upload a resume PDF and job description, get analysis."""
    # Save uploaded file temporarily
    ext = os.path.splitext(resume.filename)[1]
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        content = await resume.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        # Extract text from PDF
        resume_text = extract_text_from_pdf(tmp_path)

        if not resume_text.strip():
            return {"error": "Could not extract text from PDF. Make sure it's not a scanned image."}

        # Analyze with Gemini
        result = analyze_resume(resume_text, job_description)
        result["resume_text"] = resume_text[:500] + "..." if len(resume_text) > 500 else resume_text

        return result
    finally:
        os.unlink(tmp_path)