import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  Clock,
  HelpCircle,
  TrendingUp,
  Flame,
  Calendar,
  CheckCircle2,
  Circle,
  ArrowRight,
  Upload,
  BotMessageSquare,
  PlayCircle,
  CalendarCheck2,
  Sparkles,
  Info,
  Check,
  FileSpreadsheet,
  Code2,
  RotateCcw,
  Plus,
  X,
  Award
} from 'lucide-react';
import smallStepsImage from '../assets/small_steps.jpg';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [toastNotice, setToastNotice] = useState('');

  // Modals for user adding their own tasks/exams
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('Data Structures & Algorithms');
  const [newTaskDuration, setNewTaskDuration] = useState(30);

  const [showAddExamModal, setShowAddExamModal] = useState(false);
  const [newExamSubject, setNewExamSubject] = useState('Data Structures & Algorithms');
  const [newExamDate, setNewExamDate] = useState('');
  const [newExamTargetScore, setNewExamTargetScore] = useState(85);

  const [taskList, setTaskList] = useState([]);

  // Format today's date for top-right date card
  const todayDateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, tasksRes, examsRes] = await Promise.all([
        api.get('/analytics/dashboard').catch(() => null),
        api.get('/planner/tasks').catch(() => null),
        api.get('/planner/exams').catch(() => null),
      ]);

      if (analyticsRes?.data) setAnalytics(analyticsRes.data);

      if (tasksRes?.data && tasksRes.data.length > 0) {
        setTasks(tasksRes.data);
        setTaskList(tasksRes.data.map(t => ({
          id: t.id,
          title: t.title,
          duration: `${t.estimated_minutes || 45} mins`,
          completed: t.is_completed,
          subject: t.subject_name
        })));
      } else {
        setTasks([]);
        setTaskList([]);
      }

      if (examsRes?.data && examsRes.data.length > 0) {
        setExams(examsRes.data);
      } else {
        setExams([]);
      }
    } catch (e) {
      console.warn("Could not load dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleTask = async (taskId) => {
    setTaskList(prev =>
      prev.map(t => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
    try {
      const current = taskList.find(t => t.id === taskId);
      if (current) {
        await api.patch(`/planner/tasks/${taskId}`, {
          is_completed: !current.completed
        });
        loadData();
      }
    } catch (e) {
      // ignore
    }
  };

  // Reset student progress to 0 for a clean interactive demo
  const handleResetProgress = async () => {
    if (!window.confirm("Reset all quizzes, tasks, and exam targets to 0 for a clean interactive presentation?")) {
      return;
    }
    try {
      setResetting(true);
      await api.post('/analytics/reset-progress');
      setToastNotice('All student stats, quizzes, tasks and exams have been reset to zero! You have a clean slate.');
      await loadData();
      setTimeout(() => setToastNotice(''), 5000);
    } catch (err) {
      alert("Failed to reset progress.");
    } finally {
      setResetting(false);
    }
  };

  // Add Custom Study Task
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await api.post('/planner/tasks', {
        title: newTaskTitle.trim(),
        subject_name: newTaskSubject,
        topic: newTaskSubject,
        estimated_minutes: parseInt(newTaskDuration) || 30,
        priority: 'high',
        due_date: new Date(Date.now() + 86400000 * 2).toISOString(),
        rule_reason: 'User Defined Study Milestone'
      });
      setShowAddTaskModal(false);
      setNewTaskTitle('');
      setToastNotice(`Task "${newTaskTitle.trim()}" added to your study plan!`);
      await loadData();
      setTimeout(() => setToastNotice(''), 4000);
    } catch (err) {
      alert("Failed to create task.");
    }
  };

  // Add Target Exam
  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!newExamSubject.trim()) return;
    try {
      const examDateObj = newExamDate ? new Date(newExamDate) : new Date(Date.now() + 86400000 * 14);
      await api.post('/planner/exams', {
        subject_name: newExamSubject.trim(),
        exam_date: examDateObj.toISOString(),
        target_score: parseFloat(newExamTargetScore) || 85.0,
        notes: 'Target academic examination'
      });
      setShowAddExamModal(false);
      setToastNotice(`Exam target set for "${newExamSubject.trim()}"!`);
      await loadData();
      setTimeout(() => setToastNotice(''), 4000);
    } catch (err) {
      alert("Failed to set target exam.");
    }
  };

  const studentName = user?.full_name?.split(' ')[0] || 'Student';

  // Derived real-time metrics starting genuinely from 0
  const studyTimeHours = analytics?.study_time_hours !== undefined 
    ? Number(analytics.study_time_hours).toFixed(1) 
    : '0.0';
  const quizzesCompleted = analytics?.total_quizzes_taken ?? 0;
  const avgScore = analytics?.average_score !== undefined 
    ? Math.round(analytics.average_score) 
    : 0;
  const streakDays = analytics?.learning_streak_days ?? 0;
  const overallProgress = analytics?.overall_progress_percentage !== undefined 
    ? Math.round(analytics.overall_progress_percentage) 
    : 0;

  // Active exam calculation
  const activeExam = exams.length > 0 ? exams[0] : null;
  const examDaysRemaining = activeExam 
    ? Math.max(0, Math.ceil((new Date(activeExam.exam_date) - new Date()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <div className="space-y-6">

      {/* Toast Notification */}
      {toastNotice && (
        <div className="p-3.5 rounded-2xl bg-[#37C9B1] text-white text-xs font-bold shadow-md flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{toastNotice}</span>
          </div>
          <button onClick={() => setToastNotice('')} className="text-white hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* INTERACTIVE PRESENTER CONTROLS & START FROM ZERO BANNER */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#5838E8]/10 via-[#EDE7FF]/60 to-[#37C9B1]/10 border-2 border-[#5838E8]/30 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#37C9B1] animate-ping" />
            <span className="text-[10px] uppercase font-black tracking-wider bg-[#5838E8] text-white px-2.5 py-0.5 rounded-full">
              Interactive Presenter Mode
            </span>
            <span className="text-xs font-bold text-[#5838E8] dark:text-[#a08bf8]">
              {quizzesCompleted === 0 ? 'Fresh Zero Baseline' : `Progress: ${quizzesCompleted} Quiz Taken`}
            </span>
          </div>
          <h2 className="text-sm sm:text-base font-black text-[#20185B] dark:text-white">
            Progress Starts From Zero — Real Badges & Metrics Earned Live
          </h2>
          <p className="text-xs text-[#77758F] dark:text-purple-300">
            Demonstrate taking a quiz, completing study tasks, or generating custom PPTs live in front of your presenter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleResetProgress}
            disabled={resetting}
            title="Reset quizzes, tasks and exams to 0 for a clean presentation"
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#18123c] border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-50 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
            <span>Reset to 0 (Fresh Demo)</span>
          </button>

          <button
            onClick={() => setShowAddTaskModal(true)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#18123c] border border-[#5838E8]/40 text-[#5838E8] dark:text-[#a08bf8] text-xs font-bold hover:bg-[#EDE7FF] flex items-center gap-1.5 transition-all shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add Task</span>
          </button>

          <Link
            to="/quiz"
            className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5 shadow-sm"
          >
            <PlayCircle className="w-3.5 h-3.5" />
            <span>Take 1st Quiz & Level Up</span>
          </Link>
        </div>
      </div>

      {/* Top Welcome Header & Date Card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#20185B] dark:text-white tracking-tight">
            Welcome, {studentName}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-200/80 mt-1 font-medium">
            {quizzesCompleted === 0 
              ? 'Your learning companion is ready. Take your first quiz or add a study goal to begin!' 
              : `You have completed ${quizzesCompleted} quiz and earned verified badges.`}
          </p>
        </div>

        {/* Date Card in Upper-Right */}
        <div className="prep-card px-4 py-2.5 flex items-center gap-3 self-start sm:self-auto bg-white dark:bg-[#1a1346]">
          <div className="w-8 h-8 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#20185B] dark:text-white leading-tight">
              {todayDateStr}
            </p>
            <p className="text-[11px] font-semibold text-[#5838E8] dark:text-[#a08bf8]">
              {activeExam 
                ? `Next Exam in ${examDaysRemaining} days • Stay focused!`
                : 'Zero Exams Active • Ready to Plan'}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Cards Row (Starting Genuine From 0) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1 — Study Time */}
        <div className="prep-card p-5 flex items-center gap-4 bg-white dark:bg-[#18123c]">
          <div className="w-12 h-12 rounded-2xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300/80">Study Time</p>
            <h3 className="text-xl sm:text-2xl font-black text-[#20185B] dark:text-white mt-0.5">
              {studyTimeHours} hrs
            </h3>
            <p className="text-[11px] font-bold text-[#37C9B1] flex items-center gap-1 mt-0.5">
              <span>{parseFloat(studyTimeHours) > 0 ? `${studyTimeHours} hrs active learning` : 'Starts on first session'}</span>
            </p>
          </div>
        </div>

        {/* Card 2 — Quizzes Completed */}
        <div className="prep-card p-5 flex items-center gap-4 bg-white dark:bg-[#18123c]">
          <div className="w-12 h-12 rounded-2xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center shrink-0">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300/80">Quizzes Completed</p>
            <h3 className="text-xl sm:text-2xl font-black text-[#20185B] dark:text-white mt-0.5">
              {quizzesCompleted}
            </h3>
            <p className="text-[11px] font-bold text-[#5838E8] dark:text-[#a08bf8] flex items-center gap-1 mt-0.5">
              <span>{quizzesCompleted > 0 ? `${quizzesCompleted} attempt${quizzesCompleted > 1 ? 's' : ''} logged` : '0 taken • Start diagnostic'}</span>
            </p>
          </div>
        </div>

        {/* Card 3 — Average Score */}
        <div className="prep-card p-5 flex items-center gap-4 bg-white dark:bg-[#18123c]">
          <div className="w-12 h-12 rounded-2xl bg-[rgba(255,200,92,0.2)] text-[#b37e09] dark:text-[#FFC85C] flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300/80">Average Score</p>
            <h3 className="text-xl sm:text-2xl font-black text-[#20185B] dark:text-white mt-0.5">
              {quizzesCompleted > 0 ? `${avgScore}%` : '--'}
            </h3>
            <p className="text-[11px] font-bold text-[#37C9B1] flex items-center gap-1 mt-0.5">
              <span>{quizzesCompleted > 0 ? 'Across your attempts' : 'Take a quiz to see score'}</span>
            </p>
          </div>
        </div>

        {/* Card 4 — Learning Streak */}
        <div className="prep-card p-5 flex items-center gap-4 bg-white dark:bg-[#18123c]">
          <div className="w-12 h-12 rounded-2xl bg-[rgba(255,148,126,0.15)] text-[#FF947E] flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6 fill-[#FF947E]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300/80">Learning Streak</p>
            <h3 className="text-xl sm:text-2xl font-black text-[#20185B] dark:text-white mt-0.5">
              {streakDays} {streakDays === 1 ? 'day' : 'days'}
            </h3>
            <p className="text-[11px] font-bold text-[#FF947E] flex items-center gap-1 mt-0.5">
              <span>{streakDays > 0 ? `${streakDays} day streak 🔥` : 'Active today starts streak'}</span>
            </p>
          </div>
        </div>

      </div>

      {/* Main Three-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        
        {/* Left Card (col 1-4) — Overall Progress */}
        <div className="lg:col-span-4 prep-card p-5 bg-white dark:bg-[#18123c] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                Overall Progress
              </h2>
              <span className="badge-purple">Semester 4</span>
            </div>

            {/* Circular Progress Ring */}
            <div className="flex items-center justify-center py-3">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    className="stroke-[#EDE7FF] dark:stroke-[#2a1e60]"
                    strokeWidth="9"
                    fill="transparent"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#5838E8"
                    strokeWidth="9"
                    strokeDasharray="251.3"
                    strokeDashoffset={251.3 * (1 - (overallProgress / 100))}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black text-[#20185B] dark:text-white">
                    {overallProgress}%
                  </span>
                  <span className="text-[10px] font-bold text-[#77758F] dark:text-purple-300 uppercase tracking-wider">
                    {overallProgress === 0 ? 'Level 1 Novice' : 'Completed'}
                  </span>
                </div>
              </div>
            </div>

            {/* Subject Progress Summary */}
            <div className="space-y-3 mt-4">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#20185B] dark:text-white">DSA & Algorithms</span>
                <span className="text-[#5838E8] dark:text-[#a08bf8] font-bold">
                  {analytics?.subject_performance?.find(s => s.subject.includes('Data'))?.accuracy || 0}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#EDE7FF] dark:bg-[#2a1e60] overflow-hidden">
                <div
                  className="h-full bg-[#5838E8] rounded-full transition-all duration-500"
                  style={{ width: `${analytics?.subject_performance?.find(s => s.subject.includes('Data'))?.accuracy || 0}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs font-semibold pt-1">
                <span className="text-[#20185B] dark:text-white">Database Systems</span>
                <span className="text-[#37C9B1] font-bold">
                  {analytics?.subject_performance?.find(s => s.subject.includes('Data'))?.accuracy || 0}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#EDE7FF] dark:bg-[#2a1e60] overflow-hidden">
                <div
                  className="h-full bg-[#37C9B1] rounded-full transition-all duration-500"
                  style={{ width: `${analytics?.subject_performance?.find(s => s.subject.includes('Database'))?.accuracy || 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-[#F7F5FF] dark:border-[#2a1e60]">
            <Link
              to="/analytics"
              className="w-full btn-secondary text-xs py-2.5 flex items-center justify-center gap-1.5"
            >
              <span>View Detailed Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Middle Card (col 5-8) — Target Exam (User Chosen or Clean State) */}
        <div className="lg:col-span-4 prep-card p-5 bg-white dark:bg-[#18123c] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-extrabold text-[#20185B] dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#5838E8] dark:text-[#a08bf8]" />
                Target Exam Goal
              </h2>
              {activeExam ? (
                <span className="badge-coral">Active Countdown</span>
              ) : (
                <span className="text-[10px] font-bold text-[#77758F] bg-gray-100 dark:bg-[#201750] px-2 py-0.5 rounded-full">
                  None Set
                </span>
              )}
            </div>

            {activeExam ? (
              <div>
                <div className="bg-gradient-to-br from-[#EDE7FF]/50 to-[#F7F5FF] dark:from-[#231854] dark:to-[#1a1244] border border-[#E5E0F5] dark:border-[#35257a] rounded-2xl p-4 mb-4">
                  <span className="text-[10px] font-bold text-[#77758F] dark:text-purple-300 uppercase tracking-wider">
                    Scheduled Examination
                  </span>
                  <h3 className="text-base font-extrabold text-[#20185B] dark:text-white mt-1">
                    {activeExam.subject_name}
                  </h3>
                  <p className="text-xs text-[#77758F] dark:text-purple-200/80 mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#5838E8] dark:text-[#a08bf8]" />
                    <span>{new Date(activeExam.exam_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] text-center my-3">
                  <span className="text-3xl font-black text-[#5838E8] dark:text-[#a08bf8]">
                    {examDaysRemaining}
                  </span>
                  <p className="text-xs font-bold text-[#77758F] dark:text-purple-300 uppercase mt-1">Days Remaining</p>
                  <p className="text-[11px] text-[#37C9B1] font-bold mt-1">
                    Target Score: {activeExam.target_score || 85}%
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-[#F7F5FF] dark:bg-[#1f164d] border-2 border-dashed border-[#5838E8]/30 text-center space-y-3 my-2">
                <div className="w-10 h-10 rounded-full bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] flex items-center justify-center mx-auto">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                    No Target Exams Scheduled
                  </h3>
                  <p className="text-xs text-[#77758F] dark:text-purple-300 mt-1 max-w-xs mx-auto">
                    Starting from zero! Set your upcoming midterm, semester, or lab viva target to begin your live countdown.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddExamModal(true)}
                  className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Set Target Exam Goal</span>
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 mt-3 border-t border-[#F7F5FF] dark:border-[#2a1e60]">
            <Link
              to="/planner"
              className="w-full btn-secondary text-xs py-2.5 flex items-center justify-center gap-1.5"
            >
              <span>Manage Study Calendar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Card (col 9-12) — Today's Tasks (User Defined or Clean State) */}
        <div className="lg:col-span-4 prep-card p-5 bg-white dark:bg-[#18123c] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-[#20185B] dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#37C9B1]" />
                Today's Tasks
              </h2>
              <button
                onClick={() => setShowAddTaskModal(true)}
                className="text-xs font-bold text-[#5838E8] dark:text-[#a08bf8] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Goal</span>
              </button>
            </div>

            {taskList.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#F7F5FF] dark:bg-[#1f164d] border-2 border-dashed border-[#5838E8]/30 text-center space-y-3 my-2">
                <div className="w-9 h-9 rounded-full bg-[#EDE7FF] dark:bg-[#2d206e] text-[#37C9B1] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-black text-[#20185B] dark:text-white">
                    No study tasks scheduled yet
                  </p>
                  <p className="text-[11px] text-[#77758F] dark:text-purple-300 mt-0.5">
                    You are in control! Add your own tasks, or take a diagnostic quiz to generate smart revision recommendations.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    onClick={() => setShowAddTaskModal(true)}
                    className="btn-primary text-xs py-1.5 px-3 inline-flex items-center gap-1"
                  >
                    <span>+ Add Study Goal</span>
                  </button>
                  <Link
                    to="/quiz"
                    className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1"
                  >
                    <span>Take 1st Quiz</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {taskList.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleTask(task.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                      task.completed
                        ? 'bg-[#F7F5FF]/70 dark:bg-[#1e1548] border-[#E5E0F5] dark:border-[#2a1e60] opacity-75'
                        : 'bg-white dark:bg-[#201750] border-[#E5E0F5] dark:border-[#35257a] hover:border-[#5838E8]'
                    }`}
                  >
                    <button
                      className={`mt-0.5 w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-[#37C9B1] text-white'
                          : 'border-2 border-[#77758F]/40 hover:border-[#5838E8]'
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-bold leading-snug ${
                        task.completed
                          ? 'line-through text-[#77758F] dark:text-purple-300/60'
                          : 'text-[#20185B] dark:text-white'
                      }`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-[#5838E8] dark:text-[#a08bf8] font-bold">
                          {task.subject}
                        </span>
                        <span className="text-[10px] text-[#77758F] dark:text-purple-300">
                          • {task.duration}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Motivational Mini Card */}
            <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-[#EDE7FF]/60 to-[#F7F5FF] dark:from-[#231854] dark:to-[#1a1244] border border-[#E5E0F5] dark:border-[#352774] flex items-center gap-3">
              <img
                src={smallStepsImage}
                alt="Small Steps, Big Results"
                className="w-11 h-11 rounded-xl object-cover shrink-0 shadow-2xs"
              />
              <div className="min-w-0">
                <p className="text-xs font-black text-[#20185B] dark:text-white leading-tight">
                  Small Steps, Big Results
                </p>
                <p className="text-[11px] text-[#77758F] dark:text-purple-300 leading-tight mt-0.5">
                  Start from zero and build up your skills day by day.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-3 border-t border-[#F7F5FF] dark:border-[#2a1e60]">
            <Link
              to="/planner"
              className="w-full btn-secondary text-xs py-2.5 flex items-center justify-center gap-1.5"
            >
              <span>Open Study Planner</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

      {/* Quick Action Shortcuts */}
      <div className="prep-card p-5 bg-white dark:bg-[#18123c]">
        <h3 className="text-xs font-extrabold text-[#77758F] dark:text-purple-300 uppercase tracking-wider mb-4">
          Quick Actions & Study Tools
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            to="/pdf-studio"
            className="p-3.5 rounded-2xl bg-[#F7F5FF] dark:bg-[#201750] border border-[#E5E0F5] dark:border-[#35257a] hover:border-[#5838E8] transition-all flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#20185B] dark:text-white">Upload Notes</p>
              <p className="text-[10px] text-[#77758F] dark:text-purple-300">PyMuPDF PDF Studio</p>
            </div>
          </Link>

          <Link
            to="/quiz"
            className="p-3.5 rounded-2xl bg-[#F7F5FF] dark:bg-[#201750] border border-[#E5E0F5] dark:border-[#35257a] hover:border-[#5838E8] transition-all flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] flex items-center justify-center group-hover:scale-105 transition-transform">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#20185B] dark:text-white">Practice Quiz</p>
              <p className="text-[10px] text-[#77758F] dark:text-purple-300">Earn 1st Badge</p>
            </div>
          </Link>

          <Link
            to="/docs"
            className="p-3.5 rounded-2xl bg-[#F7F5FF] dark:bg-[#201750] border border-[#E5E0F5] dark:border-[#35257a] hover:border-[#5838E8] transition-all flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#20185B] dark:text-white">Custom PPTs</p>
              <p className="text-[10px] text-[#77758F] dark:text-purple-300">Choose Slides & Colors</p>
            </div>
          </Link>

          <Link
            to="/achievements"
            className="p-3.5 rounded-2xl bg-[#F7F5FF] dark:bg-[#201750] border border-[#E5E0F5] dark:border-[#35257a] hover:border-[#5838E8] transition-all flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#20185B] dark:text-white">Achievements</p>
              <p className="text-[10px] text-[#77758F] dark:text-purple-300">Google Skills Badges</p>
            </div>
          </Link>
        </div>
      </div>

      {/* MODAL: ADD CUSTOM STUDY TASK */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#18123c] rounded-3xl p-6 max-w-md w-full border border-[#E5E0F5] dark:border-[#2a1e60] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#5838E8]" />
                Add Your Custom Study Goal
              </h3>
              <button onClick={() => setShowAddTaskModal(false)} className="text-[#77758F] hover:text-black dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                  Task Title:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Revise Binary Search Trees & AVL Rotations"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="input-prep text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                    Subject:
                  </label>
                  <select
                    value={newTaskSubject}
                    onChange={(e) => setNewTaskSubject(e.target.value)}
                    className="input-prep text-xs"
                  >
                    <option value="Data Structures & Algorithms">DSA & Algorithms</option>
                    <option value="Database Systems">DBMS</option>
                    <option value="Operating Systems">Operating Systems</option>
                    <option value="Machine Learning & AI">Machine Learning & AI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                    Est. Duration (Mins):
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="180"
                    value={newTaskDuration}
                    onChange={(e) => setNewTaskDuration(parseInt(e.target.value) || 30)}
                    className="input-prep text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTaskModal(false)}
                  className="btn-secondary text-xs py-2 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs py-2 px-5"
                >
                  Add to My Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD TARGET EXAM GOAL */}
      {showAddExamModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#18123c] rounded-3xl p-6 max-w-md w-full border border-[#E5E0F5] dark:border-[#2a1e60] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#5838E8]" />
                Set Your Target Exam Goal
              </h3>
              <button onClick={() => setShowAddExamModal(false)} className="text-[#77758F] hover:text-black dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                  Examination / Subject Name:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midterm 1: Data Structures & Algorithms"
                  value={newExamSubject}
                  onChange={(e) => setNewExamSubject(e.target.value)}
                  className="input-prep text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                    Exam Date:
                  </label>
                  <input
                    type="date"
                    required
                    value={newExamDate}
                    onChange={(e) => setNewExamDate(e.target.value)}
                    className="input-prep text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                    Target Score (%):
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={newExamTargetScore}
                    onChange={(e) => setNewExamTargetScore(parseInt(e.target.value) || 85)}
                    className="input-prep text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddExamModal(false)}
                  className="btn-secondary text-xs py-2 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs py-2 px-5"
                >
                  Set Exam Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DashboardPage;
