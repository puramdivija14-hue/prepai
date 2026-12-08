import React, { useState, useEffect } from 'react';
import api from '../api/client';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Plus,
  Trash2,
  CalendarCheck2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Check,
  Edit2,
  X,
  Flame,
  ArrowRight,
  BookOpen,
  Filter,
  Sliders
} from 'lucide-react';

export const PlannerPage = () => {
  // Tabs: 'calendar' | 'tasklist'
  const [activeTab, setActiveTab] = useState('calendar');
  // View mode: 'month' | 'week' | 'day'
  const [viewMode, setViewMode] = useState('month');

  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(9); // 0-indexed: 9 = October
  const [selectedDate, setSelectedDate] = useState(21); // today: 21st Oct 2026

  const [tasks, setTasks] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Task Modal
  const [addTaskModalOpen, setAddTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubject, setTaskSubject] = useState('Deep Learning');
  const [taskTopic, setTaskTopic] = useState('Convolutional Neural Networks');
  const [taskDuration, setTaskDuration] = useState(45);
  const [taskPriority, setTaskPriority] = useState('High');
  const [taskDueDate, setTaskDueDate] = useState('2026-10-21');

  // Adaptive planner input state
  const [availableHours, setAvailableHours] = useState(3.0);
  const [targetScore, setTargetScore] = useState(88);
  const [topicConfidence, setTopicConfidence] = useState('Moderate');
  const [generating, setGenerating] = useState(false);

  // Live countdown state
  const [countdown, setCountdown] = useState({ days: 12, hours: 19, minutes: 42 });

  // Default tasks for calendar display
  const defaultTasks = [
    { id: 1, title: 'Revise Convolutional Neural Networks (CNN)', subject: 'Deep Learning', date: 21, duration: '45 mins', priority: 'High', completed: true, color: '#5838E8' },
    { id: 2, title: 'Take DBMS Indexing Practice Quiz', subject: 'DBMS', date: 21, duration: '20 mins', priority: 'Medium', completed: false, color: '#37C9B1' },
    { id: 3, title: 'Read DAA Dynamic Programming Chapter 4', subject: 'Algorithms', date: 21, duration: '30 mins', priority: 'High', completed: false, color: '#FF947E' },
    { id: 4, title: 'Solve 10 LeetCode Tree Problems', subject: 'Algorithms', date: 22, duration: '60 mins', priority: 'Medium', completed: false, color: '#5838E8' },
    { id: 5, title: 'Operating Systems Deadlock Practice', subject: 'OS', date: 23, duration: '40 mins', priority: 'Low', completed: false, color: '#FFC85C' },
    { id: 6, title: 'Backpropagation Gradients Derivation', subject: 'Deep Learning', date: 24, duration: '50 mins', priority: 'High', completed: false, color: '#5838E8' },
    { id: 7, title: 'Full Mock Test 1: Algorithms & DBMS', subject: 'Mock Exam', date: 26, duration: '90 mins', priority: 'High', completed: false, color: '#37C9B1' },
    { id: 8, title: 'Deep Learning & Neural Networks EXAM', subject: 'University Exam', date: 31, duration: '3 hrs', priority: 'High', isExam: true, color: '#FF947E' },
  ];

  const fetchPlannerData = async () => {
    try {
      setLoading(true);
      const [tasksRes, examsRes] = await Promise.all([
        api.get('/planner/tasks').catch(() => null),
        api.get('/planner/exams').catch(() => null),
      ]);

      if (tasksRes?.data && tasksRes.data.length > 0) {
        const mapped = tasksRes.data.map(t => {
          const d = new Date(t.due_date);
          return {
            id: t.id,
            title: t.title,
            subject: t.subject_name,
            date: d.getDate(),
            duration: `${t.estimated_minutes || 45} mins`,
            priority: t.priority === 'high' ? 'High' : t.priority === 'low' ? 'Low' : 'Medium',
            completed: t.is_completed,
            color: t.priority === 'high' ? '#5838E8' : '#37C9B1'
          };
        });
        setTasks(mapped);
      } else {
        setTasks([]);
      }

      if (examsRes?.data) setExams(examsRes.data);
    } catch (e) {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlannerData();
  }, []);

  // Toggle task completion
  const handleToggleTask = async (taskId) => {
    setTasks(prev =>
      prev.map(t => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
    try {
      if (typeof taskId === 'number' && taskId > 10) {
        await api.patch(`/planner/tasks/${taskId}`, {
          is_completed: !tasks.find(t => t.id === taskId)?.completed
        });
      }
    } catch (e) {
      // ignore
    }
  };

  // Add Task submit
  const handleAddTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newTask = {
      id: Date.now(),
      title: taskTitle.trim(),
      subject: taskSubject,
      date: selectedDate,
      duration: `${taskDuration} mins`,
      priority: taskPriority,
      completed: false,
      color: taskPriority === 'High' ? '#5838E8' : taskPriority === 'Medium' ? '#37C9B1' : '#FFC85C'
    };

    setTasks(prev => [newTask, ...prev]);
    setAddTaskModalOpen(false);
    setTaskTitle('');

    try {
      await api.post('/planner/tasks', {
        title: taskTitle.trim(),
        subject_name: taskSubject,
        topic: taskTopic,
        priority: taskPriority.toLowerCase(),
        due_date: new Date(2026, currentMonth, selectedDate).toISOString(),
        estimated_minutes: parseInt(taskDuration)
      });
    } catch (e) {
      // persisted locally
    }
  };

  // Adaptive Plan Recalculation
  const handleRecalculatePlan = async () => {
    setGenerating(true);
    try {
      await api.post('/planner/generate', {
        available_hours_per_day: parseFloat(availableHours),
        revision_goal: 'Exam-oriented Adaptive Plan'
      }).catch(() => null);

      setTimeout(() => {
        setGenerating(false);
        fetchPlannerData();
      }, 700);
    } catch (e) {
      setGenerating(false);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Calendar matrix for October 2026 (Starts on Thursday Oct 1)
  // Total 31 days. Empty slots before 1st = 4 (Sun, Mon, Tue, Wed)
  const daysInMonth = 31;
  const startDayOffset = 4; // Thursday

  const calendarGrid = [];
  for (let i = 0; i < startDayOffset; i++) {
    calendarGrid.push({ empty: true });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dayTasks = tasks.filter(t => t.date === day);
    const dayHasExam = exams.some(e => {
      const ed = new Date(e.exam_date);
      return ed.getDate() === day && ed.getMonth() === currentMonth;
    });
    calendarGrid.push({
      day,
      tasks: dayTasks,
      hasExam: dayHasExam,
      isToday: day === 21
    });
  }

  const selectedDateTasks = tasks.filter(t => t.date === selectedDate);
  const todayTasks = tasks.filter(t => t.date === 21);

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#20185B] dark:text-white flex items-center gap-2.5">
            <CalendarCheck2 className="w-6 h-6 text-[#5838E8] dark:text-[#a08bf8]" />
            Adaptive Study Planner
          </h1>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-300/80 mt-0.5">
            Get a personalized study plan based on your exam dates and performance.
          </p>
        </div>

        {/* Action Controls: Add Task & Tabs */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Tab Switcher: Calendar View vs Task List */}
          <div className="flex p-1 rounded-2xl bg-white dark:bg-[#18123c] border border-[#E5E0F5] dark:border-[#2a1e60] shadow-2xs">
            <button
              onClick={() => setActiveTab('calendar')}
              id="tab-calendar-view"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'calendar'
                  ? 'bg-[#5838E8] text-white shadow-xs'
                  : 'text-[#77758F] dark:text-purple-300 hover:text-[#20185B]'
              }`}
            >
              Calendar View
            </button>
            <button
              onClick={() => setActiveTab('tasklist')}
              id="tab-task-list"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'tasklist'
                  ? 'bg-[#5838E8] text-white shadow-xs'
                  : 'text-[#77758F] dark:text-purple-300 hover:text-[#20185B]'
              }`}
            >
              Task List
            </button>
          </div>

          {/* Add Task Button */}
          <button
            onClick={() => setAddTaskModalOpen(true)}
            id="btn-add-task-planner"
            className="btn-primary py-2 px-4 text-xs shadow-md shadow-[#5838E8]/25"
          >
            <Plus className="w-4 h-4 mr-1" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Main Content Layout: Calendar Grid + Right-Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* Left Area (col 1-8): Calendar or Task List */}
        <div className="lg:col-span-8 prep-card p-5 sm:p-6 bg-white dark:bg-[#18123c] space-y-4">
          
          {activeTab === 'calendar' ? (
            <div>
              {/* Calendar Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
                
                {/* Month navigation */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentMonth(prev => Math.max(0, prev - 1))}
                    className="p-1.5 rounded-xl border border-[#E5E0F5] dark:border-[#352774] text-[#77758F] hover:text-[#20185B] dark:hover:text-white"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <h2 className="text-base font-extrabold text-[#20185B] dark:text-white min-w-[130px] text-center">
                    {monthNames[currentMonth]} {currentYear}
                  </h2>

                  <button
                    onClick={() => setCurrentMonth(prev => Math.min(11, prev + 1))}
                    className="p-1.5 rounded-xl border border-[#E5E0F5] dark:border-[#352774] text-[#77758F] hover:text-[#20185B] dark:hover:text-white"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setCurrentMonth(9);
                      setSelectedDate(21);
                    }}
                    className="ml-2 text-xs font-bold text-[#5838E8] dark:text-[#a08bf8] px-2.5 py-1 rounded-lg bg-[#EDE7FF] dark:bg-[#2d206e]"
                  >
                    Today
                  </button>
                </div>

                {/* View Options: Month, Week, Day */}
                <div className="flex items-center gap-1 bg-[#F7F5FF] dark:bg-[#1f164d] p-1 rounded-xl border border-[#E5E0F5] dark:border-[#352774]">
                  {['Month', 'Week', 'Day'].map((v) => (
                    <button
                      key={v}
                      onClick={() => setViewMode(v.toLowerCase())}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        viewMode === v.toLowerCase()
                          ? 'bg-white dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] shadow-2xs'
                          : 'text-[#77758F] dark:text-purple-300'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Day Headers (Sun - Sat) */}
              <div className="grid grid-cols-7 gap-1 text-center py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#77758F] dark:text-purple-300">
                <span>Sun</span>
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
              </div>

              {/* Monthly Calendar Grid */}
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {calendarGrid.map((cell, idx) => {
                  if (cell.empty) {
                    return <div key={`empty-${idx}`} className="h-20 sm:h-24 rounded-2xl bg-[#F7F5FF]/40 dark:bg-[#150f38]/30" />;
                  }

                  const isSelected = selectedDate === cell.day;
                  return (
                    <div
                      key={`day-${cell.day}`}
                      onClick={() => setSelectedDate(cell.day)}
                      className={`h-20 sm:h-24 p-1.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between overflow-hidden group ${
                        isSelected
                          ? 'ring-2 ring-[#5838E8] bg-[#EDE7FF]/40 dark:bg-[#231854] border-[#5838E8] shadow-xs'
                          : cell.isToday
                          ? 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#5838E8]/40'
                          : 'bg-white dark:bg-[#1a1346] border-[#E5E0F5] dark:border-[#2a1e60] hover:border-[#5838E8]/50'
                      }`}
                    >
                      {/* Day Number + Exam Marker */}
                      <div className="flex items-center justify-between">
                        <span className={`w-5 h-5 rounded-full text-xs font-black flex items-center justify-center ${
                          cell.isToday
                            ? 'bg-[#5838E8] text-white shadow-xs'
                            : isSelected
                            ? 'text-[#5838E8] font-bold'
                            : 'text-[#20185B] dark:text-white'
                        }`}>
                          {cell.day}
                        </span>

                        {cell.hasExam && (
                          <span className="w-2 h-2 rounded-full bg-[#FF947E] ring-2 ring-white animate-pulse" title="University Examination" />
                        )}
                      </div>

                      {/* Task Labels inside date */}
                      <div className="space-y-1 overflow-hidden">
                        {cell.tasks.slice(0, 2).map((t) => (
                          <div
                            key={t.id}
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded truncate ${
                              t.isExam
                                ? 'bg-[#FF947E] text-white'
                                : t.completed
                                ? 'bg-[#EDE7FF] text-[#77758F] line-through'
                                : 'bg-[#EDE7FF] dark:bg-[#2c1f6c] text-[#5838E8] dark:text-[#a08bf8]'
                            }`}
                          >
                            {t.title}
                          </div>
                        ))}
                        {cell.tasks.length > 2 && (
                          <span className="text-[8px] font-bold text-[#77758F] dark:text-purple-300 pl-1">
                            +{cell.tasks.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Task Details for Selected Date */}
              <div className="pt-4 mt-4 border-t border-[#E5E0F5] dark:border-[#2a1e60]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-black text-[#20185B] dark:text-white flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4 text-[#5838E8]" />
                    <span>Tasks Scheduled for {monthNames[currentMonth]} {selectedDate}, {currentYear}</span>
                  </h3>
                  <button
                    onClick={() => setAddTaskModalOpen(true)}
                    className="text-xs font-bold text-[#5838E8] dark:text-[#a08bf8] hover:underline"
                  >
                    + Add Task for This Date
                  </button>
                </div>

                {selectedDateTasks.length === 0 ? (
                  <p className="text-xs text-[#77758F] dark:text-purple-300 italic py-2">
                    No study tasks scheduled for this day. Click above to add a revision session.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedDateTasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => handleToggleTask(task.id)}
                        className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                          task.completed
                            ? 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] opacity-70'
                            : 'bg-white dark:bg-[#201750] border-[#E5E0F5] hover:border-[#5838E8]'
                        }`}
                      >
                        <button
                          className={`mt-0.5 w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                            task.completed
                              ? 'bg-[#37C9B1] text-white'
                              : 'border-2 border-[#77758F]/40'
                          }`}
                        >
                          {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs font-bold truncate ${
                            task.completed ? 'line-through text-[#77758F]' : 'text-[#20185B] dark:text-white'
                          }`}>
                            {task.title}
                          </p>
                          <p className="text-[10px] text-[#77758F] dark:text-purple-300 mt-0.5">
                            {task.subject} • {task.duration} • Priority: {task.priority}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Task List Tab */
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
                <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                  All Active Study Tasks ({tasks.length})
                </h3>
                <span className="badge-purple">Full Syllabus View</span>
              </div>

              <div className="space-y-2.5">
                {tasks.length === 0 ? (
                  <div className="text-center py-12 px-4 space-y-3">
                    <CalendarCheck2 className="w-10 h-10 text-[#5838E8] mx-auto opacity-40" />
                    <h4 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                      No study tasks scheduled yet
                    </h4>
                    <p className="text-xs text-[#77758F] dark:text-purple-300 max-w-sm mx-auto">
                      Your calendar is clean. Create your first task or generate an AI-tailored study plan based on your weak topics and target exam score.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <button
                        onClick={() => setAddTaskModalOpen(true)}
                        className="btn-primary text-xs py-2 px-4"
                      >
                        + Add Study Task
                      </button>
                      <button
                        onClick={() => setTasks(defaultTasks)}
                        className="btn-secondary text-xs py-2 px-3 text-[#77758F]"
                        title="Load demo schedule for preview"
                      >
                        Load Sample Schedule (Demo)
                      </button>
                    </div>
                  </div>
                ) : (
                  tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                      task.completed
                        ? 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] opacity-70'
                        : 'bg-white dark:bg-[#201750] border-[#E5E0F5] hover:border-[#5838E8]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() => handleToggleTask(task.id)}
                        className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 ${
                          task.completed
                            ? 'bg-[#37C9B1] text-white'
                            : 'border-2 border-[#77758F]/40'
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                      <div className="min-w-0">
                        <p className={`text-xs font-bold truncate ${
                          task.completed ? 'line-through text-[#77758F]' : 'text-[#20185B] dark:text-white'
                        }`}>
                          {task.title}
                        </p>
                        <p className="text-[10px] text-[#77758F] dark:text-purple-300 mt-0.5">
                          {task.subject} • Due Oct {task.date} • {task.duration}
                        </p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      task.priority === 'High' ? 'bg-[#FF947E]/15 text-[#e04e33]' :
                      task.priority === 'Medium' ? 'bg-[#EDE7FF] text-[#5838E8]' :
                      'bg-[rgba(255,200,92,0.2)] text-[#b37e09]'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                ))
              )}
              </div>
            </div>
          )}

        </div>

        {/* Right-Side Panel (col 9-12): Exam Countdown, Today's Plan & Adaptive Recalculation */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Exam Countdown Card */}
          <div className="prep-card p-5 bg-white dark:bg-[#18123c] space-y-4">
            <div className="flex items-center justify-between">
              <span className="badge-coral">Target Exam</span>
              <span className="text-[10px] font-bold text-[#77758F] dark:text-purple-300">
                12 Days Remaining
              </span>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-[#20185B] dark:text-white leading-tight">
                Deep Learning & Neural Networks
              </h3>
              <p className="text-xs text-[#77758F] dark:text-purple-300 mt-1 flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5 text-[#5838E8]" />
                <span>Nov 02, 2026 • 10:00 AM IST</span>
              </p>
            </div>

            {/* Countdown Grid */}
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="p-2 rounded-xl bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774]">
                <span className="text-xl font-black text-[#5838E8] dark:text-[#a08bf8]">{countdown.days}</span>
                <p className="text-[9px] font-bold text-[#77758F] uppercase mt-0.5">Days</p>
              </div>
              <div className="p-2 rounded-xl bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774]">
                <span className="text-xl font-black text-[#20185B] dark:text-white">{countdown.hours}</span>
                <p className="text-[9px] font-bold text-[#77758F] uppercase mt-0.5">Hours</p>
              </div>
              <div className="p-2 rounded-xl bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774]">
                <span className="text-xl font-black text-[#37C9B1]">{countdown.minutes}</span>
                <p className="text-[9px] font-bold text-[#77758F] uppercase mt-0.5">Mins</p>
              </div>
            </div>
          </div>

          {/* Today's Plan Checklist */}
          <div className="prep-card p-5 bg-white dark:bg-[#18123c] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#37C9B1]" />
                Today's Plan (Oct 21)
              </h3>
              <span className="text-[10px] font-bold text-[#5838E8]">
                {todayTasks.filter(t => t.completed).length}/{todayTasks.length} Done
              </span>
            </div>

            <div className="space-y-2">
              {todayTasks.length === 0 ? (
                <div className="p-3 text-center text-xs text-[#77758F] dark:text-purple-300 bg-[#F7F5FF] dark:bg-[#1f164d] rounded-xl">
                  No tasks set for today.
                  <button
                    onClick={() => setAddTaskModalOpen(true)}
                    className="block mx-auto mt-1 text-[#5838E8] dark:text-[#a08bf8] font-bold text-xs hover:underline"
                  >
                    + Add Task
                  </button>
                </div>
              ) : (
                todayTasks.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleToggleTask(t.id)}
                  className={`p-2.5 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-all ${
                    t.completed
                      ? 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] opacity-70'
                      : 'bg-white dark:bg-[#201750] border-[#E5E0F5] hover:border-[#5838E8]'
                  }`}
                >
                  <button
                    className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                      t.completed ? 'bg-[#37C9B1] text-white' : 'border-2 border-[#77758F]/40'
                    }`}
                  >
                    {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold leading-tight ${
                      t.completed ? 'line-through text-[#77758F]' : 'text-[#20185B] dark:text-white'
                    }`}>
                      {t.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] text-[#77758F]">{t.duration}</span>
                      <span className="text-[9px] font-bold text-[#5838E8]">{t.priority} Priority</span>
                    </div>
                  </div>
                </div>
              ))
            )}
            </div>
          </div>

          {/* Adaptive Planning Configuration Card */}
          <div className="prep-card p-5 bg-white dark:bg-[#18123c] space-y-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#5838E8]" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#20185B] dark:text-white">
                Adaptive Plan Tuning
              </h3>
            </div>
            <p className="text-[11px] text-[#77758F] dark:text-purple-300">
              Calibrate your study schedule to your daily study hours & target scores:
            </p>

            <div className="space-y-2 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#20185B] dark:text-white mb-1">
                  Daily Study Time: {availableHours} hrs
                </label>
                <input
                  type="range"
                  min="1"
                  max="6"
                  step="0.5"
                  value={availableHours}
                  onChange={(e) => setAvailableHours(parseFloat(e.target.value))}
                  className="w-full accent-[#5838E8]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#20185B] dark:text-white mb-1">
                  Target Exam Score: {targetScore}%
                </label>
                <input
                  type="range"
                  min="60"
                  max="100"
                  value={targetScore}
                  onChange={(e) => setTargetScore(parseInt(e.target.value))}
                  className="w-full accent-[#5838E8]"
                />
              </div>
            </div>

            <button
              onClick={handleRecalculatePlan}
              disabled={generating}
              className="w-full btn-primary text-xs py-2.5 mt-2 bg-[#5838E8] hover:bg-[#492bd4]"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              <span>{generating ? 'Recalculating Plan...' : 'Recalculate Adaptive Plan'}</span>
            </button>
          </div>

        </div>

      </div>

      {/* Add Task Modal */}
      {addTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#21156E]/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#18123c] rounded-3xl max-w-md w-full border border-[#E5E0F5] dark:border-[#352774] shadow-2xl p-6 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#E5E0F5] dark:border-[#2a1e60] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-extrabold text-[#20185B] dark:text-white">
                  Add Study Revision Task
                </h3>
              </div>
              <button
                onClick={() => setAddTaskModalOpen(false)}
                className="p-1 rounded-lg text-[#77758F] hover:text-[#20185B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddTaskSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#20185B] dark:text-white mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Revise CNN Backpropagation"
                  className="input-prep text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#20185B] dark:text-white mb-1">
                    Subject
                  </label>
                  <select
                    value={taskSubject}
                    onChange={(e) => setTaskSubject(e.target.value)}
                    className="input-prep text-xs"
                  >
                    <option value="Deep Learning">Deep Learning</option>
                    <option value="Algorithms">Algorithms (DSA)</option>
                    <option value="DBMS">Database Systems</option>
                    <option value="Operating Systems">Operating Systems</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#20185B] dark:text-white mb-1">
                    Estimated Duration
                  </label>
                  <select
                    value={taskDuration}
                    onChange={(e) => setTaskDuration(parseInt(e.target.value))}
                    className="input-prep text-xs"
                  >
                    <option value={20}>20 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#20185B] dark:text-white mb-1">
                  Priority
                </label>
                <div className="flex items-center gap-3">
                  {['High', 'Medium', 'Low'].map((p) => (
                    <label key={p} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="priority"
                        checked={taskPriority === p}
                        onChange={() => setTaskPriority(p)}
                        className="text-[#5838E8]"
                      />
                      <span>{p}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E5E0F5] dark:border-[#2a1e60]">
                <button
                  type="button"
                  onClick={() => setAddTaskModalOpen(false)}
                  className="btn-secondary text-xs py-2 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs py-2 px-5"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default PlannerPage;
