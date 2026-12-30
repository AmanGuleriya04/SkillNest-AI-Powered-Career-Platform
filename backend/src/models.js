import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'recruiter'], default: 'student' },
  headline: { type: String, default: '' },
  bio: { type: String, default: '' },
  skills: [{ type: String, trim: true }],
  experienceYears: { type: Number, default: 0, min: 0 },
  portfolioText: { type: String, default: '' },
  portfolioUrl: { type: String, default: '' },
  hourlyRate: { type: Number, default: 0 },
  availability: { type: Boolean, default: true },
  preferences: [{ type: String }],
  rating: { type: Number, default: 0, min: 0, max: 5 }
}, { timestamps: true });

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  skills: [{ type: String, trim: true }],
  experienceYears: { type: Number, default: 0 },
  budgetMin: { type: Number, default: 0 },
  budgetMax: { type: Number, default: 0 },
  availabilityRequired: { type: Boolean, default: true },
  type: { type: String, enum: ['project', 'internship', 'full-time', 'part-time'], default: 'project' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['pending', 'shortlisted', 'accepted', 'rejected'], default: 'pending' },
  coverLetter: { type: String, default: '' },
  recruiterNotes: { type: String, default: '' },
  recruiterMessage: { type: String, default: '' },
  interviewAt: { type: Date, default: null }
}, { timestamps: true });
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

export const User = mongoose.model('User', userSchema);
export const Job = mongoose.model('Job', jobSchema);
export const Application = mongoose.model('Application', applicationSchema);
