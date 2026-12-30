import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import AdminLayout from './components/layout/AdminLayout';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import BookingPage from './pages/BookingPage';

// Admin dashboard is not part of the customer path — load it on demand
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const AdminFallback = () => (
  <div className="py-24 flex items-center justify-center" role="status">
    <div
      className="animate-spin rounded-full h-16 w-16 border-t-4 border-indigo-600"
      aria-hidden="true"
    />
    <span className="sr-only">Memuat dashboard…</span>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        {/* Situs pelanggan */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="booking" element={<BookingPage />} />
        </Route>

        {/* Panel admin — shell terpisah, tanpa Navbar/Footer pelanggan */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route
            index
            element={
              <Suspense fallback={<AdminFallback />}>
                <AdminDashboard />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
