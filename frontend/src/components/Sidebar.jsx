import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  BotMessageSquare,
  FileText,
  FileSpreadsheet,
  Code2,
  HelpCircle,
  BarChart3,
  CalendarCheck2,
  FolderOpen,
  Trophy,
  Settings as SettingsIcon,
  GraduationCap,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export const Sidebar = ({ onNavigate }) => {
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Tutor', path: '/tutor', icon: BotMessageSquare },
    { name: 'PDF Learning Studio', path: '/pdf-studio', icon: FileText },
    { name: 'Doc & Converter', path: '/document-studio', icon: FileSpreadsheet },
    { name: 'Coding Studio', path: '/code-studio', icon: Code2 },
    { name: 'Quiz Center', path: '/quiz', icon: HelpCircle },
    { name: 'Performance Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Study Planner', path: '/planner', icon: CalendarCheck2 },
    { name: 'My Study Materials', path: '/study-materials', icon: FolderOpen },
    { name: 'Achievements', path: '/achievements', icon: Trophy },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <aside 
      className="w-[230px] bg-white dark:bg-[#150f38] border-r border-[#E5E0F5] dark:border-[#2a1e60] min-h-[calc(100vh-4rem)] flex flex-col justify-between py-5 shrink-0 transition-colors"
      aria-label="Main Navigation"
    >
      <div className="px-3.5">
        {/* Brand in Sidebar */}
        <div className="mb-6 px-2.5 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#5838E8] to-[#7b5df5] text-white flex items-center justify-center shadow-md shadow-[#5838E8]/25 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-[#20185B] dark:text-white tracking-tight leading-tight">
              PrepPilot <span className="text-[#5838E8] dark:text-[#a08bf8]">AI</span>
            </h2>
            <p className="text-[10px] font-semibold text-[#77758F] dark:text-purple-300/70 uppercase tracking-wider">
              Learning Companion
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5" aria-label="Sidebar Menu">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                id={`sidebar-nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group ${
                    isActive
                      ? 'bg-[#5838E8] text-white shadow-md shadow-[#5838E8]/25 font-bold translate-x-0.5'
                      : 'text-[#20185B] dark:text-purple-100/90 hover:bg-[#EDE7FF]/60 dark:hover:bg-[#231854] hover:text-[#5838E8]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon 
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive 
                            ? 'text-white' 
                            : 'text-[#5838E8] dark:text-[#a08bf8] group-hover:text-[#5838E8]'
                        }`} 
                      />
                      <span className="truncate">{item.name}</span>
                    </div>
                    {isActive ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0 animate-pulse" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition-opacity text-[#77758F] shrink-0" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Mini Motivation Card */}
      <div className="px-3.5 mt-6">
        <div className="bg-gradient-to-br from-[#EDE7FF]/70 to-[#F7F5FF] dark:from-[#231854] dark:to-[#18113f] border border-[#E5E0F5] dark:border-[#35257a] rounded-2xl p-3.5 shadow-2xs">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 rounded-lg bg-[#5838E8]/10 text-[#5838E8] dark:text-[#a08bf8]">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <span className="text-[11px] font-bold text-[#20185B] dark:text-white">Daily Focus</span>
          </div>
          <p className="text-[11px] text-[#77758F] dark:text-purple-200/80 leading-relaxed">
            Exam in 12 days. Complete today's 3 tasks to keep your 7-day streak alive! 🔥
          </p>
        </div>

        {/* Incoming Hackathon Notification Pill */}
        <Link
          to="/career"
          id="sidebar-hackathon-card"
          className="block mt-2.5 p-2.5 rounded-xl bg-gradient-to-r from-[rgba(255,148,126,0.14)] to-[#EDE7FF]/50 dark:from-[#32174d] dark:to-[#251554] border border-[#FF947E]/40 hover:scale-[1.02] transition-transform"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF947E] animate-ping" />
              <span className="text-[10px] font-extrabold text-[#e04e33]">Incoming: SIH 2026</span>
            </div>
            <span className="text-[10px] font-bold text-[#5838E8] dark:text-[#a08bf8]">View →</span>
          </div>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
