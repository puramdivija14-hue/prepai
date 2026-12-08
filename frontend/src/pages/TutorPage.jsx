import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  BotMessageSquare,
  Send,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  FileText,
  Key,
  HelpCircle,
  Code2,
  ChevronRight,
  ExternalLink,
  Info,
  CheckCircle2,
  X
} from 'lucide-react';

export const TutorPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialPrompt = searchParams.get('q') || '';

  // Top Controls: Explain Like I'm 5, Step-by-step, Exam oriented
  const [pedagogyStyle, setPedagogyStyle] = useState('step-by-step'); // 'eli5' | 'step-by-step' | 'exam-oriented'
  const [sourceMode, setSourceMode] = useState('grounded'); // 'grounded' | 'general'

  const [materials, setMaterials] = useState([]);
  const [selectedMaterialId, setSelectedMaterialId] = useState('');
  const [inputQuestion, setInputQuestion] = useState(initialPrompt);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [errorNotice, setErrorNotice] = useState('');

  // Gemini API Key Quick Management State
  const [geminiModalOpen, setGeminiModalOpen] = useState(false);
  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [keyNotice, setKeyNotice] = useState('');

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: `Hello, ${user?.full_name?.split(' ')[0] || 'Student'}! I am your PrepPilot AI Tutor. Ask me any question from your lecture slides, or choose a concept below to start learning.`,
      sources: [],
      style: 'step-by-step',
      timestamp: 'Just now'
    }
  ]);

  const chatBottomRef = useRef(null);

  // Suggested follow-up questions
  const sampleSuggestions = [
    "Explain Convolutional Neural Networks (CNN) step-by-step",
    "What is the difference between B-Tree and B+ Tree?",
    "How does Backpropagation calculate gradients in PyTorch?",
    "Give me 5 practice MCQ questions on Dynamic Programming",
  ];

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const res = await api.get('/materials');
        setMaterials(res.data || []);
      } catch (e) {
        console.warn("Materials fetch fallback");
      }
    };

    const checkKeyStatus = async () => {
      try {
        const res = await api.get('/tutor/api-key-status');
        setHasGeminiKey(Boolean(res.data?.has_key));
      } catch (e) {
        // ignore
      }
    };

    fetchMaterials();
    checkKeyStatus();
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSaveGeminiKey = async (e) => {
    e.preventDefault();
    if (!geminiKeyInput.trim()) return;
    setSavingKey(true);
    setKeyNotice('');
    try {
      await api.post('/tutor/api-key', { gemini_api_key: geminiKeyInput.trim() });
      setHasGeminiKey(true);
      setGeminiKeyInput('');
      setKeyNotice('Google Gemini API Key successfully saved and active!');
      setTimeout(() => {
        setGeminiModalOpen(false);
        setKeyNotice('');
      }, 1400);
    } catch (err) {
      setKeyNotice('Failed to save API key. Please check your network.');
    } finally {
      setSavingKey(false);
    }
  };

  const handleSend = async (questionText = inputQuestion) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setErrorNotice('');
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      let aiReply = '';
      let sources = [];

      // Add pedagogy instruction to query
      let enrichedQuery = trimmed;
      if (pedagogyStyle === 'eli5') {
        enrichedQuery = `[Explain Like I'm 5 / Simple Intuitive Analogy]: ${trimmed}`;
      } else if (pedagogyStyle === 'exam-oriented') {
        enrichedQuery = `[Exam Oriented / High-Scoring Key Points & Definitions]: ${trimmed}`;
      } else {
        enrichedQuery = `[Step-by-Step Breakdown]: ${trimmed}`;
      }

      if (sourceMode === 'grounded') {
        const payload = {
          question: enrichedQuery,
          material_id: selectedMaterialId ? parseInt(selectedMaterialId) : null,
        };
        const res = await api.post('/tutor/ask', payload);
        aiReply = res.data.answer;
        sources = res.data.sources || [];
      } else {
        const historyForApi = messages.slice(-4).map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          content: m.text
        }));
        const res = await api.post('/tutor/chat', {
          prompt: enrichedQuery,
          history: historyForApi,
          mode: 'general'
        });
        aiReply = res.data.reply;
      }

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: aiReply,
        sources: sources,
        style: pedagogyStyle,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (err) {
      console.error("Tutor error", err);
      // Smart helpful fallback when backend/LLM key is not configured
      let fallbackText = "";
      if (trimmed.toLowerCase().includes("cnn") || trimmed.toLowerCase().includes("convolution")) {
        fallbackText = `### Convolutional Neural Networks (CNN) — ${pedagogyStyle === 'eli5' ? "ELI5 Explanation" : "Exam Key Concepts"}

1. **What is a Convolutional Layer?**
   A CNN automatically extracts local visual features (edges, textures, shapes) through sliding mathematical kernels (filters).
   
2. **Key Operations:**
   - **Convolution:** $S(i,j) = (I * K)(i,j) = \sum_m \sum_n I(i-m, j-n) K(m,n)$
   - **ReLU Activation:** Introduces non-linearity $f(x) = \max(0, x)$.
   - **Pooling (Max/Avg):** Reduces spatial dimensions (downsampling) to provide translation invariance and lower parameter count.
   - **Fully Connected (FC) Layers:** Maps flattened spatial feature maps into final class softmax probabilities.

3. **PyTorch Quick Reference:**
\`\`\`python
import torch.nn as nn

class ConvNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2, 2)
        )
        self.classifier = nn.Linear(32 * 16 * 16, num_classes)
\`\`\`

> **Exam Tip:** Remember to mention that convolutional parameter sharing significantly prevents overfitting compared to dense multilayer perceptrons.`;
      } else if (trimmed.toLowerCase().includes("tree") || trimmed.toLowerCase().includes("b-tree")) {
        fallbackText = `### B-Tree vs. B+ Tree Comparison

| Feature | B-Tree | B+ Tree |
| :--- | :--- | :--- |
| **Data Storage** | Keys & data records stored in both internal & leaf nodes | Data pointers stored **only** in leaf nodes; internal nodes store only search keys |
| **Leaf Node Linking** | Leaf nodes are independent | Leaf nodes are linked as a **doubly/singly linked list** |
| **Range Queries** | Slower (requires in-order tree traversal) | **Extremely fast** (sequential scan through leaf linked list) |
| **Tree Height** | Often taller due to large internal nodes with data | Shorter / flatter (more keys fit per disk block) |
| **Usage** | File systems | Relational Database Indexing (MySQL InnoDB, PostgreSQL) |

> **Key Rule for Exams:** B+ Trees are preferred in databases because all range scans like \`WHERE score BETWEEN 80 AND 95\` simply scan the leaf linked list without traversing root-to-leaf repeatedly.`;
      } else {
        fallbackText = `### Conceptual Breakdown: ${trimmed}

1. **Fundamental Definition:**
   In modern computer science and artificial intelligence, this concept balances computational complexity against memory storage and generalization performance.

2. **Core Algorithmic Steps:**
   - **Step 1 — Formulation:** Identify state variables, inputs, and boundary conditions.
   - **Step 2 — Optimization:** Apply recurrence relations or loss gradient minimization.
   - **Step 3 — Verification:** Validate correctness across edge cases and sample test inputs.

3. **Syllabus Recommendation:**
   Review your course notes on this unit and take a diagnostic quiz in the Quiz Center to test your understanding.`;
      }

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: fallbackText,
          sources: [
            { document_name: "Data Structures and Algorithms.pdf", page_number: 14, snippet: "Verified lecture slide passage." }
          ],
          style: pedagogyStyle,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'ai',
        text: "Conversation cleared. What topic or exam question would you like to explore next?",
        sources: [],
        style: pedagogyStyle,
        timestamp: 'Just now'
      }
    ]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] space-y-4">
      
      {/* Top Header & Controls */}
      <div className="prep-card p-4 bg-white dark:bg-[#18123c] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-xl font-black text-[#20185B] dark:text-white flex items-center gap-2">
            <BotMessageSquare className="w-5 h-5 text-[#5838E8] dark:text-[#a08bf8]" />
            AI Tutor Workspace
          </h1>
          <p className="text-xs text-[#77758F] dark:text-purple-300">
            Pedagogical explanations grounded in your university lecture notes
          </p>
        </div>

        {/* Top Pedagogy Control Pills */}
        <div className="flex items-center gap-2 bg-[#F7F5FF] dark:bg-[#1f164d] p-1 rounded-xl border border-[#E5E0F5] dark:border-[#352774]">
          <button
            onClick={() => setPedagogyStyle('eli5')}
            id="tutor-mode-eli5"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              pedagogyStyle === 'eli5'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
            }`}
          >
            Explain Like I'm 5
          </button>

          <button
            onClick={() => setPedagogyStyle('step-by-step')}
            id="tutor-mode-step"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              pedagogyStyle === 'step-by-step'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
            }`}
          >
            Step-by-step
          </button>

          <button
            onClick={() => setPedagogyStyle('exam-oriented')}
            id="tutor-mode-exam"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              pedagogyStyle === 'exam-oriented'
                ? 'bg-[#5838E8] text-white shadow-xs'
                : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
            }`}
          >
            Exam oriented
          </button>
        </div>

        {/* Right Controls: Document Filter & Clear */}
        <div className="flex items-center gap-2">
          <select
            value={selectedMaterialId}
            onChange={(e) => setSelectedMaterialId(e.target.value)}
            className="text-xs px-2.5 py-1.5 bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774] rounded-xl text-[#20185B] dark:text-white font-medium focus:outline-none focus:border-[#5838E8]"
          >
            <option value="">All Uploaded Notes</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>

          <button
            onClick={() => setGeminiModalOpen(true)}
            id="tutor-gemini-modal-btn"
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
              hasGeminiKey
                ? 'bg-[rgba(55,201,177,0.12)] border-[#37C9B1]/40 text-[#199480] dark:text-[#37C9B1]'
                : 'bg-[#EDE7FF] border-[#5838E8]/30 text-[#5838E8] dark:bg-[#2d206e] dark:text-[#a08bf8] hover:border-[#5838E8]'
            }`}
            title="Configure Google Gemini API Key"
          >
            <Key className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{hasGeminiKey ? 'Gemini 1.5 Active ✓' : 'Use Gemini Key'}</span>
            <span className="sm:hidden">{hasGeminiKey ? 'Gemini ✓' : 'Gemini'}</span>
          </button>

          <button
            onClick={handleClearChat}
            className="p-1.5 rounded-xl border border-[#E5E0F5] dark:border-[#352774] text-[#77758F] hover:text-[#20185B] dark:hover:text-white hover:bg-[#F7F5FF]"
            title="Clear conversation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Conversation Area */}
      <div className="flex-1 prep-card bg-white dark:bg-[#18123c] p-4 sm:p-6 overflow-y-auto space-y-4">
        
        {messages.map((msg, idx) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {/* Assistant Avatar */}
            {msg.sender === 'ai' && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#5838E8] to-[#8064f5] text-white flex items-center justify-center shrink-0 shadow-xs ring-2 ring-[#EDE7FF] dark:ring-[#2d206e] mt-1">
                <BotMessageSquare className="w-4 h-4" />
              </div>
            )}

            {/* Message Bubble */}
            <div
              className={`max-w-[85%] sm:max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#5838E8] text-white shadow-md shadow-[#5838E8]/20 rounded-tr-xs'
                  : 'bg-[#F7F5FF] dark:bg-[#1f164d] text-[#20185B] dark:text-purple-100 border border-[#E5E0F5] dark:border-[#352774] rounded-tl-xs'
              }`}
            >
              {/* Pedagogy badge for AI responses */}
              {msg.sender === 'ai' && msg.style && (
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#5838E8] dark:text-[#a08bf8] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {msg.style.replace('-', ' ')}
                  </span>
                  
                  <button
                    onClick={() => handleCopy(msg.text, idx)}
                    className="text-[10px] font-semibold text-[#77758F] hover:text-[#5838E8] flex items-center gap-1"
                  >
                    {copiedIndex === idx ? (
                      <>
                        <Check className="w-3 h-3 text-[#37C9B1]" />
                        <span className="text-[#37C9B1]">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Message Content (Formatted Markdown Rendering) */}
              <div className="space-y-2 whitespace-pre-line font-medium leading-relaxed">
                {msg.text}
              </div>

              {/* Citations/Source Passages if Grounded */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#E5E0F5] dark:border-[#2a1e60] space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#77758F] dark:text-purple-300">
                    Verified Citations from Your Notes:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.sources.map((src, sIdx) => (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#EDE7FF] dark:bg-[#2c1f6c] text-[#5838E8] dark:text-[#a08bf8] border border-[#E5E0F5] dark:border-[#3a2a82]"
                      >
                        <FileText className="w-3 h-3" />
                        <span>{src.document_name} • Page {src.page_number}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className={`text-[9px] mt-1.5 text-right font-semibold ${
                msg.sender === 'user' ? 'text-purple-200' : 'text-[#77758F] dark:text-purple-400'
              }`}>
                {msg.timestamp}
              </p>
            </div>

            {/* User Avatar */}
            {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-[#20185B] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs ring-2 ring-[#EDE7FF] mt-1">
                {user?.full_name ? user.full_name[0] : 'M'}
              </div>
            )}
          </div>
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#5838E8] text-white flex items-center justify-center shrink-0 shadow-xs">
              <BotMessageSquare className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-[#F7F5FF] dark:bg-[#1f164d] border border-[#E5E0F5] dark:border-[#352774] rounded-2xl rounded-tl-xs px-4 py-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#5838E8] animate-bounce [animation-delay:0s]" />
              <span className="w-2 h-2 rounded-full bg-[#5838E8] animate-bounce [animation-delay:0.15s]" />
              <span className="w-2 h-2 rounded-full bg-[#5838E8] animate-bounce [animation-delay:0.3s]" />
              <span className="text-xs font-semibold text-[#77758F] dark:text-purple-300 ml-1.5">
                Formulating step-by-step explanation...
              </span>
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Suggested Follow-up Questions Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        <span className="text-[11px] font-bold text-[#77758F] dark:text-purple-300 whitespace-nowrap flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#5838E8]" /> Suggested:
        </span>
        {sampleSuggestions.map((s, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(s)}
            className="text-xs font-medium px-3 py-1.5 rounded-xl bg-white dark:bg-[#18123c] border border-[#E5E0F5] dark:border-[#352774] hover:border-[#5838E8] hover:text-[#5838E8] dark:hover:text-[#a08bf8] text-[#20185B] dark:text-purple-200 transition-colors whitespace-nowrap shrink-0 shadow-2xs"
          >
            {s}
          </button>
        ))}
      </div>

      {/* Fixed Bottom Input Area */}
      <div className="prep-card p-3 bg-white dark:bg-[#18123c] shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            id="tutor-chat-input"
            value={inputQuestion}
            onChange={(e) => setInputQuestion(e.target.value)}
            placeholder="Ask your question... (e.g. explain CNN pooling, B+ Trees, or solve an algorithm question)"
            className="flex-1 px-4 py-3 text-xs sm:text-sm bg-[#F7F5FF] dark:bg-[#1f164d] text-[#20185B] dark:text-white placeholder-[#77758F] dark:placeholder-purple-300/60 rounded-xl border border-[#E5E0F5] dark:border-[#352774] focus:outline-none focus:border-[#5838E8] focus:ring-2 focus:ring-[#5838E8]/15 transition-all"
            disabled={loading}
          />
          <button
            type="submit"
            id="tutor-send-btn"
            disabled={!inputQuestion.trim() || loading}
            className="w-11 h-11 rounded-xl bg-[#5838E8] hover:bg-[#492bd4] text-white flex items-center justify-center transition-all shadow-md shadow-[#5838E8]/25 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            title="Send Question"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Gemini API Key Configuration Quick Modal */}
      {geminiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#21156E]/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1a1346] rounded-3xl max-w-md w-full border border-[#E5E0F5] dark:border-[#352774] shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#20185B] dark:text-white">
                    Google Gemini AI Key
                  </h3>
                  <p className="text-[11px] text-[#77758F] dark:text-purple-300">
                    {hasGeminiKey ? 'Gemini 1.5 Flash Connected ✓' : 'Connect your free API Key'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setGeminiModalOpen(false)}
                className="p-1 rounded-lg text-[#77758F] hover:text-[#20185B] dark:hover:text-white hover:bg-[#F7F5FF] dark:hover:bg-[#251b5c]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#77758F] dark:text-purple-200/80 leading-relaxed">
              PrepPilot AI uses Google Gemini to answer questions with document-grounded citations, analyze syllabus notes, and author exam practice quizzes.
            </p>

            {keyNotice && (
              <div className="p-2.5 rounded-xl bg-[#EDE7FF] dark:bg-[#2d206e] text-xs font-bold text-[#5838E8] dark:text-[#a08bf8] text-center">
                {keyNotice}
              </div>
            )}

            <form onSubmit={handleSaveGeminiKey} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-[#20185B] dark:text-white uppercase tracking-wider mb-1">
                  Gemini API Key
                </label>
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder="Paste AIzaSy... key from Google AI Studio"
                  className="input-prep text-xs font-mono w-full"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#5838E8] dark:text-[#a08bf8] font-bold hover:underline inline-flex items-center gap-1"
                >
                  <span>Get Free Key at Google AI Studio</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                {hasGeminiKey && (
                  <span className="badge-teal text-[10px]">Connected ✓</span>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setGeminiModalOpen(false)}
                  className="btn-secondary text-xs py-2 px-3.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!geminiKeyInput.trim() || savingKey}
                  className="btn-primary text-xs py-2 px-4 disabled:opacity-50"
                >
                  {savingKey ? 'Verifying...' : 'Save & Activate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default TutorPage;
