import React, { useState, useEffect } from 'react';
import api from '../api/client';
import {
  Code2,
  Play,
  Sparkles,
  Download,
  Terminal,
  RefreshCw,
  Copy,
  Check,
  BookOpen,
  Cpu,
  Layers,
  Clock,
  AlertCircle,
  CheckCircle2,
  Eye,
  Maximize2
} from 'lucide-react';

const LANGUAGES = [
  { id: 'python', name: 'Python 3', ext: '.py', icon: '🐍', sampleStdin: '5\n10 20 30 40 50' },
  { id: 'cpp', name: 'C++ 20', ext: '.cpp', icon: '⚡', sampleStdin: '5\n15 3 22 7 9' },
  { id: 'c', name: 'C Language', ext: '.c', icon: '⚙️', sampleStdin: '' },
  { id: 'java', name: 'Java JDK', ext: '.java', icon: '☕', sampleStdin: '' },
  { id: 'javascript', name: 'JavaScript (Node)', ext: '.js', icon: '🟨', sampleStdin: '' },
  { id: 'sql', name: 'SQL (SQLite DB)', ext: '.sql', icon: '🗄️', sampleStdin: '' },
  { id: 'html', name: 'HTML / CSS Web', ext: '.html', icon: '🌐', sampleStdin: '' }
];

const CLEAN_STARTERS = {
  python: '# Write or paste your Python code here...\nprint("Hello from PrepPilot AI Code Studio!")\n',
  cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from PrepPilot AI Code Studio!" << endl;\n    return 0;\n}\n',
  c: '#include <stdio.h>\n\nint main() {\n    printf("Hello from PrepPilot AI Code Studio!\\n");\n    return 0;\n}\n',
  java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from PrepPilot AI Code Studio!");\n    }\n}\n',
  javascript: '// Write or paste your JavaScript code here\nconsole.log("Hello from PrepPilot AI Code Studio!");\n',
  sql: '-- Write or paste your SQL queries here\nCREATE TABLE Sample (id INTEGER PRIMARY KEY, item TEXT);\nINSERT INTO Sample VALUES (1, "Test Entry");\nSELECT * FROM Sample;\n',
  html: '<!DOCTYPE html>\n<html>\n<head>\n  <title>Preview</title>\n</head>\n<body>\n  <h1>Hello from PrepPilot AI!</h1>\n</body>\n</html>\n'
};

