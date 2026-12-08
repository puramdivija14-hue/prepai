import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, ArrowRight, Lock, User, Mail, AlertCircle, Shield } from 'lucide-react';

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      await register({
        email,
        username,
        password,
        full_name: fullName,
        is_admin: false,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Registration failed. Please check your information.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5FF] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-[#EDE7FF] selection:text-[#5838E8]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#5838E8] to-[#7b5df5] text-white flex items-center justify-center shadow-lg shadow-[#5838E8]/25 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-7 h-7" />
          </div>
        </Link>
        <h2 className="text-3xl font-black tracking-tight text-[#20185B]">
          Create Student Account
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#77758F] font-medium">
          Begin personalized AI-assisted study and revision planning
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="prep-card p-6 sm:p-8 bg-white shadow-xl">
          {/* Quick Tab Switcher between Sign In & Sign Up */}
          <div className="flex rounded-xl bg-[#F7F5FF] p-1 border border-[#E5E0F5] mb-5">
            <Link
              to="/login"
              className="flex-1 py-2 text-center text-xs font-bold rounded-lg text-[#77758F] hover:text-[#20185B] transition-colors"
            >
              Sign In (Existing Account)
            </Link>
            <Link
              to="/register"
              className="flex-1 py-2 text-center text-xs font-bold rounded-lg bg-[#5838E8] text-white shadow-xs"
            >
              Create Account (Sign Up)
            </Link>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-[#FF947E]/15 border border-[#FF947E]/30 rounded-xl flex items-start gap-2.5 text-xs text-[#e04e33]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#20185B] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="input-prep pl-10 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20185B] mb-1.5">
                University Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@vignan.ac.in"
                  className="input-prep pl-10 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20185B] mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. mohana_aiml"
                  className="input-prep pl-10 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#20185B] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="input-prep pl-10 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-sm font-bold shadow-md shadow-[#5838E8]/25"
            >
              {loading ? 'Creating Account...' : 'Get Started with PrepPilot'}
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-[#77758F]">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#5838E8] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
