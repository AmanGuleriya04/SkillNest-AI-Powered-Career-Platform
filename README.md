# SkilNest — AI-powered talent marketplace

A runnable Phase-I/college-project starter with a React frontend, Express API, MongoDB persistence, and a Python FastAPI AI service.

## What works
- Student/freelancer and recruiter registration/login (JWT + bcrypt)
- User profile and skills
- Create and browse jobs/projects
- Apply to jobs
- AI match analysis using TF-IDF + cosine similarity + the report's weighted factors
- Skill-gap analysis and a rule-based learning roadmap
- Demo seed data and health endpoints

> The AI approach follows the Phase-I report: TF-IDF/cosine similarity plus weighted contextual signals (skills 40%, experience 15%, portfolio 15%, budget 10%, rating 10%, availability 5%, preference 5%). The weights are configurable starting assumptions, not validated scientific constants. Resume upload/parsing, payments, chat, production moderation, and cloud deployment are not included in this first runnable milestone.

## Requirements
- Node.js 20+
- Python 3.10+
- MongoDB 7+ (local or Atlas)

## 1. Configure environment
Copy `.env.example` to `.env` in `backend/` and set `MONGO_URI` and `JWT_SECRET`.

## 2. Start AI service
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\\Scripts\\activate
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

## 3. Start backend
```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

## 4. Start frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## Demo accounts (after seed)
- Student: `student@skillnest.demo` / `SkillNest123!`
- Recruiter: `recruiter@skillnest.demo` / `SkillNest123!`

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET/PUT /api/users/me`
- `GET/POST /api/jobs`, `GET /api/jobs/:id`, `POST /api/jobs/:id/apply`
- `POST /api/ai/match` (backend proxy to Python AI service)
- `POST /api/ai/skill-gap`
- `GET /api/health`

## Notes
- MongoDB must be running before the backend starts.
- The AI service is called by the backend at `AI_SERVICE_URL` (default `http://localhost:8001`).
- For a real deployment, add HTTPS, rate limiting, email verification, file scanning, audit logs, stronger validation, privacy/consent flows, and independent evaluation data.

## One-command Docker setup
If Docker Desktop is installed, from the project root run:
```bash
docker compose up --build -d
docker compose exec backend npm run seed
```
Then open http://localhost:5173. API: http://localhost:5000/api/health. AI docs: http://localhost:8001/docs.
To stop: `docker compose down` (use `docker compose down -v` only if you also want to delete the local MongoDB volume).

## Recruiter workspace (complete baseline)

Recruiter accounts now have **My posted jobs** and **Applicants** navigation. The Applicants view lists candidates for jobs owned by the signed-in recruiter, shows profile/skills/portfolio details, calls the AI matching service for an explainable relevance score, and supports Pending / Shortlisted / Accepted / Rejected status, interview date/time, and private recruiter notes.

Applications are stored in the MongoDB `applications` collection. The `jobs.applicants` array is also maintained for backwards compatibility with the original job cards. When a recruiter opens Applicants, legacy applicant IDs already present in `jobs.applicants` are backfilled into `applications`.

### Apply the recruiter update

From the project root (`D:\\skillnest`), replace the updated files from this package, then run:

```powershell
docker compose up -d --build backend frontend
```

Then sign in with a recruiter account and open **Applicants**. To test end-to-end, sign in as a student in another browser/incognito window, apply to a job posted by that recruiter, then refresh the recruiter Applicants page.

Demo credentials from the seed script:
- Student: `student@skillnest.demo` / `SkillNest123!`
- Recruiter: `recruiter@skillnest.demo` / `SkillNest123!`

Do not run `docker compose down -v`; that deletes the MongoDB volume.
