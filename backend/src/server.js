import 'dotenv/config';
import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import { User, Job, Application } from './models.js';

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const sign = user => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
async function auth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Authentication required.' });
  try { const payload = jwt.verify(token, process.env.JWT_SECRET); req.user = await User.findById(payload.id); if (!req.user) return res.status(401).json({ message: 'Account not found.' }); next(); }
  catch { return res.status(401).json({ message: 'Invalid or expired token.' }); }
}
const safeUser = u => ({ id: u._id, name: u.name, email: u.email, role: u.role, headline: u.headline, bio: u.bio, skills: u.skills, experienceYears: u.experienceYears, portfolioText: u.portfolioText, portfolioUrl: u.portfolioUrl, hourlyRate: u.hourlyRate, availability: u.availability, preferences: u.preferences, rating: u.rating });

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'skillnest-api' }));
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role = 'student' } = req.body;
  if (!name || !email || !password || password.length < 8) return res.status(400).json({ message: 'Name, email and password (8+ characters) are required.' });
  if (!['student', 'recruiter'].includes(role)) return res.status(400).json({ message: 'Invalid role.' });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Email is already registered.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role });
  res.status(201).json({ token: sign(user), user: safeUser(user) });
});
app.post('/api/auth/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ message: 'Incorrect email or password.' });
  res.json({ token: sign(user), user: safeUser(user) });
});
app.get('/api/auth/me', auth, (req, res) => res.json({ user: safeUser(req.user) }));
app.get('/api/users/me', auth, (req, res) => res.json({ user: safeUser(req.user) }));
app.put('/api/users/me', auth, async (req, res) => {
  const allowed = ['headline','bio','skills','experienceYears','portfolioText','portfolioUrl','hourlyRate','availability','preferences'];
  for (const key of allowed) if (req.body[key] !== undefined) req.user[key] = req.body[key];
  await req.user.save(); res.json({ user: safeUser(req.user) });
});
app.get('/api/jobs', async (_req, res) => {
  const jobs = await Job.find().populate('createdBy', 'name').sort({ createdAt: -1 }).limit(100);
  res.json({ jobs });
});
app.post('/api/jobs', auth, async (req, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Only recruiters can post opportunities.' });
  const { title, company, description, skills = [], experienceYears = 0, budgetMin = 0, budgetMax = 0, type = 'project' } = req.body;
  if (!title || !company || !description) return res.status(400).json({ message: 'Title, company and description are required.' });
  const job = await Job.create({ title, company, description, skills, experienceYears, budgetMin, budgetMax, type, createdBy: req.user._id });
  res.status(201).json({ job });
});
app.get('/api/jobs/:id', async (req, res) => {
  const job = await Job.findById(req.params.id).populate('createdBy', 'name');
  if (!job) return res.status(404).json({ message: 'Opportunity not found.' }); res.json({ job });
});
app.post('/api/jobs/:id/apply', auth, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ message: 'Only student/freelancer accounts can apply.' });
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Opportunity not found.' });
  if (job.createdBy.equals(req.user._id)) return res.status(403).json({ message: 'You cannot apply to your own opportunity.' });
  const existing = await Application.findOne({ job: job._id, applicant: req.user._id });
  if (existing || job.applicants.some(id => id.equals(req.user._id))) return res.status(409).json({ message: 'You have already applied.' });
  await Application.create({ job: job._id, applicant: req.user._id });
  job.applicants.push(req.user._id);
  await job.save();
  res.status(201).json({ message: 'Application submitted.', application: { status: 'pending' } });
});

// Student: see the signed-in student's own applications and recruiter updates.
app.get('/api/applications/me', auth, async (req, res) => {
  if (req.user.role !== 'student') return res.status(403).json({ message: 'Student access required.' });
  // Backfill applications created by older versions that only stored job.applicants.
  const legacyJobs = await Job.find({ applicants: req.user._id }).select('_id');
  for (const job of legacyJobs) {
    await Application.updateOne(
      { job: job._id, applicant: req.user._id },
      { $setOnInsert: { job: job._id, applicant: req.user._id, status: 'pending' } },
      { upsert: true }
    );
  }
  const applications = await Application.find({ applicant: req.user._id })
    .populate({ path: 'job', select: 'title company type createdAt', populate: { path: 'createdBy', select: 'name email' } })
    .sort({ updatedAt: -1 });
  res.json({ applications });
});

// Recruiter: list only opportunities owned by the signed-in recruiter.
app.get('/api/recruiter/jobs', auth, async (req, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Recruiter access required.' });
  const jobs = await Job.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
  res.json({ jobs });
});

