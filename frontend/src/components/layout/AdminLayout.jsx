import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

// Shell khusus panel admin — tidak memakai Navbar/Footer situs pelanggan.
const AdminLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-indigo-700 focus:shadow-lg"
      >
        Lewati ke konten
      </a>

      <header className="sticky top-0 z-50 bg-navy-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <Link to="/admin" className="flex items-center gap-2 min-w-0">
            <img
              src="/logo.svg"
              alt=""
              width="36"
              height="36"
              className="h-9 w-9 shrink-0"
              aria-hidden="true"
            />
            <span className="font-bold text-lg whitespace-nowrap">NovaFeel</span>
            <span className="ml-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold tracking-wide whitespace-nowrap">
              Panel Admin
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            Lihat situs
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="konten" className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
