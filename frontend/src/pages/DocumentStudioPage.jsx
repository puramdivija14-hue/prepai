import React, { useState } from 'react';
import api from '../api/client';
import {
  FileText,
  Presentation,
  FileSpreadsheet,
  ArrowRightLeft,
  Download,
  Sparkles,
  Upload,
  CheckCircle2,
  FileCode,
  Layers,
  Table,
  Check,
  AlertCircle
} from 'lucide-react';

export const DocumentStudioPage = () => {
  // Main view: 'create' | 'convert'
  const [activeView, setActiveView] = useState('create');
  // Doc create type: 'word' | 'ppt' | 'excel'
  const [docType, setDocType] = useState('word');

  // Word Document State
  const [wordTitle, setWordTitle] = useState('Binary Search Tree & Graph Algorithms Lab Record');
  const [wordSubject, setWordSubject] = useState('Data Structures & Algorithms (CS201)');
  const [wordDocKind, setWordDocKind] = useState('lab_report');
  const [wordStudentName, setWordStudentName] = useState('Student');
  const [wordRollNumber, setWordRollNumber] = useState('221FA04000');
  const [wordContent, setWordContent] = useState(
    'Aim: To implement and analyze operations on a Binary Search Tree (BST) including node insertion, deletion, and in-order traversal.\n\n' +
    'Theory: A Binary Search Tree is a node-based binary tree data structure with the key property that each internal node stores a key greater than all keys in its left subtree and less than all keys in its right subtree.'
  );
  const [wordIncludeTable, setWordIncludeTable] = useState(true);
  const [wordCode, setWordCode] = useState(
    'Node* insert(Node* root, int val) {\n    if (!root) return new Node(val);\n    if (val < root->data) root->left = insert(root->left, val);\n    else root->right = insert(root->right, val);\n    return root;\n}'
  );

  // PowerPoint State
  const [pptTitle, setPptTitle] = useState('Deep Learning & Convolutional Neural Networks');
  const [pptSubtitle, setPptSubtitle] = useState('B.Tech Seminar & Project Architecture');
  const [pptTopic, setPptTopic] = useState('Convolutional Neural Networks & Computer Vision');
  const [pptTemplate, setPptTemplate] = useState('tech_indigo');
  const [pptCategory, setPptCategory] = useState('technical_seminar');
  const [pptPresenterName, setPptPresenterName] = useState('Student');
  const [pptRollNumber, setPptRollNumber] = useState('221FA04000');
  const [pptSlideCount, setPptSlideCount] = useState(5);
  const [useCustomPalette, setUseCustomPalette] = useState(false);
  const [customPrimaryColor, setCustomPrimaryColor] = useState('#5838E8');
  const [customAccentColor, setCustomAccentColor] = useState('#37C9B1');
  const [customBgMode, setCustomBgMode] = useState('light');

  // Excel State
  const [excelTitle, setExcelTitle] = useState('Semester_SGPA_and_Lab_Benchmarks');
  const [excelSheetType, setExcelSheetType] = useState('grade_calculator');

  // Universal Converter State
  const [convertFile, setConvertFile] = useState(null);
  const [targetFormat, setTargetFormat] = useState('docx');
  const [converting, setConverting] = useState(false);
  const [convertSuccess, setConvertSuccess] = useState('');
  const [convertError, setConvertError] = useState('');

  // Loading & Alert States
  const [downloading, setDownloading] = useState(false);
  const [docSuccess, setDocSuccess] = useState('');
  const [docError, setDocError] = useState('');

  // Helper to extract error message even from Blob responses
  const parseErrorMessage = async (err, defaultMsg) => {
    if (err.response?.data instanceof Blob) {
      try {
        const text = await err.response.data.text();
        const json = JSON.parse(text);
        if (json.detail) return json.detail;
      } catch (e) {
        // ignore JSON parse error
      }
    }
    return err.response?.data?.detail || err.message || defaultMsg;
  };

  // 1. Generate Word (.docx)
  const handleGenerateWord = async () => {
    setDocSuccess('');
    setDocError('');
    try {
      setDownloading(true);
      const res = await api.post(
        '/docs/generate-word',
        {
          title: wordTitle,
          subject: wordSubject,
          doc_type: wordDocKind,
          student_name: wordStudentName,
          roll_number: wordRollNumber,
          content_text: wordContent,
          include_observation_table: wordIncludeTable,
          code_snippet: wordCode,
          code_language: 'cpp'
        },
        { responseType: 'blob' }
      );

      const fileName = `${wordTitle.replace(/\s+/g, '_')}.docx`;
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDocSuccess(`Word document "${fileName}" successfully generated & downloaded!`);
    } catch (err) {
      const msg = await parseErrorMessage(err, 'Failed to generate Word document. Please verify your inputs.');
      setDocError(msg);
    } finally {
      setDownloading(false);
    }
  };

  // 2. Generate PowerPoint (.pptx) with selected template or custom colors & slide count
  const handleGeneratePpt = async () => {
    setDocSuccess('');
    setDocError('');
    try {
      setDownloading(true);
      const res = await api.post(
        '/docs/generate-ppt',
        {
          title: pptTitle,
          subtitle: pptSubtitle,
          presenter_name: pptPresenterName || wordStudentName,
          roll_number: pptRollNumber,
          topic: pptTopic,
          template: useCustomPalette ? 'custom' : pptTemplate,
          category: pptCategory,
          slide_count: Number(pptSlideCount) || 5,
          custom_colors: useCustomPalette ? {
            primary: customPrimaryColor,
            accent: customAccentColor,
            background: customBgMode === 'dark' ? '#0F172A' : '#FBFAFF',
            mode: customBgMode
          } : null
        },
        { responseType: 'blob' }
      );

      const fileName = `${pptTitle.replace(/\s+/g, '_')}_Slides.pptx`;
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDocSuccess(`PowerPoint presentation "${fileName}" (${pptSlideCount} Slides) generated with ${useCustomPalette ? 'Custom User Colors' : pptTemplate.replace('_', ' ').toUpperCase()} & downloaded!`);
    } catch (err) {
      const msg = await parseErrorMessage(err, 'Failed to generate PowerPoint deck.');
      setDocError(msg);
    } finally {
      setDownloading(false);
    }
  };

  // 3. Generate Excel (.xlsx)
  const handleGenerateExcel = async () => {
    setDocSuccess('');
    setDocError('');
    try {
      setDownloading(true);
      const res = await api.post(
        '/docs/generate-excel',
        {
          title: excelTitle,
          sheet_type: excelSheetType
        },
        { responseType: 'blob' }
      );

      const fileName = `${excelTitle.replace(/\s+/g, '_')}.xlsx`;
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDocSuccess(`Excel spreadsheet "${fileName}" successfully generated & downloaded!`);
    } catch (err) {
      const msg = await parseErrorMessage(err, 'Failed to generate Excel spreadsheet.');
      setDocError(msg);
    } finally {
      setDownloading(false);
    }
  };

  // 4. Universal Converter
  const handleUniversalConvert = async (e) => {
    e.preventDefault();
    if (!convertFile) {
      setConvertError('Please select a file to convert.');
      return;
    }
    setConvertError('');
    setConvertSuccess('');
    setConverting(true);

    const formData = new FormData();
    formData.append('file', convertFile);
    formData.append('target_format', targetFormat);

    try {
      const res = await api.post('/docs/convert', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        responseType: 'blob'
      });

      const baseName = convertFile.name.split('.')[0];
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${baseName}_converted.${targetFormat}`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setConvertSuccess(`Successfully converted ${convertFile.name} to .${targetFormat.toUpperCase()}!`);
    } catch (err) {
      setConvertError('Conversion failed. Please try a different target format.');
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#20185B] dark:text-white tracking-tight flex items-center gap-2">
              <FileText className="w-6 h-6 text-[#5838E8] dark:text-[#a08bf8]" />
              B.Tech Document Studio & Universal Converter
            </h1>
            <span className="badge-purple text-[10px]">Academic Suite</span>
          </div>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-300 mt-1 font-medium">
            Generate formatted Word lab reports, PowerPoint seminar slides, Excel calculations & convert any format to any format.
          </p>
        </div>

        {/* View Switcher: Document Creator vs Universal Converter */}
        <div className="flex items-center bg-[#F7F5FF] dark:bg-[#1f164d] p-1 rounded-2xl border border-[#E5E0F5] dark:border-[#352774] self-start sm:self-auto">
          <button
            onClick={() => setActiveView('create')}
            id="tab-create-docs"
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeView === 'create'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Documents</span>
          </button>
          <button
            onClick={() => setActiveView('convert')}
            id="tab-universal-convert"
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeView === 'convert'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Universal Converter</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: GENERATE DOCUMENTS (Word, PPT, Excel) */}
      {activeView === 'create' && (
        <div className="space-y-6">
          {/* Format Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Word Card */}
            <div
              onClick={() => setDocType('word')}
              id="select-doc-word"
              className={`prep-card p-5 cursor-pointer transition-all border-2 ${
                docType === 'word'
                  ? 'border-[#5838E8] bg-gradient-to-br from-[#EDE7FF]/60 to-white dark:from-[#2a1a66] dark:to-[#18123c] shadow-md'
                  : 'border-[#E5E0F5] hover:border-[#5838E8]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-[#EDE7FF] dark:bg-[#35257a] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="badge-purple text-[10px]">Word (.docx)</span>
              </div>
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">Word Lab & Project Report</h3>
              <p className="text-xs text-[#77758F] dark:text-purple-300 mt-1 leading-relaxed">
                Aim, Theory, Code Listings, Observation Tables, and Viva conclusions formatted for B.Tech submission.
              </p>
            </div>

            {/* PPT Card */}
            <div
              onClick={() => setDocType('ppt')}
              id="select-doc-ppt"
              className={`prep-card p-5 cursor-pointer transition-all border-2 ${
                docType === 'ppt'
                  ? 'border-[#5838E8] bg-gradient-to-br from-[#EDE7FF]/60 to-white dark:from-[#2a1a66] dark:to-[#18123c] shadow-md'
                  : 'border-[#E5E0F5] hover:border-[#5838E8]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-2xl bg-[rgba(255,148,126,0.15)] text-[#e04e33] flex items-center justify-center font-bold">
                  <Presentation className="w-5 h-5" />
                </div>
                <span className="badge-purple text-[10px] bg-[#FFF0ED] text-[#e04e33] border-[#FF947E]/40">Slides (.pptx)</span>
              </div>
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">PowerPoint Seminar Deck</h3>
              <p className="text-xs text-[#77758F] dark:text-purple-300 mt-1 leading-relaxed">
                16:9 widescreen presentation slides with purple branding for Technical Seminars, Major Projects & Hackathon Pitches.
              </p>
            </div>

            {/* Excel Card */}
            <div
              onClick={() => setDocType('excel')}
              id="select-doc-excel"
              className={`prep-card p-5 cursor-pointer transition-all border-2 ${
                docType === 'excel'
                  ? 'border-[#5838E8] bg-gradient-to-br from-[#EDE7FF]/60 to-white dark:from-[#2a1a66] dark:to-[#18123c] shadow-md'
                  : 'border-[#E5E0F5] hover:border-[#5838E8]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-2xl bg-[rgba(55,201,177,0.15)] text-[#199480] flex items-center justify-center font-bold">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <span className="badge-teal text-[10px]">Excel (.xlsx)</span>
              </div>
              <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">Excel Sheets with Formulas</h3>
              <p className="text-xs text-[#77758F] dark:text-purple-300 mt-1 leading-relaxed">
                Lab benchmark observations, SGPA/CGPA grade calculation formulas, and weekly revision matrices.
              </p>
            </div>

          </div>

          {/* Form Configuration Container */}
          <div className="prep-card p-6 bg-white dark:bg-[#18123c] space-y-5">

            {/* Success and Error Alerts */}
            {docSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{docSuccess}</span>
              </div>
            )}

            {docError && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{docError}</span>
              </div>
            )}
            
            {/* SUB-FORM 1: WORD DOCUMENT */}
            {docType === 'word' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
                  <h3 className="text-base font-extrabold text-[#20185B] dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#5838E8]" />
                    Configure Word Document (.docx)
                  </h3>
                  <span className="text-xs text-[#77758F] dark:text-purple-300">Outputs ready-to-print Microsoft Word format</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Document Title / Experiment Name
                    </label>
                    <input
                      type="text"
                      value={wordTitle}
                      onChange={(e) => setWordTitle(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. Binary Search Tree Insertion and Deletion"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Subject / Course Name
                    </label>
                    <input
                      type="text"
                      value={wordSubject}
                      onChange={(e) => setWordSubject(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. Data Structures & Algorithms (CS201)"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Document Type
                    </label>
                    <select
                      value={wordDocKind}
                      onChange={(e) => setWordDocKind(e.target.value)}
                      className="input-prep text-xs"
                    >
                      <option value="lab_report">Lab Experiment Report</option>
                      <option value="project_report">Project Report / IEEE Format</option>
                      <option value="seminar_paper">Technical Seminar Paper</option>
                      <option value="revision_notes">Revision Notes & Formulas</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Student Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={wordStudentName}
                      onChange={(e) => setWordStudentName(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="Student Name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Roll Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={wordRollNumber}
                      onChange={(e) => setWordRollNumber(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. 221FA04000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                    Aim & Theoretical Background Content
                  </label>
                  <textarea
                    rows={4}
                    value={wordContent}
                    onChange={(e) => setWordContent(e.target.value)}
                    className="input-prep text-xs font-mono"
                    placeholder="Enter theory, algorithm steps, and equations..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                    Source Code Implementation (Monospace Formatted in Word)
                  </label>
                  <textarea
                    rows={4}
                    value={wordCode}
                    onChange={(e) => setWordCode(e.target.value)}
                    className="input-prep text-xs font-mono"
                    placeholder="Paste C++, Python, Java, or SQL code here..."
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="include-table-cb"
                    checked={wordIncludeTable}
                    onChange={() => setWordIncludeTable(!wordIncludeTable)}
                    className="w-4 h-4 rounded text-[#5838E8]"
                  />
                  <label htmlFor="include-table-cb" className="text-xs font-semibold text-[#20185B] dark:text-white cursor-pointer">
                    Include Automated Observation & Test Case Benchmark Table
                  </label>
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    onClick={handleGenerateWord}
                    disabled={downloading}
                    id="btn-download-word"
                    className="btn-primary text-xs py-3 px-6 shadow-md shadow-[#5838E8]/25 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloading ? 'Generating Document...' : 'Generate & Download Word (.docx)'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* SUB-FORM 2: POWERPOINT */}
            {docType === 'ppt' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
                  <div>
                    <h3 className="text-base font-extrabold text-[#20185B] dark:text-white flex items-center gap-2">
                      <Presentation className="w-4 h-4 text-[#e04e33]" />
                      Configure PowerPoint Presentation (.pptx)
                    </h3>
                    <p className="text-xs text-[#77758F] dark:text-purple-300">
                      Select your desired visual presentation template and deck category for high-impact 16:9 widescreen slides.
                    </p>
                  </div>
                  <span className="badge-purple text-[10px] hidden sm:inline-block">16:9 Widescreen</span>
                </div>

                {/* 1. SLIDE COUNT SELECTOR (USER'S WISH) */}
                <div className="p-4 rounded-2xl bg-[#EDE7FF]/40 dark:bg-[#1f164d] border border-[#5838E8]/30">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <div>
                      <label className="text-xs font-black text-[#20185B] dark:text-white flex items-center gap-2">
                        <span>1. Choose Slide Count (Up to your wish):</span>
                        <span className="badge-purple font-extrabold">{pptSlideCount} Slides</span>
                      </label>
                      <p className="text-[11px] text-[#77758F] dark:text-purple-300">
                        Select how many slides you need, from a quick 3-slide pitch to a full 15+ slide project defense.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className="text-[11px] font-bold text-[#77758F] dark:text-purple-300">Custom count:</span>
                      <input
                        type="number"
                        min="3"
                        max="20"
                        value={pptSlideCount}
                        onChange={(e) => setPptSlideCount(Math.max(3, Math.min(20, parseInt(e.target.value) || 3)))}
                        className="w-16 input-prep text-xs text-center font-bold py-1 px-2"
                      />
                    </div>
                  </div>

                  {/* Slide Count Quick Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {[
                      { count: 3, label: '3 Slides', note: 'Flash Pitch' },
                      { count: 5, label: '5 Slides', note: 'Standard' },
                      { count: 8, label: '8 Slides', note: 'Comprehensive' },
                      { count: 10, label: '10 Slides', note: 'Deep Tech' },
                      { count: 12, label: '12 Slides', note: 'Final Defense' },
                      { count: 15, label: '15 Slides', note: 'Full Seminar' }
                    ].map((item) => (
                      <button
                        key={item.count}
                        type="button"
                        onClick={() => setPptSlideCount(item.count)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          pptSlideCount === item.count
                            ? 'bg-[#5838E8] text-white border-[#5838E8] shadow-sm ring-2 ring-[#5838E8]/20'
                            : 'bg-white dark:bg-[#18123c] text-[#20185B] dark:text-white border-[#E5E0F5] dark:border-[#2a1e60] hover:border-[#5838E8]'
                        }`}
                      >
                        <div className="text-xs font-black">{item.label}</div>
                        <div className={`text-[10px] ${pptSlideCount === item.count ? 'text-white/80' : 'text-[#77758F] dark:text-purple-300'}`}>
                          {item.note}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. CHOOSE COLORS (PRESET TEMPLATES OR USER-DEFINED CUSTOM PALETTE) */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <div>
                      <label className="text-xs font-bold text-[#20185B] dark:text-white flex items-center gap-2">
                        <span>2. Choose Slide Colors:</span>
                        <span className="text-[11px] font-semibold text-[#5838E8] dark:text-[#a08bf8]">
                          {useCustomPalette ? 'Custom Palette (User Chosen)' : `Preset: ${pptTemplate.replace('_', ' ').toUpperCase()}`}
                        </span>
                      </label>
                      <p className="text-[11px] text-[#77758F] dark:text-purple-300">
                        Pick from our curated templates or customize your own brand colors, header banner, and canvas tone.
                      </p>
                    </div>

                    {/* Mode Toggle */}
                    <div className="inline-flex p-1 rounded-xl bg-[#EDE7FF] dark:bg-[#201750] border border-[#E5E0F5] dark:border-[#35257a] text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setUseCustomPalette(false)}
                        className={`px-3 py-1 rounded-lg transition-all ${
                          !useCustomPalette
                            ? 'bg-white dark:bg-[#5838E8] text-[#5838E8] dark:text-white shadow-xs'
                            : 'text-[#77758F] dark:text-purple-300'
                        }`}
                      >
                        Curated Templates
                      </button>
                      <button
                        type="button"
                        onClick={() => setUseCustomPalette(true)}
                        className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1 ${
                          useCustomPalette
                            ? 'bg-[#5838E8] text-white shadow-xs'
                            : 'text-[#77758F] dark:text-purple-300'
                        }`}
                      >
                        <span>🎨 Custom Palette</span>
                      </button>
                    </div>
                  </div>

                  {/* SUB-VIEW A: USER-DEFINED CUSTOM PALETTE */}
                  {useCustomPalette ? (
                    <div className="p-4 rounded-2xl bg-white dark:bg-[#18123c] border-2 border-[#5838E8]/40 shadow-sm space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        
                        {/* Primary Color Picker */}
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-[#20185B] dark:text-white">
                            Primary Header & Banner Color:
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={customPrimaryColor}
                              onChange={(e) => setCustomPrimaryColor(e.target.value)}
                              className="w-10 h-10 rounded-xl cursor-pointer border border-[#E5E0F5] p-0.5"
                            />
                            <input
                              type="text"
                              value={customPrimaryColor}
                              onChange={(e) => setCustomPrimaryColor(e.target.value)}
                              className="input-prep text-xs font-mono font-bold"
                              placeholder="#5838E8"
                            />
                          </div>

                          {/* Quick Swatches */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {[
                              { color: '#5838E8', name: 'Royal Purple' },
                              { color: '#21156E', name: 'Deep Indigo' },
                              { color: '#0284C7', name: 'Ocean Blue' },
                              { color: '#059669', name: 'Emerald' },
                              { color: '#EA580C', name: 'Sunset Coral' },
                              { color: '#DC2626', name: 'Crimson' },
                              { color: '#1E293B', name: 'Slate Dark' }
                            ].map((sw) => (
                              <button
                                key={sw.color}
                                type="button"
                                onClick={() => setCustomPrimaryColor(sw.color)}
                                className={`w-6 h-6 rounded-lg transition-transform ${
                                  customPrimaryColor.toLowerCase() === sw.color.toLowerCase()
                                    ? 'scale-115 ring-2 ring-black dark:ring-white shadow-xs'
                                    : 'hover:scale-105'
                                }`}
                                style={{ backgroundColor: sw.color }}
                                title={sw.name}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Accent Color Picker */}
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-[#20185B] dark:text-white">
                            Accent Strip & Highlighting Color:
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={customAccentColor}
                              onChange={(e) => setCustomAccentColor(e.target.value)}
                              className="w-10 h-10 rounded-xl cursor-pointer border border-[#E5E0F5] p-0.5"
                            />
                            <input
                              type="text"
                              value={customAccentColor}
                              onChange={(e) => setCustomAccentColor(e.target.value)}
                              className="input-prep text-xs font-mono font-bold"
                              placeholder="#37C9B1"
                            />
                          </div>

                          {/* Accent Swatches */}
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {[
                              { color: '#37C9B1', name: 'Teal' },
                              { color: '#FFC85C', name: 'Gold' },
                              { color: '#FF947E', name: 'Coral' },
                              { color: '#38BDF8', name: 'Cyan' },
                              { color: '#34D399', name: 'Mint' },
                              { color: '#F43F5E', name: 'Rose' }
                            ].map((sw) => (
                              <button
                                key={sw.color}
                                type="button"
                                onClick={() => setCustomAccentColor(sw.color)}
                                className={`w-6 h-6 rounded-lg transition-transform ${
                                  customAccentColor.toLowerCase() === sw.color.toLowerCase()
                                    ? 'scale-115 ring-2 ring-black dark:ring-white shadow-xs'
                                    : 'hover:scale-105'
                                }`}
                                style={{ backgroundColor: sw.color }}
                                title={sw.name}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Background Canvas Mode */}
                        <div className="space-y-2">
                          <label className="block text-xs font-bold text-[#20185B] dark:text-white">
                            Slide Canvas Theme:
                          </label>
                          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                            <button
                              type="button"
                              onClick={() => setCustomBgMode('light')}
                              className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                                customBgMode === 'light'
                                  ? 'bg-[#EDE7FF] border-[#5838E8] text-[#5838E8] shadow-xs'
                                  : 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] text-[#77758F]'
                              }`}
                            >
                              <span>☀️ Clean Light</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCustomBgMode('dark')}
                              className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                                customBgMode === 'dark'
                                  ? 'bg-[#0F172A] border-[#5838E8] text-white shadow-xs'
                                  : 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] text-[#77758F]'
                              }`}
                            >
                              <span>🌙 Cyber Dark</span>
                            </button>
                          </div>

                          {/* Live Mockup Preview */}
                          <div
                            className="p-3 rounded-xl border mt-2 text-left text-[11px] shadow-xs"
                            style={{
                              backgroundColor: customBgMode === 'dark' ? '#0F172A' : '#FBFAFF',
                              borderColor: customPrimaryColor
                            }}
                          >
                            <div
                              className="px-2 py-1 rounded text-white font-extrabold text-[10px] flex items-center justify-between mb-1"
                              style={{ backgroundColor: customPrimaryColor }}
                            >
                              <span>16:9 Slide Title Banner</span>
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: customAccentColor }}
                              />
                            </div>
                            <div
                              className="h-1 rounded mb-1.5"
                              style={{ backgroundColor: customAccentColor }}
                            />
                            <p className={customBgMode === 'dark' ? 'text-gray-200 text-[10px]' : 'text-gray-700 text-[10px]'}>
                              • Custom Slide bullet point with your chosen palette
                            </p>
                          </div>
                        </div>

                      </div>
                    </div>
                  ) : (
                    /* SUB-VIEW B: PRESET GALLERY */
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {/* Template 1: Tech Indigo */}
                      <div
                        onClick={() => setPptTemplate('tech_indigo')}
                        className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                          pptTemplate === 'tech_indigo'
                            ? 'border-[#5838E8] bg-[#EDE7FF]/40 dark:bg-[#251b5c]/60 shadow-md ring-2 ring-[#5838E8]/20'
                            : 'border-[#E5E0F5] dark:border-[#2a1e60] bg-white dark:bg-[#18123c] hover:border-[#5838E8]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black text-[#20185B] dark:text-white">Tech Indigo & Teal</span>
                          {pptTemplate === 'tech_indigo' && (
                            <span className="w-5 h-5 rounded-full bg-[#5838E8] text-white flex items-center justify-center text-[10px]">✓</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#77758F] dark:text-purple-300/80 mb-2.5">
                          Deep Indigo canvas with electric teal accents. Ideal for AI, ML & algorithms.
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-4 rounded bg-[#20185B]" title="Deep Indigo Title" />
                          <span className="w-6 h-4 rounded bg-[#37C9B1]" title="Teal Accent" />
                          <span className="w-6 h-4 rounded bg-[#5838E8]" title="Royal Purple Header" />
                          <span className="w-6 h-4 rounded bg-[#FAFAFF] border border-gray-300" title="Slide Body" />
                        </div>
                      </div>

                      {/* Template 2: Royal Purple */}
                      <div
                        onClick={() => setPptTemplate('royal_purple')}
                        className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                          pptTemplate === 'royal_purple'
                            ? 'border-[#5838E8] bg-[#EDE7FF]/40 dark:bg-[#251b5c]/60 shadow-md ring-2 ring-[#5838E8]/20'
                            : 'border-[#E5E0F5] dark:border-[#2a1e60] bg-white dark:bg-[#18123c] hover:border-[#5838E8]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black text-[#20185B] dark:text-white">Royal Purple & Gold</span>
                          {pptTemplate === 'royal_purple' && (
                            <span className="w-5 h-5 rounded-full bg-[#5838E8] text-white flex items-center justify-center text-[10px]">✓</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#77758F] dark:text-purple-300/80 mb-2.5">
                          PrepPilot signature academic style with rich lavender and golden badges.
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-4 rounded bg-[#5838E8]" title="Royal Purple" />
                          <span className="w-6 h-4 rounded bg-[#21156E]" title="Dark Indigo" />
                          <span className="w-6 h-4 rounded bg-[#FFC85C]" title="Soft Gold Accent" />
                          <span className="w-6 h-4 rounded bg-[#FBFAFF] border border-gray-300" title="Slide Body" />
                        </div>
                      </div>

                      {/* Template 3: Cyber Dark */}
                      <div
                        onClick={() => setPptTemplate('cyber_dark')}
                        className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                          pptTemplate === 'cyber_dark'
                            ? 'border-[#5838E8] bg-[#EDE7FF]/40 dark:bg-[#251b5c]/60 shadow-md ring-2 ring-[#5838E8]/20'
                            : 'border-[#E5E0F5] dark:border-[#2a1e60] bg-white dark:bg-[#18123c] hover:border-[#5838E8]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black text-[#20185B] dark:text-white">Cyber Dark Terminal</span>
                          {pptTemplate === 'cyber_dark' && (
                            <span className="w-5 h-5 rounded-full bg-[#5838E8] text-white flex items-center justify-center text-[10px]">✓</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#77758F] dark:text-purple-300/80 mb-2.5">
                          Dark theme with neon cyan and mint highlights. Perfect for systems, OS & code defense.
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-4 rounded bg-[#0F172A]" title="Slate 900" />
                          <span className="w-6 h-4 rounded bg-[#38BDF8]" title="Neon Cyan" />
                          <span className="w-6 h-4 rounded bg-[#34D399]" title="Mint Emerald" />
                          <span className="w-6 h-4 rounded bg-[#1E293B]" title="Slide Body Slate 800" />
                        </div>
                      </div>

                      {/* Template 4: Minimalist Slate */}
                      <div
                        onClick={() => setPptTemplate('minimal_slate')}
                        className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                          pptTemplate === 'minimal_slate'
                            ? 'border-[#5838E8] bg-[#EDE7FF]/40 dark:bg-[#251b5c]/60 shadow-md ring-2 ring-[#5838E8]/20'
                            : 'border-[#E5E0F5] dark:border-[#2a1e60] bg-white dark:bg-[#18123c] hover:border-[#5838E8]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black text-[#20185B] dark:text-white">Minimalist Slate</span>
                          {pptTemplate === 'minimal_slate' && (
                            <span className="w-5 h-5 rounded-full bg-[#5838E8] text-white flex items-center justify-center text-[10px]">✓</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#77758F] dark:text-purple-300/80 mb-2.5">
                          Clean corporate navy with sharp contrast. Best for project defense and thesis committees.
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-4 rounded bg-[#1E3A8A]" title="Navy Blue" />
                          <span className="w-6 h-4 rounded bg-[#F97316]" title="Orange Accent" />
                          <span className="w-6 h-4 rounded bg-[#64748B]" title="Slate Gray" />
                          <span className="w-6 h-4 rounded bg-[#FFFFFF] border border-gray-300" title="Slide Body" />
                        </div>
                      </div>

                      {/* Template 5: Sunset Coral */}
                      <div
                        onClick={() => setPptTemplate('sunset_coral')}
                        className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                          pptTemplate === 'sunset_coral'
                            ? 'border-[#5838E8] bg-[#EDE7FF]/40 dark:bg-[#251b5c]/60 shadow-md ring-2 ring-[#5838E8]/20'
                            : 'border-[#E5E0F5] dark:border-[#2a1e60] bg-white dark:bg-[#18123c] hover:border-[#5838E8]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black text-[#20185B] dark:text-white">Sunset Coral & Amber</span>
                          {pptTemplate === 'sunset_coral' && (
                            <span className="w-5 h-5 rounded-full bg-[#5838E8] text-white flex items-center justify-center text-[10px]">✓</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#77758F] dark:text-purple-300/80 mb-2.5">
                          Warm dynamic coral and gold palette. Great for hackathons, startups & product pitches.
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-4 rounded bg-[#881337]" title="Deep Rose" />
                          <span className="w-6 h-4 rounded bg-[#FF947E]" title="Coral" />
                          <span className="w-6 h-4 rounded bg-[#F59E0B]" title="Amber Gold" />
                          <span className="w-6 h-4 rounded bg-[#FFFAF9] border border-gray-300" title="Slide Body" />
                        </div>
                      </div>

                      {/* Template 6: Emerald Research */}
                      <div
                        onClick={() => setPptTemplate('emerald_research')}
                        className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                          pptTemplate === 'emerald_research'
                            ? 'border-[#5838E8] bg-[#EDE7FF]/40 dark:bg-[#251b5c]/60 shadow-md ring-2 ring-[#5838E8]/20'
                            : 'border-[#E5E0F5] dark:border-[#2a1e60] bg-white dark:bg-[#18123c] hover:border-[#5838E8]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black text-[#20185B] dark:text-white">Emerald BioTech & Research</span>
                          {pptTemplate === 'emerald_research' && (
                            <span className="w-5 h-5 rounded-full bg-[#5838E8] text-white flex items-center justify-center text-[10px]">✓</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#77758F] dark:text-purple-300/80 mb-2.5">
                          Deep emerald and fresh mint hues. Ideal for hardware, green tech & research papers.
                        </p>
                        <div className="flex items-center gap-1.5">
                          <span className="w-6 h-4 rounded bg-[#064E3B]" title="Deep Emerald" />
                          <span className="w-6 h-4 rounded bg-[#34D399]" title="Fresh Mint" />
                          <span className="w-6 h-4 rounded bg-[#065F46]" title="Forest Header" />
                          <span className="w-6 h-4 rounded bg-[#F7FEFA] border border-gray-300" title="Slide Body" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. DECK PURPOSE & CATEGORY */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      3. Presentation Purpose & Category
                    </label>
                    <select
                      value={pptCategory}
                      onChange={(e) => setPptCategory(e.target.value)}
                      className="input-prep text-xs"
                    >
                      <option value="technical_seminar">Technical Seminar & Research Paper ({pptSlideCount} Slides)</option>
                      <option value="project_defense">B.Tech Final Year Project Defense ({pptSlideCount} Slides)</option>
                      <option value="lab_viva">Lab Experiment & Viva Voce Walkthrough ({pptSlideCount} Slides)</option>
                      <option value="startup_pitch">Tech Innovation & Hackathon Pitch ({pptSlideCount} Slides)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Technical Topic Domain
                    </label>
                    <input
                      type="text"
                      value={pptTopic}
                      onChange={(e) => setPptTopic(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. Computer Vision, Database Normalization, Cloud MLOps"
                    />
                  </div>
                </div>

                {/* 3. PRESENTATION TITLES */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Presentation Title
                    </label>
                    <input
                      type="text"
                      value={pptTitle}
                      onChange={(e) => setPptTitle(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. Deep Learning & Convolutional Neural Networks"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Subtitle / Event Header
                    </label>
                    <input
                      type="text"
                      value={pptSubtitle}
                      onChange={(e) => setPptSubtitle(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. B.Tech Technical Seminar 2026"
                    />
                  </div>
                </div>

                {/* 4. PRESENTER CREDITS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Presenter Student Name
                    </label>
                    <input
                      type="text"
                      value={pptPresenterName}
                      onChange={(e) => setPptPresenterName(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. Alex Mercer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      University Roll Number
                    </label>
                    <input
                      type="text"
                      value={pptRollNumber}
                      onChange={(e) => setPptRollNumber(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. 221FA04000"
                    />
                  </div>
                </div>

                {/* 5. DYNAMIC SLIDES OUTLINE PREVIEW */}
                <div className="p-4 rounded-xl bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774] text-xs text-[#77758F] dark:text-purple-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-[#20185B] dark:text-white">
                      Generated Deck Structure ({pptCategory.replace('_', ' ').toUpperCase()} • {pptTemplate.toUpperCase()}):
                    </p>
                    <span className="text-[10px] text-[#5838E8] dark:text-[#a08bf8] font-semibold">Includes Metadata & Footers</span>
                  </div>
                  {pptCategory === 'project_defense' && (
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong className="text-[#20185B] dark:text-white">Slide 1:</strong> Title Slide with Presenter, Roll No & Department Credits</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 2:</strong> Project Scope, Problem Definition & Engineering Objectives</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 3:</strong> Full-Stack Architecture, Database Persistence & Tech Stack</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 4:</strong> Core Algorithmic Modules, Latency & Automated Unit Tests</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 5:</strong> Conclusion, Road-map & Committee Defense Discussion</li>
                    </ul>
                  )}
                  {pptCategory === 'lab_viva' && (
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong className="text-[#20185B] dark:text-white">Slide 1:</strong> Lab Experiment Title & Presenter Credentials</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 2:</strong> Aim, Mathematical Model & Theoretical Fundamentals</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 3:</strong> Step-by-Step Algorithm & Asymptotic Complexity O(N)</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 4:</strong> Observation Table, Empirical Latency & Stress Tests</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 5:</strong> Viva Voce Key Questions, Invariants & Faculty Q&A</li>
                    </ul>
                  )}
                  {pptCategory === 'startup_pitch' && (
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong className="text-[#20185B] dark:text-white">Slide 1:</strong> Pitch Deck Cover with Product Identity & Vision</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 2:</strong> Problem: Academic Fragmentation & Workflow Inefficiencies</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 3:</strong> The AI Solution & Unmatched University Integration</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 4:</strong> Student Traction, Quantitative Benchmarks & Savings</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 5:</strong> Vision, LMS Portal Roadmap & Hackathon Evaluator Ask</li>
                    </ul>
                  )}
                  {pptCategory === 'technical_seminar' && (
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong className="text-[#20185B] dark:text-white">Slide 1:</strong> Widescreen Title with Department & Presenter credits</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 2:</strong> Problem Statement, Motivation & Worst-Case Bounds</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 3:</strong> Architecture, Algorithmic Pipeline & Invariant Proofs</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 4:</strong> Empirical Latency Benchmarks (N=1k to 100k)</li>
                      <li><strong className="text-[#20185B] dark:text-white">Slide 5:</strong> Trade-offs, Future Scope & Evaluation Q&A</li>
                    </ul>
                  )}
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    onClick={handleGeneratePpt}
                    disabled={downloading}
                    id="btn-download-ppt"
                    className="btn-primary text-xs py-3 px-6 shadow-md shadow-[#5838E8]/25 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloading ? 'Building Presentation Deck...' : `Generate & Download PPTX (${pptTemplate.replace('_', ' ').toUpperCase()})`}</span>
                  </button>
                </div>
              </div>
            )}

            {/* SUB-FORM 3: EXCEL */}
            {docType === 'excel' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
                  <h3 className="text-base font-extrabold text-[#20185B] dark:text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-[#199480]" />
                    Configure Excel Spreadsheet (.xlsx)
                  </h3>
                  <span className="text-xs text-[#77758F] dark:text-purple-300">Pre-programmed with mathematical formulas</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Spreadsheet Name
                    </label>
                    <input
                      type="text"
                      value={excelTitle}
                      onChange={(e) => setExcelTitle(e.target.value)}
                      className="input-prep text-xs"
                      placeholder="e.g. Semester_SGPA_Marks_Sheet"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1">
                      Template Preset
                    </label>
                    <select
                      value={excelSheetType}
                      onChange={(e) => setExcelSheetType(e.target.value)}
                      className="input-prep text-xs"
                    >
                      <option value="grade_calculator">SGPA & CGPA Grade Calculator (With Weighted Formulas)</option>
                      <option value="lab_observations">Lab Algorithm Observation & Benchmark Sheet</option>
                      <option value="study_timetable">Weekly B.Tech Study & Revision Matrix</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774] text-xs text-[#77758F] dark:text-purple-200/80 space-y-1">
                  <p className="font-bold text-[#20185B] dark:text-white">Active Excel Features Included:</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Dynamic Excel formulas: <code className="text-[#5838E8] font-bold">=SUM(...)</code>, <code className="text-[#5838E8] font-bold">=IF(...)</code>, and weighted SGPA calculation</li>
                    <li>PrepPilot royal purple styled table headers with auto-width columns</li>
                    <li>Compatible with Microsoft Excel, Google Sheets, and LibreOffice Calc</li>
                  </ul>
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    onClick={handleGenerateExcel}
                    disabled={downloading}
                    id="btn-download-excel"
                    className="btn-primary text-xs py-3 px-6 shadow-md shadow-[#5838E8]/25 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloading ? 'Calculating Spreadsheet...' : 'Generate & Download Excel (.xlsx)'}</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* VIEW 2: UNIVERSAL CONVERTER */}
      {activeView === 'convert' && (
        <div className="prep-card p-6 sm:p-8 bg-white dark:bg-[#18123c] space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="badge-purple">Universal Any-to-Any Format Engine</span>
            <h2 className="text-2xl font-black text-[#20185B] dark:text-white">
              Convert Any Academic Document into Any Format
            </h2>
            <p className="text-xs text-[#77758F] dark:text-purple-300">
              Upload PDF, Word, PowerPoint, Excel, Images, Code, or Text files and download the target format instantly.
            </p>
          </div>

          {/* Supported Format Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-[#77758F]">
            <span className="px-3 py-1 rounded-full bg-[#EDE7FF] text-[#5838E8] font-bold">PDF ➔ Word (.docx)</span>
            <span className="px-3 py-1 rounded-full bg-[#EDE7FF] text-[#5838E8] font-bold">PDF ➔ Slides (.pptx)</span>
            <span className="px-3 py-1 rounded-full bg-[#EDE7FF] text-[#5838E8] font-bold">Images ➔ PDF</span>
            <span className="px-3 py-1 rounded-full bg-[#EDE7FF] text-[#5838E8] font-bold">Word ➔ Text / Markdown</span>
            <span className="px-3 py-1 rounded-full bg-[#EDE7FF] text-[#5838E8] font-bold">Excel ➔ CSV / Tables</span>
          </div>

          <form onSubmit={handleUniversalConvert} className="max-w-xl mx-auto space-y-5">
            
            {/* File Dropzone */}
            <div className="border-2 border-dashed border-[#E5E0F5] dark:border-[#352774] rounded-2xl p-6 text-center hover:border-[#5838E8] transition-colors bg-[#F7F5FF]/50 dark:bg-[#1f164d]/50">
              <input
                type="file"
                id="convert-file-input"
                onChange={(e) => setConvertFile(e.target.files[0])}
                className="hidden"
              />
              <label htmlFor="convert-file-input" className="cursor-pointer block space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#EDE7FF] dark:bg-[#35257a] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center mx-auto">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#20185B] dark:text-white">
                    {convertFile ? convertFile.name : 'Click to select or drop your file here'}
                  </p>
                  <p className="text-[11px] text-[#77758F] dark:text-purple-300">
                    Supports .pdf, .docx, .pptx, .xlsx, .png, .jpg, .txt, .csv, .py, .cpp
                  </p>
                </div>
              </label>
            </div>

            {/* Target Format Selector */}
            <div>
              <label className="block text-xs font-bold text-[#20185B] dark:text-white mb-1.5 text-center">
                Select Desired Output Format:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'docx', label: 'Word (.docx)' },
                  { id: 'pptx', label: 'Slides (.pptx)' },
                  { id: 'xlsx', label: 'Excel (.xlsx)' },
                  { id: 'pdf', label: 'PDF Document' },
                  { id: 'txt', label: 'Plain Text (.txt)' },
                  { id: 'md', label: 'Markdown (.md)' },
                  { id: 'csv', label: 'Comma CSV (.csv)' },
                  { id: 'json', label: 'JSON Data (.json)' }
                ].map((fmt) => (
                  <button
                    type="button"
                    key={fmt.id}
                    onClick={() => setTargetFormat(fmt.id)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      targetFormat === fmt.id
                        ? 'bg-[#5838E8] border-[#5838E8] text-white shadow-xs'
                        : 'bg-[#F7F5FF] dark:bg-[#1f164d] border-[#E5E0F5] dark:border-[#352774] text-[#20185B] dark:text-purple-200 hover:border-[#5838E8]/40'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            {convertSuccess && (
              <div className="p-3 rounded-xl bg-[rgba(55,201,177,0.15)] border border-[#37C9B1]/40 text-[#199480] text-xs font-bold text-center flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{convertSuccess}</span>
              </div>
            )}

            {convertError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold text-center flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{convertError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!convertFile || converting}
              id="btn-convert-now"
              className="w-full btn-primary py-3 text-xs sm:text-sm font-bold shadow-md shadow-[#5838E8]/25 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>{converting ? 'Converting Document...' : `Convert to .${targetFormat.toUpperCase()} & Download`}</span>
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default DocumentStudioPage;
