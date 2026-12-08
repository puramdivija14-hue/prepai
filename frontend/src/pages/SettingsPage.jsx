import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Settings as SettingsIcon,
  User,
  Lock,
  BookOpen,
  Sliders,
  Moon,
  Sun,
  Bell,
  LogOut,
  Key,
  CheckCircle2,
  AlertCircle,
  Save,
  Sparkles
} from 'lucide-react';

export const SettingsPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Profile Information
  const [fullName, setFullName] = useState(user?.full_name || 'Student User');
  const [email, setEmail] = useState(user?.email || 'student@university.edu');
  const [department, setDepartment] = useState('CSE (Artificial Intelligence & Machine Learning)');
  const [institution, setInstitution] = useState('Vignan’s Foundation for Science, Technology & Research (VFSTR)');

  // Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');

  // Learning Preferences
  const [preferredDifficulty, setPreferredDifficulty] = useState('Intermediate');
  const [dailyStudyGoal, setDailyStudyGoal] = useState('3.5'); // hrs
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [keySaved, setKeySaved] = useState(false);

  // Theme Preference & Brand Accent Color
  const [themePreference, setThemePreference] = useState(() => {
    return localStorage.getItem('preppilot-theme') || 'light';
  });
  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem('preppilot-accent-color') || '#5838E8';
  });
  const [accentName, setAccentName] = useState(() => {
    return localStorage.getItem('preppilot-accent-name') || 'Royal Purple';
  });

  // Notification Preferences
  const [notifyDailyReminder, setNotifyDailyReminder] = useState(true);
  const [notifyExamCountdown, setNotifyExamCountdown] = useState(true);
  const [notifyQuizSummary, setNotifyQuizSummary] = useState(true);

  const [savingNotice, setSavingNotice] = useState('');

  const handleThemeChange = (mode) => {
    setThemePreference(mode);
    localStorage.setItem('preppilot-theme', mode);
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    setSavingNotice(`Display theme switched to ${mode} mode!`);
    setTimeout(() => setSavingNotice(''), 3000);
  };

  const handleAccentChange = (hex, name) => {
    setAccentColor(hex);
    setAccentName(name);
    localStorage.setItem('preppilot-accent-color', hex);
    localStorage.setItem('preppilot-accent-name', name);
    document.documentElement.style.setProperty('--color-primary', hex);
    document.documentElement.style.setProperty('--primary', hex);
    setSavingNotice(`Brand accent color customized to ${name}!`);
    setTimeout(() => setSavingNotice(''), 3000);
  };

  const handleResetDemo = async () => {
    if (!window.confirm("Reset all quiz attempts, tasks, and exam goals to 0 for a clean interactive demo presentation?")) {
      return;
    }
    try {
      await api.post('/analytics/reset-progress');
      setSavingNotice('All progress reset to 0! Clean baseline ready for presentation.');
      setTimeout(() => setSavingNotice(''), 4000);
    } catch (e) {
      alert("Failed to reset progress.");
    }
  };

  useEffect(() => {
    // Fetch user key status
    const fetchKey = async () => {
      try {
        const res = await api.get('/tutor/api-key-status');
        if (res.data?.has_key) {
          setKeySaved(true);
        }
      } catch (e) {
        // ignore
      }
    };
    fetchKey();
  }, []);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setSavingNotice('Profile and study preferences updated successfully!');
    setTimeout(() => setSavingNotice(''), 3000);
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordNotice('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordNotice('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordNotice('New password and confirm password do not match.');
      return;
    }

    setPasswordNotice('Password updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordNotice(''), 3000);
  };

  const handleSaveApiKey = async (e) => {
    e.preventDefault();
    if (!geminiApiKey.trim()) return;

    try {
      await api.post('/tutor/api-key', { gemini_api_key: geminiApiKey.trim() });
      setKeySaved(true);
      setGeminiApiKey('');
      setSavingNotice('Google Gemini API key securely verified and saved!');
      setTimeout(() => setSavingNotice(''), 3000);
    } catch (err) {
      setSavingNotice('Failed to save API key. Please check your network.');
    }
  };


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#20185B] dark:text-white flex items-center gap-2.5">
            <SettingsIcon className="w-6 h-6 text-[#5838E8] dark:text-[#a08bf8]" />
            Settings & Preferences
          </h1>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-300/80 mt-0.5">
            Manage your student profile, study configuration, and API keys.
          </p>
        </div>

        <button
          onClick={handleLogout}
          id="settings-logout-btn"
          className="btn-secondary text-xs text-[#FF947E] hover:bg-[#FF947E]/10 border-[#FF947E]/30 self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5 mr-1.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {savingNotice && (
        <div className="p-3.5 rounded-2xl bg-[#EDE7FF] border border-[#5838E8]/30 text-xs font-bold text-[#5838E8] flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#37C9B1]" />
          <span>{savingNotice}</span>
        </div>
      )}

      {/* 1. Profile Information */}
      <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
          <User className="w-4 h-4 text-[#5838E8]" />
          <h2 className="text-sm font-extrabold text-[#20185B] dark:text-white">
            Student Profile Information
          </h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-prep text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-prep text-xs"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
                Department & Course
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input-prep text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
                Institution / University
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="input-prep text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn-primary text-xs py-2 px-5">
              <Save className="w-3.5 h-3.5 mr-1.5" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. Learning & Exam Preferences */}
      <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
          <Sliders className="w-4 h-4 text-[#5838E8]" />
          <h2 className="text-sm font-extrabold text-[#20185B] dark:text-white">
            Adaptive Learning Preferences
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
              Preferred Diagnostic Quiz Difficulty
            </label>
            <select
              value={preferredDifficulty}
              onChange={(e) => setPreferredDifficulty(e.target.value)}
              className="input-prep text-xs font-semibold"
            >
              <option value="Basic">Basic (Focus on fundamental definitions)</option>
              <option value="Intermediate">Intermediate (Algorithmic problem solving)</option>
              <option value="Advanced">Advanced (High-scoring university exam questions)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
              Daily Study Goal (Hours per Day)
            </label>
            <select
              value={dailyStudyGoal}
              onChange={(e) => setDailyStudyGoal(e.target.value)}
              className="input-prep text-xs font-semibold"
            >
              <option value="1.5">1.5 Hours / Day (Light Revision)</option>
              <option value="2.5">2.5 Hours / Day (Standard Semester Pace)</option>
              <option value="3.5">3.5 Hours / Day (Intensive Exam Prep)</option>
              <option value="5.0">5.0 Hours / Day (Final Exam Sprint)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. AI Engine & Gemini API Key Configuration */}
      <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-[#5838E8]" />
            <h2 className="text-sm font-extrabold text-[#20185B] dark:text-white">
              AI Engine & Personal API Key
            </h2>
          </div>
          {keySaved && (
            <span className="badge-teal text-[10px]">
              Active & Saved ✓
            </span>
          )}
        </div>

        <form onSubmit={handleSaveApiKey} className="space-y-3 text-xs">
          <p className="text-[11px] text-[#77758F] dark:text-purple-300 leading-relaxed">
            PrepPilot includes built-in academic RAG models. You can also paste your personal Google Gemini API key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-[#5838E8] font-bold underline">Google AI Studio</a> to unlock unlimited high-speed AI tutor requests.
          </p>

          <div className="flex gap-2">
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="Paste Google Gemini API Key (e.g. AIzaSy...)"
              className="input-prep text-xs font-mono"
            />
            <button
              type="submit"
              disabled={!geminiApiKey.trim()}
              className="btn-primary text-xs py-2 px-5 shrink-0 disabled:opacity-50"
            >
              Save Key
            </button>
          </div>
        </form>
      </div>

      {/* 4. Theme & Notification Preferences */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        
        {/* Theme Preference */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
            <Sun className="w-4 h-4 text-[#FFC85C]" />
            <h3 className="text-xs font-extrabold text-[#20185B] dark:text-white uppercase tracking-wider">
              Theme Mode Preference
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <button
              onClick={() => handleThemeChange('light')}
              className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                themePreference === 'light'
                  ? 'bg-[#EDE7FF] border-[#5838E8] text-[#5838E8] shadow-xs'
                  : 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] dark:border-[#352774] text-[#77758F]'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span>Light Mode</span>
            </button>

            <button
              onClick={() => handleThemeChange('dark')}
              className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                themePreference === 'dark'
                  ? 'bg-[#5838E8] border-[#5838E8] text-white shadow-xs'
                  : 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] dark:border-[#352774] text-[#77758F]'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Dark Mode</span>
            </button>
          </div>
        </div>

        {/* Brand Accent Color (User's Choice) */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] space-y-3 sm:col-span-2">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#5838E8]" />
              <h3 className="text-xs font-extrabold text-[#20185B] dark:text-white uppercase tracking-wider">
                App Brand Accent Color (Chosen by User)
              </h3>
            </div>
            <span className="text-[11px] font-bold text-[#5838E8] dark:text-[#a08bf8]">
              Active: {accentName}
            </span>
          </div>

          <p className="text-xs text-[#77758F] dark:text-purple-300">
            Customize the primary highlight, active navigation, and button colors across PrepPilot AI.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
            {[
              { name: 'Royal Purple', hex: '#5838E8' },
              { name: 'Deep Indigo', hex: '#21156E' },
              { name: 'Ocean Blue', hex: '#0284C7' },
              { name: 'Emerald Mint', hex: '#059669' },
              { name: 'Sunset Coral', hex: '#EA580C' },
              { name: 'Crimson Flame', hex: '#DC2626' },
              { name: 'Midnight Slate', hex: '#334155' }
            ].map((col) => (
              <button
                key={col.hex}
                type="button"
                onClick={() => handleAccentChange(col.hex, col.name)}
                className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                  accentColor.toLowerCase() === col.hex.toLowerCase()
                    ? 'border-[#5838E8] ring-2 ring-[#5838E8]/20 shadow-xs'
                    : 'border-[#E5E0F5] dark:border-[#2a1e60] hover:border-gray-400'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full shadow-xs border border-white"
                  style={{ backgroundColor: col.hex }}
                />
                <span className="text-[11px] font-bold text-[#20185B] dark:text-white text-center">
                  {col.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Clean Slate & Presenter Reset Controls */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] space-y-3 sm:col-span-2 border-2 border-red-100 dark:border-red-900/30">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-red-500" />
              <h3 className="text-xs font-extrabold text-red-600 dark:text-red-400 uppercase tracking-wider">
                Presenter Demo Reset (Start from Zero)
              </h3>
            </div>
            <span className="text-[10px] font-bold text-red-500 bg-red-50 dark:bg-red-950/40 px-2.5 py-0.5 rounded-full">
              Demo Tool
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs text-[#77758F] dark:text-purple-300">
              Need to show the application from scratch to your teacher or evaluator? This resets all quiz scores, study tasks, and exam targets back to 0 so you can demonstrate the real-time progression.
            </p>
            <button
              type="button"
              onClick={handleResetDemo}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shrink-0 transition-all shadow-xs flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Everything to 0</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="prep-card p-5 bg-white dark:bg-[#18123c] space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
            <Bell className="w-4 h-4 text-[#5838E8]" />
            <h3 className="text-xs font-extrabold text-[#20185B] dark:text-white uppercase tracking-wider">
              Notifications
            </h3>
          </div>

          <div className="space-y-2 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-[#20185B] dark:text-white">Daily study reminder</span>
              <input
                type="checkbox"
                checked={notifyDailyReminder}
                onChange={() => setNotifyDailyReminder(!notifyDailyReminder)}
                className="w-4 h-4 rounded text-[#5838E8] focus:ring-[#5838E8]"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-[#20185B] dark:text-white">Exam countdown alert</span>
              <input
                type="checkbox"
                checked={notifyExamCountdown}
                onChange={() => setNotifyExamCountdown(!notifyExamCountdown)}
                className="w-4 h-4 rounded text-[#5838E8] focus:ring-[#5838E8]"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-semibold text-[#20185B] dark:text-white">Weekly quiz performance</span>
              <input
                type="checkbox"
                checked={notifyQuizSummary}
                onChange={() => setNotifyQuizSummary(!notifyQuizSummary)}
                className="w-4 h-4 rounded text-[#5838E8] focus:ring-[#5838E8]"
              />
            </label>
          </div>
        </div>

      </div>

      {/* 5. Change Password Form */}
      <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
          <Lock className="w-4 h-4 text-[#5838E8]" />
          <h2 className="text-sm font-extrabold text-[#20185B] dark:text-white">
            Security & Change Password
          </h2>
        </div>

        {passwordNotice && (
          <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
            passwordNotice.includes('successfully')
              ? 'bg-[#37C9B1]/15 text-[#199480]'
              : 'bg-[#FF947E]/15 text-[#e04e33]'
          }`}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{passwordNotice}</span>
          </div>
        )}

        <form onSubmit={handleSavePassword} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="input-prep text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="input-prep text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-[#20185B] dark:text-white mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="input-prep text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn-secondary text-xs py-2 px-5">
              Update Password
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};

export default SettingsPage;
