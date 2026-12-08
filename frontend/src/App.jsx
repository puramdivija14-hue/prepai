import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TutorPage from './pages/TutorPage';
import PdfStudioPage from './pages/PdfStudioPage';
import DocumentStudioPage from './pages/DocumentStudioPage';
import CodeStudioPage from './pages/CodeStudioPage';
import QuizPage from './pages/QuizPage';
import AnalyticsPage from './pages/AnalyticsPage';
import PlannerPage from './pages/PlannerPage';
import StudyMaterialsPage from './pages/StudyMaterialsPage';
import AchievementsPage from './pages/AchievementsPage';
import SettingsPage from './pages/SettingsPage';
import CareerPage from './pages/CareerPage';
import TimetablePage from './pages/TimetablePage';
import AdminPage from './pages/AdminPage';
import LoadingSpinner from './components/LoadingSpinner';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F5FF]">
        <LoadingSpinner message="Verifying student session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Authentication */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Student Portal — All 8 Core Feature Screens */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tutor" element={<TutorPage />} />
            <Route path="/pdf-studio" element={<PdfStudioPage />} />
            <Route path="/materials" element={<PdfStudioPage />} />
            <Route path="/document-studio" element={<DocumentStudioPage />} />
            <Route path="/documents" element={<DocumentStudioPage />} />
            <Route path="/code-studio" element={<CodeStudioPage />} />
            <Route path="/coding" element={<CodeStudioPage />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/study-materials" element={<StudyMaterialsPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Preserved B.Tech AIML Modules */}
            <Route path="/career" element={<CareerPage />} />
            <Route path="/timetable" element={<TimetablePage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
