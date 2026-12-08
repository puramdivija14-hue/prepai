import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Play,
  BotMessageSquare,
  FileText,
  HelpCircle,
  CalendarCheck2,
  BarChart3,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Award,
  Zap,
  Users,
  Shield,
  X,
  ExternalLink
} from 'lucide-react';
import heroIllustration from '../assets/hero_illustration.jpg';

export const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [activeDemoTab, setActiveDemoTab] = useState(0);

  const demoTabs = [
    {
      title: 'AI Tutor',
      icon: BotMessageSquare,
      headline: 'Concept explanations with ELI5, Step-by-Step, and Exam-focused modes',
      desc: 'Ask complex algorithms, machine learning backprop, or dynamic programming questions and get instant pedagogical answers with page citations from your course notes.',
      badge: 'Interactive AI'
    },
    {
      title: 'PDF Studio',
      icon: FileText,
      headline: 'Instant text extraction, key points, and grounded Q&A from lecture notes',
      desc: 'Upload class PDFs and notes. Search within documents, get executive summaries, and generate study quizzes straight from lecture slides.',
      badge: 'Document RAG'
    },
    {
      title: 'Quiz Center',
      icon: HelpCircle,
      headline: 'Diagnostic MCQs with difficulty tiers, countdown timer, and question palette',
      desc: 'Practice with Basic, Intermediate, and Advanced MCQs. Real-time timer, mark-for-review palette, and instant score breakdowns with explanations.',
      badge: 'Adaptive Testing'
    },
    {
      title: 'Study Planner',
      icon: CalendarCheck2,
      headline: 'Dynamic calendar adapting to upcoming exam deadlines and weak topics',
      desc: 'Never miss an exam milestone. PrepPilot automatically schedules revision tasks based on your quiz performance and available study hours.',
      badge: 'Personalized Planning'
    },
    {
      title: 'Analytics',
      icon: BarChart3,
      headline: 'Comprehensive mastery tracking, score trends, and weak topic alerts',
      desc: 'Visualize your progress with score trend charts, subject mastery bars, and correct vs. incorrect donut analytics.',
      badge: 'Actionable Insights'
    }
  ];

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  const featureCards = [
    {
      id: 'ai-tutor',
      title: 'AI Tutor',
      subtitle: 'Learn smarter.',
      desc: 'Instant concept explanations, step-by-step math derivations, and citation-grounded answers.',
      icon: BotMessageSquare,
      badge: '24/7 Companion',
      color: 'bg-[#EDE7FF] text-[#5838E8]',
      target: '/tutor'
    },
    {
      id: 'pdf-learning',
      title: 'PDF Learning',
      subtitle: 'From your notes.',
      desc: 'Upload university slides & PDFs. Extract key formulas, summaries, and ask document-grounded questions.',
      icon: FileText,
      badge: 'PyMuPDF RAG',
      color: 'bg-[#EDE7FF] text-[#5838E8]',
      target: '/pdf-studio'
    },
    {
      id: 'quiz-practice',
      title: 'Quiz Practice',
      subtitle: 'Topic-wise MCQs.',
      desc: 'Test your knowledge with timed tests, difficulty levels, question palettes, and diagnostic analytics.',
      icon: HelpCircle,
      badge: 'Adaptive MCQs',
      color: 'bg-[#EDE7FF] text-[#5838E8]',
      target: '/quiz'
    },
    {
      id: 'study-planner',
      title: 'Study Planner',
      subtitle: 'Personalized plan.',
      desc: 'Adaptive study timetable calibrated to your exam dates, weak topics, and daily available study hours.',
      icon: CalendarCheck2,
      badge: 'Adaptive Agenda',
      color: 'bg-[#EDE7FF] text-[#5838E8]',
      target: '/planner'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F5FF] text-[#20185B] font-sans selection:bg-[#EDE7FF] selection:text-[#5838E8]">
      
      {/* 1. Header matching Reference UI */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E5E0F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#5838E8] to-[#7b5df5] text-white flex items-center justify-center shadow-md shadow-[#5838E8]/25 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-[#20185B] tracking-tight">
                PrepPilot <span className="text-[#5838E8]">AI</span>
              </span>
              <p className="text-[10px] font-bold text-[#77758F] uppercase tracking-wider -mt-1">
                Adaptive Learning Companion
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#20185B]">
            <a href="#hero" className="hover:text-[#5838E8] transition-colors">Home</a>
            <a href="#features" className="hover:text-[#5838E8] transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-[#5838E8] transition-colors">How It Works</a>
            <a href="#contact" className="hover:text-[#5838E8] transition-colors">Contact</a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary py-2 px-5 text-xs sm:text-sm">
                Go to Dashboard
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  id="landing-login-btn"
                  className="btn-outline-purple py-2 px-4 text-xs sm:text-sm"
                >
                  Log In
                </Link>
                <button
                  onClick={handleGetStarted}
                  id="landing-get-started-btn"
                  className="btn-primary py-2 px-5 text-xs sm:text-sm"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section matching Reference UI Two-Column */}
      <section id="hero" className="pt-10 pb-16 lg:pt-16 lg:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDE7FF] border border-[#E5E0F5] text-xs font-bold text-[#5838E8]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen Student Exam Companion</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#20185B] tracking-tight leading-[1.1]">
                  PrepPilot <span className="text-[#5838E8]">AI</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-[#20185B]/90">
                  Your Adaptive Learning Companion for Personalized Exam Preparation
                </p>
              </div>

              <p className="text-base sm:text-lg text-[#77758F] leading-relaxed max-w-2xl font-medium">
                Upload your notes, ask questions, take quizzes, track progress and get a personalized study plan — all in one place.
              </p>

              {/* Action Buttons with Prominent Sign In */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/login"
                  id="hero-signin-btn"
                  className="btn-primary text-base py-3.5 px-6 shadow-lg shadow-[#5838E8]/25 hover:shadow-[#5838E8]/40 flex items-center gap-2"
                >
                  <Users className="w-5 h-5" />
                  <span>Sign In / Student Login</span>
                </Link>

                <button
                  onClick={handleGetStarted}
                  id="hero-primary-cta"
                  className="btn-outline-purple text-base py-3.5 px-6 bg-white hover:bg-[#EDE7FF]/60 flex items-center gap-1.5"
                >
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>

                <button
                  onClick={() => setDemoModalOpen(true)}
                  id="hero-watch-demo-btn"
                  className="btn-secondary text-sm py-3 px-5 group"
                >
                  <div className="w-6 h-6 rounded-full bg-[#EDE7FF] text-[#5838E8] flex items-center justify-center mr-1 group-hover:scale-110 transition-transform">
                    <Play className="w-3 h-3 fill-current" />
                  </div>
                  Watch Demo
                </button>
              </div>

              {/* Cover Page Quick Instant Sign-In Access Card */}
              {!isAuthenticated && (
                <div className="mt-4 p-4 rounded-2xl bg-white border-2 border-[#5838E8]/30 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#37C9B1] animate-pulse" />
                      <span className="text-xs font-black text-[#20185B] uppercase tracking-wider">
                        Cover Page Quick Sign-In
                      </span>
                      <span className="badge-purple text-[10px]">Instant Demo Student</span>
                    </div>
                    <p className="text-xs text-[#77758F] font-medium">
                      One-click instant login as <strong className="text-[#20185B]">student1</strong> to test real-time quizzes & progression.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                    <button
                      onClick={async () => {
                        try {
                          await login({ username_or_email: 'student1', password: 'Password123!' });
                          navigate('/dashboard');
                        } catch (err) {
                          navigate('/login');
                        }
                      }}
                      id="hero-quick-login-btn"
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#5838E8] to-[#7b5df5] text-white text-xs font-extrabold shadow-sm hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>1-Click Student Sign In</span>
                    </button>
                    <Link
                      to="/login"
                      className="text-xs font-bold text-[#5838E8] hover:underline px-2"
                    >
                      Other Login &rarr;
                    </Link>
                  </div>
                </div>
              )}

              {/* Trust Indicators */}
              <div className="pt-4 border-t border-[#E5E0F5] flex flex-wrap items-center gap-6 text-xs font-semibold text-[#77758F]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#37C9B1]" />
                  <span>Start from Zero & Level Up</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#37C9B1]" />
                  <span>Custom PPT Colors & Slide Counts</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#37C9B1]" />
                  <span>Google Skills-Style Badges</span>
                </div>
              </div>

            </div>

            {/* Right Column with Illustration & Floating Feature Labels */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              
              {/* Background ambient glow shapes */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-[#5838E8]/10 via-[#EDE7FF] to-transparent rounded-3xl blur-2xl -z-10" />

              {/* Main Illustration Card */}
              <div className="relative w-full max-w-md bg-white rounded-3xl p-3 border border-[#E5E0F5] shadow-2xl overflow-visible">
                <img
                  src={heroIllustration}
                  alt="PrepPilot AI Student & Tutor Companion"
                  className="w-full h-auto rounded-2xl object-cover"
                />

                {/* Floating Label 1: Ask Anything */}
                <div className="absolute -top-4 -left-4 bg-white/95 backdrop-blur-sm border border-[#E5E0F5] px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-2.5 animate-bounce [animation-duration:3s]">
                  <div className="w-7 h-7 rounded-xl bg-[#EDE7FF] text-[#5838E8] flex items-center justify-center font-bold">
                    <BotMessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#77758F] uppercase tracking-wider">AI Tutor</p>
                    <p className="text-xs font-extrabold text-[#20185B]">Ask Anything</p>
                  </div>
                </div>

                {/* Floating Label 2: Generate Quizzes */}
                <div className="absolute top-1/4 -right-6 bg-white/95 backdrop-blur-sm border border-[#E5E0F5] px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-2.5 animate-bounce [animation-duration:3.6s]">
                  <div className="w-7 h-7 rounded-xl bg-[#EDE7FF] text-[#5838E8] flex items-center justify-center font-bold">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#77758F] uppercase tracking-wider">Practice</p>
                    <p className="text-xs font-extrabold text-[#20185B]">Generate Quizzes</p>
                  </div>
                </div>

                {/* Floating Label 3: Personalized Plan */}
                <div className="absolute bottom-16 -left-6 bg-white/95 backdrop-blur-sm border border-[#E5E0F5] px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-2.5 animate-bounce [animation-duration:4.2s]">
                  <div className="w-7 h-7 rounded-xl bg-[#EDE7FF] text-[#37C9B1] flex items-center justify-center font-bold">
                    <CalendarCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#77758F] uppercase tracking-wider">Schedule</p>
                    <p className="text-xs font-extrabold text-[#20185B]">Personalized Plan</p>
                  </div>
                </div>

                {/* Floating Label 4: Track Progress */}
                <div className="absolute -bottom-4 right-4 bg-white/95 backdrop-blur-sm border border-[#E5E0F5] px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-2.5 animate-bounce [animation-duration:3.2s]">
                  <div className="w-7 h-7 rounded-xl bg-[#EDE7FF] text-[#FF947E] flex items-center justify-center font-bold">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-[#77758F] uppercase tracking-wider">Analytics</p>
                    <p className="text-xs font-extrabold text-[#20185B]">Track Progress</p>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      </section>

      {/* 3. Below Hero: Four Compact Feature Cards */}
      <section id="features" className="py-12 bg-white border-y border-[#E5E0F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="badge-purple mb-2">Core Learning Pillars</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#20185B]">
              Everything you need to excel in your exams
            </h2>
            <p className="text-sm text-[#77758F] mt-1.5 font-medium">
              Four unified modules connected in a continuous, personalized study cycle.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featureCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  onClick={() => navigate(card.target)}
                  id={`feature-card-${card.id}`}
                  className="prep-card p-6 cursor-pointer group hover:-translate-y-1.5 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#EDE7FF] text-[#5838E8] flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F7F5FF] text-[#5838E8] border border-[#E5E0F5]">
                        {card.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-[#20185B] group-hover:text-[#5838E8] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs font-bold text-[#5838E8] mb-2">
                      {card.subtitle}
                    </p>
                    <p className="text-xs text-[#77758F] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#F7F5FF] flex items-center text-xs font-bold text-[#5838E8] group-hover:translate-x-1 transition-transform">
                    <span>Explore {card.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 4. How It Works Section */}
      <section id="how-it-works" className="py-16 lg:py-24 bg-[#F7F5FF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="badge-teal mb-2">Step-by-Step Methodology</span>
            <h2 className="text-3xl font-extrabold text-[#20185B]">How PrepPilot Works</h2>
            <p className="text-sm text-[#77758F] mt-2">
              Transform passive study notes into active mastery and higher exam scores.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="prep-card p-7 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#5838E8] text-white font-extrabold text-lg flex items-center justify-center mx-auto shadow-md shadow-[#5838E8]/20">
                1
              </div>
              <h3 className="text-lg font-extrabold text-[#20185B]">Upload Your Syllabus & Notes</h3>
              <p className="text-xs text-[#77758F] leading-relaxed">
                Drop in PDFs of lecture slides, textbook chapters, or handwritten notes. PrepPilot extracts and indexes passages with page-level precision.
              </p>
            </div>

            <div className="prep-card p-7 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#37C9B1] text-white font-extrabold text-lg flex items-center justify-center mx-auto shadow-md shadow-[#37C9B1]/20">
                2
              </div>
              <h3 className="text-lg font-extrabold text-[#20185B]">Interact & Test Topic-wise</h3>
              <p className="text-xs text-[#77758F] leading-relaxed">
                Clarify difficult concepts with the AI Tutor in ELI5 or Exam mode, then take diagnostic quizzes to pinpoint weak topics.
              </p>
            </div>

            <div className="prep-card p-7 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#FF947E] text-white font-extrabold text-lg flex items-center justify-center mx-auto shadow-md shadow-[#FF947E]/20">
                3
              </div>
              <h3 className="text-lg font-extrabold text-[#20185B]">Follow Your Adaptive Plan</h3>
              <p className="text-xs text-[#77758F] leading-relaxed">
                PrepPilot constantly recalculates your study agenda based on upcoming exam dates and quiz errors, ensuring you revise the right topics first.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer & Contact */}
      <footer id="contact" className="bg-[#21156E] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-6 h-6 text-[#37C9B1]" />
                <span className="text-lg font-black tracking-tight text-white">PrepPilot AI</span>
              </div>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                Adaptive Learning Companion for Personalized Exam Preparation. Department of CSE (AI & ML), VFSTR.
              </p>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-3">Platform</h5>
              <ul className="space-y-2 text-xs text-purple-200/80 font-medium">
                <li><Link to="/tutor" className="hover:text-white transition-colors">AI Tutor</Link></li>
                <li><Link to="/pdf-studio" className="hover:text-white transition-colors">PDF Learning Studio</Link></li>
                <li><Link to="/quiz" className="hover:text-white transition-colors">Quiz Center</Link></li>
                <li><Link to="/planner" className="hover:text-white transition-colors">Study Planner</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-3">Resources</h5>
              <ul className="space-y-2 text-xs text-purple-200/80 font-medium">
                <li><Link to="/analytics" className="hover:text-white transition-colors">Performance Analytics</Link></li>
                <li><Link to="/study-materials" className="hover:text-white transition-colors">Study Materials</Link></li>
                <li><Link to="/achievements" className="hover:text-white transition-colors">Badges & Streaks</Link></li>
                <li><Link to="/settings" className="hover:text-white transition-colors">Settings & API Keys</Link></li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-3">Notice</h5>
              <p className="text-[11px] text-purple-200/70 leading-relaxed">
                PrepPilot AI is designed to supplement classroom instruction and does not replace official academic curriculum guidelines or faculty advice.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-purple-900/60 flex flex-col sm:flex-row items-center justify-between text-xs text-purple-300/70">
            <p>© 2026 PrepPilot AI • Ideathon 2.0 Initiative. All rights reserved.</p>
            <p className="mt-2 sm:mt-0">Designed to exact UI specification • Pure React & FastAPI</p>
          </div>
        </div>
      </footer>

      {/* 7. Watch Demo Interactive Tour Modal */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#21156E]/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-[#E5E0F5] shadow-2xl overflow-hidden animate-fade-in">
            <div className="px-6 py-4 border-b border-[#E5E0F5] flex items-center justify-between bg-[#F7F5FF]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#5838E8] text-white flex items-center justify-center">
                  <Play className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#20185B]">PrepPilot AI Guided Tour</h3>
                  <p className="text-[11px] text-[#77758F]">Explore the 8 integrated feature modules</p>
                </div>
              </div>
              <button
                onClick={() => setDemoModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white text-[#77758F] hover:text-[#20185B] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Feature Tabs in Modal */}
            <div className="flex border-b border-[#E5E0F5] px-6 bg-white overflow-x-auto">
              {demoTabs.map((tab, idx) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => setActiveDemoTab(idx)}
                    className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap flex items-center gap-2 transition-colors ${
                      activeDemoTab === idx
                        ? 'border-[#5838E8] text-[#5838E8]'
                        : 'border-transparent text-[#77758F] hover:text-[#20185B]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Tab Content */}
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="badge-purple">{demoTabs[activeDemoTab].badge}</span>
              </div>
              <h4 className="text-lg font-extrabold text-[#20185B]">
                {demoTabs[activeDemoTab].headline}
              </h4>
              <p className="text-xs text-[#77758F] leading-relaxed">
                {demoTabs[activeDemoTab].desc}
              </p>

              <div className="bg-[#F7F5FF] p-4 rounded-2xl border border-[#E5E0F5] space-y-2">
                <p className="text-xs font-bold text-[#20185B]">Key Feature Highlights:</p>
                <ul className="text-xs text-[#77758F] space-y-1.5">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#37C9B1]" />
                    <span>Instant AI response with zero hallucination guarantee</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#37C9B1]" />
                    <span>Persistent database state saving your quiz scores & revision tasks</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#37C9B1]" />
                    <span>Calibrated for B.Tech AIML academic syllabi and exams</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 bg-[#F7F5FF] border-t border-[#E5E0F5] flex items-center justify-between">
              <button
                onClick={() => setDemoModalOpen(false)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  setDemoModalOpen(false);
                  handleGetStarted();
                }}
                className="btn-primary text-xs py-2 px-5"
              >
                Launch Live App Now
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default LandingPage;
