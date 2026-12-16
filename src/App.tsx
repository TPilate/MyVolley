import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { SessionsPage } from './pages/SessionsPage';
import { PlayersPage } from './pages/PlayersPage';
import { TrainingsPage } from './pages/TrainingsPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { CourtSimulatorPage } from './pages/CourtSimulatorPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { AdminPage } from './pages/AdminPage';

function AppRoutes() {
  const { user, isActiveCoach, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <div className="text-xs font-semibold text-gray-500">Chargement de MyVolley…</div>
        </div>
      </div>
    );
  }

  if (!user || !isActiveCoach) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route path="/players" element={<PlayersPage />} />
        <Route path="/trainings" element={<TrainingsPage />} />
        <Route path="/exercises" element={<ExercisesPage />} />
        <Route path="/court" element={<CourtSimulatorPage />} />
        <Route path="/knowledge" element={<KnowledgePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
