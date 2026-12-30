# 🚀 SkillNest | AI-Powered Talent Marketplace

### Connecting Talent with Opportunities Through Intelligent AI-Driven Matching.

SkillNest is a full-stack AI-powered talent marketplace designed to connect students, freelancers, and recruiters through intelligent skill matching, career development tools, and streamlined recruitment workflows.

The platform combines modern web technologies with AI-driven analysis to help recruiters identify relevant candidates while enabling individuals to discover opportunities, understand their skill gaps, and improve their career readiness.

---

## 🎯 The Problem We're Solving

Traditional recruitment platforms often rely heavily on keyword-based searches and manual candidate screening, making it difficult to identify the right talent efficiently.

SkillNest addresses this challenge through:

- Intelligent candidate-job matching.
- Context-aware skill and profile analysis.
- Automated skill-gap identification.
- Personalized learning recommendations.
- A centralized recruiter application management workspace.

---

## ✨ Core Features

### 👨‍🎓 Student & Freelancer Portal

- Secure registration and authentication.
- Personal profile and skill management.
- Browse jobs and freelance projects.
- Apply for available opportunities.
- AI-powered job matching.
- Skill-gap analysis.
- Personalized, rule-based learning roadmaps.

### 🏢 Recruiter Workspace

- Dedicated recruiter authentication.
- Create and manage job listings.
- View applicants for recruiter-owned jobs.
- AI-powered candidate relevance scoring.
- Candidate profile, skills, and portfolio overview.
- Application status management:
  - Pending
  - Shortlisted
  - Accepted
  - Rejected
- Interview date and time management.
- Private recruiter notes.

### 🤖 AI-Powered Matching Engine

SkillNest integrates a Python-based AI service to analyze candidate-job compatibility.

**Implemented techniques:**

- TF-IDF Vectorization
- Cosine Similarity
- Weighted Contextual Matching
- Skill-Gap Analysis
- Rule-Based Learning Recommendations

**Weighted matching factors:**

| Parameter | Weight |
|---|---:|
| Skills | 40% |
| Experience | 15% |
| Portfolio | 15% |
| Budget | 10% |
| Rating | 10% |
| Availability | 5% |
| Preference | 5% |

The weighted factors provide contextual signals beyond simple text similarity. These are configurable initial assumptions, not scientifically validated performance metrics.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| AI Microservice | Python, FastAPI |
| Authentication | JWT, bcrypt |
| AI Techniques | TF-IDF, Cosine Similarity |
| Containerization | Docker, Docker Compose |
| API Architecture | REST APIs |

---

## 🏗️ System Architecture

```text
                 SKILLNEST
                     |
          +----------+----------+
          |                     |
       FRONTEND              USERS
       React.js        Students / Recruiters
          |
          v
      BACKEND API
    Node.js + Express
          |
     +----+---------+
     |              |
     v              v
  MongoDB       AI MICROSERVICE
  Database      Python + FastAPI
                     |
              +------+------+
              |             |
           TF-IDF       Cosine
                       Similarity
              |             |
              +------+------+
                     |
              Matching Results
                     |
              Backend Response
                     |
              Frontend Display
```

---

## 🔍 Engineering Highlights

- **Role-Based Workflows:** Separate student and recruiter experiences.
- **Secure Authentication:** JWT-based authentication with bcrypt password hashing.
- **Microservice Architecture:** Dedicated Python FastAPI service for AI operations.
- **Database Management:** MongoDB collections for users, jobs, and applications.
- **Explainable Matching:** Candidate relevance scoring based on multiple contextual factors.
- **Application Lifecycle:** Recruiter-side candidate status and interview management.
- **Containerization:** Docker Compose configuration for running multiple services.

---

## 📂 Project Structure

```text
SkillNest/
│
├── ai-service/
│   ├── app/
│   ├── Dockerfile
│   └── requirements.txt
│
├── backend/
│   ├── src/
│   │   ├── models.js
│   │   ├── server.js
│   │   └── seed.js
│   ├── package.json
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── nginx.conf
│   └── Dockerfile
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js 20+
- Python 3.10+
- MongoDB 7+
- Docker Desktop (optional)

### Option 1: Run Using Docker

Clone the repository:

```bash
git clone https://github.com/AmanGuleriya04/SkillNest-AI-Powered-Career-Platform.git

cd SkillNest-AI-Powered-Career-Platform
```

Configure the required environment variables using the provided `.env.example` files.

Start the services:

```bash
docker compose up --build -d
```

Seed the database:

```bash
docker compose exec backend npm run seed
```

### Option 2: Run Services Individually

**AI Service**

```bash
cd ai-service
python -m venv .venv
```

Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

**Backend**

```bash
cd backend
npm install
```

Configure `.env`, then:

```bash
npm run seed
npm run dev
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Open the application:

`http://localhost:5173`

---

## 🔑 Demo Credentials

Available after running the database seed script.

| Role | Email | Password |
|---|---|---|
| Student | student@skillnest.demo | SkillNest123! |
| Recruiter | recruiter@skillnest.demo | SkillNest123! |

*For local demonstration purposes only.*

---

## 📡 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User authentication |
| GET | `/api/auth/me` | Current user details |
| GET/PUT | `/api/users/me` | User profile |
| GET/POST | `/api/jobs` | Browse and create jobs |
| GET | `/api/jobs/:id` | Job details |
| POST | `/api/jobs/:id/apply` | Apply for a job |
| POST | `/api/ai/match` | AI matching |
| POST | `/api/ai/skill-gap` | Skill-gap analysis |
| GET | `/api/health` | Health check |

---

## 🚧 Current Scope & Future Enhancements

The current implementation focuses on the core talent marketplace and recruiter workflows.

Potential future enhancements:

- Automated resume parsing and extraction.
- Real-time recruiter-candidate messaging.
- Integrated payment gateway.
- Email notifications and interview reminders.
- Advanced recommendation models.
- Cloud deployment and production monitoring.
- Independent evaluation of AI matching quality.

---

## 👨‍💻 About the Project

SkillNest demonstrates the integration of full-stack web development, database management, API engineering, and AI-based recommendation techniques in a practical talent marketplace application.

**Project Developer:** Aman Guleriya

**GitHub:** [@AmanGuleriya04](https://github.com/AmanGuleriya04)

**Repository:** [SkillNest – AI-Powered Talent Marketplace](https://github.com/AmanGuleriya04/SkillNest-AI-Powered-Career-Platform)

---

*Built to make talent discovery and career development smarter through technology.*
