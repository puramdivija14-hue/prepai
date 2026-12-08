import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import {
  Trophy,
  Award,
  Sparkles,
  Plus,
  ExternalLink,
  Trash2,
  Edit2,
  Calendar,
  CheckCircle2,
  Star,
  Zap,
  Code,
  X,
  FileText
} from 'lucide-react';

export const CareerPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, hackathon, certification

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemType, setItemType] = useState('hackathon');
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [url, setUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState('interested');
  const [resumeWeight, setResumeWeight] = useState('High Impact');
  const [skillsAcquired, setSkillsAcquired] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/career');
      setItems(res.data);
    } catch (err) {
      console.error("Failed to load career items", err);
      setError("Failed to load hackathons and certifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSeedDefaults = async () => {
    try {
      setLoading(true);
      const res = await api.post('/career/seed-recommendations');
      setItems(res.data);
    } catch (err) {
      setError("Failed to seed recommendations.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setItemType('hackathon');
    setTitle('');
    setOrganizer('');
    setUrl('');
    setDeadline('');
    setStatus('interested');
    setResumeWeight('High Impact');
    setSkillsAcquired('');
    setNotes('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setItemType(item.item_type);
    setTitle(item.title);
    setOrganizer(item.organizer);
    setUrl(item.url || '');
    setDeadline(item.deadline_or_target ? item.deadline_or_target.split('T')[0] : '');
    setStatus(item.status);
    setResumeWeight(item.resume_weight);
    setSkillsAcquired(item.skills_acquired || '');
    setNotes(item.notes || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        item_type: itemType,
        title: title.trim(),
        organizer: organizer.trim(),
        url: url.trim() || null,
        deadline_or_target: deadline ? new Date(deadline).toISOString() : null,
        status,
        resume_weight: resumeWeight,
        skills_acquired: skillsAcquired.trim() || null,
        notes: notes.trim() || null,
      };

      if (editingItem) {
        const res = await api.patch(`/career/${editingItem.id}`, payload);
        setItems(items.map((i) => (i.id === editingItem.id ? res.data : i)));
      } else {
        const res = await api.post('/career', payload);
        setItems([res.data, ...items]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save item.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this opportunity from your tracker?")) return;
    try {
      await api.delete(`/career/${id}`);
      setItems(items.filter((i) => i.id !== id));
    } catch (err) {
      alert("Failed to delete item.");
    }
  };

  const handleQuickStatusChange = async (id, newStatus) => {
    try {
      const res = await api.patch(`/career/${id}`, { status: newStatus });
      setItems(items.map((i) => (i.id === id ? res.data : i)));
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  const filteredItems = items.filter((item) => {
    if (filterType === 'all') return true;
    return item.item_type === filterType;
  });

  const getWeightBadge = (weight) => {
    switch (weight) {
      case 'High Impact':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Specialized Distinction':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Essential Foundation':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'won':
        return 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
      case 'completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'registered':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  if (loading) return <LoadingSpinner message="Loading your career roadmap & hackathons..." />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Hackathons & High-Weight Certifications
            </h1>
            <span className="badge-blue text-[11px] font-semibold">B.Tech AIML Portfolio</span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Track industry credentials and competitive hackathons that add tangible weight to your engineering resume.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {items.length === 0 && (
            <button
              onClick={handleSeedDefaults}
              className="btn-secondary text-xs py-2"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              Load Top AIML Opportunities
            </button>
          )}
          <button
            onClick={handleOpenCreateModal}
            className="btn-primary text-xs py-2"
            id="add-career-item-btn"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Custom Opportunity
          </button>
        </div>
      </div>

      {/* Incoming SIH 2026 Spotlight Banner */}
      <div className="prep-card p-5 bg-gradient-to-r from-[#FFF0ED] via-[#EDE7FF] to-white dark:from-[#361a35] dark:via-[#211554] dark:to-[#18123c] border-2 border-[#FF947E]/60 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF947E] to-[#e04e33] text-white flex items-center justify-center font-black text-2xl shadow-md shadow-[#FF947E]/30 shrink-0">
            🔥
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-black tracking-wider bg-[#FF947E] text-white px-2 py-0.5 rounded-full animate-pulse">
                Incoming Hackathon Alert
              </span>
              <span className="text-xs font-bold text-[#e04e33] dark:text-[#ff8a73]">
                Smart India Hackathon (SIH 2026) • 14 Days Remaining
              </span>
            </div>
            <h3 className="text-base font-extrabold text-[#20185B] dark:text-white mt-1">
              National Problem Statements Announced by Government & Industry Leaders
            </h3>
            <p className="text-xs text-[#77758F] dark:text-purple-200/80 mt-0.5">
              Categories: Smart Automation, MedTech, Sustainable Agriculture & NLP. Connect with your team or brainstorm with PrepPilot AI Tutor.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
          <button
            onClick={() => navigate('/tutor?q=Brainstorm%20winning%20ideas%20for%20Smart%20India%20Hackathon%202026')}
            className="btn-primary text-xs py-2 px-4 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            Brainstorm with AI Tutor
          </button>
        </div>
      </div>

      <ErrorMessage message={error} onRetry={fetchItems} />

      {/* Filter Tabs & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterType === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Opportunities ({items.length})
          </button>
          <button
            onClick={() => setFilterType('hackathon')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              filterType === 'hackathon'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            Hackathons ({items.filter((i) => i.item_type === 'hackathon').length})
          </button>
          <button
            onClick={() => setFilterType('certification')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              filterType === 'certification'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Certifications ({items.filter((i) => i.item_type === 'certification').length})
          </button>
        </div>

        {items.length > 0 && (
          <button
            onClick={handleSeedDefaults}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" /> Sync Top Industry Recommendations
          </button>
        )}
      </div>

      {/* Opportunities Grid */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No Opportunities Tracked Yet"
          description="Build a standout AIML profile by tracking high-impact hackathons (SIH, Kaggle, MLH) and industry certifications (AWS, Google Cloud, Andrew Ng)."
          actionLabel="Load Curated AIML Opportunities"
          onAction={handleSeedDefaults}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="card-academic relative flex flex-col justify-between hover:border-slate-300 transition-all p-5"
            >
              <div>
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`p-1.5 rounded-lg ${
                        item.item_type === 'hackathon'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {item.item_type === 'hackathon' ? (
                        <Trophy className="w-4 h-4" />
                      ) : (
                        <Award className="w-4 h-4" />
                      )}
                    </span>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {item.item_type}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`border px-2 py-0.5 rounded-full text-[10px] font-bold ${getWeightBadge(
                      item.resume_weight
                    )}`}
                  >
                    ⭐ {item.resume_weight}
                  </span>
                </div>

                {/* Organizer & Link */}
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <span className="font-medium text-slate-700">Organizer: {item.organizer}</span>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-0.5"
                    >
                      Portal <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {/* Skills Acquired Pill */}
                {item.skills_acquired && (
                  <div className="mb-3">
                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                      Resume Skills Gained:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {item.skills_acquired.split(',').map((s, idx) => (
                        <span
                          key={idx}
                          className="bg-slate-100 text-slate-700 text-[11px] px-2 py-0.5 rounded-md font-medium"
                        >
                          {s.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {item.notes && (
                  <p className="text-xs text-slate-600 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100 mb-3">
                    "{item.notes}"
                  </p>
                )}
              </div>

              {/* Footer Row: Status & Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                {/* Status Selector Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-medium">Status:</span>
                  <select
                    value={item.status}
                    onChange={(e) => handleQuickStatusChange(item.id, e.target.value)}
                    className={`border rounded-lg text-xs py-1 px-2 font-semibold focus:outline-none ${getStatusBadge(
                      item.status
                    )}`}
                  >
                    <option value="interested">Interested</option>
                    <option value="registered">Registered</option>
                    <option value="in_progress">In-Progress</option>
                    <option value="completed">Completed</option>
                    <option value="won">🏆 Won / Certified</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      navigate(
                        `/tutor?chatMode=resume_review&prompt=${encodeURIComponent(
                          `Turn my completion of '${item.title}' (${item.skills_acquired || 'AIML'}) into a high-impact resume bullet point using the Google XYZ formula.`
                        )}`
                      )
                    }
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                    title="Generate Resume Bullet with AI Copilot"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenEditModal(item)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded"
                    title="Edit Details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-6 animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                {itemType === 'hackathon' ? <Trophy className="w-4 h-4 text-amber-600" /> : <Award className="w-4 h-4 text-blue-600" />}
                {editingItem ? 'Edit Opportunity' : 'Add Hackathon or Certification'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Opportunity Type
                  </label>
                  <select
                    value={itemType}
                    onChange={(e) => setItemType(e.target.value)}
                    className="input-academic"
                  >
                    <option value="hackathon">Hackathon / Competition</option>
                    <option value="certification">Industry Certification</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Resume Weight
                  </label>
                  <select
                    value={resumeWeight}
                    onChange={(e) => setResumeWeight(e.target.value)}
                    className="input-academic"
                  >
                    <option value="High Impact">⭐ High Impact (SIH / Kaggle)</option>
                    <option value="Specialized Distinction">Cloud / MLOps Distinction</option>
                    <option value="Essential Foundation">Essential Foundation (Theory)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Smart India Hackathon or AWS Certified Machine Learning"
                  className="input-academic"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Organizer / Platform
                  </label>
                  <input
                    type="text"
                    required
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    placeholder="e.g. Kaggle, AWS, AICTE"
                    className="input-academic"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="input-academic"
                  >
                    <option value="interested">Interested</option>
                    <option value="registered">Registered</option>
                    <option value="in_progress">In-Progress</option>
                    <option value="completed">Completed</option>
                    <option value="won">🏆 Won / Certified</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Portal Link / URL (Optional)
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="input-academic"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Skills Acquired (Comma-separated for Resume)
                </label>
                <input
                  type="text"
                  value={skillsAcquired}
                  onChange={(e) => setSkillsAcquired(e.target.value)}
                  placeholder="e.g. PyTorch, Computer Vision, FastAPI, Docker"
                  className="input-academic"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Target Date / Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="input-academic"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Notes & Strategy
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Team of 4, focused on Healthcare AI theme with multimodal EHR."
                  rows="2"
                  className="input-academic"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs"
                >
                  {submitting ? 'Saving...' : editingItem ? 'Update Opportunity' : 'Save Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerPage;