// Recruiter: view applicants for their own jobs. Backfill applications created by older versions.
app.get('/api/recruiter/applications', auth, async (req, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Recruiter access required.' });
  const jobs = await Job.find({ createdBy: req.user._id }).select('_id');
  const jobIds = jobs.map(job => job._id);
  const ownedJobs = await Job.find({ _id: { $in: jobIds } });
  for (const job of ownedJobs) {
    for (const applicantId of job.applicants) {
      await Application.updateOne({ job: job._id, applicant: applicantId }, { $setOnInsert: { job: job._id, applicant: applicantId, status: 'pending' } }, { upsert: true });
    }
  }
  const applications = await Application.find({ job: { $in: jobIds } })
    .populate('job', 'title company type createdAt description skills experienceYears budgetMin budgetMax')
    .populate('applicant', 'name email headline bio skills experienceYears portfolioText portfolioUrl hourlyRate availability preferences rating')
    .sort({ createdAt: -1 });
  const ranked = await Promise.all(applications.map(async application => {
    const candidate = application.applicant;
    const opportunity = application.job;
    let aiMatch = null;
    try {
      const response = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8001'}/match`, {
        profile: { name: candidate.name, skills: candidate.skills, experience_years: candidate.experienceYears, portfolio_text: candidate.portfolioText, hourly_rate: candidate.hourlyRate, availability: candidate.availability, preferences: candidate.preferences, rating: candidate.rating },
        job: { title: opportunity.title, description: opportunity.description, skills: opportunity.skills, experience_years: opportunity.experienceYears, budget_min: opportunity.budgetMin, budget_max: opportunity.budgetMax, availability_required: true, type: opportunity.type }
      });
      aiMatch = response.data;
    } catch (error) { console.error('AI candidate ranking unavailable:', error.message); }
    return { ...application.toObject(), aiMatch };
  }));
  res.json({ applications: ranked });
});

// Recruiter: update application status, private notes, or interview schedule.
app.patch('/api/recruiter/applications/:id', auth, async (req, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Recruiter access required.' });
  const application = await Application.findById(req.params.id).populate('job', 'createdBy');
  if (!application) return res.status(404).json({ message: 'Application not found.' });
  if (!application.job.createdBy.equals(req.user._id)) return res.status(403).json({ message: 'You do not own this opportunity.' });
  const { status, recruiterNotes, recruiterMessage, interviewAt } = req.body;
  if (status !== undefined) {
    if (!['pending', 'shortlisted', 'accepted', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid application status.' });
    application.status = status;
  }
  if (recruiterNotes !== undefined) application.recruiterNotes = String(recruiterNotes).slice(0, 2000);
  if (recruiterMessage !== undefined) application.recruiterMessage = String(recruiterMessage).slice(0, 2000);
  if (interviewAt !== undefined) {
    const date = interviewAt ? new Date(interviewAt) : null;
    if (date && Number.isNaN(date.getTime())) return res.status(400).json({ message: 'Invalid interview date.' });
    application.interviewAt = date;
  }
  await application.save();
  res.json({ application });
});
app.post('/api/ai/match', auth, async (req, res) => {
  const job = await Job.findById(req.body.jobId); if (!job) return res.status(404).json({ message: 'Opportunity not found.' });
  const response = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8001'}/match`, { profile: { name: req.user.name, skills: req.user.skills, experience_years: req.user.experienceYears, portfolio_text: req.user.portfolioText, hourly_rate: req.user.hourlyRate, availability: req.user.availability, preferences: req.user.preferences, rating: req.user.rating }, job: { title: job.title, description: job.description, skills: job.skills, experience_years: job.experienceYears, budget_min: job.budgetMin, budget_max: job.budgetMax, availability_required: job.availabilityRequired, type: job.type } });
  res.json(response.data);
});
app.post('/api/ai/skill-gap', auth, async (req, res) => {
  const response = await axios.post(`${process.env.AI_SERVICE_URL || 'http://127.0.0.1:8001'}/skill-gap`, { current_skills: req.user.skills, required_skills: req.body.requiredSkills || [], target_role: req.body.targetRole || 'Target role' });
  res.json(response.data);
});
app.use((err, _req, res, _next) => { console.error(err); res.status(err.response?.status || 500).json({ message: err.response?.data?.detail || err.message || 'Server error.' }); });

const port = process.env.PORT || 5000;
await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillnest');
app.listen(port, () => console.log(`SkilNest API running on http://localhost:${port}`));
