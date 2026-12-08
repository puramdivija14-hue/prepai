import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { Menu, X, Sparkles } from 'lucide-react';

export const Layout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F5FF] dark:bg-[#0f0a2a] flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      {/* Mobile Menu Toggle Bar */}
      <div className="lg:hidden bg-white dark:bg-[#150f38] border-b border-[#E5E0F5] dark:border-[#2a1e60] px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#5838E8]" />
          <span className="text-xs font-bold text-[#20185B] dark:text-white uppercase tracking-wider">
            PrepPilot Menu
          </span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-xl border border-[#E5E0F5] dark:border-[#352774] text-[#20185B] dark:text-purple-200 hover:bg-[#F7F5FF]"
          id="mobile-sidebar-toggle"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div className="flex-1 flex w-full">
        {/* Desktop Sidebar (Fixed 230px) */}
        <div className="hidden lg:block shrink-0">
          <Sidebar />
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex animate-fade-in">
            <div 
              className="fixed inset-0 bg-[#21156E]/40 backdrop-blur-xs transition-opacity" 
              onClick={() => setMobileMenuOpen(false)} 
            />
            <div className="relative bg-white dark:bg-[#150f38] w-72 max-w-xs h-full z-10 shadow-2xl overflow-y-auto">
              <div className="p-4 border-b border-[#E5E0F5] dark:border-[#2a1e60] flex items-center justify-between">
                <span className="font-extrabold text-[#20185B] dark:text-white text-sm">
                  PrepPilot Navigation
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-[#77758F] hover:text-[#20185B]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 min-w-0 overflow-y-auto bg-[#F7F5FF] dark:bg-[#0f0a2a] transition-colors">
          <div className="max-w-[1400px] mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
