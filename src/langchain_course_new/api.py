"""
Backend API for the person-summary app.

Run:   uv run uvicorn langchain_course_new.api:app --reload
Test:  open http://localhost:8000/docs
"""

import truststore

truststore.inject_into_ssl()  # must run before anything connects to the internet

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from pydantic import BaseModel

load_dotenv()

# ---------- AI part (same idea as __init__.py) ----------

SUMMARY_TEMPLATE = """
Tell me about {person}.
Give me:
1. A short summary.
2. Two interesting facts about them.
Respond in {language}.
"""

prompt = PromptTemplate(
    input_variables=["person", "language"],
    template=SUMMARY_TEMPLATE,
)

# ChatOpenAI reads the OPENAI_API_KEY environment variable by itself
llm = ChatOpenAI(
    model="gpt-5",
    timeout=60,
    max_retries=1,
)

# built once when the server starts, not on every request
chain = prompt | llm


# ---------- Web part ----------

app = FastAPI(title="Person Summary API")

# allow the frontend (running on another port) to call this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class SummaryRequest(BaseModel):
    """Shape of the JSON the frontend sends. Missing 'person' -> automatic 422 error."""

    person: str
    language: str = "Arabic"


class SummaryResponse(BaseModel):
    """Shape of the JSON we send back."""

    content: str


@app.get("/api/health")
def health():
    """Quick check that the server is running."""
    return {"status": "ok"}


@app.post("/api/summary", response_model=SummaryResponse)
def summary(req: SummaryRequest):
    response = chain.invoke({"person": req.person, "language": req.language})
    return {"content": response.content}
