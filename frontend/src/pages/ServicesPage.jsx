import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { layananAPI } from '../services/api';
import { serviceImage, formatPrice } from '../lib/images';
import OptimizedImage from '../components/OptimizedImage';

const STEPS = [
  {
    title: 'Pilih layanan dan barber',
    desc: 'Bisa pilih lebih dari satu layanan sekaligus. Total harga langsung terlihat.',
  },
  {
    title: 'Tentukan tanggal dan jam',
    desc: 'Sistem mengecek ketersediaan slot sebelum Anda mengonfirmasi.',
  },
  {
    title: 'Datang, duduk, bayar di tempat',
    desc: 'Bayar tunai, QRIS, atau transfer setelah potongan selesai.',
  },
];

const ServicesPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    layananAPI
      .getAll()
      .then((response) => {
        if (!cancelled) setServices(response.data || []);
      })
      .catch((err) => {
        console.error('Failed to fetch services:', err);
        if (!cancelled) setError('Layanan gagal dimuat. Coba muat ulang halaman.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-indigo-600" aria-hidden="true" />
        <span className="sr-only">Memuat layanan…</span>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-navy-900 text-white p-10 md:p-16 mb-16 animate-fade-up">
          <OptimizedImage
            src="/images/shop-interior"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-[0.20] pointer-events-none"
            width={1200}
            height={800}
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-slate-950/30"
            aria-hidden="true"
          />
          <div className="relative max-w-2xl">
            <p className="text-indigo-300 font-semibold mb-3">Layanan &amp; harga</p>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Pilih layanan, kami siapkan kursinya.
            </h1>
            <p className="text-slate-300">
              Semua harga dan durasi di halaman ini diambil langsung dari menu barbershop.
              Tidak ada paket tersembunyi.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-10 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
            {error}
          </div>
        )}

        {/* Services Grid */}
        {services.length === 0 && !error ? (
          <p className="text-slate-600 mb-16">Belum ada layanan di menu.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, idx) => (
              <article
                key={service.id_layanan}
                className="relative overflow-hidden rounded-2xl bg-navy-900 p-7 text-white shadow-lg flex flex-col animate-fade-up"
                style={{ animationDelay: `${Math.min(idx, 5) * 0.06}s` }}
              >
                <OptimizedImage
                  src={serviceImage(service.nama_layanan).replace('.jpg', '')}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover opacity-[0.22] pointer-events-none"
                  width={1200}
                  height={800}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/20"
                  aria-hidden="true"
                />

                <div className="relative flex flex-col flex-1">
                  <p className="text-sm font-medium text-indigo-300">
                    {service.durasi_menit} menit
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-white">
                    {service.nama_layanan}
                  </h2>
                  <p className="mt-2 text-slate-300 text-sm">
                    {service.deskripsi || 'Layanan profesional dengan perhatian pada detail.'}
                  </p>

                  <div className="mt-auto pt-8 flex items-center justify-between gap-4">
                    <span className="text-2xl font-bold text-white">
                      {formatPrice(service.harga)}
                    </span>
                    <Link
                      to="/booking"
                      className="inline-flex items-center justify-center whitespace-nowrap px-4 py-2.5 rounded-lg bg-white text-indigo-700 font-semibold text-sm hover:bg-indigo-50 transition-colors"
                    >
                      Pesan
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* How booking works — real 3-step sequence */}
        <section className="mt-20" aria-labelledby="cara-pesan">
          <div className="mb-10">
            <p className="text-indigo-600 font-semibold mb-2">Cara pesan</p>
            <h2 id="cara-pesan" className="section-title">
              Tiga langkah, satu kursi terkunci.
            </h2>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step, idx) => (
              <li key={step.title} className="card relative">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-white font-bold mb-4"
                  aria-hidden="true"
                >
                  {idx + 1}
                </span>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-slate-600 text-sm">{step.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Practical info */}
        <section className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6" aria-label="Informasi praktis">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold mb-1">Jam operasional</h3>
            <p className="text-slate-600 text-sm">Senin–Minggu, 09.00–21.00.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold mb-1">Metode pembayaran</h3>
            <p className="text-slate-600 text-sm">Tunai, QRIS, atau transfer bank.</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-semibold mb-1">Satu barber, satu waktu</h3>
            <p className="text-slate-600 text-sm">
              Sistem menolak jadwal bentrok, jadi slot Anda tidak akan diambil orang lain.
            </p>
          </div>
        </section>

        <div className="mt-14 text-center">
          <Link to="/booking" className="btn-primary">
            Pesan jadwal
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
