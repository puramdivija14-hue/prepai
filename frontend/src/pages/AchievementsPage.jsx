import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Trophy,
  Award,
  Flame,
  BookOpen,
  Zap,
  BotMessageSquare,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  FileCheck2,
  Printer,
  X,
  RotateCcw,
  ShieldCheck,
  GraduationCap
} from 'lucide-react';

export const AchievementsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const [analyticsRes, attemptsRes, materialsRes, tasksRes] = await Promise.all([
        api.get('/analytics/dashboard').catch(() => null),
        api.get('/quizzes/attempts').catch(() => null),
        api.get('/materials').catch(() => null),
        api.get('/planner/tasks').catch(() => null),
      ]);

      if (analyticsRes?.data) setAnalytics(analyticsRes.data);
      if (attemptsRes?.data) setAttempts(attemptsRes.data);
      if (materialsRes?.data) setMaterials(materialsRes.data);
      if (tasksRes?.data) setTasks(tasksRes.data);
    } catch (e) {
      console.warn("Could not load achievement metrics", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  // Derived real-time progress starting from ZERO
  const totalQuizzes = attempts.length;
  const highScoresCount = attempts.filter(a => (a.score_percentage || 0) >= 90).length;
  const streakDays = analytics?.learning_streak_days || 0;
  const materialsCount = materials.length;
  const completedTasksCount = tasks.filter(t => t.is_completed).length;

  // Google Skills-Style Dynamic Badges (Start at 0)
  const badges = [
    {
      id: 'first-quiz',
      title: 'First Quiz Diagnostic',
      desc: 'Complete your very first diagnostic quiz to establish baseline mastery.',
      icon: Award,
      unlocked: totalQuizzes >= 1,
      progress: Math.min(totalQuizzes, 1),
      total: 1,
      bg: 'bg-[#EDE7FF] dark:bg-[#2d206e]',
      iconColor: 'text-[#5838E8] dark:text-[#a08bf8]',
      badge: 'Unlocked 🏆',
      category: 'Diagnostic Testing'
    },
    {
      id: 'seven-day-streak',
      title: '7-Day Learning Streak',
      desc: 'Maintain active study sessions for 7 consecutive days.',
      icon: Flame,
      unlocked: streakDays >= 7,
      progress: Math.min(streakDays, 7),
      total: 7,
      bg: 'bg-[rgba(255,148,126,0.15)]',
      iconColor: 'text-[#FF947E]',
      badge: 'Streak Master 🔥',
      category: 'Consistency'
    },
    {
      id: 'quiz-master',
      title: 'Quiz Master (90%+ Accuracy)',
      desc: 'Achieve a score of 90% or higher on 5 diagnostic quizzes.',
      icon: Trophy,
      unlocked: highScoresCount >= 5,
      progress: Math.min(highScoresCount, 5),
      total: 5,
      bg: 'bg-[rgba(255,200,92,0.2)]',
      iconColor: 'text-[#b37e09] dark:text-[#FFC85C]',
      badge: 'Top Tier 👑',
      category: 'Mastery'
    },
    {
      id: 'note-taker',
      title: 'University Note Taker',
      desc: 'Upload and index 5 university lecture PDFs with PyMuPDF.',
      icon: BookOpen,
      unlocked: materialsCount >= 5,
      progress: Math.min(materialsCount, 5),
      total: 5,
      bg: 'bg-[rgba(55,201,177,0.15)]',
      iconColor: 'text-[#199480] dark:text-[#37C9B1]',
      badge: 'Archivist 📚',
      category: 'Knowledge Base'
    },
    {
      id: 'speed-learner',
      title: 'Active Study Planner',
      desc: 'Complete 5 scheduled study revision tasks on your dashboard.',
      icon: Zap,
      unlocked: completedTasksCount >= 5,
      progress: Math.min(completedTasksCount, 5),
      total: 5,
      bg: 'bg-[#EDE7FF] dark:bg-[#2d206e]',
      iconColor: 'text-[#5838E8]',
      badge: 'Goal Achiever ⚡',
      category: 'Productivity'
    },
    {
      id: 'ai-explorer',
      title: 'Interactive Scholar',
      desc: 'Complete 3 total combined activities (quizzes taken or study notes uploaded).',
      icon: BotMessageSquare,
      unlocked: (totalQuizzes + materialsCount) >= 3,
      progress: Math.min(totalQuizzes + materialsCount, 3),
      total: 3,
      bg: 'bg-[#EDE7FF] dark:bg-[#2d206e]',
      iconColor: 'text-[#5838E8]',
      badge: 'Active Scholar 🚀',
      category: 'Engagement'
    }
  ];

  const unlockedCount = badges.filter(b => b.unlocked).length;

  // Google Skills-Style Certificates
  const certificates = [
    {
      id: 'cert-foundational',
      title: 'Foundational Diagnostic Scholar Certificate',
      requirement: 'Complete 1 Diagnostic Practice Quiz',
      isUnlocked: totalQuizzes >= 1,
      credentialId: 'PP-CERT-FD-101',
      date: 'Available Upon Completion'
    },
    {
      id: 'cert-mastery',
      title: 'Academic Mastery & Accuracy Scholar',
      requirement: 'Complete 3 Quizzes with 75%+ Average Score',
      isUnlocked: totalQuizzes >= 3 && (analytics?.average_score || 0) >= 75,
      credentialId: 'PP-CERT-AM-202',
      date: 'Available Upon Completion'
    },
    {
      id: 'cert-research',
      title: 'Advanced AI & Systems Research Fellow',
      requirement: 'Complete 5 Study Tasks and Upload Academic Materials',
      isUnlocked: completedTasksCount >= 5 && materialsCount >= 1,
      credentialId: 'PP-CERT-RF-303',
      date: 'Available Upon Completion'
    }
  ];

  const studentFullName = user?.full_name || 'Student';

  return (
    <div className="space-y-6">
      
      {/* Header with Live Level & Presenter Context */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#37C9B1] animate-pulse" />
            <span className="text-[10px] uppercase font-black tracking-wider bg-[#5838E8] text-white px-2.5 py-0.5 rounded-full">
              Google Skills Model
            </span>
          </div>
          <h1 className="text-2xl font-black text-[#20185B] dark:text-white flex items-center gap-2.5 mt-1">
            <Trophy className="w-6 h-6 text-[#5838E8] dark:text-[#a08bf8]" />
            Student Skill Badges & Certificates
          </h1>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-300/80 mt-0.5">
            Badges and certificates start at zero and increment dynamically as you take quizzes and study.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white dark:bg-[#18123c] px-4 py-2.5 rounded-2xl border border-[#E5E0F5] dark:border-[#2a1e60] shadow-2xs">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#5838E8]" />
              <span className="text-xs font-black text-[#20185B] dark:text-white">
                {unlockedCount} of {badges.length} Badges Unlocked
              </span>
            </div>
            <p className="text-[10px] font-bold text-[#77758F] dark:text-purple-300">
              {unlockedCount === 0 ? 'Level 1: Novice Explorer' : `Level ${unlockedCount + 1}: Active Scholar`}
            </p>
          </div>

          <button
            onClick={() => navigate('/quiz')}
            className="btn-primary text-xs py-2.5 px-4 shadow-sm flex items-center gap-1.5"
          >
            <Award className="w-4 h-4" />
            <span>Take Quiz & Earn</span>
          </button>
        </div>
      </div>

      {/* Grid of Google Skills-Style Dynamic Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {badges.map((item) => {
          const Icon = item.icon;
          const percentage = Math.round((item.progress / item.total) * 100);

          return (
            <div
              key={item.id}
              className={`prep-card p-5 bg-white dark:bg-[#18123c] flex flex-col justify-between transition-all duration-200 ${
                item.unlocked 
                  ? 'border-2 border-[#5838E8] shadow-md ring-2 ring-[#5838E8]/10' 
                  : 'border border-[#E5E0F5] dark:border-[#2a1e60] opacity-85'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-2xl ${item.bg} ${item.iconColor} flex items-center justify-center shadow-xs`}>
                    <Icon className="w-6 h-6" />
                  </div>

                  {item.unlocked ? (
                    <span className="badge-purple font-extrabold text-[10px] bg-[#37C9B1]/20 text-[#199480] border-[#37C9B1]/40">
                      {item.badge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F7F5FF] dark:bg-[#1f164d] text-[#77758F] dark:text-purple-300 border border-[#E5E0F5] dark:border-[#352774]">
                      <Lock className="w-3 h-3" />
                      Locked (0%)
                    </span>
                  )}
                </div>

                <div className="text-[10px] uppercase font-bold text-[#5838E8] dark:text-[#a08bf8] tracking-wider mb-0.5">
                  {item.category}
                </div>

                <h3 className="text-base font-extrabold text-[#20185B] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-[#77758F] dark:text-purple-300 mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-[#F7F5FF] dark:border-[#2a1e60] space-y-2">
                <div className="flex justify-between text-[11px] font-bold text-[#20185B] dark:text-white">
                  <span className="text-[#77758F] dark:text-purple-300">
                    {item.unlocked ? 'Achievement Unlocked!' : `Progress: ${item.progress} / ${item.total}`}
                  </span>
                  <span className={item.unlocked ? 'text-[#37C9B1]' : 'text-[#5838E8]'}>
                    {percentage}%
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-[#EDE7FF] dark:bg-[#2a1e60] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      item.unlocked ? 'bg-[#37C9B1]' : 'bg-[#5838E8]'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* GOOGLE SKILLS-STYLE VERIFIED CERTIFICATES SECTION */}
      <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
          <div>
            <h2 className="text-base font-black text-[#20185B] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#37C9B1]" />
              Verified Skills Certificates (Google Skills Boost Style)
            </h2>
            <p className="text-xs text-[#77758F] dark:text-purple-300">
              Complete diagnostic milestones to unlock authentic certificates with verification IDs.
            </p>
          </div>
          <span className="text-xs font-bold text-[#5838E8] dark:text-[#a08bf8]">
            {certificates.filter(c => c.isUnlocked).length} Available to Claim
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                cert.isUnlocked
                  ? 'border-2 border-[#37C9B1] bg-[#37C9B1]/5 shadow-sm'
                  : 'border-[#E5E0F5] dark:border-[#2a1e60] bg-[#F7F5FF]/50 dark:bg-[#1f164d]/40'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#5838E8] to-[#37C9B1] text-white flex items-center justify-center font-bold text-xs">
                    📜
                  </span>
                  {cert.isUnlocked ? (
                    <span className="badge-purple bg-[#37C9B1]/20 text-[#199480] font-black text-[10px]">
                      Verified & Claimed ✓
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#77758F]">
                      <Lock className="w-3 h-3" />
                      Locked
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white leading-snug">
                  {cert.title}
                </h3>
                <p className="text-[11px] text-[#77758F] dark:text-purple-300 leading-tight">
                  Requirement: {cert.requirement}
                </p>
              </div>

              <div className="pt-3 mt-3 border-t border-[#E5E0F5]/50 dark:border-[#2a1e60]">
                {cert.isUnlocked ? (
                  <button
                    onClick={() => setSelectedCertificate(cert)}
                    className="w-full btn-primary text-xs py-2 flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>View & Download Certificate</span>
                  </button>
                ) : (
                  <button
                    onClick={() => navigate('/quiz')}
                    className="w-full btn-secondary text-xs py-2 text-center text-[#77758F]"
                  >
                    Complete Milestone to Unlock
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Motivational Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#EDE7FF]/70 via-[#F7F5FF] to-[#EDE7FF]/70 dark:from-[#231854] dark:to-[#18123c] border border-[#E5E0F5] dark:border-[#352774] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-black text-[#20185B] dark:text-white">
            {totalQuizzes === 0
              ? 'Ready to earn your first "First Quiz Diagnostic" badge?'
              : 'Keep going! Complete more quizzes to level up your mastery.'}
          </h4>
          <p className="text-xs text-[#77758F] dark:text-purple-300 mt-0.5">
            {totalQuizzes === 0 
              ? 'Take a quick 3-question diagnostic quiz on Binary Search Trees to start your journey.' 
              : `You have completed ${totalQuizzes} quiz attempts with ${analytics?.average_score || 0}% average score.`}
          </p>
        </div>
        <button
          onClick={() => navigate('/quiz')}
          className="btn-primary text-xs py-2 px-5 shrink-0"
        >
          <span>Take a Quiz Now</span>
          <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </button>
      </div>

      {/* CERTIFICATE MODAL */}
      {selectedCertificate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border-4 border-[#5838E8]/20 space-y-6 relative animate-fade-in text-[#20185B]">
            
            <button
              onClick={() => setSelectedCertificate(null)}
              className="absolute top-4 right-4 text-[#77758F] hover:text-black p-1 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate Header Border & Gold Badge */}
            <div className="border-4 border-double border-[#5838E8]/40 p-6 sm:p-8 rounded-2xl text-center space-y-4 bg-gradient-to-b from-[#FAF8FF] to-white">
              
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#5838E8] to-[#FFC85C] text-white flex items-center justify-center mx-auto shadow-lg shadow-[#5838E8]/20">
                <GraduationCap className="w-9 h-9" />
              </div>

              <div>
                <p className="text-[10px] uppercase font-black tracking-widest text-[#5838E8]">
                  PrepPilot AI Academic Learning Companion
                </p>
                <h2 className="text-2xl font-black text-[#20185B] tracking-tight mt-1">
                  Certificate of Academic Milestone
                </h2>
                <p className="text-xs text-[#77758F]">
                  This verified credential certifies that
                </p>
              </div>

              <div className="py-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#5838E8] border-b-2 border-[#5838E8]/40 pb-1 px-4 inline-block font-serif">
                  {studentFullName}
                </span>
              </div>

              <div className="max-w-md mx-auto text-xs text-[#77758F] leading-relaxed">
                has successfully demonstrated proficiency in the curriculum and earned the milestone award for
              </div>

              <div className="py-1">
                <span className="text-base sm:text-lg font-black text-[#20185B] bg-[#EDE7FF] px-4 py-1.5 rounded-full inline-block">
                  {selectedCertificate.title}
                </span>
              </div>

              <div className="pt-4 border-t border-[#E5E0F5] flex items-center justify-between text-[11px] text-[#77758F] font-mono">
                <div>
                  <p className="font-bold text-[#20185B]">Credential ID:</p>
                  <p>{selectedCertificate.credentialId}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#20185B]">Issued Date:</p>
                  <p>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </div>

            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedCertificate(null)}
                className="btn-secondary text-xs py-2 px-4"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="btn-primary text-xs py-2 px-5 flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AchievementsPage;
