import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import OptimizedImage from '../OptimizedImage';

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-navy-900 text-white py-12">
      <OptimizedImage
        src="/images/shop-interior"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-[0.08] pointer-events-none"
        width={1200}
        height={800}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/90 to-navy-900/80" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <img
                src="/logo.svg"
                alt=""
                width="40"
                height="40"
                className="h-10 w-10"
                aria-hidden="true"
              />
              <span className="font-bold text-xl">NovaFeel</span>
            </div>
            <p className="text-slate-400 text-sm">
              Barbershop dengan barber terlatih dan sistem booking online.
              Pilih layanan, pilih barber, pilih jam — sisanya kami urus.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4 text-white">Tautan</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-slate-400 hover:text-white transition-colors">
                  Layanan &amp; harga
                </Link>
              </li>
              <li>
                <Link to="/booking" className="text-slate-400 hover:text-white transition-colors">
                  Pesan jadwal
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold mb-4 text-white">Layanan</h3>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>Potong Rambut</li>
              <li>Cukur Jenggot</li>
              <li>Hair Wash</li>
              <li>Hair Styling</li>
              <li>Hair Coloring</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4 text-white">Kontak</h3>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li>Jakarta, Indonesia</li>
              <li>+62 812-3456-7890</li>
              <li>hello@novafeel.com</li>
              <li>Senin–Minggu, 09.00–21.00</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700 mt-8 pt-6 text-center text-slate-400 text-sm">
          <p>&copy; 2026 NovaFeel Barbershop. Semua hak dilindungi.</p>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
