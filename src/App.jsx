import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import MobileContainer from './components/layout/MobileContainer';
import BottomNav from './components/layout/BottomNav';
import { AuthProvider, useAuth } from './components/layout/AuthContext';
import { TripProvider } from './components/layout/TripContext';
import Home from './pages/Home';
import Itinerary from './pages/Itinerary';
import Expenses from './pages/Expenses';
import Packing from './pages/Packing';
import Login from './pages/Login';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen bg-earth-50 text-olive">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/itinerary" element={
          <ProtectedRoute>
            <Itinerary />
          </ProtectedRoute>
        } />
        <Route path="/expenses" element={
          <ProtectedRoute>
            <Expenses />
          </ProtectedRoute>
        } />
        <Route path="/packing" element={
          <ProtectedRoute>
            <Packing />
          </ProtectedRoute>
        } />
      </Routes>
    </AnimatePresence>
  );
};

const AppContent = () => {
  const { user } = useAuth();
  return (
    <MobileContainer>
      <div className="flex-1 overflow-y-auto">
        <AnimatedRoutes />
      </div>
      {user && <BottomNav />}
    </MobileContainer>
  );
};

function App() {
  return (
    <AuthProvider>
      <TripProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </TripProvider>
    </AuthProvider>
  );
}

export default App;
