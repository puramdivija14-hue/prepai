import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Moon,
  Sun,
  Bell,
  CheckCircle2,
  AlertCircle,
  FileText,
  HelpCircle,
  BookOpen,
  LogOut,
  User,
  Settings,
  ChevronDown,
  X
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('preppilot-theme') === 'dark' ||
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const searchRef = useRef(null);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  // Sync dark theme
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('preppilot-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('preppilot-theme', 'light');
    }
  }, [isDark]);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search items index
  const searchableItems = [
    { type: 'feature', title: 'Generate Word Document (.docx)', path: '/document-studio', subtitle: 'B.Tech Lab & Project Reports' },
    { type: 'feature', title: 'Generate PowerPoint Slides (.pptx)', path: '/document-studio', subtitle: '16:9 Technical Seminar Slides' },
    { type: 'feature', title: 'Generate Excel Sheets (.xlsx)', path: '/document-studio', subtitle: 'Grade & Lab Formulas Spreadsheet' },
    { type: 'feature', title: 'Universal Any-to-Any Format Converter', path: '/document-studio', subtitle: 'PDF, Word, PPT, Excel, Images, CSV' },
    { type: 'feature', title: 'Multi-Language Coding Studio', path: '/code-studio', subtitle: 'Python, C++, C, Java, SQL, JS, HTML/CSS' },
    { type: 'topic', title: 'Convolutional Neural Networks (CNN)', path: '/tutor?q=CNN', subtitle: 'Deep Learning Topic' },
    { type: 'topic', title: 'Dynamic Programming & Memoization', path: '/tutor?q=DP', subtitle: 'Algorithms Topic' },
    { type: 'topic', title: 'B-Tree & B+ Tree Indexing', path: '/tutor?q=BTree', subtitle: 'DBMS Topic' },
    { type: 'doc', title: 'Data Structures and Algorithms.pdf', path: '/pdf-studio', subtitle: 'Uploaded Notes • 48 pages' },
    { type: 'doc', title: 'DBMS_Notes.pdf', path: '/study-materials', subtitle: 'Reference PDF • 18 pages' },
    { type: 'feature', title: 'Take a Diagnostic Quiz', path: '/quiz', subtitle: 'Quiz Center' },
    { type: 'feature', title: 'View 30-Day Score Trend', path: '/analytics', subtitle: 'Performance Analytics' },
    { type: 'feature', title: 'Upcoming Exam Schedule', path: '/planner', subtitle: 'Study Planner' },
  ];

  const searchResults = searchQuery.trim()
    ? searchableItems.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const notifications = [
    {
      id: 'hackathon-sih-2026',
      title: '🔥 Incoming Hackathon: Smart India Hackathon (SIH 2026)',
      desc: 'National problem statements released! Registration deadline in 14 days. Click to view details and brainstorm with Gemini Copilot.',
      time: 'Just now',
      unread: true,
      path: '/career',
      isHackathon: true
    },
    { id: 1, title: 'Upcoming Exam Reminder', desc: 'Deep Learning & Neural Networks in 12 days.', time: '2h ago', unread: true, path: '/planner' },
    { id: 2, title: 'Streak Milestone!', desc: 'You hit a 7-day study streak! Keep going!', time: '1d ago', unread: true, path: '/achievements' },
    { id: 3, title: 'New Practice Quiz Available', desc: 'DBMS Transactions & Concurrency quiz is ready.', time: '2d ago', unread: false, path: '/quiz' },
  ];

  const handleSelectSearch = (path) => {
    setSearchOpen(false);
    setSearchQuery('');
    navigate(path);
  };


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentName = user?.full_name || 'Student';
  const studentRole = user?.is_admin ? 'Admin • B.Tech AIML' : 'B.Tech AIML Student';

  return (
    <header className="bg-white dark:bg-[#150f38] border-b border-[#E5E0F5] dark:border-[#2a1e60] sticky top-0 z-40 transition-colors">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Global Search Bar */}
        <div className="flex-1 max-w-xl relative" ref={searchRef}>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#77758F] dark:text-purple-300 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              id="global-search-input"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search topics, notes or ask anything..."
              className="w-full pl-10 pr-9 py-2 text-xs md:text-sm bg-[#F7F5FF] dark:bg-[#1f164d] text-[#20185B] dark:text-white placeholder-[#77758F] dark:placeholder-purple-300/60 rounded-xl border border-[#E5E0F5] dark:border-[#352774] focus:outline-none focus:border-[#5838E8] focus:ring-2 focus:ring-[#5838E8]/15 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-[#77758F] hover:text-[#20185B] dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {searchOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#1a1346] border border-[#E5E0F5] dark:border-[#352774] rounded-2xl shadow-xl py-2 z-50 animate-fade-in max-h-80 overflow-y-auto">
              <div className="px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#77758F] dark:text-purple-300/70 border-b border-[#F7F5FF] dark:border-[#2a1e60]">
                {searchQuery ? 'Search Results' : 'Suggested Topics & Resources'}
              </div>

              {(searchQuery ? searchResults : searchableItems.slice(0, 5)).map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSearch(item.path)}
                  className="w-full px-3.5 py-2.5 text-left flex items-center gap-3 hover:bg-[#F7F5FF] dark:hover:bg-[#251b5c] transition-colors group"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#EDE7FF] dark:bg-[#2e216e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center shrink-0">
                    {item.type === 'doc' ? <FileText className="w-3.5 h-3.5" /> :
                     item.type === 'quiz' ? <HelpCircle className="w-3.5 h-3.5" /> :
                     <BookOpen className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#20185B] dark:text-white truncate group-hover:text-[#5838E8] transition-colors">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#77758F] dark:text-purple-300/70 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              ))}

              {searchQuery && searchResults.length === 0 && (
                <div className="px-4 py-6 text-center text-xs text-[#77758F] dark:text-purple-300/70">
                  No matching notes or topics found. Try "CNN", "DBMS", or "Quiz".
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Incoming Hackathon Alert Pill */}
          <Link
            to="/career"
            id="navbar-hackathon-pill"
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[rgba(255,148,126,0.18)] to-[#EDE7FF] dark:from-[#32174d] dark:to-[#251554] border border-[#FF947E]/40 text-xs font-bold text-[#20185B] dark:text-white hover:scale-105 transition-all shadow-xs"
            title="Click to view incoming SIH 2026 Hackathon details"
          >
            <span className="w-2 h-2 rounded-full bg-[#FF947E] animate-ping" />
            <span className="text-[#e04e33]">Incoming:</span>
            <span>SIH 2026 Hackathon 🔥</span>
          </Link>

          {/* Light / Dark Mode Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            id="theme-toggle-btn"
            className="w-9 h-9 rounded-xl border border-[#E5E0F5] dark:border-[#352774] bg-[#F7F5FF] dark:bg-[#1f164d] text-[#20185B] dark:text-purple-200 hover:text-[#5838E8] hover:border-[#5838E8]/40 flex items-center justify-center transition-all"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications Bell */}
          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              id="notifications-bell-btn"
              className="w-9 h-9 rounded-xl border border-[#E5E0F5] dark:border-[#352774] bg-[#F7F5FF] dark:bg-[#1f164d] text-[#20185B] dark:text-purple-200 hover:text-[#5838E8] hover:border-[#5838E8]/40 flex items-center justify-center transition-all relative"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF947E] ring-2 ring-white dark:ring-[#150f38]" />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#1a1346] border border-[#E5E0F5] dark:border-[#352774] rounded-2xl shadow-xl py-2 z-50 animate-fade-in">
                <div className="px-4 py-2 border-b border-[#F7F5FF] dark:border-[#2a1e60] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#20185B] dark:text-white">Notifications</span>
                  <span className="text-[10px] font-semibold text-[#5838E8] dark:text-[#a08bf8] bg-[#EDE7FF] dark:bg-[#2d206e] px-2 py-0.5 rounded-full">
                    3 New
                  </span>
                </div>
                <div className="divide-y divide-[#F7F5FF] dark:divide-[#241a54]">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        setNotificationsOpen(false);
                        if (n.path) navigate(n.path);
                      }}
                      className={`p-3 hover:bg-[#F7F5FF]/70 dark:hover:bg-[#251b5c] transition-colors cursor-pointer ${
                        n.isHackathon ? 'bg-[rgba(255,148,126,0.08)]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-xs font-bold leading-tight ${n.isHackathon ? 'text-[#e04e33]' : 'text-[#20185B] dark:text-white'}`}>
                          {n.title}
                        </p>
                        <span className="text-[10px] text-[#77758F] dark:text-purple-300/60 shrink-0">{n.time}</span>
                      </div>
                      <p className="text-[11px] text-[#77758F] dark:text-purple-200/80 mt-0.5 leading-relaxed">{n.desc}</p>
                      {n.path && (
                        <span className="inline-block mt-1 text-[10px] font-bold text-[#5838E8] dark:text-[#a08bf8]">
                          Click to view details →
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              id="user-profile-btn"
              className="flex items-center gap-2.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border border-[#E5E0F5] dark:border-[#352774] bg-[#F7F5FF] dark:bg-[#1f164d] hover:border-[#5838E8]/40 transition-all text-left"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#5838E8] to-[#9474fa] text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0 ring-2 ring-[#EDE7FF] dark:ring-[#352774]">
                {studentName[0]}
              </div>
              <div className="hidden md:block min-w-0 pr-1">
                <p className="text-xs font-bold text-[#20185B] dark:text-white leading-tight truncate">
                  {studentName}
                </p>
                <p className="text-[10px] text-[#77758F] dark:text-purple-300/70 truncate">
                  {studentRole}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#77758F] dark:text-purple-300 hidden sm:block shrink-0" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#1a1346] border border-[#E5E0F5] dark:border-[#352774] rounded-2xl shadow-xl py-1.5 z-50 animate-fade-in">
                <div className="px-4 py-2.5 border-b border-[#F7F5FF] dark:border-[#2a1e60]">
                  <p className="text-xs font-bold text-[#20185B] dark:text-white">{studentName}</p>
                  <p className="text-[11px] text-[#77758F] dark:text-purple-300/70 truncate">{user?.email || 'mohana@vignan.ac.in'}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] px-2 py-0.5 rounded-full">
                    VFSTR Department of CSE (AIML)
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#20185B] dark:text-purple-100 hover:bg-[#F7F5FF] dark:hover:bg-[#251b5c] transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#5838E8]" />
                    Profile & Preferences
                  </Link>
                  <Link
                    to="/achievements"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#20185B] dark:text-purple-100 hover:bg-[#F7F5FF] dark:hover:bg-[#251b5c] transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#37C9B1]" />
                    My Achievements
                  </Link>
                </div>

                <div className="border-t border-[#F7F5FF] dark:border-[#2a1e60] pt-1">
                  <Link
                    to="/register"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#5838E8] dark:text-[#a08bf8] hover:bg-[#EDE7FF]/50 dark:hover:bg-[#251b5c] transition-colors"
                  >
                    <User className="w-3.5 h-3.5" />
                    Create Another Account
                  </Link>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#FF947E] hover:bg-[#FF947E]/10 transition-colors text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out & Switch Account
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
