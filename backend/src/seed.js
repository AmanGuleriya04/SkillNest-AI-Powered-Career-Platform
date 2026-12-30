import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Job } from './models.js';
await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/SkillNest');
await User.deleteMany({ email: { $in: ['student@SkillNest.demo','recruiter@SkillNest.demo'] } });
const password = await bcrypt.hash('SkillNest123!', 12);
const student = await User.create({ name: 'Aarav Sharma', email: 'student@SkillNest.demo', password, role: 'student', headline: 'Computer Science Student | AI/ML Enthusiast', bio: 'Interested in building practical machine learning applications.', skills: ['Python','Machine Learning','SQL','Pandas','NumPy'], experienceYears: 1, portfolioText: 'Built a diabetes prediction model using Python and Scikit-learn. Created a data analysis dashboard.', hourlyRate: 300, availability: true, preferences: ['remote','AI','machine learning'] });
const recruiter = await User.create({ name: 'Neha Verma', email: 'recruiter@SkillNest.demo', password, role: 'recruiter' });
await Job.deleteMany({ company: 'SkillNest Demo Labs' });
await Job.create([
 { title: 'Junior Machine Learning Intern', company: 'SkillNest Demo Labs', description: 'Build and evaluate classification models. Work with Python, machine learning, data preprocessing and model evaluation.', skills: ['Python','Machine Learning','Scikit-learn','Pandas'], experienceYears: 0, budgetMin: 250, budgetMax: 500, type: 'internship', createdBy: recruiter._id },
 { title: 'AI Data Analyst Project', company: 'SkillNest Demo Labs', description: 'Analyse datasets, create clean data pipelines and communicate insights using Python and SQL.', skills: ['Python','SQL','Pandas','Data Analysis'], experienceYears: 1, budgetMin: 300, budgetMax: 700, type: 'project', createdBy: recruiter._id },
 { title: 'Deep Learning Assistant', company: 'SkillNest Demo Labs', description: 'Prototype neural networks for image classification. Familiarity with TensorFlow and deep learning is useful.', skills: ['Python','Deep Learning','TensorFlow','Machine Learning'], experienceYears: 1, budgetMin: 400, budgetMax: 900, type: 'part-time', createdBy: recruiter._id }
]);
console.log(`Seeded demo users and jobs. Student: ${student.email}`); await mongoose.disconnect();
