import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import {
  Upload,
  FileText,
  AlertTriangle,
  BotMessageSquare,
  HelpCircle,
  Trash2,
  Eye,
  CheckCircle,
  X,
  FileSearch,
  BookOpen,
  Folder,
  FolderPlus,
  MoveRight,
  Filter
} from 'lucide-react';

export const MaterialsPage = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [folders, setFolders] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState('all'); // 'all', or folder.id
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [targetFolderId, setTargetFolderId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');

  // Inspect modal state
  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [inspectingMaterial, setInspectingMaterial] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  // Create Folder Modal State
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState('#3b82f6');
  const [newFolderDesc, setNewFolderDesc] = useState('');
  const [savingFolder, setSavingFolder] = useState(false);

  // Move Material Modal State
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [movingMaterial, setMovingMaterial] = useState(null);
  const [destinationFolderId, setDestinationFolderId] = useState('');

  const fetchMaterialsAndFolders = async () => {
    try {
      setLoading(true);
      setError('');
      const [matRes, subRes, foldRes] = await Promise.all([
        api.get('/materials'),
        api.get('/materials/subjects'),
        api.get('/folders'),
      ]);
      setMaterials(matRes.data);
      setSubjects(subRes.data);
      setFolders(foldRes.data);
    } catch (err) {
      console.error("Failed to load materials and folders", err);
      setError("Failed to load study materials and document vault folders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterialsAndFolders();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setError("Invalid file type. PrepPilot AI accepts only PDF documents.");
        setSelectedFile(null);
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        setError("File size exceeds maximum limit of 25MB.");
        setSelectedFile(null);
        return;
      }
      setError('');
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError("Please select a valid PDF file to upload.");
      return;
    }

    setUploading(true);
    setError('');
    setUploadSuccess('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('title', title);
      if (subjectId) {
        formData.append('subject_id', subjectId);
      }
      if (targetFolderId) {
        formData.append('folder_id', targetFolderId);
      }

      const res = await api.post('/materials/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMaterials([res.data, ...materials]);
      setUploadSuccess(`"${res.data.title}" successfully uploaded and indexed!`);
      setSelectedFile(null);
      setTitle('');
      setSubjectId('');
      setTargetFolderId('');
      // Refresh folders to update count
      const updatedFolders = await api.get('/folders');
      setFolders(updatedFolders.data);

      setTimeout(() => {
        setUploadModalOpen(false);
        setUploadSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed. Please check the PDF file.");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    setSavingFolder(true);
    setError('');

    try {
      const res = await api.post('/folders', {
        name: newFolderName.trim(),
        color: newFolderColor,
        description: newFolderDesc.trim() || null,
      });
      setFolders([...folders, res.data]);
      setNewFolderName('');
      setNewFolderDesc('');
      setFolderModalOpen(false);
    } catch (err) {
      setError("Failed to create vault folder.");
    } finally {
      setSavingFolder(false);
    }
  };

  const handleMoveSubmit = async (e) => {
    e.preventDefault();
    if (!movingMaterial) return;

    try {
      await api.patch(`/folders/materials/${movingMaterial.id}/move`, null, {
        params: { folder_id: destinationFolderId ? parseInt(destinationFolderId) : null },
      });

      // Update local state
      const targetFolder = folders.find((f) => f.id === parseInt(destinationFolderId));
      setMaterials(
        materials.map((m) =>
          m.id === movingMaterial.id
            ? {
                ...m,
                folder_id: destinationFolderId ? parseInt(destinationFolderId) : null,
                folder_name: targetFolder ? targetFolder.name : null,
              }
            : m
        )
      );

      // Refresh folders
      const updatedFolders = await api.get('/folders');
      setFolders(updatedFolders.data);

      setMoveModalOpen(false);
      setMovingMaterial(null);
    } catch (err) {
      alert("Failed to move document.");
    }
  };

  const handleInspect = async (id) => {
    try {
      setInspectLoading(true);
      setInspectModalOpen(true);
      const res = await api.get(`/materials/${id}`);
      setInspectingMaterial(res.data);
    } catch (err) {
      console.error("Failed to inspect material", err);
    } finally {
      setInspectLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this study material and its indexed chunks?")) {
      return;
    }
    try {
      await api.delete(`/materials/${id}`);
      setMaterials(materials.filter((m) => m.id !== id));
      const updatedFolders = await api.get('/folders');
      setFolders(updatedFolders.data);
    } catch (err) {
      alert("Failed to delete study material.");
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const filteredMaterials = materials.filter((m) => {
    if (selectedFolderId === 'all') return true;
    return m.folder_id === parseInt(selectedFolderId);
  });

  if (loading) return <LoadingSpinner message="Loading your academic document vault..." />;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Document Vault & Study Notes</h1>
            <span className="badge-blue text-[11px] font-semibold">Organized Folders</span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Store and organize course lecture notes, research papers, and hackathon resources in custom folders.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFolderModalOpen(true)}
            className="btn-secondary text-xs py-2"
          >
            <FolderPlus className="w-4 h-4 mr-1 text-blue-600" />
            New Folder
          </button>
          <button
            onClick={() => {
              setTargetFolderId(selectedFolderId !== 'all' ? selectedFolderId : '');
              setUploadModalOpen(true);
            }}
            className="btn-primary text-xs py-2"
            id="upload-notes-button"
          >
            <Upload className="w-4 h-4 mr-1.5" />
            Upload PDF Notes
          </button>
        </div>
      </div>

      <ErrorMessage message={error} onRetry={fetchMaterialsAndFolders} />

      {/* Upload Notification Box */}
      {uploadSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {/* Vault Folders Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          onClick={() => setSelectedFolderId('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            selectedFolderId === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          All Documents ({materials.length})
        </button>

        {folders.map((folder) => {
          const isSelected = selectedFolderId === String(folder.id);
          return (
            <button
              key={folder.id}
              onClick={() => setSelectedFolderId(String(folder.id))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Folder className="w-3.5 h-3.5" style={{ color: isSelected ? '#ffffff' : folder.color }} />
              <span>{folder.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {folder.materials_count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Materials Table or Empty State */}
      {filteredMaterials.length === 0 ? (
        <EmptyState
          icon={Folder}
          title={
            selectedFolderId === 'all'
              ? 'No Documents in Your Vault'
              : 'This Folder is Currently Empty'
          }
          description="Upload course lecture notes, cheatsheets, or research papers in PDF format to enable grounded AI Q&A and diagnostic quizzes."
          actionLabel="Upload PDF to this Folder"
          onAction={() => {
            setTargetFolderId(selectedFolderId !== 'all' ? selectedFolderId : '');
            setUploadModalOpen(true);
          }}
        />
      ) : (
        <div className="card-academic overflow-hidden p-0 border border-slate-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3.5">Document Title</th>
                  <th className="px-5 py-3.5">Vault Folder</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Pages & Size</th>
                  <th className="px-5 py-3.5">Status & Quality</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredMaterials.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">{m.title}</p>
                          <p className="text-[11px] text-slate-400 truncate max-w-xs">{m.filename}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {m.folder_name ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                          <Folder className="w-3 h-3 text-blue-600" />
                          {m.folder_name}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Unfiled</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="badge-blue text-[11px]">
                        {m.subject_name || 'General'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 font-medium">
                      {m.page_count} pgs • {formatFileSize(m.file_size)}
                    </td>
                    <td className="px-5 py-4">
                      {m.is_scanned_notice ? (
                        <span className="badge-amber text-[10px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Scanned PDF
                        </span>
                      ) : (
                        <span className="badge-emerald text-[10px] flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          PyMuPDF Ready
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setMovingMaterial(m);
                            setDestinationFolderId(m.folder_id ? String(m.folder_id) : '');
                            setMoveModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                          title="Move to Folder"
                        >
                          <MoveRight className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleInspect(m.id)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Inspect Extracted Text Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/tutor?materialId=${m.id}`)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Ask AI Tutor About This Note"
                        >
                          <BotMessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => navigate(`/quiz?materialId=${m.id}&topic=${encodeURIComponent(m.title)}`)}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded"
                          title="Generate Practice Quiz"
                        >
                          <HelpCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(m.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                          title="Delete Note"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-6 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-blue-600" />
                Upload PDF to Document Vault
              </h2>
              <button onClick={() => setUploadModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-academic"
                  placeholder="e.g. Deep Learning Transformer Architectures"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Vault Folder
                  </label>
                  <select
                    value={targetFolderId}
                    onChange={(e) => setTargetFolderId(e.target.value)}
                    className="input-academic"
                  >
                    <option value="">No Specific Folder (Unfiled)</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        📁 {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Subject Category
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="input-academic"
                  >
                    <option value="">General / Unassigned</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Select PDF Document (Max 25MB)
                </label>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={handleFileChange}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border border-slate-200 rounded-lg p-2"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="btn-primary text-xs"
                  id="confirm-upload-button"
                >
                  {uploading ? 'Extracting & Indexing...' : 'Upload & Process PDF'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Folder Modal */}
      {folderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-sm w-full p-6 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-blue-600" />
                Create Vault Folder
              </h2>
              <button onClick={() => setFolderModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFolder} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Folder Name
                </label>
                <input
                  type="text"
                  required
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="e.g. AI/ML Research Papers"
                  className="input-academic"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Folder Color Tag
                </label>
                <div className="flex items-center gap-3">
                  {['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewFolderColor(c)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        newFolderColor === c ? 'scale-125 ring-2 ring-offset-2 ring-blue-500' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={newFolderDesc}
                  onChange={(e) => setNewFolderDesc(e.target.value)}
                  placeholder="e.g. LLM architectures & fine-tuning guides"
                  className="input-academic"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFolderModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFolder}
                  className="btn-primary text-xs"
                >
                  {savingFolder ? 'Creating...' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Move Document Modal */}
      {moveModalOpen && movingMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-sm w-full p-6 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-bold text-slate-900">Move Document</h2>
              <button onClick={() => setMoveModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              Move <strong>"{movingMaterial.title}"</strong> to:
            </p>

            <form onSubmit={handleMoveSubmit} className="space-y-4">
              <div>
                <select
                  value={destinationFolderId}
                  onChange={(e) => setDestinationFolderId(e.target.value)}
                  className="input-academic"
                >
                  <option value="">Unfiled (Root Vault)</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      📁 {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setMoveModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs">
                  Confirm Move
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Preview Modal */}
      {inspectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full p-6 animate-fadeIn max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4 shrink-0">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {inspectingMaterial?.title || 'Document Inspection'}
                </h2>
                <p className="text-xs text-slate-500">
                  PyMuPDF Extracted Content & Page Information
                </p>
              </div>
              <button onClick={() => setInspectModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {inspectLoading ? (
              <LoadingSpinner message="Retrieving text extracts..." />
            ) : (
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                {inspectingMaterial?.is_scanned_notice && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Scanned Document Warning</p>
                      <p className="mt-0.5">
                        This PDF contains negligible extractable text. If this is a scanned photocopy or handwritten notes, OCR preprocessing may be required for full question retrieval.
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {inspectingMaterial?.extracted_text_preview || 'No text could be extracted from this document.'}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex justify-end shrink-0 mt-4">
              <button
                type="button"
                onClick={() => setInspectModalOpen(false)}
                className="btn-secondary text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaterialsPage;
