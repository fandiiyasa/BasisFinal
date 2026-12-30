import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { layananAPI, barberAPI } from '../services/api';
import { serviceImage, formatPrice } from '../lib/images';
import OptimizedImage from '../components/OptimizedImage';

const HomePage = () => {
  const [services, setServices] = useState([]);
  const [activeBarbers, setActiveBarbers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    Promise.all([layananAPI.getAll(), barberAPI.getAll('aktif')])
      .then(([servicesRes, barbersRes]) => {
        if (cancelled) return;
        setServices(servicesRes.data || []);
        setActiveBarbers(barbersRes.data || []);
      })
      .catch((err) => console.error('Failed to load homepage data:', err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const lowestPrice = services.length
    ? Math.min(...services.map((s) => Number(s.harga)))
    : 0;

  return (
    <div>
      {/* Hero Section — sits under the transparent navbar, as in the reference */}
      <section className="relative isolate min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-navy-900">
        {/* Shop photo as low-opacity backdrop */}
        <OptimizedImage
          src="/images/barber-hero"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-[0.22] pointer-events-none"
          width={1200}
          height={800}
          priority={true}
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/45 to-slate-950/10"
          aria-hidden="true"
        />

        {/* Animated gradient spheres (kept from the reference design) */}
        <div
          className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full opacity-50 blur-3xl animate-float pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full opacity-30 blur-3xl animate-spin-slow pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-6 relative z-10 w-full py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="animate-fade-up">
              <p className="text-indigo-300 font-semibold mb-4">
                Barbershop di Jakarta
              </p>
              <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
                Potong rapi,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                  tanpa antre.
                </span>
              </h1>
              <p className="text-slate-300 text-lg mb-8 max-w-lg">
                {activeBarbers.length > 0
                  ? `${activeBarbers.length} barber aktif siap melayani.`
                  : 'Barber terlatih siap melayani.'}{' '}
                Pilih layanan, pilih barber, pilih jam. Slot Anda langsung terkunci.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/booking" className="btn-primary">
                  Pesan jadwal
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center px-6 py-3 border-2 border-white/70 text-white rounded-lg font-semibold hover:bg-white hover:text-navy-900 transition-colors duration-200"
                >
                  Lihat layanan &amp; harga
                </Link>
              </div>

              {/* Honest facts row (replaces fake client logos) */}
              <dl className="mt-12 grid grid-cols-3 gap-6 max-w-md">
                <div>
                  <dt className="text-slate-400 text-sm">Jam buka</dt>
                  <dd className="text-white font-semibold mt-1">09.00–21.00</dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-sm">Pembayaran</dt>
                  <dd className="text-white font-semibold mt-1">Tunai, QRIS, transfer</dd>
                </div>
                <div>
                  <dt className="text-slate-400 text-sm">Harga mulai</dt>
                  <dd className="text-white font-semibold mt-1">
                    {lowestPrice ? formatPrice(lowestPrice) : 'Rp 10.000'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Content - gradient sphere from the reference */}
            <div
              className="relative hidden lg:block animate-fade-in"
              aria-hidden="true"
            >
              <div className="w-full h-[500px] relative">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-full opacity-70 animate-float blur-2xl" />
                <div className="absolute inset-8 bg-gradient-to-tl from-blue-500 via-indigo-500 to-purple-500 rounded-full opacity-80 blur-xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-12">
            <p className="text-indigo-600 font-semibold mb-2">Layanan</p>
            <h2 className="section-title">Yang bisa Anda pesan hari ini.</h2>
            <p className="text-slate-600 max-w-2xl">
              Harga dan durasi di bawah diambil langsung dari menu barbershop.
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-56 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : services.length === 0 ? (
            <p className="text-slate-600">
              Belum ada layanan yang ditambahkan. Silakan cek kembali nanti.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Link
                  key={service.id_layanan}
                  to="/booking"
                  className="group relative block h-full overflow-hidden rounded-2xl bg-navy-900 p-6 text-white shadow-lg hover:shadow-2xl transition-shadow duration-300 no-underline"
                >
                    <OptimizedImage
                      src={serviceImage(service.nama_layanan).replace('.jpg', '')}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-[0.22] pointer-events-none transition-opacity duration-500 group-hover:opacity-30"
                      width={1200}
                      height={800}
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/20"
                      aria-hidden="true"
                    />
                    <div className="relative flex h-full flex-col">
                      <p className="text-sm font-medium text-indigo-300">
                        {service.durasi_menit} menit
                      </p>
                      <h3 className="mt-1 text-2xl font-bold text-white">
                        {service.nama_layanan}
                      </h3>
                      <p className="mt-2 text-sm text-slate-300">
                        {service.deskripsi || 'Layanan profesional dengan perhatian pada detail.'}
                      </p>
                      <div className="mt-auto pt-8 flex items-end justify-between gap-4">
                        <span className="text-xl font-bold text-white">
                          {formatPrice(service.harga)}
                        </span>
                        <span className="text-sm font-semibold text-indigo-300 group-hover:text-white transition-colors">
                          Pesan layanan ini
                        </span>
                      </div>
                    </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link to="/services" className="btn-outline">
              Lihat semua layanan
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative overflow-hidden bg-navy-900 py-20 text-white">
        <OptimizedImage
          src="/images/shop-interior"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-[0.12] pointer-events-none"
          width={1200}
          height={800}
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-navy-900 via-navy-900/85 to-navy-900/50"
          aria-hidden="true"
        />
        <div className="max-w-7xl mx-auto px-6 relative">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8" role="status" aria-live="polite">
            {loading && <span className="sr-only">Memuat statistik…</span>}
            {[
              { value: loading ? '…' : services.length, label: 'Layanan di menu' },
              { value: loading ? '…' : activeBarbers.length, label: 'Barber aktif' },
              { value: '09–21', label: 'Buka setiap hari' },
              {
                value: loading ? '…' : lowestPrice ? formatPrice(lowestPrice) : '—',
                label: 'Harga termurah',
              },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-300">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-indigo-600 to-purple-600 py-20">
        <OptimizedImage
          src="/images/tools"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-[0.10] pointer-events-none"
          width={1200}
          height={800}
        />
        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Siap memesan kursi Anda?
          </h2>
          <p className="text-indigo-100 text-lg mb-8">
            Pilih layanan, barber, dan jam yang cocok. Slot bentrok langsung ditolak sistem.
          </p>
          <Link
            to="/booking"
            className="inline-flex items-center justify-center bg-white text-indigo-700 px-8 py-4 rounded-lg font-bold text-lg hover:bg-indigo-50 transition-colors shadow-2xl"
          >
            Pesan jadwal sekarang
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
