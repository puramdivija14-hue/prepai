import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import {
  FolderOpen,
  FileText,
  Upload,
  Search,
  Filter,
  Trash2,
  Eye,
  Download,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Plus,
  AlertCircle
} from 'lucide-react';

export const StudyMaterialsPage = () => {
  const navigate = useNavigate();

  const [materials, setMaterials] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // Default sample mock notes clearly identified as demo data
  const sampleDemoFiles = [
    {
      id: 1,
      name: 'DBMS_Notes.pdf',
      subject: 'Database Systems',
      uploadDate: '2026-10-18',
      size: '2.4 MB',
      pageCount: 18,
      isDemo: true
    },
    {
      id: 2,
      name: 'DAA_Unit1.pdf',
      subject: 'Algorithms (DSA)',
      uploadDate: '2026-10-19',
      size: '1.8 MB',
      pageCount: 14,
      isDemo: true
    },
    {
      id: 3,
      name: 'Data_Structures_and_Algorithms.pdf',
      subject: 'Algorithms (DSA)',
      uploadDate: '2026-10-19',
      size: '3.5 MB',
      pageCount: 48,
      isDemo: true
    },
    {
      id: 4,
      name: 'DL_CNN_Architecture.pdf',
      subject: 'Deep Learning',
      uploadDate: '2026-10-20',
      size: '4.1 MB',
      pageCount: 26,
      isDemo: true
    },
  ];

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const res = await api.get('/materials');
      if (res.data && res.data.length > 0) {
        const mapped = res.data.map(m => ({
          id: m.id,
          name: m.filename || m.title,
          subject: m.subject_name || m.subject?.name || 'Computer Science',
          uploadDate: new Date(m.created_at).toISOString().split('T')[0],
          size: `${(m.file_size / 1024 / 1024).toFixed(1)} MB`,
          pageCount: m.page_count || 1,
          isDemo: false
        }));
        setMaterials(mapped);
      } else {
        setMaterials([]);
      }
    } catch (e) {
      setMaterials([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleDelete = async (id, name, isDemo) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;

    if (!isDemo) {
      try {
        await api.delete(`/materials/${id}`);
      } catch (e) {
        // ignore
      }
    }
    setMaterials(prev => prev.filter(m => m.id !== id));
  };

  // Filtered files
  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubject = subjectFilter === 'All' || m.subject.includes(subjectFilter);
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#20185B] dark:text-white flex items-center gap-2.5">
            <FolderOpen className="w-6 h-6 text-[#5838E8] dark:text-[#a08bf8]" />
            My Study Materials
          </h1>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-300/80 mt-0.5">
            Manage your uploaded notes and resources.
          </p>
        </div>

        {/* Upload PDF Button */}
        <button
          onClick={() => navigate('/pdf-studio')}
          id="materials-upload-btn"
          className="btn-primary py-2.5 px-5 self-start sm:self-auto shadow-md shadow-[#5838E8]/25"
        >
          <Upload className="w-4 h-4 mr-1.5" />
          <span>Upload PDF</span>
        </button>
      </div>

      {/* Search and Subject Filter Bar */}
      <div className="prep-card p-4 bg-white dark:bg-[#18123c] flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Search Field */}
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-[#77758F] absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents by name or subject..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#F7F5FF] dark:bg-[#1f164d] text-[#20185B] dark:text-white rounded-xl border border-[#E5E0F5] dark:border-[#352774] focus:outline-none focus:border-[#5838E8]"
          />
        </div>

        {/* Subject Filter Dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[#77758F] shrink-0" />
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full sm:w-56 px-3 py-2 text-xs bg-[#F7F5FF] dark:bg-[#1f164d] text-[#20185B] dark:text-white rounded-xl border border-[#E5E0F5] dark:border-[#352774] font-semibold focus:outline-none focus:border-[#5838E8]"
          >
            <option value="All">All Subjects ({materials.length})</option>
            <option value="Database">Database Systems</option>
            <option value="Algorithms">Algorithms (DSA)</option>
            <option value="Deep Learning">Deep Learning</option>
          </select>
        </div>
      </div>

      {/* Materials Table */}
      <div className="prep-card bg-white dark:bg-[#18123c] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F7F5FF] dark:bg-[#1f164d] border-b border-[#E5E0F5] dark:border-[#2a1e60] text-[11px] font-extrabold uppercase tracking-wider text-[#77758F] dark:text-purple-300">
                <th className="py-3.5 px-6">Document Name</th>
                <th className="py-3.5 px-6">Subject</th>
                <th className="py-3.5 px-6">Upload Date</th>
                <th className="py-3.5 px-6">Pages & Size</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F7F5FF] dark:divide-[#241a54] text-xs">
              {filteredMaterials.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-[#F7F5FF]/60 dark:hover:bg-[#201750] transition-colors group"
                >
                  {/* Name with PDF Icon & Demo Tag */}
                  <td className="py-4 px-6 font-bold text-[#20185B] dark:text-white flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-extrabold group-hover:text-[#5838E8] transition-colors">{doc.name}</p>
                      {doc.isDemo && (
                        <span className="inline-block text-[9px] font-bold text-[#5838E8] bg-[#EDE7FF] px-2 py-0.5 rounded-full mt-0.5">
                          Sample Course Notes
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Subject */}
                  <td className="py-4 px-6 font-semibold text-[#77758F] dark:text-purple-300">
                    <span className="badge-purple">
                      {doc.subject}
                    </span>
                  </td>

                  {/* Upload Date */}
                  <td className="py-4 px-6 text-[#77758F] dark:text-purple-300 font-medium">
                    {doc.uploadDate}
                  </td>

                  {/* Pages & Size */}
                  <td className="py-4 px-6 text-[#77758F] dark:text-purple-300 font-medium">
                    {doc.pageCount} pages • {doc.size}
                  </td>

                  {/* Actions: View, Download, Delete */}
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => navigate('/pdf-studio')}
                        className="p-1.5 rounded-lg border border-[#E5E0F5] dark:border-[#352774] text-[#5838E8] hover:bg-[#EDE7FF] transition-colors"
                        title="View & Study in PDF Studio"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => alert(`Downloading ${doc.name}...`)}
                        className="p-1.5 rounded-lg border border-[#E5E0F5] dark:border-[#352774] text-[#77758F] hover:text-[#20185B] transition-colors"
                        title="Download file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDelete(doc.id, doc.name, doc.isDemo)}
                        className="p-1.5 rounded-lg border border-[#E5E0F5] dark:border-[#352774] text-[#FF947E] hover:bg-[#FF947E]/10 transition-colors"
                        title="Delete document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredMaterials.length === 0 && (
          <div className="py-14 text-center space-y-3 px-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EDE7FF] dark:bg-[#251854] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center mx-auto shadow-sm">
              <FolderOpen className="w-7 h-7" />
            </div>
            <h4 className="text-base font-extrabold text-[#20185B] dark:text-white">
              No study materials uploaded yet
            </h4>
            <p className="text-xs text-[#77758F] dark:text-purple-300 max-w-md mx-auto">
              Your library is completely clean. Upload your course lecture PDFs or cheatsheets to unlock page-grounded AI tutoring and quiz generation.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                onClick={() => navigate('/pdf-studio')}
                className="btn-primary text-xs py-2 px-5 shadow-md shadow-[#5838E8]/20"
              >
                <Upload className="w-3.5 h-3.5 mr-1.5" />
                Upload PDF Now
              </button>
              <button
                onClick={() => setMaterials(sampleDemoFiles)}
                className="btn-secondary text-xs py-2 px-4 text-[#77758F]"
                title="Load sample course PDFs for demonstration"
              >
                Load Sample Notes (Demo)
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default StudyMaterialsPage;
