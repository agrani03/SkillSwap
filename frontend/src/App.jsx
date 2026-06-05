import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import AppLayout from './components/layout/AppLayout';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Browse from './pages/Browse';
import Matches from './pages/Matches';
import Profile from './pages/Profile';
import Requests from './pages/Requests';
import Sessions from './pages/Sessions';
import SessionDetail from './pages/SessionDetail';
import ScheduleSession from './pages/ScheduleSession';
import Feedback from './pages/Feedback';
import Notifications from './pages/Notifications';

// Simple protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-primary-500 rounded-full mb-4"></div>
          <div className="text-slate-500 font-medium">Loading SkillSwap...</div>
        </div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Ensure onboarding is completed unless we're on the onboarding page
  const isOnboardingPage = window.location.pathname === '/onboarding';
  const isProfileIncomplete = !user.branch || !user.year; // Simplified check
  
  if (isProfileIncomplete && !isOnboardingPage) {
    return <Navigate to="/onboarding" replace />;
  }
  
  if (!isProfileIncomplete && isOnboardingPage) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Onboarding (No Sidebar) */}
          <Route path="/onboarding" element={
            <ProtectedRoute>
              <Onboarding />
            </ProtectedRoute>
          } />

          {/* Protected App Routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/profile/me" element={<Profile />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/sessions/:sessionId" element={<SessionDetail />} />
            <Route path="/sessions/schedule/:userId" element={<ScheduleSession />} />
            <Route path="/sessions/:sessionId/feedback" element={<Feedback />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          {/* 404 Catch All */}
          <Route path="*" element={
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center px-4">
              <h1 className="text-6xl font-bold text-slate-900 mb-4">404</h1>
              <p className="text-xl text-slate-600 mb-8">Oops! Page not found.</p>
              <a href="/" className="px-6 py-3 bg-primary-500 text-white font-medium rounded-xl hover:bg-primary-600 transition-colors">
                Go back home
              </a>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
