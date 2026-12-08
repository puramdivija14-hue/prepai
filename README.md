# PrepPilot AI — Your Adaptive Learning Companion for Personalized Exam Preparation

PrepPilot AI is a comprehensive, student-centric academic learning and personalized exam preparation web application built with **React + Vite + Tailwind CSS** on the frontend and **Python FastAPI + SQLite** on the backend.

---

## 🎨 Visual Design System & Palette (Reference UI Specification)

- **Main Purple**: `#5838E8` (Primary brand color, buttons, active navigation, circular progress rings)
- **Deep Indigo**: `#21156E` (Secondary brand text, footer, dark theme accents)
- **Lavender**: `#EDE7FF` (Card highlights, selected states, pill backgrounds)
- **Pale Lavender Background**: `#F7F5FF` (Body canvas and page backdrop)
- **Card Color**: `#FFFFFF` with thin lavender borders (`#E5E0F5`) and subtle shadow `rgba(88, 56, 232, 0.05)`
- **Primary Text**: `#20185B`
- **Secondary Text**: `#77758F`
- **Teal Accent**: `#37C9B1` (Completed status, high accuracy benchmarks)
- **Coral Accent**: `#FF947E` (Exams countdown, urgent revision alerts, streak flame)
- **Soft Yellow Accent**: `#FFC85C` (Marked for review, warnings, improvement badges)

---

## 🚀 The Eight Core Functional Screens

1. **Landing Page (`/`)**:
   - Header with PrepPilot AI logo, navigation links (Home, Features, How It Works, Testimonials, Contact), and action buttons.
   - Two-column hero with large title, subtitle, Get Started and Watch Demo buttons.
   - Custom educational hero illustration featuring a student at a laptop and an AI robot companion.
   - Floating interactive labels: *Ask Anything*, *Generate Quizzes*, *Personalized Plan*, *Track Progress*.
   - Four compact feature cards: *AI Tutor*, *PDF Learning*, *Quiz Practice*, *Study Planner*.
   - Interactive guided tour preview modal.

2. **Common Application Shell (`/dashboard` & internal pages)**:
   - Fixed-width 230px left sidebar with unified 9-item menu in exact order:
     1. Dashboard
     2. AI Tutor
     3. PDF Learning Studio
     4. Quiz Center
     5. Performance Analytics
     6. Study Planner
     7. My Study Materials
     8. Achievements
     9. Settings
   - Active links styled with solid `#5838E8`, white text, and rounded-xl rectangular selection.
   - Global header with live search input (*Search topics, notes or ask anything...*), instant dropdown search index, light/dark theme toggle, notification bell with unread badge and dropdown, user avatar, student name ("Mohana Srija"), and role badge.

3. **Dashboard Page (`/dashboard`)**:
   - Welcome banner: *"Welcome back, Mohana! 👋"* with subtitle *"Keep going! You're making great progress."*
   - Upper-right date card showing current formatted date and exam reminder.
   - Four summary cards:
     - Study Time: `3.5 hrs` (+24% vs last week)
     - Quizzes Completed: `12` (+4 this week)
     - Average Score: `78%` (+6% improvement)
     - Learning Streak: `7 days` (Flame icon)
   - Three-column section:
     - Overall Progress: animated circular progress ring at 68% + subject progress bars.
     - Upcoming Exam: "Deep Learning & Neural Networks", Nov 02, 2026, with live countdown (days, hours, minutes, seconds).
     - Today's Tasks: interactive checklist with duration and completion states.
     - Decorative "Small Steps, Big Results" illustration card.
   - Four quick action shortcuts: Upload Notes, Ask AI Tutor, Start Quiz, View Study Plan.

4. **AI Tutor Workspace (`/tutor`)**:
   - Top pedagogy controls: *Explain Like I'm 5*, *Step-by-step*, *Exam oriented*.
   - Document-grounded mode with verified page citations (`[Page X]`).
   - Markdown formatting for math equations, code blocks, tables, and lists.
   - One-click copy answer button, typing indicators, suggested follow-up chips.

5. **PDF Learning Studio (`/pdf-studio`)**:
   - Three-column workspace:
     - Left: Uploaded documents list with page counts, file sizes, and deletion.
     - Middle: PDF preview / extracted text reader with page navigation (Page X of Y), zoom controls (80% - 140%), and in-document search with match count badges.
     - Right: Contextual AI assistance with executive summaries, document Q&A, and one-click quiz generation.
   - Drag-and-drop PDF upload with PyMuPDF text extraction.

6. **Quiz Center (`/quiz`)**:
   - Configuration row with Subject, Topic, Difficulty (Basic, Intermediate, Advanced), and Question Count dropdowns.
   - Left/Main area: Question count ("Question 3 of 10"), countdown timer with warning colors, four selectable option cards, previous/next buttons, and "Mark for Review" checkbox.
   - Right area: Numbered question palette (1 to N grid) with color-coded legend (Answered, Current, Marked, Unanswered).
   - Submission confirmation dialog and score breakdown with weak topic diagnostics.

7. **Performance Analytics (`/analytics`)**:
   - Time filters: *Last 7 Days*, *Last 30 Days*, *Last 90 Days*.
   - Four metric cards: Quizzes Taken, Average Score, Strong Topics, Weak Topics.
   - Four Recharts visualizations:
     1. Score Trend (Smooth Line chart with gradient)
     2. Subject-wise Performance (Horizontal progress bars)
     3. Topic Mastery Index (Granular concept retention)
     4. Correct vs. Incorrect (Donut chart with custom legend)

8. **Adaptive Study Planner (`/planner`)**:
   - Interactive monthly calendar with previous/next month navigation and "Today" button.
   - Colored task pills and exam markers directly inside dates.
   - Right-side panel with live exam countdown, today's checklist, and adaptive tuning sliders (daily study hours, target score).
   - Modal for adding, scheduling, and completing revision tasks.

9. **My Study Materials (`/study-materials`)**:
   - Table view with columns: Document Name, Subject, Upload Date, Pages & Size, Actions (View, Download, Delete).
   - Live search input and subject dropdown filter.
   - Clearly identified demo files (`DBMS_Notes.pdf`, `DAA_Unit1.pdf`).

10. **Achievements & Settings (`/achievements` & `/settings`)**:
    - Compact achievement cards: *First Quiz*, *7-Day Streak*, *Quiz Master*, *Note Taker*, *Speed Learner*, *AI Explorer*.
    - Settings page with profile information, password change form, difficulty and daily goal preferences, Google Gemini API key configuration, and theme switcher.

---

## ⚡ Quick Start

### One-Click Launch (Windows)
1. Double-click `run_backend.bat` to launch the FastAPI backend at `http://127.0.0.1:8000`.
2. Double-click `run_frontend.bat` to launch the React Vite frontend at `http://localhost:5173`.
3. Open `http://localhost:5173` in your browser.

### Default Student Credentials
- **Username / Email**: `student1` or `student1@preppilot.edu`
- **Password**: `Password123!`
- *(Click "Fill Student Demo Account" on the login screen for instant one-click login)*
