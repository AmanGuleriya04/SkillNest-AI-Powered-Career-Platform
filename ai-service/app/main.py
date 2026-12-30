from fastapi import FastAPI
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List
import re

app = FastAPI(title="SkillNest AI Service", version="1.0.0", description="Explainable talent matching and skill-gap analysis")

class Profile(BaseModel):
    name: str = "Candidate"
    skills: List[str] = []
    experience_years: float = 0
    portfolio_text: str = ""
    hourly_rate: float = 0
    availability: bool = True
    preferences: List[str] = []
    rating: float = 0

class Job(BaseModel):
    title: str
    description: str = ""
    skills: List[str] = []
    experience_years: float = 0
    budget_min: float = 0
    budget_max: float = 0
    availability_required: bool = True
    type: str = "project"

class MatchRequest(BaseModel):
    profile: Profile
    job: Job

class GapRequest(BaseModel):
    current_skills: List[str] = []
    required_skills: List[str] = []
    target_role: str = "Target role"

@app.get("/health")
def health():
    return {"status": "ok", "service": "SkillNest-ai"}

def norm(value: str) -> str:
    return re.sub(r"\s+", " ", value.strip().lower())

def text_similarity(profile: Profile, job: Job) -> float:
    profile_text = " ".join(profile.skills) + " " + profile.portfolio_text
    job_text = job.title + " " + job.description + " " + " ".join(job.skills)
    if not profile_text.strip() or not job_text.strip():
        return 0.0
    matrix = TfidfVectorizer(stop_words="english", ngram_range=(1, 2)).fit_transform([profile_text, job_text])
    return float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])

def clamp(value: float) -> float:
    return max(0.0, min(100.0, value))

@app.post("/match")
def match(request: MatchRequest):
    p, j = request.profile, request.job
    pskills = {norm(x) for x in p.skills}
    jskills = {norm(x) for x in j.skills}
    overlap = pskills & jskills
    exact_skill_score = (len(overlap) / len(jskills) * 100) if jskills else 0.0
    exp_score = 100.0 if j.experience_years <= 0 else clamp(p.experience_years / j.experience_years * 100)
    portfolio_score = 100.0 if p.portfolio_text.strip() else 0.0
    if j.budget_max > 0 and p.hourly_rate > 0:
        budget_score = 100.0 if j.budget_min <= p.hourly_rate <= j.budget_max else (70.0 if p.hourly_rate <= j.budget_max * 1.2 else 30.0)
    else:
        budget_score = 70.0  # neutral, not treated as a hard failure when budget data is absent
    rating_score = clamp((p.rating / 5) * 100) if p.rating > 0 else 60.0  # neutral cold-start prior
    availability_score = 100.0 if (p.availability or not j.availability_required) else 0.0
    prefs = {norm(x) for x in p.preferences}
    pref_score = 100.0 if not prefs or any(x in norm(j.title + " " + j.description + " " + j.type) for x in prefs) else 50.0
    weights = {"skill_match": .40, "experience": .15, "portfolio": .15, "budget": .10, "rating": .10, "availability": .05, "preference": .05}
    similarity = text_similarity(p, j)
    # Fold text relevance into the report's 40% skill factor; preserve the seven published factor weights.
    skill_score = exact_skill_score * .75 + (similarity * 100) * .25
    factors = {"skill_match": skill_score, "experience": exp_score, "portfolio": portfolio_score, "budget": budget_score, "rating": rating_score, "availability": availability_score, "preference": pref_score}
    final_score = round(clamp(sum(factors[k] * weights[k] for k in weights)), 1)
    missing = sorted(jskills - pskills)
    matched = sorted(overlap)
    reasons = [f"Matched skills: {', '.join(matched)}" if matched else "No exact required skills matched."]
    if missing: reasons.append(f"Skills to develop: {', '.join(missing)}")
    reasons.append(f"Text relevance (TF-IDF/cosine): {round(similarity * 100, 1)}%")
    return {"match_score": final_score, "text_similarity": round(similarity * 100, 1), "factor_scores": {k: round(v, 1) for k, v in factors.items()}, "weights": weights, "matched_skills": matched, "missing_skills": missing, "reasons": reasons, "method": "TF-IDF + cosine similarity + weighted contextual factors", "disclaimer": "A prototype ranking aid, not a hiring decision or validated probability."}

@app.post("/skill-gap")
def skill_gap(request: GapRequest):
    current = {norm(x): x.strip() for x in request.current_skills if x.strip()}
    required = {norm(x): x.strip() for x in request.required_skills if x.strip()}
    matched_keys = sorted(set(current) & set(required))
    missing_keys = sorted(set(required) - set(current))
    matched = [required[k] for k in matched_keys]
    missing = [required[k] for k in missing_keys]
    roadmap = [{"step": i + 1, "skill": skill, "activity": f"Study {skill} fundamentals, complete a guided exercise, then build a small portfolio project using {skill}.", "milestone": f"Demonstrate {skill} in a practical project"} for i, skill in enumerate(missing)]
    coverage = round(len(matched) / len(required) * 100, 1) if required else 0.0
    return {"target_role": request.target_role, "matched_skills": matched, "missing_skills": missing, "coverage_percent": coverage, "roadmap": roadmap, "note": "Skill comparison uses normalized exact skill names in this baseline. Add an approved skill taxonomy/synonym map for production use."}
