import React, { useRef, useCallback } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import TripDetailPage from './pages/TripDetailPage';

export default function App() {
  const location = useLocation();
  const scrollToPlannerRef = useRef(null);

  const registerScrollToPlanner = useCallback((fn) => {
    scrollToPlannerRef.current = fn;
  }, []);

  const handlePlanClick = useCallback(() => {
    if (scrollToPlannerRef.current) {
      scrollToPlannerRef.current();
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <Navbar onPlanClick={location.pathname === '/' ? handlePlanClick : undefined} />

      <main style={{ flex: 1 }}>
        <Routes>
          <Route
            path="/"
            element={<HomePage registerScrollToPlanner={registerScrollToPlanner} />}
          />
          <Route path="/trips/:tripId" element={<TripDetailPage />} />
          <Route
            path="*"
            element={<HomePage registerScrollToPlanner={registerScrollToPlanner} />}
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
