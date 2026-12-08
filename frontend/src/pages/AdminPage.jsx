import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import {
  ShieldCheck,
  Users,
  FileText,
  HelpCircle,
  Database,
  Layers,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

export const AdminPage = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seedSuccess, setSeedSuccess] = useState('');
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    const fetchAdminData = async () => {
      try {
        setLoading(true);
        setError('');
        const [statsRes, matRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/materials'),
        ]);
        setStats(statsRes.data);
        setMaterials(matRes.data);
      } catch (err) {
        console.error("Failed to fetch admin data", err);
        setError(err.response?.data?.detail || "Administrator authorization check failed.");
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [isAdmin]);

  const handleSeedData = async () => {
    setSeeding(true);
    setSeedSuccess('');
    setError('');
    try {
      const res = await api.post('/admin/seed-sample-data');
      setSeedSuccess(res.data.message);
      // Refresh stats
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      setError("Failed to seed academic sample data.");
    } finally {
      setSeeding(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="card-academic max-w-lg mx-auto text-center p-8">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Administrator Access Restricted</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6">
          You are currently signed in with a standard student role. The administrator panel requires elevated administrative permissions.
        </p>
        <Link to="/dashboard" className="btn-primary text-xs">
          Return to Student Dashboard
        </Link>
      </div>
    );
  }

  if (loading) return <LoadingSpinner message="Authenticating administrator credentials..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-900 text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6 text-blue-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">System Admin Panel</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Platform administration, curriculum materials inspection, and repository seeding.
            </p>
          </div>
        </div>

        <button
          onClick={handleSeedData}
          disabled={seeding}
          className="btn-secondary text-xs py-2"
        >
          <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-600" />
          {seeding ? 'Seeding Curriculum...' : 'Initialize Academic Subjects'}
        </button>
      </div>

      <ErrorMessage message={error} />

      {seedSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{seedSuccess}</span>
        </div>
      )}

      {/* Aggregate Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card-academic">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Registered Users</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{stats?.total_users ?? 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Student & admin accounts</p>
        </div>

        <div className="card-academic">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Materials</span>
            <FileText className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{stats?.total_materials ?? 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Uploaded PDF documents</p>
        </div>

        <div className="card-academic">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Vector Chunks</span>
            <Layers className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{stats?.total_chunks ?? 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Page-level passages indexed</p>
        </div>

        <div className="card-academic">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Quizzes Taken</span>
            <HelpCircle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{stats?.total_quizzes ?? 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Evaluated attempts</p>
        </div>

        <div className="card-academic">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider">Subjects</span>
            <Database className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{stats?.subjects_count ?? 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Curriculum domains</p>
        </div>
      </div>

      {/* Materials Review Table */}
      <div className="card-academic overflow-hidden p-0 border border-slate-200">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Study Materials Inventory</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Review processing status and extraction quality across platform notes
            </p>
          </div>
          <span className="badge-blue text-xs font-medium">Read-Only View</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Title & Filename</th>
                <th className="px-5 py-3.5">Subject</th>
                <th className="px-5 py-3.5">Pages</th>
                <th className="px-5 py-3.5">Size</th>
                <th className="px-5 py-3.5">Extraction Status</th>
                <th className="px-5 py-3.5 text-right">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {materials.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">
                    No study materials uploaded across the platform yet.
                  </td>
                </tr>
              ) : (
                materials.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-800">{m.title}</p>
                      <p className="text-[11px] text-slate-400">{m.filename}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="badge-blue text-[11px]">{m.subject_name || 'General'}</span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-600">{m.page_count}</td>
                    <td className="px-5 py-3.5 text-slate-500">{(m.file_size / 1024).toFixed(1)} KB</td>
                    <td className="px-5 py-3.5">
                      {m.is_scanned_notice ? (
                        <span className="badge-amber text-[10px]">Scanned / OCR Flagged</span>
                      ) : (
                        <span className="badge-emerald text-[10px]">PyMuPDF Verified</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right text-slate-400">
                      {new Date(m.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