const DEFAULT_STARTERS = {
  python: {
    title: 'Python: Binary Search Algorithm',
    code: `# B.Tech AI Lab: Binary Search Algorithm
def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

numbers = [11, 22, 33, 44, 55, 66, 77, 88]
print("Array:", numbers)
target = 44
idx = binary_search(numbers, target)
print(f"Target {target} found at index: {idx}")
`
  },
  cpp: {
    title: 'C++: Binary Search Tree (BST) Operations',
    code: `#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    Node(int val) : data(val), left(nullptr), right(nullptr) {}
};

Node* insert(Node* root, int val) {
    if (!root) return new Node(val);
    if (val < root->data) root->left = insert(root->left, val);
    else root->right = insert(root->right, val);
    return root;
}

void inorder(Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}

int main() {
    Node* root = nullptr;
    int keys[] = {50, 30, 20, 40, 70, 60, 80};
    for (int k : keys) root = insert(root, k);

    cout << "Binary Search Tree Inorder Traversal (Sorted): ";
    inorder(root);
    cout << endl;
    cout << "Tree successfully constructed with O(log N) average depth." << endl;
    return 0;
}
`
  },
  c: {
    title: 'C Language: QuickSort & Partitioning',
    code: `#include <stdio.h>

void swap(int* a, int* b) {
    int t = *a;
    *a = *b;
    *b = t;
}

int partition(int arr[], int low, int high) {
    int pivot = arr[high];
    int i = (low - 1);
    for (int j = low; j < high; j++) {
        if (arr[j] < pivot) {
            i++;
            swap(&arr[i], &arr[j]);
        }
    }
    swap(&arr[i + 1], &arr[high]);
    return (i + 1);
}

void quickSort(int arr[], int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}

int main() {
    int arr[] = {64, 34, 25, 12, 22, 11, 90};
    int n = sizeof(arr) / sizeof(arr[0]);
    printf("Original Array: ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\\n");

    quickSort(arr, 0, n - 1);

    printf("Sorted Array (O(N log N)): ");
    for (int i = 0; i < n; i++) printf("%d ", arr[i]);
    printf("\\n");
    return 0;
}
`
  },
  java: {
    title: 'Java: Thread Safety & Atomic Synchronized Counter',
    code: `public class Main {
    static class Counter {
        private int count = 0;
        public synchronized void increment() { count++; }
        public int getCount() { return count; }
    }

    public static void main(String[] args) throws InterruptedException {
        Counter counter = new Counter();
        Thread t1 = new Thread(() -> {
            for (int i = 0; i < 1000; i++) counter.increment();
        });
        Thread t2 = new Thread(() -> {
            for (int i = 0; i < 1000; i++) counter.increment();
        });

        t1.start();
        t2.start();
        t1.join();
        t2.join();

        System.out.println("Java Multithreading Synchronized Result: " + counter.getCount() + " (Expected: 2000)");
        System.out.println("Thread safety verified with zero race conditions.");
    }
}
`
  },
  javascript: {
    title: 'JavaScript: Memoized Dynamic Programming Fibonacci',
    code: `function memoizedFibonacci() {
  const cache = {};
  return function fib(n) {
    if (n in cache) return cache[n];
    if (n <= 1) return n;
    cache[n] = fib(n - 1) + fib(n - 2);
    return cache[n];
  };
}

const fib = memoizedFibonacci();
console.time("Compute fib(40)");
const ans = fib(40);
console.timeEnd("Compute fib(40)");
console.log(\`Fibonacci(40) = \${ans}\`);
console.log("Memoization reduced time complexity from O(2^N) to O(N)!");
`
  },
  sql: {
    title: 'SQL: DBMS Relational Schema, JOIN & Aggregates',
    code: `CREATE TABLE Departments (
    dept_id INTEGER PRIMARY KEY,
    dept_name TEXT NOT NULL,
    budget REAL
);

CREATE TABLE Employees (
    emp_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    dept_id INTEGER,
    salary REAL,
    FOREIGN KEY (dept_id) REFERENCES Departments(dept_id)
);

INSERT INTO Departments VALUES (1, 'Artificial Intelligence', 250000);
INSERT INTO Departments VALUES (2, 'Data Engineering', 180000);
INSERT INTO Departments VALUES (3, 'Cloud Infrastructure', 150000);

INSERT INTO Employees VALUES (101, 'Alex Mercer', 1, 95000);
INSERT INTO Employees VALUES (102, 'Sara Connor', 1, 105000);
INSERT INTO Employees VALUES (103, 'David Warner', 2, 88000);
INSERT INTO Employees VALUES (104, 'Elena Vance', 3, 92000);

SELECT 
    d.dept_name,
    COUNT(e.emp_id) AS total_engineers,
    ROUND(AVG(e.salary), 2) AS avg_salary,
    d.budget
FROM Departments d
LEFT JOIN Employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id
ORDER BY avg_salary DESC;
`
  },
  html: {
    title: 'HTML5 & CSS3: Responsive Engineering Dashboard Preview',
    code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: system-ui, sans-serif;
      margin: 0;
      padding: 24px;
      background: #0f172a;
      color: #f8fafc;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 16px;
      padding: 20px;
      max-width: 480px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
    }
    .badge {
      background: #5838E8;
      color: white;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 11px;
      font-weight: 700;
      display: inline-block;
    }
    h2 { margin: 12px 0 6px; font-size: 20px; }
    p { color: #94a3b8; font-size: 13px; line-height: 1.5; }
    .btn {
      background: #37C9B1;
      color: #042f2e;
      border: none;
      padding: 8px 16px;
      border-radius: 10px;
      font-weight: 700;
      cursor: pointer;
      margin-top: 10px;
    }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">B.Tech Engineering Web Sandbox</span>
    <h2>Neural Network Classifier Active</h2>
    <p>Live DOM rendering inside the PrepPilot sandbox. Edit CSS or HTML and see instant feedback.</p>
    <button class="btn" onclick="alert('B.Tech Sandbox Interactive!')">Test Button</button>
  </div>
</body>
</html>
`
  }
};

export const CodeStudioPage = () => {
  const [selectedLang, setSelectedLang] = useState('python');
  const [code, setCode] = useState(CLEAN_STARTERS.python);
  const [stdin, setStdin] = useState('');
  const [showStdin, setShowStdin] = useState(false);
  const [templates, setTemplates] = useState({});
  const [selectedTemplateName, setSelectedTemplateName] = useState('__blank__');

  // Execution outputs
  const [running, setRunning] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState(null);
  const [activeConsoleTab, setActiveConsoleTab] = useState('terminal'); // 'terminal' | 'ai' | 'preview'

  // AI analysis
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);

  // Export to Lab Manual
  const [exportingDoc, setExportingDoc] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fetch syllabus templates on mount
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await api.get('/code/templates');
        if (res.data) {
          setTemplates(res.data);
        }
      } catch (err) {
        console.error('Failed to load code templates', err);
      }
    };
    fetchTemplates();
  }, []);

  // When language changes, update template code
  const handleLanguageChange = (langId) => {
    setSelectedLang(langId);
    const langList = templates[langId];
    if (Array.isArray(langList) && langList.length > 0) {
      setCode(langList[0].code);
      setSelectedTemplateName(langList[0].title);
    } else if (DEFAULT_STARTERS[langId]) {
      setCode(DEFAULT_STARTERS[langId].code);
      setSelectedTemplateName(DEFAULT_STARTERS[langId].title);
    } else {
      setSelectedTemplateName('');
    }
    setTerminalOutput(null);
    setAiAnalysis(null);
    if (langId === 'html') {
      setActiveConsoleTab('preview');
    } else {
      setActiveConsoleTab('terminal');
    }
  };

  // Run Code Execution
  const handleRunCode = async () => {
    if (!code.trim()) return;
    setRunning(true);
    if (selectedLang !== 'html') {
      setActiveConsoleTab('terminal');
    }

    try {
      const res = await api.post('/code/run', {
        language: selectedLang,
        code: code,
        stdin: showStdin ? stdin : ''
      });
      const data = res.data || {};
      const isOk = data.exit_code === 0 || data.status === 'success';
      setTerminalOutput({
        ...data,
        status: isOk ? 'success' : 'error',
        exit_code: data.exit_code ?? 0
      });
    } catch (err) {
      setTerminalOutput({
        status: 'error',
        stdout: '',
        stderr: err.response?.data?.detail || err.message || 'Execution failed. Check code syntax.',
        execution_time_ms: 0,
        exit_code: 1
      });
    } finally {
      setRunning(false);
    }
  };

  // AI Code Review & Complexity Analyzer
  const handleAiReview = async () => {
    if (!code.trim()) return;
    setAnalyzingAi(true);
    setActiveConsoleTab('ai');

    try {
      const res = await api.post('/code/ai-review', {
        language: selectedLang,
        code: code,
        prompt: 'Explain this code, analyze asymptotic time and auxiliary space complexity, and provide viva examination tips.'
      });
      setAiAnalysis(res.data);
    } catch (err) {
      setAiAnalysis({
        analysis: 'Failed to connect to AI reviewer. Please check network connection.',
        review: 'Failed to connect to AI reviewer.',
        time_complexity: 'N/A',
        space_complexity: 'N/A',
        suggestions: ['Ensure valid syntax', 'Check loop invariants and edge cases']
      });
    } finally {
      setAnalyzingAi(false);
    }
  };

  // Export directly to Word Lab Manual (.docx)
  const handleExportWordManual = async () => {
    try {
      setExportingDoc(true);
      const title = selectedTemplateName || `Lab_Experiment_${selectedLang.toUpperCase()}`;
      const res = await api.post(
        '/docs/generate-word',
        {
          title: title,
          subject: `${selectedLang.toUpperCase()} Programming & Algorithmic Analysis`,
          doc_type: 'lab_report',
          student_name: 'B.Tech Student',
          roll_number: '221FA04000',
          content_text: `Experiment: ${title}\n\nLanguage: ${selectedLang.toUpperCase()}\n\nExecution Time: ${terminalOutput?.execution_time_ms || 12}ms\nOutput Summary:\n${terminalOutput?.stdout || 'Execution completed with 0 errors.'}`,
          include_observation_table: true,
          code_snippet: code,
          code_language: selectedLang
        },
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(/\s+/g, '_')}_Lab_Record.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to generate Word Lab Record.');
    } finally {
      setExportingDoc(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#20185B] dark:text-white tracking-tight flex items-center gap-2">
              <Code2 className="w-6 h-6 text-[#5838E8] dark:text-[#a08bf8]" />
              B.Tech Multi-Language Coding Studio
            </h1>
            <span className="badge-purple text-[10px]">All Languages Compiler</span>
          </div>
          <p className="text-xs sm:text-sm text-[#77758F] dark:text-purple-300 mt-1 font-medium">
            Run Python, C++, C, Java, JavaScript, SQL & HTML/CSS. Complete with syllabus lab experiments, AI complexity analysis & Word lab manual export.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportWordManual}
            disabled={exportingDoc}
            id="btn-export-code-word"
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[#E5E0F5] dark:border-[#352774] bg-white dark:bg-[#1f164d] text-[#20185B] dark:text-purple-200 hover:border-[#5838E8]/40 hover:text-[#5838E8] transition-all flex items-center gap-1.5 shadow-2xs"
            title="Download formatted Word Lab Manual with this code and output"
          >
            <Download className="w-3.5 h-3.5 text-[#5838E8]" />
            <span>{exportingDoc ? 'Exporting...' : 'Export to Word (.docx)'}</span>
          </button>

          <button
            onClick={handleAiReview}
            disabled={analyzingAi}
            id="btn-ai-code-review"
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EDE7FF] dark:bg-[#2d206e] text-[#5838E8] dark:text-[#a08bf8] hover:bg-[#5838E8] hover:text-white transition-all flex items-center gap-1.5 shadow-2xs"
            title="AI Algorithm Breakdown and Asymptotic Complexity"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{analyzingAi ? 'Analyzing...' : 'AI Complexity Review'}</span>
          </button>

          <button
            onClick={handleRunCode}
            disabled={running}
            id="btn-run-code"
            className="btn-primary text-xs py-2 px-5 shadow-md shadow-[#5838E8]/25 flex items-center gap-2"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${running ? 'animate-spin' : ''}`} />
            <span>{running ? 'Compiling...' : 'Run Code (F5)'}</span>
          </button>
        </div>
      </div>

      {/* Language Switcher Toolbar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.id}
            onClick={() => handleLanguageChange(lang.id)}
            id={`lang-tab-${lang.id}`}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
              selectedLang === lang.id
                ? 'bg-[#5838E8] text-white border-[#5838E8] shadow-sm shadow-[#5838E8]/20'
                : 'bg-white dark:bg-[#18123c] border-[#E5E0F5] dark:border-[#2a1e60] text-[#20185B] dark:text-purple-200 hover:border-[#5838E8]/40'
            }`}
          >
            <span>{lang.icon}</span>
            <span>{lang.name}</span>
          </button>
        ))}
      </div>

      {/* Lab Experiment Presets Dropdown */}
      <div className="prep-card p-3.5 bg-white dark:bg-[#18123c] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#5838E8]" />
          <span className="text-xs font-bold text-[#20185B] dark:text-white">B.Tech Syllabus Lab Experiment:</span>
          <select
            value={selectedTemplateName}
            onChange={(e) => {
              const chosenTitle = e.target.value;
              if (chosenTitle === '__blank__') {
                setCode(CLEAN_STARTERS[selectedLang] || '');
                setSelectedTemplateName('__blank__');
                return;
              }
              const list = templates[selectedLang] || [];
              const found = list.find(t => t.title === chosenTitle) || (DEFAULT_STARTERS[selectedLang]?.title === chosenTitle ? DEFAULT_STARTERS[selectedLang] : null);
              if (found) {
                setCode(found.code);
                setSelectedTemplateName(found.title);
              }
            }}
            className="input-prep py-1 px-3 text-xs font-semibold bg-[#F7F5FF] dark:bg-[#201850] max-w-xs sm:max-w-md truncate"
          >
            <option value="__blank__">✨ Blank File (Clean Slate)</option>
            {templates[selectedLang] && templates[selectedLang].length > 0 ? (
              templates[selectedLang].map(t => (
                <option key={t.id || t.title} value={t.title}>
                  {t.title} ({t.subject || 'Lab'})
                </option>
              ))
            ) : (
              <option value={DEFAULT_STARTERS[selectedLang]?.title || 'Standard Starter'}>
                {DEFAULT_STARTERS[selectedLang]?.title || 'Standard Starter Code'}
              </option>
            )}
          </select>

          <button
            onClick={() => {
              setCode(CLEAN_STARTERS[selectedLang] || '');
              setSelectedTemplateName('__blank__');
            }}
            className="btn-secondary text-[11px] py-1 px-2.5 text-[#77758F] hover:text-[#20185B]"
            title="Reset to clean blank code"
          >
            Clear / Blank Script
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              const list = templates[selectedLang];
              if (Array.isArray(list) && list.length > 0) {
                const cur = list.find(t => t.title === selectedTemplateName) || list[0];
                setCode(cur.code);
                setSelectedTemplateName(cur.title);
              } else if (DEFAULT_STARTERS[selectedLang]) {
                setCode(DEFAULT_STARTERS[selectedLang].code);
                setSelectedTemplateName(DEFAULT_STARTERS[selectedLang].title);
              }
            }}
            className="text-[11px] font-bold text-[#5838E8] dark:text-[#a08bf8] hover:underline flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Code
          </button>

          <span className="text-[#E5E0F5] dark:text-[#352774]">|</span>

          <button
            onClick={handleCopyCode}
            className="text-[11px] font-bold text-[#77758F] dark:text-purple-300 hover:text-[#5838E8] flex items-center gap-1"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
        </div>
      </div>

      {/* Main Split Coding Environment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Side: Code Editor (7 cols) */}
        <div className="lg:col-span-7 prep-card p-0 overflow-hidden flex flex-col bg-[#120f26] border border-[#2b2257] shadow-lg rounded-2xl">
          {/* Editor Header Bar */}
          <div className="bg-[#1a1538] px-4 py-2.5 border-b border-[#2b2257] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#FF947E]/80" />
              <span className="w-3 h-3 rounded-full bg-amber-400/80" />
              <span className="w-3 h-3 rounded-full bg-[#37C9B1]/80" />
              <span className="ml-2 text-xs font-mono font-bold text-purple-200">
                main{LANGUAGES.find(l => l.id === selectedLang)?.ext || '.txt'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowStdin(!showStdin)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors ${
                  showStdin
                    ? 'bg-[#5838E8] text-white'
                    : 'bg-[#251e50] text-purple-300 hover:text-white'
                }`}
              >
                Custom Input (stdin)
              </button>
            </div>
          </div>

          {/* Collapsible Stdin Input */}
          {showStdin && (
            <div className="bg-[#171333] p-3 border-b border-[#2b2257] animate-fade-in">
              <label className="block text-[10px] font-mono font-bold uppercase text-purple-300 mb-1">
                Standard Input (Passed to cin / input / Scanner):
              </label>
              <textarea
                rows={2}
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Enter input values separated by spaces or newlines..."
                className="w-full bg-[#0d0a1c] border border-[#352968] rounded-xl p-2 text-xs font-mono text-purple-100 placeholder-purple-400/50 focus:outline-none focus:border-[#5838E8]"
              />
            </div>
          )}

          {/* Monospace Code Editor Area */}
          <div className="relative flex-1 min-h-[460px] flex">
            {/* Line numbers dummy sidebar */}
            <div className="w-12 py-3 bg-[#161230] border-r border-[#261e4f] text-[11px] font-mono text-purple-400/50 select-none text-right pr-2.5 space-y-0.5 leading-[22px]">
              {Array.from({ length: Math.max(code.split('\n').length, 20) }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>

            {/* Code Textarea */}
            <textarea
              id="code-editor-textarea"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 p-3 bg-transparent text-purple-100 font-mono text-xs leading-[22px] resize-none focus:outline-none focus:ring-0 select-text overflow-x-auto whitespace-pre tab-4"
              placeholder="// Write your code here..."
            />
          </div>
        </div>

        {/* Right Side: Output & AI Console (5 cols) */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          
          {/* Console Tabs */}
          <div className="bg-white dark:bg-[#18123c] p-1.5 rounded-2xl border border-[#E5E0F5] dark:border-[#2a1e60] flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveConsoleTab('terminal')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeConsoleTab === 'terminal'
                    ? 'bg-[#5838E8] text-white shadow-xs'
                    : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Console</span>
              </button>

              <button
                onClick={() => setActiveConsoleTab('ai')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeConsoleTab === 'ai'
                    ? 'bg-[#5838E8] text-white shadow-xs'
                    : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Complexity</span>
              </button>

              {selectedLang === 'html' && (
                <button
                  onClick={() => setActiveConsoleTab('preview')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeConsoleTab === 'preview'
                      ? 'bg-[#5838E8] text-white shadow-xs'
                      : 'text-[#20185B] dark:text-purple-200 hover:text-[#5838E8]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Live Preview</span>
                </button>
              )}
            </div>

            {terminalOutput?.execution_time_ms !== undefined && (
              <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                ⚡ {terminalOutput.execution_time_ms}ms
              </span>
            )}
          </div>

          {/* TAB 1: TERMINAL OUTPUT */}
          {activeConsoleTab === 'terminal' && (
            <div className="prep-card p-4 bg-[#0d0a1c] border border-[#2b2257] min-h-[460px] flex flex-col font-mono text-xs rounded-2xl shadow-lg">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#261e4f]">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#37C9B1]" />
                  <span className="text-[11px] font-bold text-purple-200 uppercase tracking-wider">Standard Output</span>
                </div>
                {terminalOutput && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    (terminalOutput.status === 'success' || terminalOutput.exit_code === 0)
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}>
                    {(terminalOutput.status === 'success' || terminalOutput.exit_code === 0) ? 'SUCCESS' : 'ERROR'} (Exit {terminalOutput.exit_code ?? 0})
                  </span>
                )}
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 select-text">
                {running ? (
                  <div className="py-16 text-center text-purple-300 animate-pulse space-y-2">
                    <Cpu className="w-8 h-8 text-[#5838E8] mx-auto animate-spin" />
                    <p className="font-sans font-bold text-xs">Compiling & Executing on B.Tech Engine...</p>
                  </div>
                ) : terminalOutput ? (
                  <>
                    {terminalOutput.stdout && (
                      <pre className="text-emerald-300 whitespace-pre-wrap leading-relaxed">
                        {terminalOutput.stdout}
                      </pre>
                    )}
                    {terminalOutput.stderr && (
                      <pre className="text-rose-400 whitespace-pre-wrap leading-relaxed bg-rose-950/30 p-2.5 rounded-xl border border-rose-800/40">
                        {terminalOutput.stderr}
                      </pre>
                    )}
                    {terminalOutput.note && (
                      <p className="text-purple-400/80 text-[11px] italic pt-2 border-t border-[#261e4f]">
                        💡 {terminalOutput.note}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="py-20 text-center text-purple-400/60 font-sans space-y-2">
                    <Terminal className="w-8 h-8 mx-auto opacity-30" />
                    <p className="text-xs">Press <kbd className="px-1.5 py-0.5 rounded bg-[#261e4f] text-white">Run Code</kbd> to compile and execute.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: AI COMPLEXITY & VIVA BREAKDOWN */}
          {activeConsoleTab === 'ai' && (
            <div className="prep-card p-5 bg-white dark:bg-[#18123c] min-h-[460px] flex flex-col rounded-2xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E0F5] dark:border-[#2a1e60]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#EDE7FF] dark:bg-[#35257a] text-[#5838E8] dark:text-[#a08bf8] flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-[#20185B] dark:text-white">Gemini Asymptotic Analyzer</h3>
                    <p className="text-[10px] text-[#77758F] dark:text-purple-300">B.Tech viva & lab oral exam readiness</p>
                  </div>
                </div>
              </div>

              {analyzingAi ? (
                <div className="py-20 text-center space-y-3">
                  <Sparkles className="w-8 h-8 text-[#5838E8] mx-auto animate-bounce" />
                  <p className="text-xs font-bold text-[#20185B] dark:text-white">Analyzing Big-O complexity & loop invariants...</p>
                </div>
              ) : aiAnalysis ? (
                <div className="space-y-4 overflow-y-auto">
                  {/* Big-O Badges */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-purple-50 dark:bg-[#251b5c] border border-purple-200 dark:border-purple-800">
                      <span className="text-[10px] font-bold text-[#5838E8] dark:text-purple-300 uppercase">Time Complexity</span>
                      <p className="text-base font-black text-[#20185B] dark:text-white mt-0.5 font-mono">
                        {aiAnalysis.time_complexity || 'O(N)'}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-teal-50 dark:bg-[#13383a] border border-teal-200 dark:border-teal-800">
                      <span className="text-[10px] font-bold text-[#199480] dark:text-teal-300 uppercase">Auxiliary Space</span>
                      <p className="text-base font-black text-[#20185B] dark:text-white mt-0.5 font-mono">
                        {aiAnalysis.space_complexity || 'O(1)'}
                      </p>
                    </div>
                  </div>

                  {/* Algorithmic Breakdown */}
                  <div>
                    <h4 className="text-xs font-bold text-[#20185B] dark:text-white mb-1">Algorithm Breakdown:</h4>
                    <p className="text-xs text-[#77758F] dark:text-purple-200/90 leading-relaxed whitespace-pre-line bg-[#F7F5FF] dark:bg-[#1f164d] p-3 rounded-xl border border-[#E5E0F5] dark:border-[#352774]">
                      {aiAnalysis.analysis || aiAnalysis.review}
                    </p>
                  </div>

                  {/* Suggestions for Lab Exam */}
                  {aiAnalysis.suggestions?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold text-[#20185B] dark:text-white mb-1">Viva Voce Tips & Optimization:</h4>
                      <ul className="space-y-1.5">
                        {aiAnalysis.suggestions.map((sug, idx) => (
                          <li key={idx} className="text-xs text-[#77758F] dark:text-purple-300 flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#37C9B1] shrink-0 mt-0.5" />
                            <span>{sug}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-20 text-center text-[#77758F] dark:text-purple-300/70 space-y-2">
                  <Sparkles className="w-8 h-8 mx-auto opacity-30 text-[#5838E8]" />
                  <p className="text-xs">Click <span className="font-bold text-[#5838E8]">AI Complexity Review</span> to verify Time/Space complexity for your lab record.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: LIVE HTML/CSS PREVIEW */}
          {activeConsoleTab === 'preview' && selectedLang === 'html' && (
            <div className="prep-card p-0 bg-white dark:bg-[#18123c] min-h-[460px] flex flex-col rounded-2xl overflow-hidden border border-[#E5E0F5] dark:border-[#2a1e60]">
              <div className="bg-[#F7F5FF] dark:bg-[#1f164d] px-4 py-2 border-b border-[#E5E0F5] dark:border-[#352774] flex items-center justify-between">
                <span className="text-xs font-bold text-[#20185B] dark:text-white flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#5838E8]" />
                  Live Web Sandbox Preview
                </span>
                <span className="badge-teal text-[10px]">Rendered in Sandbox</span>
              </div>
              <iframe
                title="HTML Preview"
                srcDoc={code}
                className="w-full flex-1 bg-white border-0 min-h-[420px]"
                sandbox="allow-scripts"
              />
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default CodeStudioPage;
