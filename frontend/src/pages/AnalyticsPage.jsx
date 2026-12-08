import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import {
  BarChart3,
  TrendingUp,
  HelpCircle,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  ArrowRight,
  Filter,
  Sparkles,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export const AnalyticsPage = () => {
  // Time filter: Last 7 Days, Last 30 Days, Last 90 Days
  const [timeFilter, setTimeFilter] = useState('30d'); // '7d' | '30d' | '90d'
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Default rich data matching the reference
  const scoreTrendData7d = [
    { date: 'Oct 15', score: 72 },
    { date: 'Oct 16', score: 75 },
    { date: 'Oct 17', score: 68 },
    { date: 'Oct 18', score: 82 },
    { date: 'Oct 19', score: 80 },
    { date: 'Oct 20', score: 88 },
    { date: 'Oct 21', score: 85 },
  ];

  const scoreTrendData30d = [
    { date: 'Sep 25', score: 65 },
    { date: 'Sep 30', score: 70 },
    { date: 'Oct 05', score: 74 },
    { date: 'Oct 10', score: 78 },
    { date: 'Oct 15', score: 82 },
    { date: 'Oct 21', score: 86 },
  ];

  const scoreTrendData90d = [
    { date: 'Aug', score: 60 },
    { date: 'Sep', score: 72 },
    { date: 'Oct', score: 84 },
  ];

  const subjectData = [
    { name: 'Data Structures & Algorithms', percentage: 88, color: '#5838E8' },
    { name: 'Database Management Systems', percentage: 84, color: '#5838E8' },
    { name: 'Deep Learning & Neural Networks', percentage: 79, color: '#37C9B1' },
    { name: 'Operating Systems', percentage: 68, color: '#FFC85C' },
  ];

  const topicMasteryData = [
    { topic: 'Convolutional Neural Networks (CNN)', mastery: 92, status: 'Mastered', color: '#37C9B1' },
    { topic: 'B-Tree & B+ Tree Indexing', mastery: 85, status: 'Mastered', color: '#37C9B1' },
    { topic: 'Backpropagation Gradients', mastery: 74, status: 'In Progress', color: '#5838E8' },
    { topic: 'Two-Phase Locking (2PL)', mastery: 62, status: 'In Progress', color: '#FFC85C' },
    { topic: 'Dynamic Programming (DP)', mastery: 48, status: 'Needs Review', color: '#FF947E' },
  ];

  const donutData = [
    { name: 'Correct Answers', value: 78, color: '#5838E8' },
    { name: 'Incorrect Answers', value: 22, color: '#FF947E' },
  ];

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/dashboard');
        if (res.data) setAnalytics(res.data);
      } catch (err) {
        console.warn("Analytics backend fallback");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const currentTrendData = timeFilter === '7d' ? scoreTrendData7d : timeFilter === '90d' ? scoreTrendData90d : scoreTrendData30d;

  return (
    <div className="space-y-6">
      
      {/* Header with Title, Subtitle, and Time Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#20185B] dark:text-white flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[#5838E8] dark:text-[#a08bf8]" />
            Performance Analytics
          </h1>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-300/80 mt-0.5">
            Track your progress and identify areas to improve.
          </p>
        </div>

        {/* Time Filter: Last 7 Days, Last 30 Days, Last 90 Days */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-[#18123c] border border-[#E5E0F5] dark:border-[#2a1e60] shadow-2xs self-start sm:self-auto">
          <button
            onClick={() => setTimeFilter('7d')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              timeFilter === '7d'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#77758F] dark:text-purple-300 hover:text-[#20185B]'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setTimeFilter('30d')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              timeFilter === '30d'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#77758F] dark:text-purple-300 hover:text-[#20185B]'
            }`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => setTimeFilter('90d')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              timeFilter === '90d'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#77758F] dark:text-purple-300 hover:text-[#20185B]'
            }`}
          >
            Last 90 Days
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Card 1 — Quizzes Taken */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center shrink-0">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300">Quizzes Taken</p>
            <h3 className="text-2xl font-black text-[#20185B] dark:text-white mt-0.5">
              {analytics?.total_quizzes_taken || 18}
            </h3>
            <p className="text-[11px] font-bold text-[#37C9B1] mt-0.5">+4 this month</p>
          </div>
        </div>

        {/* Card 2 — Average Score */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[rgba(55,201,177,0.15)] text-[#199480] dark:text-[#37C9B1] flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300">Average Score</p>
            <h3 className="text-2xl font-black text-[#20185B] dark:text-white mt-0.5">
              {analytics?.average_score ? Math.round(analytics.average_score) : 81.4}%
            </h3>
            <p className="text-[11px] font-bold text-[#37C9B1] mt-0.5">+5.2% vs previous period</p>
          </div>
        </div>

        {/* Card 3 — Strong Topics */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[rgba(255,200,92,0.2)] text-[#b37e09] dark:text-[#FFC85C] flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300">Strong Topics</p>
            <p className="text-xs font-extrabold text-[#20185B] dark:text-white mt-1 truncate">
              CNNs, Trees, SQL Indexing
            </p>
            <span className="badge-teal text-[10px] py-0 px-2 mt-1">
              &gt;85% Accuracy
            </span>
          </div>
        </div>

        {/* Card 4 — Weak Topics */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[rgba(255,148,126,0.15)] text-[#FF947E] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#77758F] dark:text-purple-300">Weak Topics</p>
            <p className="text-xs font-extrabold text-[#20185B] dark:text-white mt-1 truncate">
              Dynamic Programming
            </p>
            <span className="badge-coral text-[10px] py-0 px-2 mt-1">
              Priority Revision
            </span>
          </div>
        </div>

      </div>

      {/* Chart Grid: 4 Core Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Chart 1: Score Trend (Line Chart) */}
        <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                Score Trend ({timeFilter.toUpperCase()})
              </h3>
              <p className="text-xs text-[#77758F] dark:text-purple-300">
                Performance trajectory over diagnostic tests
              </p>
            </div>
            <span className="badge-purple">Consistent Growth</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={currentTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0F5" opacity={0.5} />
                <XAxis dataKey="date" stroke="#77758F" fontSize={11} tickLine={false} />
                <YAxis domain={[50, 100]} stroke="#77758F" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    borderColor: '#E5E0F5',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 15px rgba(88, 56, 232, 0.1)'
                  }}
                  formatter={(value) => [`${value}%`, 'Score']}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#5838E8"
                  strokeWidth={3}
                  dot={{ fill: '#5838E8', r: 4, strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 6, fill: '#37C9B1' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Subject-wise Performance (Horizontal Progress Bars) */}
        <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                Subject-wise Performance
              </h3>
              <p className="text-xs text-[#77758F] dark:text-purple-300">
                Mastery levels across core curriculum subjects
              </p>
            </div>
            <span className="badge-teal">Curriculum View</span>
          </div>

          <div className="space-y-4 pt-3">
            {subjectData.map((sub, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-[#20185B] dark:text-white">
                  <span>{sub.name}</span>
                  <span className="font-extrabold text-[#5838E8] dark:text-[#a08bf8]">
                    {sub.percentage}%
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-[#EDE7FF] dark:bg-[#2a1e60] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${sub.percentage}%`, backgroundColor: sub.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 text-[11px] text-[#77758F] dark:text-purple-300 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#5838E8]" />
            <span>Benchmark target is 80% across all semester subjects.</span>
          </div>
        </div>

        {/* Chart 3: Topic Mastery */}
        <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                Topic Mastery Index
              </h3>
              <p className="text-xs text-[#77758F] dark:text-purple-300">
                Granular concept retention and diagnostic breakdown
              </p>
            </div>
            <Link to="/planner" className="text-xs font-bold text-[#5838E8] dark:text-[#a08bf8] hover:underline">
              Schedule Revision
            </Link>
          </div>

          <div className="space-y-3 pt-2">
            {topicMasteryData.map((t, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-[#20185B] dark:text-white truncate">
                    {t.topic}
                  </span>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    t.status === 'Mastered' ? 'bg-[#37C9B1]/15 text-[#199480]' :
                    t.status === 'In Progress' ? 'bg-[#EDE7FF] text-[#5838E8]' :
                    'bg-[#FF947E]/15 text-[#e04e33]'
                  }`}>
                    {t.status} • {t.mastery}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white dark:bg-[#150f38] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${t.mastery}%`, backgroundColor: t.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 4: Correct vs Incorrect (Donut Chart) */}
        <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                  Correct vs. Incorrect Accuracy
                </h3>
                <p className="text-xs text-[#77758F] dark:text-purple-300">
                  Total practice questions ratio
                </p>
              </div>
              <span className="badge-purple">78% Accuracy</span>
            </div>

            <div className="h-56 w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      borderColor: '#E5E0F5',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}
                    formatter={(val) => [`${val}%`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-[#20185B] dark:text-white">78%</span>
                <span className="text-[10px] font-bold text-[#77758F] dark:text-purple-300 uppercase">Correct</span>
              </div>
            </div>

            {/* Custom Legend matching Palette */}
            <div className="flex items-center justify-center gap-6 text-xs font-bold pt-2">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-[#5838E8]" />
                <span className="text-[#20185B] dark:text-white">Correct (78%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-[#FF947E]" />
                <span className="text-[#20185B] dark:text-white">Incorrect (22%)</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#F7F5FF] dark:border-[#2a1e60] text-center">
            <Link
              to="/quiz"
              className="text-xs font-bold text-[#5838E8] dark:text-[#a08bf8] hover:underline inline-flex items-center gap-1"
            >
              <span>Take a targeted quiz on incorrect topics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AnalyticsPage;
